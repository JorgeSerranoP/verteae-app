/** Whether the OS / browser prefers a dark color scheme. */
export function prefersDarkMode(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Whether the OS / browser requests reduced motion (WCAG 2.3.3). */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** App toggle or OS preference — use before starting motion-heavy UI (view transitions, etc.). */
export function shouldReduceMotion(): boolean {
  return document.documentElement.classList.contains('reduce-animations') || prefersReducedMotion();
}
