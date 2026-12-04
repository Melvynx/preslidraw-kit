import type { FC } from 'react';

export type SlideDef = {
  id: string; // stable key: annotations in board.json are keyed by it
  title: string; // shown in grid and outline, never on the slide itself
  steps?: number; // number of extra steps after the slide enters (0 = static). Step 0 is the entry.
  notes?: string; // speaker notes (N)
  bg?: 'paper' | 'ink' | 'blue';
  Component: FC;
};

export type Deck = {
  title: string;
  subtitle?: string;
  number?: number;
  folder?: string; // home page groups projects by it (e.g. 'Mes présentations', 'Exemples'); missing = 'Autres'
  tempo?: number; // animation pace: every duration and delay is multiplied by it (default 1; 1.6 = slower, easier to follow)
  theme?: Theme; // custom fonts and palette of this deck (default: system font, white and blue palette)
  slides: SlideDef[];
};

/** Look of one deck: its own fonts (any Google Fonts stylesheet) and palette, applied to the slides, grid, thumbnails and presenter view. */
export type Theme = {
  fonts?: string[]; // stylesheet URLs loaded with the deck, e.g. 'https://fonts.googleapis.com/css2?family=Inter:wght@400..800&display=swap'
  display?: string; // font-family of Big and Title
  displayWeight?: number; // default 800
  displayTracking?: string; // letter-spacing of Big and Title, default '-0.035em'
  text?: string; // font-family of Sub and Small (default: same as display)
  hand?: boolean; // Excalifont everywhere, one weight (the hand-drawn look)
  vars?: Record<string, string>; // palette CSS variables: '--paper', '--sheet', '--ink', '--ink2', '--ink3', '--line', '--dim', '--blue', '--blue2', '--tint'...
};

// ---------- board (drawings saved in projects/<id>/board.json) ----------

export type Tool = 'select' | 'pen' | 'marker' | 'rect' | 'ellipse' | 'arrow' | 'line' | 'text' | 'eraser' | 'laser';

export type El = {
  id: string;
  type: 'pen' | 'marker' | 'rect' | 'ellipse' | 'arrow' | 'line' | 'text';
  color: string;
  size: number; // stroke width, or font size for text
  step: number; // visible from this step of the slide
  seed: number;
  rough?: boolean; // sketchy (roughjs) or clean geometry
  fill?: boolean;
  points?: [number, number, number?][]; // pen/marker/line/arrow, slide space
  x?: number; y?: number; w?: number; h?: number; // rect/ellipse/text
  text?: string;
};

// a review note written in the app for the AI ("sent" once copied with the "Envoyer à Claude" button, "done" once the AI fixed it)
// area: the part of the slide the note is about, in slide px (1920x1080); images: files saved in projects/<id>/feedback/
export type Area = { x: number; y: number; w: number; h: number };
export type Note = { id: string; text: string; step: number; at: string; sent?: boolean; done?: boolean; area?: Area; images?: string[] };

export type SlideBoard = { els: El[]; steps?: number; comments?: Note[] };
export type Board = {
  slides: Record<string, SlideBoard>;
  inserted: { id: string; after: string; title?: string }[]; // blank slides added from the app
};
