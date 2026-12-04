import { useCallback, useEffect, useRef, useState } from 'react';
import type { Board, El, Note } from '../types';
import { channel, TAB, type SyncMsg } from '../sync';

const EMPTY: Board = { slides: {}, inserted: [] };
const norm = (b: any): Board => ({ slides: b?.slides ?? {}, inserted: b?.inserted ?? [] });

export const uid = () => Math.random().toString(36).slice(2, 10);

/**
 * The drawings of one project, persisted to projects/<id>/board.json through the dev server.
 * `checkpoint()` snapshots for undo, `update()` changes without a snapshot (live drags), `commit()` does both.
 * Every change is also shared live with the other tabs of the same project (deck tab ⇄ presenter tab); only the tab that drew saves.
 */
export function useBoard(projectId: string) {
  const [board, setBoard] = useState<Board | null>(null);
  const ref = useRef<Board>(EMPTY);
  const past = useRef<Board[]>([]);
  const future = useRef<Board[]>([]);
  const dirty = useRef(false);
  const bc = useRef<BroadcastChannel | null>(null);
  const shareT = useRef(0);
  const pid = useRef(projectId);
  pid.current = projectId;

  useEffect(() => {
    let alive = true;
    past.current = [];
    future.current = [];
    dirty.current = false;
    fetch(`/api/projects/${projectId}/board`)
      .then((r) => (r.ok ? r.json() : EMPTY))
      .catch(() => EMPTY)
      .then((b) => {
        if (!alive) return;
        ref.current = norm(b);
        setBoard(ref.current);
      });
    return () => { alive = false; };
  }, [projectId]);

  // live drawings from the other tab: shown as is, not saved again (that tab saves), and this tab's undo starts over
  useEffect(() => {
    const c = channel();
    bc.current = c;
    c.onmessage = (e: MessageEvent<SyncMsg>) => {
      const m = e.data;
      if (m.type !== 'board' || m.project !== projectId || m.from === TAB) return;
      ref.current = norm(m.board);
      past.current = [];
      future.current = [];
      setBoard(ref.current);
    };
    return () => { clearTimeout(shareT.current); shareT.current = 0; c.close(); bc.current = null; };
  }, [projectId]);

  // debounced save (and flush when the tab closes)
  useEffect(() => {
    if (!board || !dirty.current) return;
    const save = () => {
      dirty.current = false;
      fetch(`/api/projects/${projectId}/board`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ref.current), keepalive: true }).catch(() => {});
    };
    const t = setTimeout(save, 400);
    window.addEventListener('beforeunload', save);
    return () => { clearTimeout(t); window.removeEventListener('beforeunload', save); };
  }, [board, projectId]);

  // at most one message per frame while a stroke is drawn
  const share = () => {
    if (shareT.current) return;
    shareT.current = window.setTimeout(() => {
      shareT.current = 0;
      bc.current?.postMessage({ type: 'board', project: pid.current, from: TAB, board: ref.current } satisfies SyncMsg);
    }, 16);
  };
  const set = (b: Board) => {
    ref.current = b;
    dirty.current = true;
    setBoard(b);
    share();
  };
  const checkpoint = useCallback(() => {
    past.current.push(ref.current);
    if (past.current.length > 200) past.current.shift();
    future.current = [];
  }, []);
  const dropCheckpoint = useCallback(() => { past.current.pop(); }, []);
  const update = useCallback((fn: (b: Board) => Board) => set(fn(ref.current)), []);
  const commit = useCallback((fn: (b: Board) => Board) => { checkpoint(); set(fn(ref.current)); }, []);
  const undo = useCallback(() => {
    const p = past.current.pop();
    if (!p) return;
    future.current.push(ref.current);
    set(p);
  }, []);
  const redo = useCallback(() => {
    const f = future.current.pop();
    if (!f) return;
    past.current.push(ref.current);
    set(f);
  }, []);

  return { board, get: () => ref.current, checkpoint, dropCheckpoint, update, commit, undo, redo };
}
export type BoardApi = ReturnType<typeof useBoard>;

// ---------- pure helpers ----------

export const elsOf = (b: Board, slide: string) => b.slides[slide]?.els ?? [];

export const setEls = (b: Board, slide: string, fn: (els: El[]) => El[]): Board => ({
  ...b,
  slides: { ...b.slides, [slide]: { ...b.slides[slide], els: fn(elsOf(b, slide)) } },
});

export const setSlideSteps = (b: Board, slide: string, steps: number): Board => ({
  ...b,
  slides: { ...b.slides, [slide]: { ...b.slides[slide], els: elsOf(b, slide), steps } },
});

export const commentsOf = (b: Board, slide: string) => b.slides[slide]?.comments ?? [];

export const setComments = (b: Board, slide: string, fn: (c: Note[]) => Note[]): Board => ({
  ...b,
  slides: { ...b.slides, [slide]: { ...b.slides[slide], els: elsOf(b, slide), comments: fn(commentsOf(b, slide)) } },
});

export function moveEl(e: El, dx: number, dy: number): El {
  return {
    ...e,
    x: e.x != null ? e.x + dx : e.x,
    y: e.y != null ? e.y + dy : e.y,
    points: e.points?.map(([x, y, p]) => [x + dx, y + dy, p] as [number, number, number?]),
  };
}

export function bounds(e: El): { x: number; y: number; w: number; h: number } {
  if (e.points?.length) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of e.points) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const pad = e.type === 'pen' || e.type === 'marker' ? e.size * (e.type === 'marker' ? 1.6 : 0.6) : e.size;
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  }
  const x = Math.min(e.x ?? 0, (e.x ?? 0) + (e.w ?? 0)), y = Math.min(e.y ?? 0, (e.y ?? 0) + (e.h ?? 0));
  return { x, y, w: Math.abs(e.w ?? 0), h: Math.abs(e.h ?? 0) };
}
