import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { mergeSlides, type Project } from '../slides';
import type { Board } from '../types';
import { Stage, SlideView } from '../Stage';
import { BoardStatic } from '../board/Canvas';
import { elsOf } from '../board/useBoard';
import { Thumb, maxStepOf } from './Grid';
import { themeProps, useThemeFonts } from '../theme';
import { ArrowLeft, ArrowRight, Download, LayoutGrid, Maximize2, RectangleHorizontal } from 'lucide-react';
import { IconButton, Kbd, ThemeToggle } from '../ui';
import { Crumbs } from './Crumbs';

const Slide = memo(SlideView);
const EMPTY: Board = { slides: {}, inserted: [] };

/**
 * Read-only deck, as a visitor of a share link (/s/<token>) sees it: slides, steps, hand drawings, grid, fullscreen.
 * No drawing tools, no feedback, no notes, no presenter view, no link to the other projects, and it never writes.
 */
export function Viewer({ project }: { project: Project }) {
  const { id, deck } = project;
  const [board, setBoard] = useState<Board | null>(null);
  const theme = themeProps(deck.theme);
  useThemeFonts([deck.theme]);
  const slides = useMemo(() => mergeSlides(deck, board), [deck, board]);
  const [index, setIndex] = useState(() => Math.max(0, Number(location.hash.match(/^#\/view\/[^/]+\/(\d+)/)?.[1] ?? 1) - 1));
  const [step, setStep] = useState(0);
  const [nav, setNav] = useState({ at: 0, back: false });
  const [grid, setGrid] = useState(false);
  const [full, setFull] = useState(false);
  const [printing, setPrinting] = useState(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  // the worker serves this board without its feedback comments
  useEffect(() => {
    fetch(`/api/projects/${id}/board`)
      .then((r) => (r.ok ? r.json() : EMPTY))
      .catch(() => EMPTY)
      .then((b) => setBoard({ slides: b?.slides ?? {}, inserted: b?.inserted ?? [] }));
  }, [id]);

  useEffect(() => { document.title = deck.title; }, [deck.title]);

  const i = Math.min(index, slides.length - 1);
  const slide = slides[i];
  const max = slide ? maxStepOf(slide, board) : 0;

  useEffect(() => { history.replaceState(null, '', `#/view/${id}/${i + 1}`); }, [i, id]);

  const to = (ni: number, ns = 0, back = false) => { setIndex(ni); setStep(ns); setNav({ at: Date.now(), back }); };
  const next = () => {
    if (step < max) { setStep(step + 1); setNav({ at: Date.now(), back: false }); }
    else if (i < slides.length - 1) to(i + 1, 0);
  };
  const prev = () => {
    if (step > 0) { setStep(step - 1); setNav({ at: 0, back: true }); }
    else if (i > 0) to(i - 1, maxStepOf(slides[i - 1], board), true);
  };

  // fullscreen: the slide fills the page, plus the browser's fullscreen where it exists (not on iPhone)
  const fullscreen = (on: boolean) => {
    setFull(on);
    setGrid(false);
    if (on && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
  useEffect(() => {
    const f = () => { if (!document.fullscreenElement) setFull(false); };
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);

  // PDF: render every slide at its final step on its own 1920x1080 page, then let the browser print it ("Save as PDF")
  const downloadPdf = () => { setGrid(false); setPrinting(true); };
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(false);
    window.addEventListener('afterprint', done);
    const t = window.setTimeout(() => window.print(), 600);
    return () => { clearTimeout(t); window.removeEventListener('afterprint', done); };
  }, [printing]);

  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'Escape') { if (grid) setGrid(false); else if (full) fullscreen(false); return; }
    if (k.toLowerCase() === 'g') { e.preventDefault(); return setGrid((g) => !g); }
    if (k.toLowerCase() === 'f') { e.preventDefault(); return fullscreen(!full); }
    if (grid) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); return next(); }
    if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); return prev(); }
    if (k === 'Home') { e.preventDefault(); return to(0); }
    if (k === 'End') { e.preventDefault(); return to(slides.length - 1); }
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // a click advances; a horizontal swipe goes either way (phones)
  const onDown = (e: React.PointerEvent) => { swipe.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : prev();
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) next();
  };

  if (!board || !slide) return <div className="app" />;

  return (
    <>
    <div data-bg={slide.bg ?? 'paper'} className={`app viewer ${full ? 'presenting' : ''} ${theme.className}`} style={theme.style}>
      {!full && (
        <header className="ui-header">
          <Crumbs number={deck.number || undefined} title={deck.title} link={false} />
          <div className="ui-seg" role="group" aria-label="View">
            <button className={!grid ? 'on' : ''} aria-pressed={!grid} onClick={() => setGrid(false)}><RectangleHorizontal />Slides</button>
            <button className={grid ? 'on' : ''} aria-pressed={grid} onClick={() => setGrid(true)} title="All slides (G)"><LayoutGrid />Grid</button>
          </div>
          <span className="sep-v hide-m" />
          <ThemeToggle />
          <button className="ui-btn hide-m" onClick={downloadPdf} title="Download as PDF"><Download />Download PDF</button>
          <button className="ui-btn primary" onClick={() => fullscreen(true)} title="The slide fills the screen (F)"><Maximize2 />Present</button>
        </header>
      )}

      <main className="deck-body">
      {grid ? (
        <div className="grid-wrap">
          <div className="grid">
            {slides.map((s, n) => (
              <button key={s.id} className={`thumb ${n === i ? 'on' : ''}`} onClick={() => { setGrid(false); to(n, 0); }} aria-label={`Slide ${n + 1}: ${s.title}`} aria-current={n === i ? 'true' : undefined}>
                <div className="frame" aria-hidden="true"><Thumb slide={s} board={board} /></div>
                <div className="meta" aria-hidden="true">
                  <span className="num">{String(n + 1).padStart(2, '0')}</span>
                  <span className="ttl" title={s.title}>{s.title}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="deck-main">
          <div className="deck-canvas">
            <div className="deck-frame" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (swipe.current = null)}>
              <Stage>
                {() => (
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={slide.id}
                      style={{ position: 'absolute', inset: 0 }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.18 * (deck.tempo ?? 1) } }}
                      exit={{ opacity: 0, transition: { duration: 0.12 * (deck.tempo ?? 1) } }}
                    >
                      <Slide slide={slide} step={step} instant={nav.back && step === max} tempo={deck.tempo} />
                      <BoardStatic els={elsOf(board, slide.id).filter((e) => e.step <= step)} />
                    </motion.div>
                  </AnimatePresence>
                )}
              </Stage>
            </div>
            {!full && (
              <nav className="pager" aria-label="Slides">
                <IconButton label="Previous (←)" onClick={prev} disabled={i === 0 && step === 0}><ArrowLeft /></IconButton>
                <span className="count"><b>{i + 1}</b> / {slides.length}</span>
                {max > 0 && <span className="dots" role="img" aria-label={`Step ${step + 1} of ${max + 1}`}>{Array.from({ length: max + 1 }, (_, k) => <i key={k} className={`${k <= step ? 'on' : ''} ${k === step ? 'now' : ''}`} />)}</span>}
                <IconButton label="Next (→ or space)" onClick={next} disabled={i === slides.length - 1 && step === max}><ArrowRight /></IconButton>
              </nav>
            )}
          </div>
        </div>
      )}
      </main>
      {full && <div className="present-hint">Press <Kbd>Esc</Kbd> to exit</div>}
    </div>
      {printing && (
        <div className={`print-pages ${theme.className}`} style={theme.style} aria-hidden="true">
          {slides.map((s) => (
            <div key={s.id} className="print-page" data-bg={s.bg ?? 'paper'}>
              <Stage>
                {() => (
                  <>
                    <Slide slide={s} step={maxStepOf(s, board)} instant tempo={deck.tempo} />
                    <BoardStatic els={elsOf(board, s.id)} />
                  </>
                )}
              </Stage>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
