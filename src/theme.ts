import { useEffect, type CSSProperties } from 'react';
import type { Theme } from './types';

/** The hand-drawn look (Excalifont on every slide), as a deck theme: `theme: HAND`. */
export const HAND: Theme = { hand: true };

/** className + CSS variables to put on the element that wraps a deck's slides. */
export function themeProps(theme?: Theme): { className: string; style: CSSProperties } {
  if (!theme) return { className: '', style: {} };
  const v: Record<string, string> = { ...theme.vars };
  if (theme.display) v['--slide-font'] = theme.display;
  if (theme.text) v['--text-font'] = theme.text;
  if (theme.displayWeight) v['--display-weight'] = String(theme.displayWeight);
  if (theme.displayTracking) v['--display-tracking'] = theme.displayTracking;
  return { className: theme.hand ? 'font-hand' : '', style: v as CSSProperties };
}

/** Loads the deck fonts once (a <link> per stylesheet, kept in <head>). */
export function useThemeFonts(themes: (Theme | undefined)[]) {
  const urls = themes.flatMap((t) => t?.fonts ?? []);
  useEffect(() => {
    for (const href of urls) {
      if (document.head.querySelector(`link[data-deck-font="${CSS.escape(href)}"]`)) continue;
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      l.dataset.deckFont = href;
      document.head.appendChild(l);
    }
  }, [urls.join('|')]);
}
