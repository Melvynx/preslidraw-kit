import { Children, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { animate, motion } from 'motion/react';
import { C, EASE_OUT, OUT, SPRING, SPRING_FAST } from './tokens';
import { sp, useVisible } from './step';

type Box = { style?: CSSProperties; className?: string; children?: ReactNode };

// ---------- reveal ----------

export type Fx = 'rise' | 'fade' | 'pop' | 'left' | 'right' | 'down' | 'none';
const FX: Record<Fx, Record<string, number>> = {
  rise: { y: 22 },
  down: { y: -22 },
  left: { x: -30 },
  right: { x: 30 },
  pop: { scale: 0.96 },
  fade: {},
  none: {},
};

/** Shows its children from step `at` (until step `until`). The space is always reserved, so the layout never jumps. */
export function Step({ at = 0, until, fx = 'rise', delay = 0, inline, children, style, className }: Box & {
  at?: number; until?: number; fx?: Fx; delay?: number; inline?: boolean;
}) {
  const { visible, instant, k } = useVisible(at, until);
  const hidden = { opacity: 0, x: 0, y: 0, scale: 1, ...FX[fx] };
  const shown = { opacity: 1, x: 0, y: 0, scale: 1 };
  return (
    <motion.div
      className={className}
      style={{ display: inline ? 'inline-block' : undefined, ...style }}
      initial={instant ? false : hidden}
      animate={visible ? shown : hidden}
      transition={sp(instant ? { duration: 0 } : visible ? { ...SPRING, delay } : OUT, k)}
    >
      {children}
    </motion.div>
  );
}

/** Each child arrives one after the other (gap seconds apart), all from step `at`. */
export function Stagger({ at = 0, gap = 0.05, fx = 'rise', delay = 0, children }: { at?: number; gap?: number; fx?: Fx; delay?: number; children: ReactNode }) {
  return (
    <>
      {Children.toArray(children).map((c, i) => (
        <Step key={i} at={at} fx={fx} delay={delay + i * gap}>
          {c}
        </Step>
      ))}
    </>
  );
}

// ---------- layout ----------

/** Full-slide flex container (1920x1080), centered by default. */
export function Frame({ children, pad = 120, gap = 40, center = true, row, align, justify, style }: Box & {
  pad?: number; gap?: number; center?: boolean; row?: boolean; align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent'];
}) {
  return (
    <div
      style={{
        position: 'absolute', inset: 0, padding: pad, display: 'flex', flexDirection: row ? 'row' : 'column', gap,
        alignItems: align ?? (center ? 'center' : 'flex-start'), justifyContent: justify ?? (center ? 'center' : 'flex-start'),
        textAlign: center && !row ? 'center' : undefined, ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Absolute position in slide pixels. `center` puts the box's center on (x, y). */
export function Abs({ x, y, w, h, center, children, style }: Box & { x: number; y: number; w?: number; h?: number; center?: boolean }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w ?? 'max-content', height: h, transform: center ? 'translate(-50%, -50%)' : undefined, ...style }}>
      {children}
    </div>
  );
}

export const Row = ({ children, gap = 32, align = 'center', justify, wrap, style }: Box & { gap?: number; align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent']; wrap?: boolean }) => (
  <div style={{ display: 'flex', gap, alignItems: align, justifyContent: justify, flexWrap: wrap ? 'wrap' : undefined, ...style }}>{children}</div>
);
export const Col = ({ children, gap = 24, align, justify, style }: Box & { gap?: number; align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent'] }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap, alignItems: align, justifyContent: justify, ...style }}>{children}</div>
);

// ---------- type ----------

/** Big flat headline in the deck font, system 800 or hand-drawn (one to three words). */
export const Big = ({ children, size = 168, color = C.ink, style }: Box & { size?: number; color?: string }) => (
  <div className="pd-display" style={{ fontSize: size, color, ...style }}>{children}</div>
);
export const Title = ({ children, size = 92, color = C.ink, style }: Box & { size?: number; color?: string }) => (
  <div className="pd-display" style={{ fontSize: size, color, ...style }}>{children}</div>
);
export const Sub = ({ children, size = 40, color = C.ink2, style }: Box & { size?: number; color?: string }) => (
  <div className="pd-text" style={{ fontSize: size, color, fontWeight: 500, lineHeight: 1.3, ...style }}>{children}</div>
);
export const Small = ({ children, size = 28, color = C.ink2, style }: Box & { size?: number; color?: string }) => (
  <div className="pd-text" style={{ fontSize: size, color, fontWeight: 600, ...style }}>{children}</div>
);
export const Mono = ({ children, size, color, style }: Box & { size?: number; color?: string }) => (
  <span className="pd-mono" style={{ fontSize: size, color, ...style }}>{children}</span>
);

/** Accent word on the blue block. With `at`, the block wipes in from the left at that step. */
export function Accent({ children, at, color = 'var(--blue)', text = C.white, style }: Box & { at?: number; color?: string; text?: string }) {
  const { visible, instant, k } = useVisible(at ?? 0);
  const on = at == null || visible;
  return (
    <span className="pd-accent" style={{ color: on ? text : 'inherit', transition: instant ? undefined : 'color .2s', ...style }}>
      <motion.span
        className="pd-accent-block"
        style={{ background: color, originX: 0 }}
        initial={instant || at == null ? false : { scaleX: 0 }}
        animate={{ scaleX: on ? 1 : 0 }}
        transition={sp(instant ? { duration: 0 } : { duration: 0.32, ease: EASE_OUT }, k)}
      />
      <span style={{ position: 'relative' }}>{children}</span>
    </span>
  );
}

/** A line drawn through the text at step `at`. */
export function Strike({ children, at = 0, color = C.ink, style }: Box & { at?: number; color?: string }) {
  const { visible, instant, k } = useVisible(at);
  return (
    <span style={{ position: 'relative', display: 'inline-block', ...style }}>
      {children}
      <motion.span
        style={{ position: 'absolute', left: '-4%', right: '-4%', top: '52%', height: '0.09em', background: color, borderRadius: 99, originX: 0 }}
        initial={instant ? false : { scaleX: 0 }}
        animate={{ scaleX: visible ? 1 : 0 }}
        transition={sp(instant ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }, k)}
      />
    </span>
  );
}

// ---------- surfaces ----------

type Tone = 'sheet' | 'ink' | 'blue' | 'tint';
/** Lifted paper card, lit from above (depth first, never flat). */
export const Card = ({ children, tone = 'sheet', pad = 40, radius = 28, w, h, style, className }: Box & { tone?: Tone; pad?: number; radius?: number; w?: number; h?: number }) => (
  <div className={`pd-card pd-card-${tone} ${className ?? ''}`} style={{ padding: pad, borderRadius: radius, width: w, height: h, ...style }}>
    {children}
  </div>
);

export const Chip = ({ children, tone = 'sheet', size = 32, style }: Box & { tone?: Tone; size?: number }) => (
  <div className={`pd-card pd-card-${tone} pd-text`} style={{ padding: `${size * 0.42}px ${size * 0.8}px`, borderRadius: 999, fontSize: size, fontWeight: 700, whiteSpace: 'nowrap', ...style }}>
    {children}
  </div>
);

/** Real logo (public/logos/*.svg), on a lifted white tile by default. */
export const Logo = ({ src, size = 120, tile = true, pad, style }: { src: string; size?: number; tile?: boolean; pad?: number; style?: CSSProperties }) => {
  const url = src.includes('/') ? src : `/logos/${src}.svg`;
  if (!tile) return <img src={url} style={{ width: size, height: size, objectFit: 'contain', ...style }} draggable={false} />;
  const p = pad ?? size * 0.2;
  return (
    <div className="pd-card pd-card-sheet" style={{ width: size, height: size, borderRadius: size * 0.26, padding: p, display: 'grid', placeItems: 'center', ...style }}>
      <img src={url} style={{ width: '100%', height: '100%', objectFit: 'contain' }} draggable={false} />
    </div>
  );
};

// ---------- drawn marks ----------

type Pt = [number, number];
/** Arrow in slide coordinates that draws itself at step `at`. curve bends it (-1..1). */
export function Arrow({ from, to, at = 0, delay = 0, curve = 0, color = C.ink, width = 7, head = true, dashed }: {
  from: Pt; to: Pt; at?: number; delay?: number; curve?: number; color?: string; width?: number; head?: boolean; dashed?: boolean;
}) {
  const { visible, instant, k } = useVisible(at);
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * curve * len * 0.5, cy = my + (dx / len) * curve * len * 0.5;
  const ang = Math.atan2(y2 - cy, x2 - cx), hl = width * 3.6;
  const h1: Pt = [x2 - hl * Math.cos(ang - 0.5), y2 - hl * Math.sin(ang - 0.5)];
  const h2: Pt = [x2 - hl * Math.cos(ang + 0.5), y2 - hl * Math.sin(ang + 0.5)];
  const t = instant ? { duration: 0 } : { duration: 0.4, ease: EASE_OUT, delay: visible ? delay : 0 };
  return (
    <svg className="pd-overlay" viewBox="0 0 1920 1080">
      <motion.path
        d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`}
        fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? `${width * 0.1} ${width * 2.4}` : undefined}
        initial={instant ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: visible ? 1 : 0, opacity: visible ? 1 : 0 }}
        transition={sp(t, k)}
      />
      {head && (
        <motion.path
          d={`M${h1[0]},${h1[1]} L${x2},${y2} L${h2[0]},${h2[1]}`}
          fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
          initial={instant ? false : { opacity: 0 }}
          animate={{ opacity: visible ? 1 : 0 }}
          transition={sp(instant ? { duration: 0 } : { duration: 0.15, delay: visible ? delay + 0.3 : 0 }, k)}
        />
      )}
    </svg>
  );
}

/** Blue lifted disc with a check that traces itself. */
export function Check({ at = 0, delay = 0, size = 72, tone = 'blue' }: { at?: number; delay?: number; size?: number; tone?: 'blue' | 'ink' }) {
  const { visible, instant, k } = useVisible(at);
  return (
    <motion.div
      className={`pd-card pd-card-${tone}`}
      style={{ width: size, height: size, borderRadius: 999, display: 'grid', placeItems: 'center', flex: 'none' }}
      initial={instant ? false : { scale: 0.9, opacity: 0 }}
      animate={{ scale: visible ? 1 : 0.9, opacity: visible ? 1 : 0 }}
      transition={sp(instant ? { duration: 0 } : visible ? { ...SPRING_FAST, delay } : OUT, k)}
    >
      <svg viewBox="0 0 24 24" width={size * 0.56} height={size * 0.56}>
        <motion.path
          d="M5 12.5l4.2 4.2L19 7"
          fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"
          initial={instant ? false : { pathLength: 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={sp(instant ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT, delay: visible ? delay + 0.08 : 0 }, k)}
        />
      </svg>
    </motion.div>
  );
}

/** Ink disc with a cross that traces itself. */
export function Cross({ at = 0, delay = 0, size = 72 }: { at?: number; delay?: number; size?: number }) {
  const { visible, instant, k } = useVisible(at);
  const t = (d: number) => (instant ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT, delay: visible ? delay + d * 0.5 : 0 });
  return (
    <motion.div
      className="pd-card pd-card-ink"
      style={{ width: size, height: size, borderRadius: 999, display: 'grid', placeItems: 'center', flex: 'none' }}
      initial={instant ? false : { scale: 0.9, opacity: 0 }}
      animate={{ scale: visible ? 1 : 0.9, opacity: visible ? 1 : 0 }}
      transition={sp(instant ? { duration: 0 } : visible ? { ...SPRING_FAST, delay } : OUT, k)}
    >
      <svg viewBox="0 0 24 24" width={size * 0.5} height={size * 0.5}>
        <motion.path d="M6 6l12 12" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" initial={instant ? false : { pathLength: 0 }} animate={{ pathLength: visible ? 1 : 0 }} transition={sp(t(0.2), k)} />
        <motion.path d="M18 6L6 18" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" initial={instant ? false : { pathLength: 0 }} animate={{ pathLength: visible ? 1 : 0 }} transition={sp(t(0.35), k)} />
      </svg>
    </motion.div>
  );
}

// ---------- live values ----------

/** Number that counts up at step `at`. Flat display font, prefix and suffix in the accent. */
export function Counter({ to, from = 0, at = 0, delay = 0, duration = 0.8, decimals = 0, prefix, suffix, size = 220, color = C.ink, accent = 'var(--blue)', sep = ' ' }: {
  to: number; from?: number; at?: number; delay?: number; duration?: number; decimals?: number; prefix?: string; suffix?: string;
  size?: number; color?: string; accent?: string; sep?: string;
}) {
  const { visible, instant, k } = useVisible(at);
  const [v, setV] = useState(instant && visible ? to : from);
  useEffect(() => {
    if (instant) return setV(visible ? to : from);
    const c = animate(from, visible ? to : from, sp({ duration: visible ? duration : 0, ease: EASE_OUT, delay: visible ? delay : 0, onUpdate: setV }, k));
    return () => c.stop();
  }, [visible, instant, to, from]);
  const txt = v.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return (
    <div className="pd-display" style={{ fontSize: size, color, fontVariantNumeric: 'tabular-nums', lineHeight: 0.9 }}>
      {prefix && <span style={{ color: accent }}>{prefix}</span>}
      {txt}
      {suffix && <span style={{ color: accent }}>{suffix}</span>}
    </div>
  );
}

/** Text typed character by character from step `at`. The rest of the line is reserved, so nothing reflows. */
export function Typed({ text, at = 0, delay = 0, speed = 38, caret = true }: { text: string; at?: number; delay?: number; speed?: number; caret?: boolean }) {
  const { visible, instant, k } = useVisible(at);
  const [n, setN] = useState(instant && visible ? text.length : 0);
  useEffect(() => {
    if (!visible) return setN(0);
    if (instant) return setN(text.length);
    const t0 = performance.now() + delay * k * 1000;
    let raf = 0;
    const tick = () => {
      const c = Math.floor((Math.max(0, performance.now() - t0) / 1000) * (speed / k));
      setN(Math.min(text.length, c));
      if (c < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, instant, text]);
  return (
    <span>
      {text.slice(0, n)}
      {caret && visible && <span className="pd-caret" />}
      <span style={{ visibility: 'hidden' }}>{text.slice(n)}</span>
    </span>
  );
}

/** Dark terminal card (Claude Code, Codex...). */
export const Terminal = ({ title = 'Terminal', children, w = 1100, size = 34, style }: Box & { title?: string; w?: number; size?: number }) => (
  <div className="pd-card pd-card-ink" style={{ width: w, borderRadius: 26, padding: 0, overflow: 'hidden', textAlign: 'left', ...style }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
      {[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 99, background: 'rgba(255,255,255,.18)' }} />)}
      <span className="pd-text" style={{ marginLeft: 12, fontSize: 22, color: 'rgba(255,255,255,.5)', fontWeight: 600 }}>{title}</span>
    </div>
    <div className="pd-mono" style={{ padding: '32px 36px', fontSize: size, lineHeight: 1.55, color: '#E9E7E1', display: 'flex', flexDirection: 'column', gap: 6 }}>
      {children}
    </div>
  </div>
);

/** Post card from X. */
export const Tweet = ({ name, handle, text, initials, w = 820, style }: { name: string; handle: string; text: ReactNode; initials?: string; w?: number; style?: CSSProperties }) => (
  <div className="pd-card pd-card-sheet" style={{ width: w, borderRadius: 34, padding: '38px 44px', textAlign: 'left', ...style }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <div className="pd-card pd-card-ink pd-display" style={{ width: 84, height: 84, borderRadius: 99, display: 'grid', placeItems: 'center', fontSize: 34, color: '#fff' }}>
        {initials ?? name.split(' ').map((s) => s[0]).join('').slice(0, 2)}
      </div>
      <div style={{ flex: 1 }}>
        <div className="pd-text" style={{ fontSize: 36, fontWeight: 800, color: C.ink }}>{name}</div>
        <div className="pd-text" style={{ fontSize: 28, color: C.ink3, fontWeight: 500 }}>{handle}</div>
      </div>
      <img src="/logos/x.svg" style={{ width: 40, height: 40, opacity: 0.85 }} />
    </div>
    <div className="pd-display" style={{ fontSize: 58, color: C.ink, marginTop: 26, lineHeight: 1.1 }}>{text}</div>
  </div>
);

/** Line chart that draws itself (values are normalised to the box). */
export function LineChart({ values, w = 1100, h = 460, at = 0, delay = 0, color = C.blue, dot = true }: {
  values: number[]; w?: number; h?: number; at?: number; delay?: number; color?: string; dot?: boolean;
}) {
  const { visible, instant, k } = useVisible(at);
  const max = Math.max(...values), min = Math.min(...values), p = 24;
  const pts = values.map((v, i) => [p + (i / (values.length - 1)) * (w - 2 * p), h - p - ((v - min) / (max - min || 1)) * (h - 2 * p)]);
  const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  const t = instant ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT, delay: visible ? delay : 0 };
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={p} x2={w - p} y1={h * k} y2={h * k} stroke={C.dim} strokeWidth={2} strokeDasharray="2 10" strokeLinecap="round" />)}
      <motion.path d={`${d} L${last[0]},${h - p} L${p},${h - p} Z`} fill={C.tint} initial={instant ? false : { opacity: 0 }} animate={{ opacity: visible ? 1 : 0 }} transition={sp({ ...t, duration: instant ? 0 : 0.4, delay: visible && !instant ? delay + 0.5 : 0 }, k)} />
      <motion.path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" initial={instant ? false : { pathLength: 0 }} animate={{ pathLength: visible ? 1 : 0 }} transition={sp(t, k)} />
      {dot && (
        <motion.circle cx={last[0]} cy={last[1]} r={16} fill={color} stroke="#fff" strokeWidth={6} initial={instant ? false : { scale: 0 }} animate={{ scale: visible ? 1 : 0 }} transition={sp(instant ? { duration: 0 } : { ...SPRING_FAST, delay: visible ? delay + 0.8 : 0 }, k)} />
      )}
    </svg>
  );
}

/** Image from public/ or the project's folder (import it in the deck). */
export const Img = ({ src, w, h, radius = 24, card = true, style }: { src: string; w?: number; h?: number; radius?: number; card?: boolean; style?: CSSProperties }) => (
  <div className={card ? 'pd-card pd-card-sheet' : undefined} style={{ padding: card ? 10 : 0, borderRadius: radius + (card ? 10 : 0), width: w, ...style }}>
    <img src={src} style={{ width: '100%', height: h, objectFit: 'cover', borderRadius: radius, display: 'block' }} draggable={false} />
  </div>
);
