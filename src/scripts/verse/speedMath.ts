/** Frames a second over a list of frame times in milliseconds, and the time that one frame in twenty goes over. */
export function summary(times: readonly number[]): { fps: number; slow: number } {
  if (!times.length) return { fps: 0, slow: 0 };
  const total = times.reduce((sum, t) => sum + t, 0);
  const sorted = [...times].sort((a, b) => a - b);
  return { fps: Math.round((1000 * times.length) / total), slow: Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]) };
}
