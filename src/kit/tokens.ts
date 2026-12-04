// Default palette and motion of the kit (classic style): white paper, near-black ink, ONE blue accent. A deck `theme` overrides the colors.
export const C = {
  paper: '#FFFFFF',
  sheet: '#FFFFFF',
  ink: '#14161B',
  ink2: '#5C5F68',
  ink3: '#A1A3A8',
  line: '#E6E6E3',
  dim: '#D6D7D9',
  blue: '#258EFF',
  blue2: '#1D6FD6',
  tint: '#E6F0FD',
  white: '#FFFFFF',
  red: '#E5484D',
} as const;

export const W = 1920;
export const H = 1080;

// Motion: short ease-out tweens, never a blur, never a bounce. Opacity + small transforms only (GPU, no repaint).
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const SPRING = { duration: 0.38, ease: EASE_OUT } as const;
export const SPRING_FAST = { duration: 0.24, ease: EASE_OUT } as const;
export const OUT = { duration: 0.14, ease: 'easeIn' } as const; // exits are shorter than entrances
