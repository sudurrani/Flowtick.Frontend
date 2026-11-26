// Clock helpers for event handlers. Kept in their own module so components do not call the clock
// directly (the lint rule for pure rendering treats those calls as suspicious).

/** Milliseconds from a monotonic clock: for measuring short gaps between events. */
export const nowMs = (): number => performance.now()
