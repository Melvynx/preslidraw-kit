import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { mergeSlides, type Project } from '../slides';
import type { Area, SlideDef, Tool } from '../types';
import { Stage, SlideView } from '../Stage';
import { useBoard, uid, setEls, setSlideSteps, elsOf, commentsOf } from '../board/useBoard';
import { Canvas, type DrawStyle } from '../board/Canvas';
import { Toolbar, TOOLS } from '../board/Toolbar';
import { Grid, maxStepOf } from './Grid';
import { Help } from './Help';
import { Comments } from './Comments';
import { FeedbackLayer } from './FeedbackLayer';
import { channel, useLaserLink, type SyncMsg } from '../sync';
import { themeProps, useThemeFonts } from '../theme';
import { ArrowLeft, ArrowRight, Keyboard, LayoutGrid, MessageSquare, MonitorPlay, Play, StickyNote, X } from 'lucide-react';
import { IconButton, Kbd, Menu, MenuItem, MenuSeparator, ThemeMenu } from '../ui';
import { Crumbs } from './Crumbs';

const Slide = memo(SlideView);
const go = (hash: string) => history.replaceState(null, '', hash);

export function Deck({ project, n, grid: gridProp }: { project: Project; n: number; grid: boolean }) {
  const api = useBoard(project.id);
  const { board } = api;
  const theme = themeProps(project.deck.theme);
  useThemeFonts([project.deck.theme]);
  const slides = useMemo(() => mergeSlides(project.deck, board), [project.deck, board?.inserted]);
  // the live hash wins over the props: replaceState never fires hashchange, so after a hot reload the props are stale
  const [index, setIndex] = useState(() => Math.max(0, Number(location.hash.match(/^#\/p\/[^/]+\/(\d+)/)?.[1] ?? n) - 1));
  const [step, setStep] = useState(0);
  const [nav, setNav] = useState({ at: 0, back: false });
  const [grid, setGrid] = useState(() => gridProp || location.hash.endsWith('/grid'));
  const [presenting, setPresenting] = useState(false);
  // right panel: speaker notes (N) or review comments for the AI (C)
  const [panel, setPanel] = useState<'notes' | 'comments' | null>(null);
  const [commentsAt, setCommentsAt] = useState(0);
  const toggle = (p: 'notes' | 'comments') => { setPanel((v) => (v === p ? null : p)); if (p === 'comments') setCommentsAt(Date.now()); };
  // feedback on a part of the slide: drawing the area (targeting), the area waiting for its text, the note under the mouse
  const [targeting, setTargeting] = useState(false);
  const [draft, setDraft] = useState<Area | null>(null);
  const [hl, setHl] = useState<string | null>(null);
  const [help, setHelp] = useState(false);
  const [tool, setTool] = useState<Tool>('select');
  const [style, setStyleState] = useState<DrawStyle>({ color: '#258EFF', size: 7, rough: true, fill: false });
  const [sel, setSel] = useState<string[]>([]);
  // toolbar: hidden, slides in when the mouse reaches the left edge (or for a moment after a tool key)
  const [edge, setEdge] = useState(false);
  const [overBar, setOverBar] = useState(false);
  const [flash, setFlash] = useState(false);

  const i = Math.min(index, slides.length - 1);
  const slide = slides[i] as SlideDef | undefined;
  const max = slide ? maxStepOf(slide, board) : 0;
  const laserLink = useLaserLink(project.id, slide?.id);

  // ---------- navigation ----------
  const to = useCallback((ni: number, ns = 0, back = false) => {
    setIndex(ni);
    setStep(ns);
    setNav({ at: Date.now(), back });
    setSel([]);
    setDraft(null);
    setTargeting(false);
  }, []);
  const next = () => {
    if (step < max) { setStep(step + 1); setNav({ at: Date.now(), back: false }); }
    else if (i < slides.length - 1) to(i + 1, 0);
  };
  const prev = () => {
    if (step > 0) { setStep(step - 1); setNav({ at: 0, back: true }); }
    else if (i > 0) to(i - 1, maxStepOf(slides[i - 1], board), true);
  };
  const goto = (ni: number, ns?: number) => {
    const t = Math.max(0, Math.min(slides.length - 1, ni));
    to(t, ns == null ? 0 : Math.max(0, Math.min(ns, maxStepOf(slides[t], board))), ns != null);
  };

  useEffect(() => { go(grid ? `#/p/${project.id}/grid` : `#/p/${project.id}/${i + 1}`); }, [i, grid, project.id]);
  // follow the hash only when it really changes (typed URL, remote `open`), never from the props:
  // a hot reload re-runs every effect, and stale props used to send the deck back to slide 1
  const gotoRef = useRef(goto);
  gotoRef.current = goto;
  useEffect(() => {
    const f = () => {
      const m = location.hash.match(/^#\/p\/[^/]+\/(\d+|grid)/);
      if (!m) return;
      if (m[1] === 'grid') return setGrid(true);
      setGrid(false);
      gotoRef.current(Number(m[1]) - 1);
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);

  // ---------- board actions ----------
  const clearDrawings = (all: boolean) => {
    if (!slide) return;
    api.commit((b) => (all ? Object.keys(b.slides) : [slide.id]).reduce((acc, id) => setEls(acc, id, () => []), b));
  };
  const addStep = () => {
    if (!slide) return;
    api.commit((b) => setSlideSteps(b, slide.id, max + 1));
    setStep(max + 1);
    setNav({ at: 0, back: false });
  };
  const removeStep = () => {
    if (!slide || step !== max || max <= (slide.steps ?? 0) || elsOf(api.get(), slide.id).some((e) => e.step === max)) return;
    api.commit((b) => setSlideSteps(b, slide.id, max - 1));
    setStep(max - 1);
  };
  const insertBlank = (afterIndex: number) => {
    const after = slides[afterIndex]?.id ?? '__start';
    api.commit((b) => ({ ...b, inserted: [...b.inserted, { id: 'libre-' + uid(), after }] }));
    to(afterIndex + 1, 0);
    setGrid(false);
  };
  const removeBlank = (id: string) => {
    api.commit((b) => {
      const gone = b.inserted.find((x) => x.id === id);
      const { [id]: _, ...rest } = b.slides;
      return { ...b, slides: rest, inserted: b.inserted.filter((x) => x.id !== id).map((x) => (x.after === id ? { ...x, after: gone?.after ?? '__start' } : x)) };
    });
  };
  const setStyle = (p: Partial<DrawStyle>) => {
    setStyleState((s) => ({ ...s, ...p }));
    if (sel.length && slide) {
      api.commit((b) => setEls(b, slide.id, (els) => els.map((e) => {
        if (!sel.includes(e.id)) return e;
        const q = { ...e, ...p };
        if (e.type === 'text' && p.size) q.size = { 4: 36, 7: 56, 12: 88 }[p.size] ?? e.size;
        return q;
      })));
    }
  };
  const pickTool = (t: Tool) => { setTool(t); if (t !== 'select') setSel([]); flashBar(); };

  // ---------- present / fullscreen ----------
  const fullscreen = (on: boolean) => {
    if (on && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
  // presenting fills the page (slide only, no chrome) without the browser's fullscreen; `native` adds it
  const present = (on: boolean, native = false) => {
    setPresenting(on);
    setGrid(false);
    if (on && native) fullscreen(true);
    if (!on) fullscreen(false);
  };
  useEffect(() => {
    const f = (e: PointerEvent) => setEdge(e.clientX < 64 && e.buttons === 0);
    const leave = () => setEdge(false);
    window.addEventListener('pointermove', f);
    document.addEventListener('pointerleave', leave);
    return () => { window.removeEventListener('pointermove', f); document.removeEventListener('pointerleave', leave); };
  }, []);
  const flashT = useRef(0);
  const flashBar = () => { setFlash(true); clearTimeout(flashT.current); flashT.current = window.setTimeout(() => setFlash(false), 1200); };
  const barOpen = edge || overBar || flash;

  // ---------- keyboard ----------
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if (e.defaultPrevented || (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')) return;
    const k = e.key, mod = e.metaKey || e.ctrlKey;
    const done = () => e.preventDefault();
    if (mod && k.toLowerCase() === 'z') { done(); return e.shiftKey ? api.redo() : api.undo(); }
    if (mod && k.toLowerCase() === 'y') { done(); return api.redo(); }
    if (mod) return;
    if (k === '?') { done(); return setHelp((h) => !h); }
    if (k === 'Escape') {
      if (help) return setHelp(false);
      if (targeting) return setTargeting(false);
      if (tool !== 'select') return pickTool('select');
      if (grid) return setGrid(false);
      if (presenting) return present(false);
      return;
    }
    if (help) return; // the shortcuts dialog is modal: nothing behind it moves
    if (k === ' ' && (e.target as HTMLElement)?.closest?.('button, a, [role="button"]')) return; // space activates the focused control
    if (k.toLowerCase() === 'g') { done(); return setGrid((g) => !g); }
    if (grid) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { done(); return next(); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { done(); return prev(); }
    if (k === 'Home') { done(); return goto(0); }
    if (k === 'End') { done(); return goto(slides.length - 1); }
    if (k === '+' || k === '=') { done(); return addStep(); }
    if (k === '-') { done(); return removeStep(); }
    const low = k.toLowerCase();
    if (low === 'p') return present(!presenting);
    if (low === 'f') return present(!presenting);
    if (k === 'N') return openPresenter();
    if (low === 'n') return toggle('notes');
    if (low === 'c') { done(); return toggle('comments'); }
    if (low === 'b') return insertBlank(i);
    const t = TOOLS.find((x) => x.key.toLowerCase() === low);
    if (t) { done(); pickTool(t.id); }
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // ---------- presenter tab (#/notes/<id>): notes and the next slides, on the second screen ----------
  // always a fresh tab (a named target would reuse or replace a page); the views sync over BroadcastChannel, not window.opener
  const openPresenter = () => window.open(`${location.origin}${location.pathname}#/notes/${project.id}`, '_blank', 'noopener');
  const bc = useRef<BroadcastChannel | null>(null);
  const pos = useRef({ i, step });
  pos.current = { i, step };
  const post = () => bc.current?.postMessage({ type: 'state', project: project.id, ...pos.current } satisfies SyncMsg);
  useEffect(() => {
    const c = channel();
    bc.current = c;
    c.onmessage = (e: MessageEvent<SyncMsg>) => {
      const m = e.data;
      if (m.project !== project.id) return;
      if (m.type === 'hello') post();
      if (m.type === 'cmd') remote.current({ cmd: m.cmd, slide: m.slide, step: m.step });
    };
    post();
    return () => c.close();
  }, [project.id]);
  useEffect(post, [i, step]);

  // ---------- remote control (scripts/ctl.mjs, curl, agents) ----------
  const remote = useRef<(c: any) => void>(() => {});
  remote.current = (c) => {
    if (c.cmd === 'next') next();
    else if (c.cmd === 'prev') prev();
    else if (c.cmd === 'addStep') addStep();
    else if (c.cmd === 'goto') { setGrid(false); goto((c.slide ?? 1) - 1, c.step); }
    else if (c.cmd === 'grid') setGrid(c.on ?? !grid);
    else if (c.cmd === 'present') setPresenting(c.on ?? !presenting);
    else if (c.cmd === 'tool' && c.tool) pickTool(c.tool);
  };
  useEffect(() => {
    const h = (e: Event) => remote.current((e as CustomEvent).detail);
    window.addEventListener('pd-control', h);
    return () => window.removeEventListener('pd-control', h);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      fetch('/api/state', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project: project.id, title: project.deck.title, slide: i + 1, slideId: slide?.id, slideTitle: slide?.title, step, steps: max + 1, slides: slides.length, grid, presenting, at: new Date().toISOString() }),
      }).catch(() => {});
    }, 120);
    return () => clearTimeout(t);
  }, [i, step, max, slides.length, grid, presenting]);

  if (!board || !slide) return <div className="app" />;
  const inserted = new Set(board.inserted.map((x) => x.id));
  const chrome = !presenting;
  const unsentCount = slides.reduce((n, s) => n + commentsOf(board, s.id).filter((c) => !c.sent).length, 0);

  return (
    <div data-bg={slide.bg ?? 'paper'} className={`app ${presenting ? 'presenting' : ''} ${theme.className}`} style={theme.style}>
      {chrome && (
        <header className="ui-header">
          <Crumbs number={project.deck.number} title={project.deck.title} />
          <div className="spacer" />
          <IconButton label={grid ? 'Back to the slide (G)' : 'All slides (G)'} active={grid} aria-pressed={grid} onClick={() => setGrid((g) => !g)}><LayoutGrid /></IconButton>
          <IconButton label={`Feedback for Claude (C)${unsentCount ? ` · ${unsentCount} not sent` : ''}`} active={panel === 'comments'} aria-pressed={panel === 'comments'} onClick={() => toggle('comments')}>
            <MessageSquare />{unsentCount ? <span className="ui-badge" aria-hidden>{unsentCount}</span> : null}
          </IconButton>
          <Menu label="More actions">
            <MenuItem icon={<StickyNote />} kbd="N" checked={panel === 'notes'} onSelect={() => toggle('notes')}>Speaker notes</MenuItem>
            <MenuItem icon={<MonitorPlay />} kbd="⇧N" onSelect={openPresenter}>Presenter view</MenuItem>
            <MenuItem icon={<Keyboard />} kbd="?" onSelect={() => setHelp(true)}>Keyboard shortcuts</MenuItem>
            <MenuSeparator />
            <ThemeMenu />
          </Menu>
          <span className="sep-v" />
          <button className="ui-btn primary" onClick={() => present(true)} title="The slide fills the page (P)"><Play />Present</button>
        </header>
      )}

      <main className="deck-body">
      {grid ? (
        <Grid slides={slides} board={board} current={i} inserted={inserted} onOpen={(n) => { setGrid(false); to(n, 0); }} onInsert={insertBlank} onRemove={removeBlank} />
      ) : (
        <div className="deck-main">
          <div className="deck-canvas">
            <Toolbar
              tool={tool} setTool={pickTool} style={style} setStyle={setStyle} step={step} maxStep={max}
              onAddStep={addStep} onUndo={api.undo} onRedo={api.redo} hidden={!barOpen} onHover={setOverBar}
              onExit={presenting ? () => present(false) : undefined} onClear={clearDrawings}
            />
            <div className={`toolbar-hint ${barOpen ? 'off' : ''}`} />
            <div className="deck-frame">
              <Stage>
                {() => (
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={slide.id}
                      style={{ position: 'absolute', inset: 0 }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.18 * (project.deck.tempo ?? 1) } }}
                      exit={{ opacity: 0, transition: { duration: 0.12 * (project.deck.tempo ?? 1) } }}
                    >
                      <Slide slide={slide} step={step} instant={nav.back && step === max} tempo={project.deck.tempo} />
                      <Canvas
                        slideId={slide.id} step={step} tool={tool} style={style} api={api} enterAt={nav.at}
                        sel={sel} setSel={setSel} onClickEmpty={presenting ? next : undefined} laserLink={laserLink}
                      />
                      {panel === 'comments' && chrome && (
                        <FeedbackLayer
                          notes={commentsOf(board, slide.id)} targeting={targeting} draft={draft}
                          onDraft={(a) => { setDraft(a); setTargeting(false); }} hl={hl} onHl={setHl}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}
              </Stage>
            </div>
            {chrome && (
              <nav className="pager" aria-label="Slides">
                <IconButton label="Previous (←)" onClick={prev} disabled={i === 0 && step === 0}><ArrowLeft /></IconButton>
                <span className="count" aria-live="polite"><b>{i + 1}</b> / {slides.length}</span>
                {max > 0 && <span className="dots" aria-label={`Step ${step + 1} of ${max + 1}`} role="img">{Array.from({ length: max + 1 }, (_, k) => <i key={k} className={`${k <= step ? 'on' : ''} ${k === step ? 'now' : ''}`} />)}</span>}
                <IconButton label="Next (→ or space)" onClick={next} disabled={i === slides.length - 1 && step === max}><ArrowRight /></IconButton>
              </nav>
            )}
          </div>
          {panel === 'comments' && chrome && (
            <Comments
              projectId={project.id} title={project.deck.title} slides={slides} current={i} step={step} api={api}
              onOpen={(n) => to(n, 0)} onStep={(s) => { setStep(s); setNav({ at: Date.now(), back: false }); }} focusAt={commentsAt}
              targeting={targeting} onTarget={setTargeting} draft={draft} onDraft={setDraft} hl={hl} onHl={setHl}
              onClose={() => { setPanel(null); setTargeting(false); setDraft(null); }}
            />
          )}
          {panel === 'notes' && chrome && (
            <aside className="side notes-side" aria-label="Speaker notes">
              <header className="side-head">
                <h3>Notes</h3>
                <span className="meta">{String(i + 1).padStart(2, '0')}</span>
                <div className="spacer" />
                <IconButton label="Close notes (N)" onClick={() => setPanel(null)}><X /></IconButton>
              </header>
              <div className="side-body">
                <p className="notes-title">{slide.title}</p>
                {slide.notes ? <p className="notes-text">{slide.notes}</p> : <p className="notes-empty">No notes for this slide.</p>}
              </div>
            </aside>
          )}
        </div>
      )}
      </main>
      {presenting && <div className="present-hint">Press <Kbd>Esc</Kbd> to exit</div>}
      {help && <Help onClose={() => setHelp(false)} />}
    </div>
  );
}
