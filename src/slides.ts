import type { Board, Deck, SlideDef } from './types';

export type Project = { id: string; deck: Deck };

const Blank = () => null;

/** Deck slides plus the blank slides inserted from the app (board.inserted), in order. */
export function mergeSlides(deck: Deck, board: Board | null): SlideDef[] {
  const out: SlideDef[] = [];
  const inserted = board?.inserted ?? [];
  const pushAfter = (id: string) => {
    for (const b of inserted.filter((x) => x.after === id)) {
      out.push({ id: b.id, title: b.title ?? 'Blank slide', Component: Blank });
      pushAfter(b.id);
    }
  };
  pushAfter('__start');
  for (const s of deck.slides) {
    out.push(s);
    pushAfter(s.id);
  }
  return out;
}
