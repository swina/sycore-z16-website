export interface SeqStep {
  active: boolean;
  notes: number[];
  velocity: number;
  gate: number;
  tie: boolean;
  accent: boolean;
}

export interface SeqStyle {
  density: number;
  octaves: [number, number];
}

export interface SeqOptions {
  style: string;
  key: string;
  scale: string;
  octave: number;
  octaveRange: number;
  /** % of the steps that play */
  density: number;
  numSteps: number;
  rhythmMode: 'weighted' | 'euclid' | 'random';
  euclidRotation: number;
  syncopation: number;
  melodyMode: 'line' | 'classic';
  arpMode: 'up' | 'down' | 'updown' | 'random';
  arpNotes: 'triad' | 'chord7' | 'scale';
  chordsEnabled: boolean;
  chordAlt: boolean;
  maxPolyphony: number;
}

export const SEQ_NOTE_NAMES: string[];
export const SEQ_STYLES: Record<string, SeqStyle>;
export const SEQ_SCALES: Record<string, number[]>;
export const SEQ_BASS_STYLES: string[];
export function seqGeneratePattern(options: SeqOptions): SeqStep[] | null;
