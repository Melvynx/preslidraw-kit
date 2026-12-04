import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { SlideDef } from './types';
import { StepProvider } from './kit/step';

/** Fits a fixed 1920x1080 slide into its parent (letterboxed), and exposes the scale to children. */
export function Stage({ children, onScale }: { children: (scale: number) => ReactNode; onScale?: (s: number, ox: number, oy: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ s: 0, x: 0, y: 0 });
  useLayoutEffect(() => {
    const el = ref.current!;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const s = Math.min(r.width / 1920, r.height / 1080);
      const b = { s, x: (r.width - 1920 * s) / 2, y: (r.height - 1080 * s) / 2 };
      setBox(b);
      onScale?.(b.s, b.x, b.y);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="pd-stage-host" style={{ position: 'absolute', inset: 0 }}>
      {box.s > 0 && (
        <div
          className="pd-stage"
          style={{ position: 'absolute', left: box.x, top: box.y, width: 1920 * box.s, height: 1080 * box.s }}
        >
          <div className="pd-slide" style={{ transform: `scale(${box.s})` }}>{children(box.s)}</div>
        </div>
      )}
    </div>
  );
}

/** One slide's content (background + component) at a given step. */
export function SlideView({ slide, step, instant, tempo = 1 }: { slide: SlideDef; step: number; instant?: boolean; tempo?: number }) {
  const C = slide.Component;
  return (
    <>
      <div className={`pd-slide-bg ${slide.bg ?? ''}`} />
      <div className="pd-slide-content">
        <StepProvider step={step} instant={instant} k={tempo}>
          <C />
        </StepProvider>
      </div>
    </>
  );
}
