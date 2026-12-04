import { memo } from 'react';
import { motion } from 'motion/react';
import { getStroke } from 'perfect-freehand';
import rough from 'roughjs';
import type { El } from '../types';

const gen = rough.generator();

// perfect-freehand outline -> SVG path
function strokePath(pts: number[][]) {
  if (!pts.length) return '';
  const avg = (a: number, b: number) => (a + b) / 2;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} Q`;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    d += `${x0.toFixed(1)},${y0.toFixed(1)} ${avg(x0, x1).toFixed(1)},${avg(y0, y1).toFixed(1)} `;
  }
  return d + 'Z';
}

export const penOutline = (e: El) =>
  strokePath(
    getStroke((e.points ?? []).map((p) => (p[2] == null ? [p[0], p[1]] : [p[0], p[1], p[2]])), {
      size: e.type === 'marker' ? e.size * 3.2 : e.size,
      thinning: e.type === 'marker' ? 0 : 0.55,
      smoothing: 0.55,
      streamline: 0.45,
      simulatePressure: e.type !== 'marker' && !(e.points ?? []).some((p) => p[2] != null && p[2] !== 0.5),
      last: true,
    }),
  );

const centerline = (pts: El['points'] = []) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

function arrowHead(pts: [number, number, number?][], size: number) {
  const [x1, y1] = pts[pts.length - 1], [x0, y0] = pts[Math.max(0, pts.length - 2)];
  const a = Math.atan2(y1 - y0, x1 - x0), l = 14 + size * 3.2;
  return [
    [x1 - l * Math.cos(a - 0.45), y1 - l * Math.sin(a - 0.45)],
    [x1, y1],
    [x1 - l * Math.cos(a + 0.45), y1 - l * Math.sin(a + 0.45)],
  ] as [number, number][];
}

type P = { d: string; stroke?: string; fill?: string; width?: number };

/** Geometry of a shape as paths (sketchy via roughjs, or clean). */
export function shapePaths(e: El): P[] {
  const o = { seed: e.seed, stroke: e.color, strokeWidth: e.size, roughness: 1.1, bowing: 1, fill: e.fill ? e.color : undefined, fillStyle: 'hachure', hachureGap: e.size * 3.5, fillWeight: e.size * 0.6 };
  const x = Math.min(e.x ?? 0, (e.x ?? 0) + (e.w ?? 0)), y = Math.min(e.y ?? 0, (e.y ?? 0) + (e.h ?? 0));
  const w = Math.abs(e.w ?? 0), h = Math.abs(e.h ?? 0);
  const pts = e.points ?? [];
  if (e.rough) {
    let ds: any[] = [];
    if (e.type === 'rect') ds = [gen.rectangle(x, y, w, h, o)];
    else if (e.type === 'ellipse') ds = [gen.ellipse(x + w / 2, y + h / 2, w, h, o)];
    else if (pts.length >= 2) {
      ds = [gen.line(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], o)];
      if (e.type === 'arrow') ds.push(gen.linearPath(arrowHead([pts[0], pts[pts.length - 1]], e.size), o));
    }
    return ds.flatMap((dr) => gen.toPaths(dr)).map((p) => ({ d: p.d, stroke: p.stroke === 'none' ? undefined : p.stroke, fill: p.fill && p.fill !== 'none' ? p.fill : undefined, width: p.strokeWidth }));
  }
  if (e.type === 'rect') {
    const r = Math.min(18, w / 4, h / 4);
    return [{ d: `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`, stroke: e.color, width: e.size, fill: e.fill ? e.color : undefined }];
  }
  if (e.type === 'ellipse') {
    const rx = w / 2, ry = h / 2, cx = x + rx, cy = y + ry;
    return [{ d: `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy} Z`, stroke: e.color, width: e.size, fill: e.fill ? e.color : undefined }];
  }
  if (pts.length < 2) return [];
  const a = pts[0], b = pts[pts.length - 1];
  const out: P[] = [{ d: `M${a[0]},${a[1]} L${b[0]},${b[1]}`, stroke: e.color, width: e.size }];
  if (e.type === 'arrow') {
    const hd = arrowHead([a, b], e.size);
    out.push({ d: `M${hd[0][0]},${hd[0][1]} L${hd[1][0]},${hd[1][1]} L${hd[2][0]},${hd[2][1]}`, stroke: e.color, width: e.size });
  }
  return out;
}

export const TEXT_LH = 1.15;

/** One board element. `enter` plays its entrance (it just appeared at its step). */
export const ElView = memo(function ElView({ e, enter }: { e: El; enter?: boolean }) {
  const draw = enter ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.55, ease: [0.19, 1, 0.22, 1] as const } } : {};

  if (e.type === 'pen' || e.type === 'marker') {
    const mid = `m-${e.id}`;
    return (
      <g data-id={e.id} className="el" style={e.type === 'marker' ? { mixBlendMode: 'multiply' } : undefined}>
        {enter && (
          <mask id={mid} maskUnits="userSpaceOnUse" x="-200" y="-200" width="2320" height="1480">
            <motion.path d={centerline(e.points)} fill="none" stroke="#fff" strokeWidth={e.size * (e.type === 'marker' ? 4.5 : 2.4)} strokeLinecap="round" strokeLinejoin="round" {...draw} />
          </mask>
        )}
        <path d={penOutline(e)} fill={e.color} opacity={e.type === 'marker' ? 0.38 : 1} mask={enter ? `url(#${mid})` : undefined} />
        {/* fat invisible hit area for select / eraser */}
        <path d={centerline(e.points)} fill="none" stroke="transparent" strokeWidth={Math.max(18, e.size * 3)} strokeLinecap="round" />
      </g>
    );
  }

  if (e.type === 'text') {
    const lines = (e.text ?? '').split('\n');
    return (
      <motion.g data-id={e.id} className="el" {...(enter ? { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, ease: [0.19, 1, 0.22, 1] as const } } : {})}>
        <rect x={e.x} y={e.y} width={e.w ?? 10} height={e.h ?? e.size * TEXT_LH} fill="transparent" />
        <text x={e.x} y={e.y} fill={e.color} fontSize={e.size} fontFamily="Excalifont, 'Comic Sans MS', cursive" style={{ whiteSpace: 'pre' }}>
          {lines.map((l, i) => (
            <tspan key={i} x={e.x} y={(e.y ?? 0) + e.size * (TEXT_LH * i + 0.92)}>{l || ' '}</tspan>
          ))}
        </text>
      </motion.g>
    );
  }

  const paths = shapePaths(e);
  return (
    <g data-id={e.id} className="el">
      {paths.map((p, i) =>
        p.fill && !p.stroke ? (
          <motion.path key={i} d={p.d} fill={p.fill} opacity={0.25} {...(enter ? { initial: { opacity: 0 }, animate: { opacity: 0.25 }, transition: { delay: 0.35, duration: 0.3 } } : {})} />
        ) : (
          <motion.path key={i} d={p.d} fill={p.fill && !e.rough ? p.fill : 'none'} fillOpacity={0.18} stroke={p.stroke ?? e.color} strokeWidth={p.width ?? e.size} strokeLinecap="round" strokeLinejoin="round" {...draw} />
        ),
      )}
      {(e.type === 'line' || e.type === 'arrow') && e.points && e.points.length >= 2 && (
        <path d={centerline([e.points[0], e.points[e.points.length - 1]])} stroke="transparent" strokeWidth={Math.max(20, e.size * 3)} fill="none" />
      )}
      {(e.type === 'rect' || e.type === 'ellipse') && !e.fill && (
        <path d={paths[0]?.d} fill="none" stroke="transparent" strokeWidth={Math.max(20, e.size * 3)} />
      )}
    </g>
  );
});
