import type { SeqStep } from './seqgen.js';

// The rules the Z-16 engine plays a sequence with (core/src/sequencer.rs).

export type SeqDirection = 'Forward' | 'Reverse' | 'Ping-Pong' | 'Random';

/** Weight of a step in its bar: 1 of the bar 5, half bar 4, beats 3, 8ths 2, 16ths 1. */
export function metricWeight(step: number): number {
  const p = step % 16;
  if (p === 0) return 5;
  if (p % 8 === 0) return 4;
  if (p % 4 === 0) return 3;
  return p % 2 === 0 ? 2 : 1;
}

/** Live SEQ DENSITY (0..1): in each bar only the strongest steps play, the pattern doesn't change. */
export function densityKeeps(steps: SeqStep[], idx: number, density: number): boolean {
  if (!steps[idx]?.active || density <= 0.001) return false;
  if (density >= 0.999) return true;
  const bar = Math.floor(idx / 16) * 16;
  const mine = metricWeight(idx);
  let count = 0;
  let stronger = 0;
  for (let i = bar; i < Math.min(bar + 16, steps.length); i++) {
    if (!steps[i].active) continue;
    count++;
    const w = metricWeight(i);
    if (i !== idx && (w > mine || (w === mine && i < idx))) stronger++;
  }
  return stronger < Math.round(density * count);
}

/** Index of the step number `count` since the start. */
export function stepIndex(direction: SeqDirection, count: number, length: number): number {
  if (direction === 'Reverse') return length - 1 - (count % length);
  if (direction === 'Random') return Math.floor(Math.random() * length);
  if (direction === 'Ping-Pong' && length > 1) {
    const p = count % (2 * length - 2);
    return p < length ? p : 2 * length - 2 - p;
  }
  return count % length;
}
