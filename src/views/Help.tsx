import { Fragment } from 'react';
import { Kbd, Modal } from '../ui';

// [label, keys]: each key is shown as its own chip
const GROUPS: { title: string; rows: [string, string[]][] }[] = [
  {
    title: 'Navigate',
    rows: [
      ['Next step, then next slide', ['→', 'Space']],
      ['Previous step', ['←']],
      ['First / last slide', ['Home', 'End']],
      ['Grid of all slides', ['G']],
      ['Present (click = next)', ['P', 'F']],
      ['Leave the grid or the presentation', ['Esc']],
    ],
  },
  {
    title: 'Panels',
    rows: [
      ['Speaker notes', ['N']],
      ['Feedback for Claude', ['C']],
      ['Presenter view in a new tab', ['⇧', 'N']],
      ['These shortcuts', ['?']],
    ],
  },
  {
    title: 'Draw',
    rows: [
      ['Select, pen, highlighter', ['V', 'D', 'M']],
      ['Rectangle, ellipse', ['R', 'O']],
      ['Arrow, line, text', ['A', 'L', 'T']],
      ['Eraser, laser', ['E', 'X']],
      ['Write text anywhere', ['Double-click']],
      ['Square, circle, right angle', ['⇧', 'Drag']],
    ],
  },
  {
    title: 'Edit',
    rows: [
      ['Add / remove a step', ['+', '−']],
      ['Blank slide after this one', ['B']],
      ['Undo / redo', ['⌘Z', '⇧⌘Z']],
      ['Delete, duplicate, select all', ['⌫', '⌘D', '⌘A']],
      ['Back to select', ['Esc']],
    ],
  },
];

export function Help({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Keyboard shortcuts" description="Press ? anytime to show them again." onClose={onClose} width={760}>
      <div className="help-groups">
        {GROUPS.map((g) => (
          <section key={g.title} className="help-group">
            <h4>{g.title}</h4>
            {g.rows.map(([label, keys]) => (
              <div key={label} className="help-row">
                <span>{label}</span>
                <span className="keys">{keys.map((k) => <Fragment key={k}><Kbd>{k}</Kbd></Fragment>)}</span>
              </div>
            ))}
          </section>
        ))}
      </div>
    </Modal>
  );
}
