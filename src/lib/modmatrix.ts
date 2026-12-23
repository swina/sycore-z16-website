// Modulation Matrix rules of the Z-16 engine (core/src/modulation_matrix.rs), for a few
// sources and destinations: first the cords that move other cords, then the parameters.

export type SourceId = 'Lfo1' | 'Lfo2' | 'Env2' | 'Velocity' | 'ModWheel' | 'MidiA';
export type ParamId = 'FilterCutoff' | 'Pitch' | 'SynthFmAmount' | 'Pan' | 'AmpLevel' | 'Lfo1Rate';
/** A parameter, or the slot number (0-based) of the cord whose amount is moved. */
export type DestId = ParamId | number;

export interface Cord {
  source: SourceId;
  /** -1..1 */
  amount: number;
  dest: DestId;
}
/** Fixed slots, as in the app: removing a cord doesn't renumber the others. */
export type Slots = (Cord | null)[];

/** What a source at 1 with a cord at 100 % adds (semitones, octaves, or the knob's range). */
export const PARAM_RANGE: Record<ParamId, number> = {
  FilterCutoff: 5,
  Pitch: 12,
  SynthFmAmount: 1,
  Pan: 1,
  AmpLevel: 1,
  Lfo1Rate: 2,
};

export interface MatrixResult {
  totals: Record<ParamId, number>;
  /** Amount of every slot after cord-to-cord */
  amounts: number[];
}

export function evaluateMatrix(slots: Slots, sources: Record<SourceId, number>): MatrixResult {
  const amounts = slots.map((c) => c?.amount ?? 0);
  slots.forEach((c, i) => {
    if (c && typeof c.dest === 'number' && c.dest !== i && slots[c.dest]) {
      amounts[c.dest] = Math.max(-1.5, Math.min(1.5, amounts[c.dest] + sources[c.source] * c.amount));
    }
  });
  const totals: Record<ParamId, number> = { FilterCutoff: 0, Pitch: 0, SynthFmAmount: 0, Pan: 0, AmpLevel: 0, Lfo1Rate: 0 };
  slots.forEach((c, i) => {
    if (c && typeof c.dest !== 'number') totals[c.dest] += sources[c.source] * amounts[i] * PARAM_RANGE[c.dest];
  });
  return { totals, amounts };
}

/** Removes a cord and the ones that were moving it. */
export function unpatch(slots: Slots, slot: number): Slots {
  const next = [...slots];
  const queue = [slot];
  while (queue.length) {
    const s = queue.pop()!;
    next[s] = null;
    next.forEach((c, i) => {
      if (c?.dest === s) queue.push(i);
    });
  }
  return next;
}
