/* The Sequence Generator of SY.CORE Z-16, copied as it is from the app (web/index.html):
 * update it from there, so what the site generates is what the app generates. */

export const SEQ_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const seqDefaultStep = () => ({ active: false, notes: [60], velocity: 100, gate: 75, tie: false, accent: false });

export const SEQ_STYLES = {
  House: { density: 0.50, octaves: [3, 4], velMin: 80, velMax: 110, gateMin: 40, gateMax: 70 },
  Techno: { density: 0.65, octaves: [2, 3], velMin: 95, velMax: 127, gateMin: 35, gateMax: 70, accentGrid: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0] },
  HipHop: { density: 0.40, octaves: [2, 4], velMin: 65, velMax: 105, gateMin: 40, gateMax: 80 },
  Acid: { density: 0.75, octaves: [2, 3], velMin: 80, velMax: 127, gateMin: 30, gateMax: 65, slideProbability: 0.25 },
  Funk: { density: 0.50, octaves: [3, 4], velMin: 75, velMax: 120, gateMin: 35, gateMax: 55, accentGrid: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0] },
  Jazz: { density: 0.45, octaves: [3, 5], velMin: 55, velMax: 100, gateMin: 35, gateMax: 90 },
  Ambient: { density: 0.22, octaves: [4, 5], velMin: 35, velMax: 75, gateMin: 75, gateMax: 100 },
  'Drum&Bass': { density: 0.55, octaves: [2, 4], velMin: 85, velMax: 127, gateMin: 30, gateMax: 50 },
  Minimal: { density: 0.28, octaves: [3, 4], velMin: 70, velMax: 95, gateMin: 30, gateMax: 50 },
  Latin: { density: 0.55, octaves: [3, 4], velMin: 75, velMax: 115, gateMin: 30, gateMax: 60, accentGrid: [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0] },
  Industrial: { density: 0.65, octaves: [1, 3], velMin: 100, velMax: 127, gateMin: 38, gateMax: 55 },
  Reggae: { density: 0.40, octaves: [3, 4], velMin: 70, velMax: 105, gateMin: 35, gateMax: 65, accentGrid: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0] },
  Pop: { density: 0.55, octaves: [3, 4], velMin: 80, velMax: 115, gateMin: 45, gateMax: 75, accentGrid: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0] },
  Rock: { density: 0.60, octaves: [2, 4], velMin: 90, velMax: 127, gateMin: 35, gateMax: 65, accentGrid: [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0] },
  Electronic: { density: 0.50, octaves: [3, 4], velMin: 85, velMax: 115, gateMin: 30, gateMax: 60, accentGrid: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0] },
  Trap: { density: 0.35, octaves: [3, 5], velMin: 80, velMax: 120, gateMin: 30, gateMax: 85, accentGrid: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0] },
  EDM: { density: 0.60, octaves: [3, 5], velMin: 90, velMax: 122, gateMin: 40, gateMax: 70, accentGrid: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0] },
  Urban: { density: 0.45, octaves: [3, 4], velMin: 70, velMax: 110, gateMin: 45, gateMax: 85, accentGrid: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0] },
  Arpeggio: { density: 1, octaves: [4, 5], velMin: 90, velMax: 110, gateMin: 60, gateMax: 80 },
  // every step, short notes, a root pedal under a repeated cell (seq-gen/berlin.ts)
  'Berlin School': { density: 1, octaves: [2, 3], velMin: 88, velMax: 102, gateMin: 35, gateMax: 50 },
  // bass lines (seq-gen/bass.ts): chord tones on the strong steps
  'Root-5-Oct': { density: 1, octaves: [2, 2], velMin: 90, velMax: 116, gateMin: 50, gateMax: 70 },
  Offbeat: { density: 1, octaves: [2, 2], velMin: 90, velMax: 116, gateMin: 35, gateMax: 45 },
  'Acid Slide': { density: 1, octaves: [2, 2], velMin: 78, velMax: 127, gateMin: 50, gateMax: 60 },
  Walking: { density: 1, octaves: [2, 2], velMin: 84, velMax: 112, gateMin: 80, gateMax: 90 },
};
export const SEQ_BASS_STYLES = ['Root-5-Oct', 'Offbeat', 'Acid Slide', 'Walking'];
export const SEQ_SCALES = {
  'Major': [0, 2, 4, 5, 7, 9, 11], 'Minor': [0, 2, 3, 5, 7, 8, 10], 'Harmonic Min': [0, 2, 3, 5, 7, 8, 11],
  'Pentatonic Maj': [0, 2, 4, 7, 9], 'Pentatonic Min': [0, 3, 5, 7, 10], 'Blues': [0, 3, 5, 6, 7, 10],
  'Dorian': [0, 2, 3, 5, 7, 9, 10], 'Phrygian': [0, 1, 3, 5, 7, 8, 10], 'Lydian': [0, 2, 4, 6, 7, 9, 11],
  'Mixolydian': [0, 2, 4, 5, 7, 9, 10], 'Locrian': [0, 1, 3, 5, 6, 8, 10], 'Whole Tone': [0, 2, 4, 6, 8, 10],
  'Hungarian Min': [0, 2, 3, 6, 7, 8, 11], 'Chromatic': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};
