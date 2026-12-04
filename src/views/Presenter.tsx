import { useEffect, useMemo, useRef, useState } from 'react';
import { mergeSlides, type Project } from '../slides';
import { Stage, SlideView } from '../Stage';
import { themeProps, useThemeFonts } from '../theme';
import type { Tool } from '../types';
import { BoardStatic, Canvas, type DrawStyle } from '../board/Canvas';
import { Toolbar, TOOLS } from '../board/Toolbar';
import { useBoard, elsOf, setEls } from '../board/useBoard';
import { Thumb, maxStepOf } from './Grid';
import { channel, parseNotes, useLaserLink, type SyncMsg } from '../sync';
import { ArrowLeft, ArrowRight, RotateCcw, TriangleAlert } from 'lucide-react';
import { IconButton, Logo, ThemeToggle } from '../ui';

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };

/**
 * Presenter view (#/notes/<id>): open it in another tab, put it on the second screen. It follows the deck tab,
 * and what is drawn (or pointed with the laser) on its current slide shows live on the deck tab.
 */
export function Presenter({ project }: { project: Project }) {
  const api = useBoard(project.id);
  const { board } = api;
  const [tool, setTool] = useState<Tool>('pen');
  const [style, setStyleState] = useState<DrawStyle>({ color: '#258EFF', size: 7, rough: true, fill: false });
  const setStyle = (p: Partial<DrawStyle>) => setStyleState((st) => ({ ...st, ...p }));
  const [sel, setSel] = useState<string[]>([]);
  const slides = useMemo(() => mergeSlides(project.deck, board), [project.deck, board?.inserted]);
  const theme = themeProps(project.deck.theme);
  useThemeFonts([project.deck.theme]);
  const [pos, setPos] = useState({ i: 0, step: 0, linked: false });
  const [start, setStart] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  const bc = useRef<BroadcastChannel | null>(null);
  const notesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = channel();
    bc.current = c;
    c.onmessage = (e: MessageEvent<SyncMsg>) => {
      const m = e.data;
      if (m.type === 'state' && m.project === project.id) setPos({ i: m.i, step: m.step, linked: true });
    };
    c.postMessage({ type: 'hello', project: project.id } satisfies SyncMsg);
    return () => c.close();
  }, [project.id]);

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);

  const send = (cmd: 'next' | 'prev' | 'addStep') => bc.current?.postMessage({ type: 'cmd', project: project.id, cmd } satisfies SyncMsg);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')) return;
      const k = e.key, low = k.toLowerCase();
      if (e.metaKey || e.ctrlKey) {
        if (low === 'z') { e.preventDefault(); return e.shiftKey ? api.redo() : api.undo(); }
        if (low === 'y') { e.preventDefault(); return api.redo(); }
        return;
      }
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); return send('next'); }
      if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); return send('prev'); }
      if (k === 'Escape') return setTool('select');
      if (k === '+' || k === '=') { e.preventDefault(); return send('addStep'); }
      const t = TOOLS.find((x) => x.key.toLowerCase() === low);
      if (t) { e.preventDefault(); setTool(t.id); setSel([]); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [project.id]);

  const i = Math.min(pos.i, slides.length - 1);
  const slide = slides[i];
  const max = slide ? maxStepOf(slide, board) : 0;
  const step = Math.min(pos.step, max);
  const { steps: lines, sources } = useMemo(() => parseNotes(slide?.notes), [slide]);
  const laserLink = useLaserLink(project.id, slide?.id);
  const clearDrawings = (all: boolean) => {
    if (!slide) return;
    api.commit((b) => (all ? Object.keys(b.slides) : [slide.id]).reduce((acc, id) => setEls(acc, id, () => []), b));
  };

  useEffect(() => {
    notesRef.current?.querySelector('.pn-line.now')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [i, step]);

  if (!board || !slide) return <div className="app" />;

  // what the next click shows: the next step of this slide, or the next slide
  const nextSame = step < max;
  const nextSlide = slides[i + 1];
  const later = slides.slice(i + (nextSame ? 1 : 2), i + (nextSame ? 4 : 5));
  const firstLater = i + (nextSame ? 1 : 2);

  return (
    <div className={`app presenter ${theme.className}`} style={theme.style}>
      <header className="ui-header">
        <Logo name={false} />
        <span className="sep-v" />
        <div className="pn-where">
          <span className="pn-num">{pad(i + 1)}<small> / {slides.length}</small></span>
          <span className="pn-title">{slide.title}</span>
          {max > 0 && <span className="pn-pill">Click {step} / {max}</span>}
        </div>
        <div className="spacer" />
        {!pos.linked && <span className="pn-warn" title="Open the deck in another tab to follow it"><TriangleAlert size={13} aria-hidden /><span>Open the deck in another tab to follow it</span></span>}
        <button className="ui-btn ghost pn-timer" onClick={() => setStart(Date.now())} title="Reset the timer" aria-label={`Timer ${clock(now - start)}, reset`}>{clock(now - start)}<RotateCcw /></button>
        <span className="pn-clock">{new Date(now).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
        <ThemeToggle className="hide-m" />
        <span className="sep-v hide-m" />
        <IconButton label="Previous (←)" onClick={() => send('prev')}><ArrowLeft /></IconButton>
        <button className="ui-btn primary" onClick={() => send('next')} title="Next (→ or space)">Next<ArrowRight /></button>
      </header>

      <main className="pn-body">
        <div className="pn-main">
          <div className="pn-label">On screen · what you draw here shows on the main screen</div>
          <div className="pn-draw">
            <Toolbar
              tool={tool} setTool={(t) => { setTool(t); setSel([]); }} style={style} setStyle={setStyle} step={step} maxStep={max}
              onAddStep={() => send('addStep')} onUndo={api.undo} onRedo={api.redo} onClear={clearDrawings}
            />
            <div className="pn-frame">
              <Stage>
                {() => (
                  <div key={slide.id} style={{ position: 'absolute', inset: 0 }}>
                    <SlideView slide={slide} step={step} tempo={project.deck.tempo} />
                    <Canvas
                      slideId={slide.id} step={step} tool={tool} style={style} api={api} enterAt={0}
                      sel={sel} setSel={setSel} laserLink={laserLink}
                    />
                  </div>
                )}
              </Stage>
            </div>
          </div>
          <div className="pn-notes" ref={notesRef}>
            {lines.length === 0 && <p className="pn-empty">No notes for this slide.</p>}
            {lines.map((l, k) => l && (
              <div key={k} className={`pn-line ${k === step ? 'now' : k < step ? 'past' : ''}`}>
                <span className="pn-k">{k === 0 ? 'Enter' : `Click ${k}`}</span>
                <p>{l}</p>
              </div>
            ))}
            {sources.map((s, k) => <p key={`s${k}`} className="pn-source">{s}</p>)}
          </div>
        </div>

        <div className="pn-side">
          <div className="pn-label">{nextSame ? `Next click · ${step + 1} / ${max}` : nextSlide ? `Next slide · ${pad(i + 2)}` : 'End of deck'}</div>
          <div className="pn-next">
            {nextSame ? (
              <Stage>
                {() => (
                  <>
                    <SlideView slide={slide} step={step + 1} instant />
                    <BoardStatic els={elsOf(board, slide.id).filter((e) => e.step <= step + 1)} />
                  </>
                )}
              </Stage>
            ) : nextSlide ? (
              <Stage>
                {() => (
                  <>
                    <SlideView slide={nextSlide} step={0} instant />
                    <BoardStatic els={elsOf(board, nextSlide.id).filter((e) => e.step === 0)} />
                  </>
                )}
              </Stage>
            ) : <div className="pn-end">This is the last slide.</div>}
          </div>
          {later.length > 0 && <div className="pn-label">Later</div>}
          {later.length > 0 && (
            <div className="pn-later">
              {later.map((s, k) => (
                <div key={s.id} className="pn-item">
                  <div className="pn-mini"><Thumb slide={s} board={board} /></div>
                  <div className="pn-meta">
                    <span className="pn-n">{pad(firstLater + k + 1)}</span>
                    <span className="pn-t">{s.title}</span>
                    <span className="pn-h">{parseNotes(s.notes).steps.find(Boolean) ?? ''}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
