// The one place the tempo lives. The layout writes these onto <html> as CSS
// custom properties, so styles and scripts can never disagree.
export const BPM = 100;
export const BEAT = 60_000 / BPM; // 600 ms

/** A number of beats, in milliseconds. */
export const beats = (n: number): number => Math.round(BEAT * n);

export const EASE = {
  ride: 'cubic-bezier(0.65, 0, 0.35, 1)',
  arrive: 'cubic-bezier(0.16, 1, 0.3, 1)',
  depart: 'cubic-bezier(0.5, 0, 0.75, 0)',
  settle: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

/** The same values as an inline style for <html>. */
export const tempoStyle = [
  `--beat:${BEAT}ms`,
  `--ease-ride:${EASE.ride}`,
  `--ease-arrive:${EASE.arrive}`,
  `--ease-depart:${EASE.depart}`,
  `--ease-settle:${EASE.settle}`,
].join(';');
