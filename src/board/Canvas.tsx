import { useEffect, useRef, useState } from 'react';
import { getStroke } from 'perfect-freehand';
import type { El, Tool } from '../types';
import { bounds, elsOf, moveEl, setEls, uid, type BoardApi } from './useBoard';
import { ElView, TEXT_LH } from './render';
import type { LaserLink } from '../sync';

export type DrawStyle = { color: string; size: number; rough: boolean; fill: boolean };
type Pt = [number, number, number?];

type Gesture =
  | { kind: 'move'; last: Pt; ids: string[]; moved: boolean; empty: boolean }
  | { kind: 'marquee'; start: Pt; add: boolean; moved: boolean }
  | { kind: 'draw'; id: string }
  | { kind: 'shape'; id: string; start: Pt }
  | { kind: 'resize'; orig: El; b0: ReturnType<typeof bounds> }
  | { kind: 'erase'; removed: number }
  | { kind: 'laser' };

const TEXT_SIZE = [36, 56, 88];
export const textSize = (size: number) => TEXT_SIZE[Math.max(0, [4, 7, 12].indexOf(size))] ?? 56;

function scaleEl(e: El, b: ReturnType<typeof bounds>, sx: number, sy: number): El {
  if (e.type === 'text') {
    const s = Math.max(0.2, sy);
    return { ...e, size: Math.max(12, e.size * s), w: (e.w ?? 0) * s, h: (e.h ?? 0) * s };
  }
  const fx = (x: number) => b.x + (x - b.x) * sx, fy = (y: number) => b.y + (y - b.y) * sy;
  return {
    ...e,
    x: e.x != null ? fx(e.x) : e.x, y: e.y != null ? fy(e.y) : e.y,
    w: e.w != null ? e.w * sx : e.w, h: e.h != null ? e.h * sy : e.h,
    points: e.points?.map(([x, y, p]) => [fx(x), fy(y), p] as Pt),
  };
}

/**
 * The Excalidraw-like layer over a slide, in slide space (1920x1080). Draws, selects, moves, resizes, erases,
 * writes text anywhere. Elements are tagged with the step they were drawn at and appear from that step on.
 */
