import { useState, type ReactNode } from 'react';
import type { Tool } from '../types';
import type { DrawStyle } from './Canvas';
import { Circle, Crosshair, Eraser, Highlighter, Minimize2, MousePointer2, MoveUpRight, PaintBucket, PenLine, Plus, Redo2, Slash, Spline, Square, Trash2, Type, Undo2 } from 'lucide-react';

export const TOOLS: { id: Tool; key: string; label: string; icon: ReactNode }[] = [
  { id: 'select', key: 'V', label: 'Select', icon: <MousePointer2 /> },
  { id: 'pen', key: 'D', label: 'Pen', icon: <PenLine /> },
  { id: 'marker', key: 'M', label: 'Highlighter', icon: <Highlighter /> },
  { id: 'rect', key: 'R', label: 'Rectangle', icon: <Square /> },
  { id: 'ellipse', key: 'O', label: 'Ellipse', icon: <Circle /> },
  { id: 'arrow', key: 'A', label: 'Arrow', icon: <MoveUpRight /> },
  { id: 'line', key: 'L', label: 'Line', icon: <Slash /> },
  { id: 'text', key: 'T', label: 'Text', icon: <Type /> },
  { id: 'eraser', key: 'E', label: 'Eraser', icon: <Eraser /> },
  { id: 'laser', key: 'X', label: 'Laser', icon: <Crosshair /> },
];

export const COLORS = ['#14161B', '#258EFF', '#E5484D', '#FFFFFF', '#A19F98'];
const COLOR_NAMES: Record<string, string> = { '#14161B': 'Black', '#258EFF': 'Blue', '#E5484D': 'Red', '#FFFFFF': 'White', '#A19F98': 'Gray' };
const SIZE_NAMES = ['Thin', 'Medium', 'Thick'];
export const SIZES = [4, 7, 12];

export function Toolbar({ tool, setTool, style, setStyle, step, maxStep, onAddStep, onUndo, onRedo, hidden, onHover, onExit, onClear }: {
  tool: Tool; setTool: (t: Tool) => void; style: DrawStyle; setStyle: (p: Partial<DrawStyle>) => void;
  step: number; maxStep: number; onAddStep: () => void; onUndo: () => void; onRedo: () => void; hidden?: boolean; onHover?: (on: boolean) => void;
  onExit?: () => void; // shown while presenting: leaves the presentation (and the browser fullscreen)
  onClear?: (all: boolean) => void; // wipes the drawings of this slide, or of every slide
}) {
  const [clearing, setClearing] = useState(false);
  const [sure, setSure] = useState(false); // "all slides" asks a second click, in the menu (window.confirm is blocked in some browsers)
  const closeClear = () => { setClearing(false); setSure(false); };
  const shape = tool === 'rect' || tool === 'ellipse' || tool === 'arrow' || tool === 'line';
  return (
    <div className={`toolbar ${hidden ? 'hidden' : ''}`} role="group" aria-label="Drawing tools" onPointerDown={(e) => e.stopPropagation()} onPointerEnter={() => onHover?.(true)} onPointerLeave={() => { onHover?.(false); closeClear(); }}>
      {TOOLS.map((t) => (
        <button key={t.id} className={`tool ${tool === t.id ? 'on' : ''}`} title={`${t.label} (${t.key})`} aria-label={t.label} aria-keyshortcuts={t.key} aria-pressed={tool === t.id} onClick={() => setTool(t.id)}>
          {t.icon}
          <span className="hint" aria-hidden="true">{t.key}</span>
        </button>
      ))}
      <span className="sep" />
      {COLORS.map((c) => (
        <button key={c} className={`swatch ${style.color === c ? 'on' : ''}`} style={{ background: c }} title={COLOR_NAMES[c] ?? c} aria-label={`Color ${COLOR_NAMES[c] ?? c}`} aria-pressed={style.color === c} onClick={() => setStyle({ color: c })} />
      ))}
      <span className="sep" />
      {SIZES.map((s, k) => (
        <button key={s} className={`size ${style.size === s ? 'on' : ''}`} title={`${SIZE_NAMES[k]} stroke`} aria-label={`${SIZE_NAMES[k]} stroke`} aria-pressed={style.size === s} onClick={() => setStyle({ size: s })}>
          <i style={{ width: 4 + s, height: 4 + s }} />
        </button>
      ))}
      {shape && (
        <>
          <span className="sep" />
          <button className={`tool ${style.rough ? 'on' : ''}`} title="Hand-drawn stroke" aria-label="Hand-drawn stroke" aria-pressed={!!style.rough} onClick={() => setStyle({ rough: !style.rough })}>
            <Spline />
          </button>
          <button className={`tool ${style.fill ? 'on' : ''}`} title="Fill" aria-label="Fill" aria-pressed={!!style.fill} onClick={() => setStyle({ fill: !style.fill })}>
            <PaintBucket />
          </button>
        </>
      )}
      <span className="sep" />
      <div className="stepbadge" role="status" title={`Step ${step + 1} of ${maxStep + 1}: what you draw appears at this step`}>
        <b>{step + 1}</b>/{maxStep + 1}
      </div>
      <button className="tool" title="New step (+)" aria-label="New step" onClick={onAddStep}><Plus /></button>
      <span className="sep" />
      <button className="tool" title="Undo (⌘Z)" aria-label="Undo" onClick={onUndo}><Undo2 /></button>
      <button className="tool" title="Redo (⇧⌘Z)" aria-label="Redo" onClick={onRedo}><Redo2 /></button>
      {onClear && (
        <>
          <button className={`tool wide ${clearing ? 'on' : ''}`} title="Clear drawings" aria-label="Clear drawings" aria-expanded={clearing} onClick={() => (clearing ? closeClear() : setClearing(true))}>
            <Trash2 />
          </button>
          {clearing && (
            <div className="clearmenu ui-popover">
              <button onClick={() => { onClear(false); closeClear(); }}>Clear this slide</button>
              <button className={sure ? 'sure' : ''} onClick={() => { if (!sure) return setSure(true); onClear(true); closeClear(); }}>
                {sure ? 'Click again to clear every slide' : 'Clear all slides'}
              </button>
              <span>⌘Z to undo</span>
            </div>
          )}
        </>
      )}
      {onExit && (
        <>
          <span className="sep" />
          <button className="tool exit" title="Exit presentation (Esc)" aria-label="Exit presentation" onClick={onExit}>
            <Minimize2 />
          </button>
        </>
      )}
    </div>
  );
}