const SEQ_PROGRESSIONS = {
  House: [[0, 4, 7, 4, 0, 4, 7, 4], [0, 2, 4, 5, 7, 5, 4, 2], [0, 4, 5, 7, 5, 4, 0], [0, 3, 4, 3], [0, 5, 3, 4]],
  Techno: [[0, 2, 4, 5, 7, 5, 4, 2], [0, 7, 0, 7, 0, 7, 0, 7], [0, 3, 7, 10, 7, 3, 0], [0, 6, 5, 6], [0, 3, 0, 3]],
  HipHop: [[0, 3, 5, 6, 5, 3, 0], [0, 2, 3, 5, 7, 5, 3, 2], [0, 3, 5, 7, 8, 7, 5, 3], [0, 3, 4, 0], [1, 4, 0, 4]],
  Acid: [[0, 1, 3, 4, 6, 4, 3, 1], [0, 2, 3, 5, 7, 5, 3, 2], [0, 1, 2, 3, 4, 3, 2, 1], [0, 6, 0, 6], [0, 3, 5, 3]],
  Funk: [[0, 3, 0, 4], [1, 4, 0, 0]], Jazz: [[1, 4, 0, 5], [0, 5, 1, 4]], Ambient: [[0, 2, 3, 2], [0, 1, 3, 0]],
  'Drum&Bass': [[0, 2, 4, 5, 7, 9, 5, 4], [0, 3, 5, 7, 8, 5, 3, 0], [0, 2, 3, 5, 7, 5, 3, 2], [0, 6, 5, 6], [0, 3, 0, 5]],
  Minimal: [[0, 3, 0, 6], [0, 6, 0, 3]], Latin: [[0, 3, 4, 0], [0, 4, 3, 4]],
  Industrial: [[0, 1, 6, 8, 6, 1, 0], [0, 2, 6, 8, 6, 2, 0], [0, 1, 4, 6, 8, 6, 4, 1], [0, 1, 0, 6], [0, 6, 5, 0]],
  Reggae: [[0, 3, 4, 3], [0, 4, 3, 0]], Pop: [[0, 4, 5, 3], [0, 5, 3, 4]], Rock: [[0, 6, 3, 0], [0, 3, 4, 0]],
  Electronic: [[0, 2, 3, 5, 7, 5, 3, 2], [0, 3, 5, 4], [0, 5, 3, 4]], Trap: [[0, 5, 3, 0], [0, 6, 5, 6], [0, 0, 5, 3]],
  EDM: [[0, 4, 5, 3], [5, 3, 0, 4], [0, 5, 3, 4]], Urban: [[0, 3, 4, 3], [1, 4, 0, 5], [0, 5, 1, 4]],
};

