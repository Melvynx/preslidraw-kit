import { createContext, useContext, type ReactNode } from 'react';

// step = the current animation step of the slide (0 = slide just entered).
// instant = render the final state with no animation (grid thumbnails, home covers).
// k = the deck's tempo: every duration and delay is multiplied by it (1 = default, 1.6 = slower, easier to follow on video).
export type StepState = { step: number; instant: boolean; k: number };
const Ctx = createContext<StepState>({ step: 0, instant: false, k: 1 });

export const StepProvider = ({ step, instant = false, k = 1, children }: { step: number; instant?: boolean; k?: number; children: ReactNode }) => (
  <Ctx.Provider value={{ step, instant, k }}>{children}</Ctx.Provider>
);

export const useStep = () => useContext(Ctx);

// visible from step `at` (inclusive) until step `until` (exclusive)
export function useVisible(at = 0, until?: number) {
  const { step, instant, k } = useStep();
  return { visible: step >= at && (until == null || step < until), instant, step, k };
}

/** Scales a transition's duration and delay by the deck tempo. */
export const sp = <T extends { duration?: number; delay?: number }>(t: T, k: number): T =>
  k === 1 ? t : { ...t, ...(t.duration != null && { duration: t.duration * k }), ...(t.delay != null && { delay: t.delay * k }) };