export function Canvas({ slideId, step, tool, style, api, enterAt, sel, setSel, onClickEmpty, onDone, laserLink }: {
  slideId: string; step: number; tool: Tool; style: DrawStyle; api: BoardApi; enterAt: number;
  sel: string[]; setSel: (s: string[]) => void; onClickEmpty?: () => void; onDone?: () => void;
  laserLink?: LaserLink; // the laser of the other tab (deck ⇄ presenter) shows here too
}) {
  const svg = useRef<SVGSVGElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const g = useRef<Gesture | null>(null);
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [editing, setEditing] = useState<{ id: string; x: number; y: number; text: string; color: string; size: number; isNew: boolean } | null>(null);
  const [laser, setLaser] = useState<{ x: number; y: number; t: number }[][]>([]);
  const [mouse, setMouse] = useState<[number, number] | null>(null); // the other tab's mouse on this slide
  const board = api.board!;
  const all = elsOf(board, slideId);
  const els = all.filter((e) => e.step <= step);
  const recent = Date.now() - enterAt < 650;

  useEffect(() => { setSel([]); setEditing(null); }, [slideId]);

  const pt = (ev: { clientX: number; clientY: number; pressure?: number; pointerType?: string }): Pt => {
    const r = svg.current!.getBoundingClientRect(), k = r.width / 1920;
    return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k, ev.pointerType === 'pen' ? ev.pressure : undefined];
  };
  const edit = (fn: (els: El[]) => El[]) => api.update((b) => setEls(b, slideId, fn));
  const patchEl = (id: string, fn: (e: El) => El) => edit((els) => els.map((e) => (e.id === id ? fn(e) : e)));
  const base = (type: El['type']): El => ({ id: uid(), type, color: style.color, size: style.size, step, seed: Math.floor(Math.random() * 2 ** 31), rough: style.rough, fill: style.fill });

  const hitId = (t: EventTarget | null) => (t as Element | null)?.closest?.('[data-id]')?.getAttribute('data-id') ?? null;

  const erase = (ev: { clientX: number; clientY: number }) => {
    const ids = new Set<string>();
    for (const n of document.elementsFromPoint(ev.clientX, ev.clientY)) {
      if (!svg.current?.contains(n)) continue;
      const id = hitId(n);
      if (id) ids.add(id);
    }
    if (!ids.size) return;
    const gg = g.current as Extract<Gesture, { kind: 'erase' }>;
    gg.removed += ids.size;
    edit((els) => els.filter((e) => !ids.has(e.id)));
  };

  const openText = (p: { x: number; y: number }, existing?: El) => {
    if (existing) setEditing({ id: existing.id, x: existing.x!, y: existing.y!, text: existing.text ?? '', color: existing.color, size: existing.size, isNew: false });
    else { const size = textSize(style.size); setEditing({ id: uid(), x: p.x, y: p.y - size * 0.6, text: '', color: style.color, size, isNew: true }); }
    setSel([]);
  };

  const commitText = () => {
    const ed = editing;
    if (!ed) return;
    setEditing(null);
    const text = ta.current?.value ?? ed.text;
    const w = ta.current?.scrollWidth ?? 100, h = ta.current?.scrollHeight ?? ed.size * TEXT_LH;
    if (!text.trim()) {
      if (!ed.isNew) api.commit((b) => setEls(b, slideId, (els) => els.filter((e) => e.id !== ed.id)));
      return;
    }
    if (ed.isNew) api.commit((b) => setEls(b, slideId, (els) => [...els, { ...base('text'), id: ed.id, x: ed.x, y: ed.y, w, h, text, size: ed.size, color: ed.color, rough: false, fill: false }]));
    else api.commit((b) => setEls(b, slideId, (els) => els.map((e) => (e.id === ed.id ? { ...e, text, w, h } : e))));
    onDone?.();
  };

  const down = (ev: React.PointerEvent) => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    if (editing) return commitText();
    const p = pt(ev), id = hitId(ev.target), handle = (ev.target as Element).getAttribute('data-handle');
    svg.current!.setPointerCapture(ev.pointerId);
    switch (tool) {
      case 'select': {
        if (handle && sel.length === 1) {
          const orig = all.find((e) => e.id === sel[0]);
          if (orig) { api.checkpoint(); g.current = { kind: 'resize', orig, b0: bounds(orig) }; }
          return;
        }
        if (id) {
          const next = ev.shiftKey ? (sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id]) : sel.includes(id) ? sel : [id];
          setSel(next);
          g.current = { kind: 'move', last: p, ids: next, moved: false, empty: false };
        } else {
          if (!ev.shiftKey) setSel([]);
          g.current = { kind: 'marquee', start: p, add: ev.shiftKey, moved: false };
        }
        return;
      }
      case 'pen':
      case 'marker': {
        api.checkpoint();
        const e = { ...base(tool), points: [p] };
        g.current = { kind: 'draw', id: e.id };
        return edit((els) => [...els, e]);
      }
      case 'rect':
      case 'ellipse':
      case 'line':
      case 'arrow': {
        api.checkpoint();
        const e = tool === 'rect' || tool === 'ellipse' ? { ...base(tool), x: p[0], y: p[1], w: 0, h: 0 } : { ...base(tool), points: [p, p] };
        g.current = { kind: 'shape', id: e.id, start: p };
        return edit((els) => [...els, e]);
      }
      case 'text': {
        // keep the browser from moving focus on mousedown, or the new textarea blurs (and commits empty) at once
        ev.preventDefault();
        svg.current!.releasePointerCapture(ev.pointerId);
        const t = id ? all.find((e) => e.id === id && e.type === 'text') : undefined;
        return openText({ x: p[0], y: p[1] }, t);
      }
      case 'eraser':
        api.checkpoint();
        g.current = { kind: 'erase', removed: 0 };
        return erase(ev);
      case 'laser':
        g.current = { kind: 'laser' };
        laserLink?.send(p[0], p[1], true);
        return setLaser((l) => [...l, [{ x: p[0], y: p[1], t: performance.now() }]]);
    }
  };

  const move = (ev: React.PointerEvent) => {
    const p = pt(ev);
    laserLink?.cursor([p[0], p[1]]);
    const gg = g.current;
    if (!gg) return;
    switch (gg.kind) {
      case 'move': {
        const dx = p[0] - gg.last[0], dy = p[1] - gg.last[1];
        if (!gg.moved && Math.hypot(dx, dy) < 3) return;
        if (!gg.moved) { api.checkpoint(); gg.moved = true; }
        gg.last = p;
        return edit((els) => els.map((e) => (gg.ids.includes(e.id) ? moveEl(e, dx, dy) : e)));
      }
      case 'marquee': {
        const r = { x: Math.min(gg.start[0], p[0]), y: Math.min(gg.start[1], p[1]), w: Math.abs(p[0] - gg.start[0]), h: Math.abs(p[1] - gg.start[1]) };
        if (r.w + r.h > 6) gg.moved = true;
        if (gg.moved) setMarquee(r);
        return;
      }
      case 'draw': {
        const evs = (ev.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? [ev.nativeEvent];
        const pts = (evs.length ? evs : [ev.nativeEvent]).map((e) => pt(e));
        return patchEl(gg.id, (e) => ({ ...e, points: [...(e.points ?? []), ...pts] }));
      }
      case 'shape': {
        let dx = p[0] - gg.start[0], dy = p[1] - gg.start[1];
        return patchEl(gg.id, (e) => {
          if (e.type === 'rect' || e.type === 'ellipse') {
            if (ev.shiftKey) { const m = Math.max(Math.abs(dx), Math.abs(dy)); dx = Math.sign(dx || 1) * m; dy = Math.sign(dy || 1) * m; }
            return { ...e, w: dx, h: dy };
          }
          if (ev.shiftKey) {
            const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * (Math.PI / 12), l = Math.hypot(dx, dy);
            dx = Math.cos(a) * l; dy = Math.sin(a) * l;
          }
          return { ...e, points: [gg.start, [gg.start[0] + dx, gg.start[1] + dy]] };
        });
      }
      case 'resize': {
        const b = gg.b0;
        const sx = Math.max(0.05, (p[0] - b.x) / (b.w || 1)), sy = Math.max(0.05, (p[1] - b.y) / (b.h || 1));
        const k = ev.shiftKey || gg.orig.type === 'text' ? Math.max(sx, sy) : 0;
        return patchEl(gg.orig.id, () => scaleEl(gg.orig, b, k || sx, k || sy));
      }
      case 'erase':
        return erase(ev);
      case 'laser':
        laserLink?.send(p[0], p[1], false);
        return setLaser((l) => {
          const c = l.slice(), q = { x: p[0], y: p[1], t: performance.now() };
          if (c.length) c[c.length - 1] = [...c[c.length - 1], q];
          else c.push([q]);
          return c;
        });
    }
  };

  const up = () => {
    const gg = g.current;
    g.current = null;
    if (!gg) return;
    if (gg.kind === 'marquee') {
      setMarquee(null);
      if (!gg.moved) return onClickEmpty?.();
      const r = marquee;
      if (!r) return;
      const hit = els.filter((e) => { const b = bounds(e); return b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y; }).map((e) => e.id);
      setSel(gg.add ? [...new Set([...sel, ...hit])] : hit);
    }
    if (gg.kind === 'shape') {
      const e = elsOf(api.get(), slideId).find((x) => x.id === gg.id);
      if (!e) return;
      const b = bounds(e);
      const tiny = e.type === 'rect' || e.type === 'ellipse' ? b.w < 6 && b.h < 6 : Math.hypot(e.points![1][0] - e.points![0][0], e.points![1][1] - e.points![0][1]) < 6;
      if (tiny) { edit((els) => els.filter((x) => x.id !== gg.id)); api.dropCheckpoint(); return; }
      if (e.type === 'rect' || e.type === 'ellipse') patchEl(e.id, (x) => ({ ...x, ...b }));
      onDone?.();
    }
    if (gg.kind === 'draw') onDone?.();
    if (gg.kind === 'erase' && !gg.removed) api.dropCheckpoint();
  };

  const dbl = (ev: React.MouseEvent) => {
    if (tool !== 'select') return;
    const id = hitId(ev.target), p = pt(ev);
    const t = id ? all.find((e) => e.id === id && e.type === 'text') : undefined;
    if (id && !t) return;
    openText({ x: p[0], y: p[1] }, t);
  };

  // keyboard on the selection (capture phase: wins over the deck's navigation keys)
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (editing || (ev.target as HTMLElement)?.closest?.('input, textarea')) return;
      const mod = ev.metaKey || ev.ctrlKey;
      const stop = () => { ev.preventDefault(); ev.stopPropagation(); };
      if (mod && ev.key.toLowerCase() === 'a' && tool === 'select') { stop(); return setSel(els.map((e) => e.id)); }
      if (!sel.length) return;
      if (ev.key === 'Delete' || ev.key === 'Backspace') {
        stop();
        api.commit((b) => setEls(b, slideId, (es) => es.filter((e) => !sel.includes(e.id))));
        return setSel([]);
      }
      if (mod && ev.key.toLowerCase() === 'd') {
        stop();
        const copies = all.filter((e) => sel.includes(e.id)).map((e) => ({ ...moveEl(e, 28, 28), id: uid(), step }));
        api.commit((b) => setEls(b, slideId, (es) => [...es, ...copies]));
        return setSel(copies.map((c) => c.id));
      }
      if (ev.key === 'Escape') { stop(); return setSel([]); }
      const nudge: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (nudge[ev.key]) {
        stop();
        const k = ev.shiftKey ? 40 : 6, [dx, dy] = nudge[ev.key];
        api.commit((b) => setEls(b, slideId, (es) => es.map((e) => (sel.includes(e.id) ? moveEl(e, dx * k, dy * k) : e))));
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [sel, editing, tool, els, all, slideId, step]);

  // laser points from the other tab
  useEffect(() => laserLink?.listen((x, y, start) => setLaser((l) => {
    const q = { x, y, t: performance.now() };
    if (start || !l.length) return [...l, [q]];
    const c = l.slice();
    c[c.length - 1] = [...c[c.length - 1], q];
    return c;
  })), [laserLink]);

  // the other tab's mouse, and hide ours there when it leaves this slide
  useEffect(() => laserLink?.onCursor(setMouse), [laserLink]);
  useEffect(() => { setMouse(null); return () => laserLink?.cursor(null); }, [slideId, laserLink]);

  // laser trail fades out
  useEffect(() => {
    if (!laser.length) return;
    let raf = 0;
    const tick = () => {
      const now = performance.now();
      setLaser((l) => {
        return l.map((t) => t.filter((q) => now - q.t < 900)).filter((t) => t.length);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [laser.length > 0]);

  useEffect(() => {
    if (!editing || !ta.current) return;
    ta.current.focus();
    ta.current.select();
    fit(ta.current);
  }, [editing?.id]);
  const fit = (t: HTMLTextAreaElement) => { t.style.width = '0px'; t.style.height = '0px'; t.style.width = t.scrollWidth + 4 + 'px'; t.style.height = t.scrollHeight + 'px'; };

  const selected = els.filter((e) => sel.includes(e.id));
  const cursor = tool === 'select' ? 'default' : tool === 'text' ? 'text' : tool === 'eraser' ? 'cell' : 'crosshair';

  return (
    <>
      <svg
        ref={svg}
        className={`board ${tool}`}
        viewBox="0 0 1920 1080"
        style={{ cursor }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerLeave={() => laserLink?.cursor(null)}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={dbl}
      >
        <rect width={1920} height={1080} fill="transparent" />
        {els.map((e) => (e.id === editing?.id ? null : <ElView key={e.id} e={e} enter={recent && e.step === step && step > 0} />))}
        {selected.map((e) => {
          const b = bounds(e), pad = 10;
          return <rect key={'s' + e.id} x={b.x - pad} y={b.y - pad} width={b.w + pad * 2} height={b.h + pad * 2} rx={8} fill="rgba(37,142,255,.04)" stroke="#258EFF" strokeWidth={2.5} strokeDasharray="8 6" pointerEvents="none" />;
        })}
        {selected.length === 1 && (() => {
          const b = bounds(selected[0]);
          return <rect data-handle="se" x={b.x + b.w + 2} y={b.y + b.h + 2} width={18} height={18} rx={5} fill="#fff" stroke="#258EFF" strokeWidth={3} style={{ cursor: 'nwse-resize' }} />;
        })()}
        {marquee && <rect x={marquee.x} y={marquee.y} width={marquee.w} height={marquee.h} fill="rgba(37,142,255,.08)" stroke="#258EFF" strokeWidth={2} pointerEvents="none" />}
        {laser.map((t, i) => (
          <path key={i} d={laserPath(t)} fill="#E5484D" style={{ filter: 'drop-shadow(0 0 8px rgba(229,72,77,.8))' }} pointerEvents="none" />
        ))}
        {mouse && <circle cx={mouse[0]} cy={mouse[1]} r={13} fill="rgba(20,22,27,.55)" stroke="#fff" strokeWidth={4} style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.35))' }} pointerEvents="none" />}
      </svg>
      {editing && (
        <textarea
          ref={ta}
          className="board-text"
          defaultValue={editing.text}
          style={{ left: editing.x, top: editing.y, fontSize: editing.size, color: editing.color, lineHeight: TEXT_LH }}
          onInput={(e) => fit(e.currentTarget)}
          onBlur={commitText}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); commitText(); }
          }}
          spellCheck={false}
        />
      )}
    </>
  );
}

function laserPath(t: { x: number; y: number; t: number }[]) {
  const now = performance.now();
  const pts = t.map((q) => [q.x, q.y, Math.max(0.05, 1 - (now - q.t) / 900)]);
  const o = getStroke(pts, { size: 14, thinning: 0.9, smoothing: 0.5, streamline: 0.3, simulatePressure: false, start: { taper: true } });
  return o.length ? 'M' + o.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + ' Z' : '';
}

/** Read-only drawings (grid thumbnails, home covers). */
export function BoardStatic({ els }: { els: El[] }) {
  return (
    <svg className="board passive" viewBox="0 0 1920 1080">
      {els.map((e) => <ElView key={e.id} e={e} />)}
    </svg>
  );
}