function seqMetricWeights(steps, perBar = 16) {
  return Array.from({ length: steps }, (_, i) => {
    const p = i % perBar;
    if (p === 0) return 5;
    if (p % (perBar / 2) === 0) return 4;
    if (p % (perBar / 4) === 0) return 3;
    if (p % (perBar / 8) === 0) return 2;
    return 1;
  });
}
// Bjorklund: pulses spread as evenly as possible over steps
function seqEuclid(steps, pulses) {
  const s = Math.max(1, Math.min(64, Math.round(steps)));
  const p = Math.max(0, Math.min(s, Math.round(pulses)));
  if (p === 0 || p === s) return Array(s).fill(p === s ? 1 : 0);
  let first = Array.from({ length: p }, () => [1]);
  let second = Array.from({ length: s - p }, () => [0]);
  while (second.length > 1) {
    const merged = [];
    const minLen = Math.min(first.length, second.length);
    for (let i = 0; i < minLen; i++) merged.push([...first[i], ...second[i]]);
    if (first.length > minLen) { second = first.slice(minLen); first = merged; }
    else if (second.length > minLen) { second = second.slice(minLen); first = merged; }
    else { first = merged; second = []; }
  }
  return [...first.flat(), ...second.flat()];
}
function seqRotate(pattern, offset) {
  const len = pattern.length;
  if (!len) return pattern;
  const r = ((Math.round(offset) % len) + len) % len;
  return [...pattern.slice(r), ...pattern.slice(0, r)];
}
// Weighted: strong steps first, the style's accents weigh more, syncopation moves weight to weak steps
function seqPickOnsets(steps, count, styleGrid, sync) {
  const n = Math.max(0, Math.round(steps));
  const k = Math.max(0, Math.min(n, Math.round(count)));
  const out = new Set();
  if (!k) return out;
  const sv = Math.max(0, Math.min(100, sync ?? 30)) / 100;
  const raw = seqMetricWeights(n).map((m, i) => m + (styleGrid && styleGrid[i % styleGrid.length] ? 2 : 0));
  const max = Math.max(...raw), min = Math.min(...raw);
  const w = raw.map((v) => Math.exp(1.6 * ((1 - sv) * v + sv * (max + min - v))));
  if (sv < 0.5 && k >= Math.ceil(n / 4)) out.add(0);
  while (out.size < k) {
    let total = 0;
    for (let i = 0; i < n; i++) if (!out.has(i)) total += w[i];
    let r = Math.random() * total;
    let pick = -1;
    for (let i = 0; i < n; i++) {
      if (out.has(i)) continue;
      pick = i;
      r -= w[i];
      if (r <= 0) break;
    }
    out.add(pick);
  }
  return out;
}
function seqEuclidOnsets(steps, pulses, rotation) {
  const out = new Set();
  seqRotate(seqEuclid(steps, pulses), rotation || 0).forEach((v, i) => { if (v) out.add(i); });
  return out;
}
function seqRandomOnsets(steps, count) {
  const idx = Array.from({ length: Math.max(0, Math.round(steps)) }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return new Set(idx.slice(0, Math.max(0, Math.min(idx.length, Math.round(count)))));
}
const seqMotifLength = (steps) => (steps >= 32 ? 16 : steps >= 16 ? 8 : steps);
function seqRepeatOnsets(block, blockLen, steps) {
  const out = new Set();
  for (let start = 0; start < steps; start += blockLen) for (const i of block) if (start + i < steps) out.add(start + i);
  return out;
}
function seqTriadDegrees(scale) {
  const near = (target) => {
    let best = 0;
    for (let i = 0; i < scale.length; i++) if (Math.abs(scale[i] - target) < Math.abs(scale[best] - target)) best = i;
    return best;
  };
  const third = scale.includes(3) ? scale.indexOf(3) : scale.includes(4) ? scale.indexOf(4) : near(4);
  return new Set([0, third, near(7)]);
}
function seqArpDegrees(scale, notes) {
  if (notes === 'scale' || !scale.length) return scale.map((_, i) => i);
  const deg = [...seqTriadDegrees(scale)];
  if (notes === 'chord7') {
    const i = scale.includes(10) ? scale.indexOf(10) : scale.includes(11) ? scale.indexOf(11) : -1;
    if (i >= 0) deg.push(i);
  }
  return [...new Set(deg)].sort((a, b) => a - b);
}
const seqWeightedPick = (items, weights) => {
  let total = 0;
  for (const w of weights) total += w;
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
};
function seqDegreeOf(note, base, scale) {
  const rel = note - base;
  const oct = Math.floor(rel / 12);
  const pc = ((rel % 12) + 12) % 12;
  let d = 0;
  for (let i = 0; i < scale.length; i++) if (scale[i] <= pc) d = i;
  return oct * scale.length + d;
}
// A melodic walk on the scale (mostly steps, leaps filled back, triad on strong steps, ends on the tonic),
// the first block repeated as a motif with the last notes of later blocks varied
function seqMelodyLine(o) {
  const scale = o.scale.length ? o.scale : [0, 2, 4, 5, 7, 9, 11];
  const len = scale.length;
  const lo = Math.max(0, Math.min(8, Math.min(o.octMin, o.octMax)));
  const hi = Math.max(lo, Math.min(8, Math.max(o.octMin, o.octMax)));
  const base = (lo + 1) * 12 + o.keyPc;
  const span = (hi - lo + 1) * len + 1;
  const midi = (d) => base + Math.floor(d / len) * 12 + scale[d % len];
  const center = (span - 1) / 2;
  const bass = hi <= 3;
  const triad = seqTriadDegrees(scale);
  const weights = seqMetricWeights(o.steps);
  const motif = o.motifLen && o.motifLen < o.steps ? o.motifLen : o.steps;
  const all = [...o.onsets].filter((i) => i >= 0 && i < o.steps).sort((a, b) => a - b);
  const out = new Map();
  const home = bass ? 0 : Math.round(center / len) * len;
  const walk = (stepsIn, from, lastLeap, end) => {
    let prev = from;
    let leap = lastLeap;
    stepsIn.forEach((st, k) => {
      const strong = weights[st] >= 3;
      const last = end && k === stepsIn.length - 1;
      const cands = [];
      const ws = [];
      for (let d = 0; d < span; d++) {
        let w = 1;
        if (prev !== null) {
          const iv = d - prev;
          const a = Math.abs(iv);
          if (bass && a === len) w *= 0.5;
          else if (a > 7) continue;
          else w *= a === 0 ? (bass ? 0.6 : 0.3) : a === 1 ? 1 : a === 2 ? 0.7 : a === 3 ? 0.3 : a === 4 ? 0.2 : 0.08;
          if (Math.abs(leap) >= 3 && a > 0) w *= Math.sign(iv) === -Math.sign(leap) ? (a <= 2 ? 3 : 1.5) : 0.3;
        } else {
          w *= Math.exp(-Math.pow((d - home) / 2, 2));
        }
        const c = bass ? Math.min(center, len / 2) : center;
        w *= Math.exp(-Math.pow((d - c) / Math.max(2, span / 2), 2));
        const deg = d % len;
        if (strong) w *= triad.has(deg) ? (bass && deg === 0 ? 5 : 3) : 0.4;
        if (last) w *= deg === 0 ? 15 : triad.has(deg) ? 1.5 : 0.1;
        cands.push(d);
        ws.push(w);
      }
      if (!cands.length) return;
      const d = seqWeightedPick(cands, ws);
      if (prev !== null) leap = d - prev;
      prev = d;
      out.set(st, midi(d));
    });
  };
  walk(all.filter((i) => i < motif), null, 0, motif >= o.steps);
  const blocks = Math.ceil(o.steps / motif);
  for (let b = 1; b < blocks; b++) {
    const off = b * motif;
    const here = all.filter((i) => i >= off && i < off + motif);
    for (const st of here) if (out.has(st - off)) out.set(st, out.get(st - off));
    const varied = b === blocks - 1 || b % 2 === 1;
    if (varied && here.length) {
      const n = Math.min(here.length, here.length > 3 ? 2 : 1);
      const keep = here.slice(0, here.length - n);
      const prevNote = keep.length ? out.get(keep[keep.length - 1]) : undefined;
      const prevDeg = prevNote === undefined ? null : seqDegreeOf(prevNote, base, scale);
      walk(here.slice(here.length - n), prevDeg, 0, b === blocks - 1);
    }
  }
  return out;
}
function seqChordNotes(degree, scale, keyPc, octave, voices) {
  const base = (octave + 1) * 12 + keyPc;
  const len = scale.length;
  const out = [];
  for (let i = 0; i < Math.max(1, Math.min(4, Math.round(voices))); i++) {
    const deg = degree + i * 2;
    out.push(base + scale[deg % len] + Math.floor(deg / len) * 12);
  }
  return out.filter((n) => n >= 0 && n <= 127);
}
// the progression's chords over equal regions of the pattern; Alt: chord and single chord tone in turn
function seqChordSteps(o) {
  const prog = o.progression.length ? o.progression : [0];
  const len = o.scale.length;
  const regLen = Math.max(4, Math.floor(o.steps / Math.max(1, prog.length)));
  const out = new Map();
  let region = -1;
  let k = 0;
  let lastNote = null;
  for (const i of [...o.onsets].filter((i) => i >= 0 && i < o.steps).sort((a, b) => a - b)) {
    const r = Math.floor(i / regLen);
    const change = r !== region;
    if (change) { region = r; k = 0; }
    const degree = ((prog[r % prog.length] % len) + len) % len;
    const chord = seqChordNotes(degree, o.scale, o.keyPc, o.octave, o.voices);
    if (!o.alt || k % 2 === 0) {
      out.set(i, { notes: chord, change });
    } else {
      const tones = seqChordNotes(degree, o.scale, o.keyPc, o.noteOctave, 3);
      const pool = tones.length > 1 && lastNote !== null ? tones.filter((n) => n !== lastNote) : tones;
      const n = pool[Math.floor(Math.random() * pool.length)] ?? tones[0];
      lastNote = n;
      out.set(i, { notes: [n], change });
    }
    k++;
  }
  return out;
}
function seqArpOrder(mode, count, len) {
  const out = [];
  if (mode === 'down') for (let i = 0; i < count; i++) out.push(len - 1 - (i % len));
  else if (mode === 'updown') {
    const cycle = len > 1 ? [...Array(len).keys(), ...Array.from({ length: len - 2 }, (_, i) => len - 2 - i)] : [0];
    for (let i = 0; i < count; i++) out.push(cycle[i % cycle.length]);
  } else if (mode === 'random') for (let i = 0; i < count; i++) out.push(Math.floor(Math.random() * len));
  else for (let i = 0; i < count; i++) out.push(i % len);
  return out;
}

// ---------- Berlin School and bass lines (ported from seq-gen/berlin.ts, bass.ts) ----------
// cells in degrees of a 7-note scale (rescaled for others), pedal = degree 0; 3/5/6/7-step cells
// phase against the 16-step bar
const SEQ_BERLIN_CELLS = [
  [0, 7, 0, 4, 0, 9, 0, 4], [0, 7, 4, 7, 2, 7, 4, 7], [0, 0, 7, 0, 0, 5, 0, 4], [0, 7, 6, 7, 4, 7, 2, 7],
  [0, 4, 7], [0, 7, 4, 9, 7], [0, 2, 4, 7, 4, 2], [0, 7, 0, 4, 7, 9, 4],
];
const seqRescaleDeg = (d, len) => (len === 7 ? d : Math.floor(d / 7) * len + Math.round(((d % 7) * len) / 7));
function seqDegreeNote(d, keyPc, scale, oct) {
  const len = scale.length || 7;
  const o = Math.floor(d / len);
  const i = ((d % len) + len) % len;
  return (oct + 1) * 12 + keyPc + o * 12 + (scale[i] ?? 0);
}
function seqBerlinLine(steps, keyPc, scale, octMin) {
  const len = scale.length || 7;
  const cell = SEQ_BERLIN_CELLS[Math.floor(Math.random() * SEQ_BERLIN_CELLS.length)].map((d) => seqRescaleDeg(d, len));
  const oct = Math.max(0, Math.min(7, octMin));
  return Array.from({ length: steps }, (_, i) => {
    const d = cell[i % cell.length];
    return { note: Math.max(0, Math.min(127, seqDegreeNote(d, keyPc, scale, oct))), pedal: d === 0 };
  });
}
function seqChordDegrees(scale) {
  const idx = (semis, fallback) => {
    for (const x of semis) { const i = scale.indexOf(x); if (i >= 0) return i; }
    return Math.min(fallback, scale.length - 1);
  };
  return { third: idx([3, 4], 2), fifth: idx([7, 6, 8], 4), seventh: idx([10, 11], 6), len: scale.length || 7 };
}
const SEQ_BASS_TEMPLATES = {
  'Root-5-Oct': [
    ['R', null, null, 'O', null, null, 'R', null, 'F', null, null, 'O', null, null, 'R', null],
    ['R', null, 'R', null, 'F', null, 'O', null, 'R', null, 'R', null, 'F', null, 'O', null],
    ['R', null, null, 'R', null, null, 'F', null, 'R', null, null, 'O', null, 'F', null, null],
    ['R', null, 'O', null, 'R', null, 'F', null, 'R', null, 'O', null, 'L', null, 'F', null],
  ],
  Offbeat: [
    [null, null, 'R', null, null, null, 'R', null, null, null, 'R', null, null, null, 'R', null],
    [null, null, 'R', null, null, null, 'R', null, null, null, 'R', null, null, null, 'O', null],
    [null, null, 'R', 'R', null, null, 'R', null, null, null, 'R', 'R', null, null, 'F', null],
  ],
};
// Root-5-Oct: root on the beats, 5th and octave between · Offbeat: every "and", short ·
// Acid Slide: busy 1/16 line with accents and slides · Walking: quarter notes with an approach note
function seqBassLine(style, steps, keyPc, scale, octIn) {
  const { third, fifth, seventh, len } = seqChordDegrees(scale);
  const oct = Math.max(0, Math.min(7, octIn));
  const deg = { R: 0, F: fifth, O: len, T: third, S: seventh, L: fifth - len };
  const noteOf = (d) => Math.max(0, Math.min(127, seqDegreeNote(d, keyPc, scale, oct)));
  const vel = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const rest = () => ({ active: false, note: noteOf(0), velocity: 100, gate: 75, tie: false, accent: false });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const tile = (bar) => { const out = []; while (out.length < steps) out.push(...bar()); return out.slice(0, steps); };
  if (style === 'Walking') {
    return tile(() => {
      const out = Array.from({ length: 16 }, rest);
      const line = [0, pick([third, fifth, len]), pick([fifth, third, seventh]), pick([1, -1, fifth + 1])];
      line.forEach((d, q) => { out[q * 4] = { active: true, note: noteOf(d), velocity: vel(q === 0 ? 100 : 84, q === 0 ? 112 : 98), gate: 85, tie: false, accent: q === 0 }; });
      return out;
    });
  }
  if (style === 'Acid Slide') {
    const pool = [0, 0, 0, len, len, third, fifth, seventh];
    const out = tile(() => Array.from({ length: 16 }, (_, i) => {
      if (i % 4 !== 0 && Math.random() > 0.7) return rest();
      const d = i === 0 ? 0 : pick(pool);
      const accent = i % 4 === 0 ? Math.random() < 0.5 : Math.random() < 0.2;
      return { active: true, note: noteOf(d), velocity: accent ? vel(112, 127) : vel(78, 96), gate: 55, tie: Math.random() < 0.25, accent };
    }));
    out.forEach((x, i) => { if (x.tie && !(out[(i + 1) % out.length] || {}).active) x.tie = false; }); // a slide needs a note after it
    return out;
  }
  const tpl = pick(SEQ_BASS_TEMPLATES[style]);
  const offbeat = style === 'Offbeat';
  return tile(() => tpl.map((t, i) => (t === null
    ? rest()
    : { active: true, note: noteOf(deg[t]), velocity: i % 4 === 0 ? vel(104, 116) : vel(90, 104), gate: offbeat ? 40 : 60, tie: false, accent: !offbeat && i === 0 })));
}

/** CHORDS / ALT for the styles that write a line (Arpeggio, Berlin School, bass lines):
 *  each played note becomes the scale chord stacked in thirds on it (ALT: every other one). */
function seqChordify(steps, keyPc, scale, voices, alt) {
  const len = scale.length;
  const noteOfDeg = (d) => keyPc + scale[((d % len) + len) % len] + Math.floor(d / len) * 12;
  const nv = Math.max(1, Math.min(4, Math.round(voices) || 3));
  let k = 0;
  return steps.map((st) => {
    if (!st.active) return st;
    const turn = k++;
    if (alt && turn % 2 === 1) return st;
    const n = st.notes[0];
    const d = seqDegreeOf(n, keyPc, scale);
    const notes = [];
    for (let i = 0; i < nv; i++) {
      const x = n + (noteOfDeg(d + i * 2) - noteOfDeg(d));
      if (x >= 0 && x <= 127 && !notes.includes(x)) notes.push(x);
    }
    return { ...st, notes: notes.length ? notes : [n] };
  });
}

/** Generate: the settings in, `numSteps` steps out (null when nothing can be made). */
export function seqGeneratePattern(o) {
  const steps = seqGeneratePatternRaw(o);
  if (!steps || !o.chordsEnabled || !SEQ_LINE_STYLES(o.style)) return steps;
  const keyIdx = Math.max(0, SEQ_NOTE_NAMES.indexOf(o.key));
  return seqChordify(steps, keyIdx, SEQ_SCALES[o.scale] ?? SEQ_SCALES.Major, o.maxPolyphony, o.chordAlt);
}
// styles whose generator ignores the chord progression (CHORDS is applied on their line)
const SEQ_LINE_STYLES = (style) => style === 'Arpeggio' || style === 'Berlin School' || SEQ_BASS_STYLES.includes(style);

function seqGeneratePatternRaw(o) {
  const numSteps = o.numSteps;
  const styleCfg = SEQ_STYLES[o.style] ?? SEQ_STYLES.House;
  const keyIdx = Math.max(0, SEQ_NOTE_NAMES.indexOf(o.key));
  const scale = SEQ_SCALES[o.scale] ?? SEQ_SCALES.Major;
  const octMin = Math.max(0, Math.min(8, o.octave));
  const octMax = Math.max(0, Math.min(8, o.octave + (o.octaveRange || 0)));
  const vel = () => styleCfg.velMin + Math.floor(Math.random() * (styleCfg.velMax - styleCfg.velMin + 1));
  const gateOf = () => styleCfg.gateMin + Math.floor(Math.random() * (styleCfg.gateMax - styleCfg.gateMin + 1));
  const mk = (active, notes, velocity, gate, extra = {}) => ({ ...seqDefaultStep(), active, notes, velocity: Math.max(1, Math.min(127, velocity)), gate: Math.max(1, Math.min(100, gate)), ...extra });

  if (o.style === 'Berlin School') {
    return seqBerlinLine(numSteps, keyIdx, scale, octMin).map((b, i) => {
      let v = vel();
      if (i % 4 === 0) v = Math.min(127, v + 14); // downbeats a little harder
      if (b.pedal) v = Math.max(1, v - 6); // the pedal a little softer
      return mk(true, [b.note], v, gateOf());
    });
  }
  if (SEQ_BASS_STYLES.includes(o.style)) {
    return seqBassLine(o.style, numSteps, keyIdx, scale, octMin).map((b) => mk(b.active, [b.note], b.velocity, b.gate, { tie: b.tie, accent: b.accent }));
  }

  if (o.style === 'Arpeggio') {
    const intervals = seqArpDegrees(scale, o.arpNotes).map((d) => scale[d]);
    const all = [];
    for (let oct = octMin; oct <= octMax; oct++) for (const iv of intervals) {
      const n = (oct + 1) * 12 + keyIdx + iv;
      if (n >= 0 && n <= 127) all.push(n);
    }
    if (!all.length) return null;
    return seqArpOrder(o.arpMode, numSteps, all.length).map((ix) => mk(true, [all[ix]], vel(), 75));
  }

  const onsetsFor = (n, count) => (o.rhythmMode === 'euclid'
    ? seqEuclidOnsets(n, count, o.euclidRotation)
    : o.rhythmMode === 'random'
      ? seqRandomOnsets(n, count)
      : seqPickOnsets(n, count, styleCfg.accentGrid, o.syncopation));

  if (o.chordsEnabled) {
    const progs = SEQ_PROGRESSIONS[o.style] ?? [[0, 3, 4, 0]];
    const progression = progs[Math.floor(Math.random() * progs.length)];
    const onsets = onsetsFor(numSteps, Math.round(numSteps * (o.density / 100)));
    const gen = seqChordSteps({
      steps: numSteps, onsets, progression, keyPc: keyIdx, scale, octave: octMin,
      noteOctave: Math.min(octMax, octMin + 1), voices: o.maxPolyphony, alt: o.chordAlt,
    });
    return Array.from({ length: numSteps }, (_, i) => {
      const g = gen.get(i);
      if (!g) return mk(false, [60], 100, 75);
      let v = vel();
      if (g.change) v = Math.floor(v * 1.1);
      return mk(true, g.notes, v, gateOf());
    });
  }

  const numActive = Math.round(numSteps * (o.density / 100));
  const line = o.melodyMode !== 'classic';
  const motifLen = line ? seqMotifLength(numSteps) : numSteps;
  const active = motifLen < numSteps
    ? seqRepeatOnsets(onsetsFor(motifLen, Math.round((numActive * motifLen) / numSteps)), motifLen, numSteps)
    : onsetsFor(numSteps, numActive);
  const lineNotes = line ? seqMelodyLine({ steps: numSteps, onsets: active, keyPc: keyIdx, scale, octMin, octMax, motifLen }) : null;
  return Array.from({ length: numSteps }, (_, i) => {
    const on = active.has(i);
    if (!on) return mk(false, [(octMin + 1) * 12 + keyIdx], 100, 75);
    const accentHit = styleCfg.accentGrid ? Boolean(styleCfg.accentGrid[i % styleCfg.accentGrid.length]) : false;
    let note;
    if (lineNotes && lineNotes.has(i)) note = lineNotes.get(i);
    else {
      const oct = octMin + Math.floor(Math.random() * (octMax - octMin + 1));
      note = (oct + 1) * 12 + keyIdx + scale[Math.floor(Math.random() * scale.length)];
    }
    let v = vel();
    if (accentHit) v = Math.floor(v * 1.15);
    const tie = Boolean(styleCfg.slideProbability && Math.random() < styleCfg.slideProbability);
    return mk(true, [Math.max(0, Math.min(127, note))], v, gateOf(), { tie, accent: accentHit });
  });
}
