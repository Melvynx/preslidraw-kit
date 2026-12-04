import { useRef, useState } from 'react';
import type { Area, Note } from '../types';

/** Over the slide while the Feedback panel is open: the numbered areas of the notes, and the drag that draws a new one. */
export function FeedbackLayer({ notes, targeting, draft, onDraft, hl, onHl }: {
  notes: Note[]; targeting: boolean; draft: Area | null; onDraft: (a: Area | null) => void;
  hl: string | null; onHl: (id: string | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ x0: number; y0: number; a: Area } | null>(null);
  const at = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 1920, y: ((e.clientY - r.top) / r.height) * 1080 };
  };
  const clamp = (v: number, m: number) => Math.max(0, Math.min(m, v));
  const box = (x0: number, y0: number, x: number, y: number): Area => {
    const ax = clamp(Math.min(x0, x), 1920), ay = clamp(Math.min(y0, y), 1080);
    return { x: Math.round(ax), y: Math.round(ay), w: Math.round(clamp(Math.max(x0, x), 1920) - ax), h: Math.round(clamp(Math.max(y0, y), 1080) - ay) };
  };
  const areas = notes.filter((n) => n.area);

  return (
    <div
      ref={ref}
      className={`fb-layer ${targeting ? 'targeting' : ''}`}
      onPointerDown={targeting ? (e) => {
        e.stopPropagation();
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        const p = at(e);
        setDrag({ x0: p.x, y0: p.y, a: { x: p.x, y: p.y, w: 0, h: 0 } });
      } : undefined}
      onPointerMove={drag ? (e) => { const p = at(e); setDrag({ ...drag, a: box(drag.x0, drag.y0, p.x, p.y) }); } : undefined}
      onPointerUp={drag ? () => {
        // a simple click marks a point: a small box around it
        const a = drag.a.w < 12 && drag.a.h < 12 ? box(drag.x0 - 60, drag.y0 - 60, drag.x0 + 60, drag.y0 + 60) : drag.a;
        setDrag(null);
        onDraft(a);
      } : undefined}
    >
      {areas.map((n) => (
        <div
          key={n.id}
          className={`fb-area ${n.done ? 'done' : ''} ${hl === n.id ? 'hl' : ''}`}
          style={{ left: n.area!.x, top: n.area!.y, width: n.area!.w, height: n.area!.h }}
          onPointerEnter={() => onHl(n.id)} onPointerLeave={() => onHl(null)}
        >
          <b>{notes.indexOf(n) + 1}</b>
        </div>
      ))}
      {(drag?.a ?? draft) && (
        <div className="fb-area draft" style={{ left: (drag?.a ?? draft)!.x, top: (drag?.a ?? draft)!.y, width: (drag?.a ?? draft)!.w, height: (drag?.a ?? draft)!.h }}>
          <b>{notes.length + 1}</b>
        </div>
      )}
    </div>
  );
}
