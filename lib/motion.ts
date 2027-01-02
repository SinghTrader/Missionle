/** Fast start, long glide. Used for everything that arrives on screen. */
export const GLIDE = [0.16, 1, 0.3, 1] as const;

/** Builds up speed and brakes late, for the ship. */
export const CRUISE = [0.6, 0, 0.42, 1] as const;

export const SETTLE = { type: "spring", visualDuration: 0.42, bounce: 0.16 } as const;

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
