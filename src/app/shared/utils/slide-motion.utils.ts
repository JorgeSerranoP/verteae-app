/** Horizontal wizard / stepper motion. Forward = next (from the right). */
export type SlideMotion = 'forward' | 'back';

export function slideEnterClass(motion: SlideMotion, reduced = false): string | undefined {
  if (reduced) return undefined;
  return motion === 'forward' ? 'animate-slide-in-right' : 'animate-slide-in-left';
}

export function slideLeaveClass(motion: SlideMotion, reduced = false): string | undefined {
  if (reduced) return undefined;
  return motion === 'forward' ? 'animate-slide-out-left' : 'animate-slide-out-right';
}
