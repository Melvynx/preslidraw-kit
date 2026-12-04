// The slide kit: everything a deck imports comes from '@kit'.
export * from './components';
export { C, W, H, SPRING, SPRING_FAST, EASE_OUT, OUT } from './tokens';
export { useStep, useVisible, sp } from './step';
export type { SlideDef, Deck, Theme } from '../types';
export { HAND } from '../theme';

import type { Deck } from '../types';
/** Identity helper that types a deck file: `export default deck({...})`. */
export const deck = (d: Deck) => d;
