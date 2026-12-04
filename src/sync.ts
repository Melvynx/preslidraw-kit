// Same-browser sync between the deck tab and the presenter tab (#/notes/<id>), e.g. one on each screen.
// Drawings, the laser and the mouse go both ways: what is drawn in the presenter tab shows live on the deck tab.
import { useEffect, useMemo, useRef } from 'react';
import type { Board } from './types';

export type SyncMsg =
  | { type: 'state'; project: string; i: number; step: number }
  | { type: 'hello'; project: string }
  | { type: 'cmd'; project: string; cmd: 'next' | 'prev' | 'goto' | 'addStep'; slide?: number; step?: number }
  | { type: 'board'; project: string; from: string; board: Board }
  | { type: 'laser'; project: string; slide: string; x: number; y: number; start: boolean }
  | { type: 'cursor'; project: string; slide: string; at: [number, number] | null };

export const channel = () => new BroadcastChannel('preslidraw-sync');

/** This tab, so a tab ignores the board it sent itself. */
export const TAB = Math.random().toString(36).slice(2, 10);

type LaserFn = (x: number, y: number, start: boolean) => void;
type CursorFn = (at: [number, number] | null) => void;
export type LaserLink = { send: LaserFn; listen: (fn: LaserFn) => () => void; cursor: CursorFn; onCursor: (fn: CursorFn) => () => void };

/** The laser and the mouse of the other tab on the same slide: `send` / `cursor` from here, `listen` / `onCursor` for what happens there. */
export function useLaserLink(project: string, slide?: string): LaserLink {
  const bc = useRef<BroadcastChannel | null>(null);
  const fns = useRef(new Set<LaserFn>());
  const cursorFns = useRef(new Set<CursorFn>());
  const at = useRef(slide);
  at.current = slide;
  useEffect(() => {
    const c = channel();
    bc.current = c;
    c.onmessage = (e: MessageEvent<SyncMsg>) => {
      const m = e.data;
      if (m.type === 'laser' && m.project === project && m.slide === at.current) fns.current.forEach((f) => f(m.x, m.y, m.start));
      if (m.type === 'cursor' && m.project === project) cursorFns.current.forEach((f) => f(m.slide === at.current ? m.at : null));
    };
    return () => { c.close(); bc.current = null; };
  }, [project]);
  return useMemo(() => ({
    send: (x, y, start) => { if (at.current) bc.current?.postMessage({ type: 'laser', project, slide: at.current, x, y, start } satisfies SyncMsg); },
    listen: (fn) => { fns.current.add(fn); return () => { fns.current.delete(fn); }; },
    cursor: (p) => { if (at.current) bc.current?.postMessage({ type: 'cursor', project, slide: at.current, at: p } satisfies SyncMsg); },
    onCursor: (fn) => { cursorFns.current.add(fn); return () => { cursorFns.current.delete(fn); }; },
  }), [project]);
}

/** Notes in the deck format: a first line for step 0, one « Clic : » line per step, [sources] in brackets. */
export function parseNotes(notes = '') {
  const steps: string[] = [];
  const sources: string[] = [];
  for (const raw of notes.split('\n')) {
    const l = raw.trim();
    if (!l) continue;
    if (l.startsWith('[') && l.endsWith(']')) sources.push(l.slice(1, -1));
    else if (/^clic\s*:/i.test(l)) steps.push(l.replace(/^clic\s*:\s*/i, ''));
    else if (steps.length === 0) steps[0] = steps[0] ? `${steps[0]} ${l}` : l;
    else steps[steps.length - 1] += ` ${l}`;
  }
  // notes that start straight with « Clic : » have no step-0 line
  if (notes.trim() && !/^clic\s*:/i.test(notes.trim())) return { steps, sources };
  return { steps: ['', ...steps], sources };
}
