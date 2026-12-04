import { memo, useEffect, useRef, useState } from 'react';
import type { Board, SlideDef } from '../types';
import { Stage, SlideView } from '../Stage';
import { BoardStatic } from '../board/Canvas';
import { elsOf } from '../board/useBoard';
import { Plus } from 'lucide-react';

export const maxStepOf = (s: SlideDef, board: Board | null) =>
  Math.max(s.steps ?? 0, board?.slides[s.id]?.steps ?? 0, ...(board ? elsOf(board, s.id).map((e) => e.step) : [0]));

/** A slide fully built (last step, no animation) with its drawings: grid cells and project covers. */
export const Thumb = memo(function Thumb({ slide, board }: { slide: SlideDef; board: Board | null }) {
  return (
    <Stage>
      {() => (
        <>
          <SlideView slide={slide} step={maxStepOf(slide, board)} instant />
          {board && <BoardStatic els={elsOf(board, slide.id)} />}
        </>
      )}
    </Stage>
  );
});

export function Grid({ slides, board, current, onOpen, onInsert, onRemove, inserted }: {
  slides: SlideDef[]; board: Board | null; current: number; onOpen: (i: number) => void;
  onInsert: (afterIndex: number) => void; onRemove: (id: string) => void; inserted: Set<string>;
}) {
  const [hi, setHi] = useState(current);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector(`[data-i="${hi}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [hi]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input, textarea') || e.metaKey || e.ctrlKey) return;
      const cols = ref.current ? getComputedStyle(ref.current).gridTemplateColumns.split(' ').length : 4;
      const mv: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
      if (mv[e.key] != null) {
        e.preventDefault(); e.stopPropagation();
        return setHi((h) => Math.max(0, Math.min(slides.length - 1, h + mv[e.key])));
      }
      // a focused button (a thumb, the top bar) handles Enter/space itself; only a bare page opens the highlighted slide
      if ((e.key === 'Enter' || e.key === ' ') && !(e.target as HTMLElement)?.closest?.('button, a')) { e.preventDefault(); e.stopPropagation(); onOpen(hi); }
      if (e.key === '+' || e.key === '=' || e.key.toLowerCase() === 'b') { e.preventDefault(); e.stopPropagation(); onInsert(hi); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [hi, slides.length]);

  return (
    <div className="grid-wrap">
      <div className="grid" ref={ref}>
        {slides.map((s, i) => {
          const steps = maxStepOf(s, board);
          return (
            <div key={s.id} className="grid-cell">
              <button data-i={i} className={`thumb ${i === hi ? 'on' : ''} ${i === current ? 'current' : ''}`} onClick={() => onOpen(i)} onMouseEnter={() => setHi(i)} onFocus={() => setHi(i)} aria-label={`Slide ${i + 1}: ${s.title}${steps > 0 ? `, ${steps + 1} steps` : ''}`} aria-current={i === current ? 'true' : undefined}>
                <div className="frame" aria-hidden="true"><Thumb slide={s} board={board} /></div>
                <div className="meta" aria-hidden="true">
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="ttl" title={s.title}>{s.title}</span>
                  {i === current ? <span className="here">Current</span> : steps > 0 && <span className="tag">{steps + 1} steps</span>}
                </div>
              </button>
              {inserted.has(s.id) && (
                <button className="ui-btn thumb-del" title="Delete this blank slide (⌘Z to undo)" aria-label={`Delete blank slide ${i + 1}`} onClick={() => onRemove(s.id)}>
                  Delete
                </button>
              )}
            </div>
          );
        })}
        <button className="thumb-add" onClick={() => onInsert(slides.length - 1)}><Plus aria-hidden />Blank slide</button>
      </div>
    </div>
  );
}
