<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { Maximize2, Play, Square, X } from 'lucide-vue-next';
import { useZ16Store } from '../composables/useZ16Store';
import { evaluateMatrix, unpatch, type Cord, type DestId, type ParamId, type Slots, type SourceId } from '../lib/modmatrix';

const emit = defineEmits<{
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
}>();

const { rackScreen } = useZ16Store();
const screen = computed(() => rackScreen('mod-matrix'));

const MAX_CORDS = 6;
const ROW = 52; // px, rows of the patch bay: the cables are drawn from it

// names and colours of the app's Patch Bay
const sources: { id: SourceId; label: string; group: string; color: string }[] = [
  { id: 'Lfo1', label: 'LFO 1', group: 'LFO', color: '#f59e0b' },
  { id: 'Lfo2', label: 'LFO 2', group: 'Slow LFO', color: '#fde047' },
  { id: 'Env2', label: 'ENV 2', group: 'Envelope', color: '#0ea5e9' },
  { id: 'Velocity', label: 'Velocity', group: 'Performance', color: '#c084fc' },
  { id: 'ModWheel', label: 'Mod Wheel', group: 'Performance', color: '#e879f9' },
  { id: 'MidiA', label: 'MIDI A', group: 'Macro', color: '#10b981' },
];
const params: { id: ParamId; label: string; group: string }[] = [
  { id: 'FilterCutoff', label: 'Filter Cutoff', group: 'Filter' },
  { id: 'Pitch', label: 'Pitch', group: 'Oscillators' },
  { id: 'SynthFmAmount', label: 'FM Amount', group: 'Oscillators' },
  { id: 'Pan', label: 'Pan', group: 'Voice' },
  { id: 'AmpLevel', label: 'Amp Level', group: 'Voice' },
  { id: 'Lfo1Rate', label: 'LFO 1 Rate', group: 'LFO' },
];

interface Patch {
  name: string;
  idea: string;
  cords: Cord[];
  wheel: number;
  macro: number;
  rate: number;
}
const patches: Patch[] = [
  {
    name: 'Vibrato on the Wheel',
    idea: 'Cord 01 sends LFO 1 to pitch, but its amount is zero: Cord 02 opens it with the Mod Wheel. Move the wheel.',
    cords: [
      { source: 'Lfo1', amount: 0, dest: 'Pitch' },
      { source: 'ModWheel', amount: 0.06, dest: 0 },
      { source: 'Env2', amount: 0.4, dest: 'FilterCutoff' },
    ],
    wheel: 50,
    macro: 0,
    rate: 5.2,
  },
  {
    name: 'Touch Opens the Filter',
    idea: 'Velocity doesn’t move the filter: it decides how far the envelope moves it. Soft notes stay dark, hard ones bite.',
    cords: [
      { source: 'Env2', amount: 0.08, dest: 'FilterCutoff' },
      { source: 'Velocity', amount: 0.7, dest: 0 },
      { source: 'Velocity', amount: 0.25, dest: 'AmpLevel' },
    ],
    wheel: 0,
    macro: 0,
    rate: 4,
  },
  {
    name: 'One Macro Wobble',
    idea: 'MIDI A does two jobs at once: it deepens the filter wobble and speeds it up. One knob, from still to wild.',
    cords: [
      { source: 'Lfo1', amount: 0.04, dest: 'FilterCutoff' },
      { source: 'MidiA', amount: 0.4, dest: 0 },
      { source: 'MidiA', amount: 0.8, dest: 'Lfo1Rate' },
    ],
    wheel: 0,
    macro: 65,
    rate: 2,
  },
  {
    name: 'Drifting Bell',
    idea: 'An envelope shapes the FM, while a slow LFO changes how much of it you get and moves the sound in the stereo field.',
    cords: [
      { source: 'Env2', amount: 0.5, dest: 'SynthFmAmount' },
      { source: 'Lfo2', amount: 0.4, dest: 0 },
      { source: 'Lfo2', amount: 0.75, dest: 'Pan' },
      { source: 'Env2', amount: 0.45, dest: 'FilterCutoff' },
    ],
    wheel: 0,
    macro: 0,
    rate: 4,
  },
];

const slots = ref<Slots>([]);
const wheel = ref(0);
const macro = ref(0);
const rate = ref(5);
const patchName = ref('');
const idea = ref('');
const armed = ref<SourceId | null>(null);
const hovered = ref<number | null>(null);
const message = ref('');

function load(p: Patch) {
  slots.value = Array.from({ length: MAX_CORDS }, (_, i) => (p.cords[i] ? { ...p.cords[i] } : null));
  wheel.value = p.wheel;
  macro.value = p.macro;
  rate.value = p.rate;
  patchName.value = p.name;
  idea.value = p.idea;
  armed.value = null;
  message.value = '';
}
load(patches[0]);

const slotCode = (i: number) => `C${String(i + 1).padStart(2, '0')}`;
const sourceOf = (id: SourceId) => sources.find((s) => s.id === id)!;
const paramLabel = (id: ParamId) => params.find((p) => p.id === id)!.label;
const destLabel = (d: DestId) => (typeof d === 'number' ? `${slotCode(d)} Amount` : paramLabel(d));

const cords = computed(() =>
  slots.value.flatMap((cord, slot) => (cord ? [{ slot, cord }] : [])),
);

// Destinations: the parameters, then the cords that act on a parameter
const dests = computed(() => [
  ...params.map((p) => ({ id: p.id as DestId, label: p.label, group: p.group })),
  ...cords.value
    .filter(({ cord }) => typeof cord.dest !== 'number')
    .map(({ slot, cord }) => ({
      id: slot as DestId,
      label: `${slotCode(slot)} Amount`,
      group: `${sourceOf(cord.source).label} → ${destLabel(cord.dest)}`,
    })),
]);

const bayHeight = computed(() => Math.max(sources.length, dests.value.length) * ROW);
const cables = computed(() =>
  cords.value.map(({ slot, cord }) => {
    const y1 = (sources.findIndex((s) => s.id === cord.source) + 0.5) * ROW;
    const y2 = (dests.value.findIndex((d) => d.id === cord.dest) + 0.5) * ROW;
    const sag = 14 + Math.abs(y2 - y1) * 0.12;
    return {
      slot,
      d: `M0 ${y1} C 35 ${y1 + sag}, 65 ${y2 + sag}, 100 ${y2}`,
      color: sourceOf(cord.source).color,
      cordToCord: typeof cord.dest === 'number',
    };
  }),
);

function pickSource(id: SourceId) {
  armed.value = armed.value === id ? null : id;
  message.value = '';
}

function pickDest(dest: DestId) {
  const source = armed.value;
  if (!source) {
    message.value = 'Choose a source on the left first.';
    return;
  }
  const free = slots.value.findIndex((c) => !c);
  if (slots.value.some((c) => c?.source === source && c.dest === dest)) {
    message.value = 'That cord is already there: change its amount below.';
  } else if (free < 0) {
    message.value = `This demo has ${MAX_CORDS} cords; the Z-16 has 24. Remove one to patch another.`;
  } else {
    slots.value[free] = { source, amount: 0.45, dest };
    patchName.value = '';
    idea.value = 'Your own patch. Add a cord to a cord to make it come alive.';
    message.value = '';
  }
  armed.value = null;
}

function remove(slot: number) {
  slots.value = unpatch(slots.value, slot);
  hovered.value = null;
}

// ---------- Live values ----------
const playing = ref(false);
const live = ref(evaluateMatrix(slots.value, { Lfo1: 0, Lfo2: 0, Env2: 0, Velocity: 0, ModWheel: 0, MidiA: 0 }));
const signed = (v: number, digits = 0) => `${v > 0 ? '+' : ''}${v.toFixed(digits)}`;

function liveText(d: DestId): string {
  if (typeof d === 'number') return `${signed(live.value.amounts[d] * 100)} %`;
  const v = live.value.totals[d];
  if (d === 'FilterCutoff' || d === 'Lfo1Rate') return `${signed(v, 1)} oct`;
  if (d === 'Pitch') return `${signed(v, 1)} st`;
  return `${signed(v * 100)} %`;
}

// ---------- Web Audio preview: a synth voice, its parameters set by the matrix ----------
const NOTES = [
  { note: 45, velocity: 1 },
  { note: 57, velocity: 0.35 },
  { note: 52, velocity: 0.75 },
  { note: 60, velocity: 0.45 },
  { note: 48, velocity: 0.95 },
  { note: 55, velocity: 0.3 },
  { note: 52, velocity: 0.65 },
  { note: 64, velocity: 0.85 },
];
const NOTE_SEC = 0.62;

interface Voice {
  carriers: OscillatorNode[];
  modulator: OscillatorNode;
  fm: GainNode;
  filter: BiquadFilterNode;
  env: GainNode;
  level: GainNode;
  pan: StereoPannerNode;
  out: GainNode;
}
let ctx: AudioContext | null = null;
let voice: Voice | null = null;
let timer: number | null = null;
let noteIndex = -1;
let noteStart = 0;
let nextNote = 0;
let phase1 = 0;
let phase2 = 0;
let lastTick = 0;

function buildVoice(c: AudioContext): Voice {
  const v: Voice = {
    carriers: [c.createOscillator(), c.createOscillator()],
    modulator: c.createOscillator(),
    fm: c.createGain(),
    filter: c.createBiquadFilter(),
    env: c.createGain(),
    level: c.createGain(),
    pan: c.createStereoPanner(),
    out: c.createGain(),
  };
  v.carriers[0].type = 'sawtooth';
  v.carriers[1].type = 'triangle';
  v.carriers[0].detune.value = 6;
  v.fm.gain.value = 0;
  v.env.gain.value = 0;
  v.filter.type = 'lowpass';
  v.filter.Q.value = 6;
  v.modulator.connect(v.fm);
  for (const osc of v.carriers) {
    v.fm.connect(osc.frequency);
    osc.connect(v.filter);
    osc.start();
  }
  v.modulator.start();
  v.filter.connect(v.env).connect(v.level).connect(v.pan).connect(v.out).connect(c.destination);
  return v;
}

function tick() {
  if (!ctx || !voice) return;
  const now = ctx.currentTime;
  if (now >= nextNote) {
    noteIndex = (noteIndex + 1) % NOTES.length;
    noteStart = now;
    nextNote = now + NOTE_SEC;
    voice.env.gain.cancelScheduledValues(now);
    voice.env.gain.setTargetAtTime(1, now, 0.006);
    voice.env.gain.setTargetAtTime(0, now + NOTE_SEC * 0.75, 0.07);
  }
  const { note, velocity } = NOTES[noteIndex];
  const dt = now - lastTick;
  lastTick = now;
  // LFO 1 runs at the rate the matrix gave it the moment before, as its own destination
  phase1 += dt * rate.value * Math.pow(2, live.value.totals.Lfo1Rate);
  phase2 += dt * 0.22;
  const t = now - noteStart;
  live.value = evaluateMatrix(slots.value, {
    Lfo1: Math.sin(phase1 * 2 * Math.PI),
    Lfo2: Math.sin(phase2 * 2 * Math.PI),
    Env2: t < 0.02 ? t / 0.02 : 0.15 + 0.85 * Math.exp(-(t - 0.02) / 0.2),
    Velocity: velocity,
    ModWheel: wheel.value / 100,
    MidiA: macro.value / 100,
  });

  const m = live.value.totals;
  const hz = 440 * Math.pow(2, (note + m.Pitch - 69) / 12);
  const smooth = 0.008;
  for (const osc of voice.carriers) osc.frequency.setTargetAtTime(hz, now, smooth);
  voice.modulator.frequency.setTargetAtTime(hz * 3.5, now, smooth);
  voice.fm.gain.setTargetAtTime(Math.max(0, Math.min(1, m.SynthFmAmount)) * hz * 5, now, smooth);
  voice.filter.frequency.setTargetAtTime(Math.max(40, Math.min(15000, 420 * Math.pow(2, m.FilterCutoff))), now, smooth);
  voice.level.gain.setTargetAtTime(Math.max(0, Math.min(1, 0.7 + m.AmpLevel)), now, smooth);
  voice.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, m.Pan)), now, smooth);
}

async function start() {
  playing.value = true;
  if (!ctx) {
    ctx = new AudioContext();
    voice = buildVoice(ctx);
  }
  await ctx.resume();
  if (!playing.value || timer !== null) return;
  const now = ctx.currentTime;
  noteIndex = -1;
  nextNote = now;
  lastTick = now;
  phase1 = phase2 = 0;
  voice!.out.gain.setTargetAtTime(0.16, now, 0.02);
  tick();
  timer = window.setInterval(tick, 15);
}

function stop() {
  playing.value = false;
  if (timer !== null) window.clearInterval(timer);
  timer = null;
  if (ctx && voice) voice.out.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
}

onUnmounted(() => {
  stop();
  ctx?.close().catch(() => {});
});

const features = [
  {
    title: 'Cords that move cords',
    detail:
      'The amount of any cord can be the destination of another. A wheel that brings in vibrato, a velocity that decides the depth of an envelope, a macro that wakes up a whole patch: movement on top of movement.',
  },
  {
    title: '33 sources',
    detail:
      'Velocity, key tracking, Mod Wheel, aftertouch, three envelopes, two LFOs, 16 MIDI macros, and the eight step parameters of the sequencer.',
  },
  {
    title: '74 destinations',
    detail:
      'Filter, morph, pitch, FM, pulse width, slide, sample start, pan, effects, LFO rates and every single stage of the three envelopes, plus the amounts of the 24 cords.',
  },
  {
    title: 'Three ways to see it',
    detail:
      'Patch Bay with cables, Pin Matrix with a pin at every crossing, or the Classic table of 24 rows. Same cords, whichever way you think.',
  },
  {
    title: 'Templates as building blocks',
    detail:
      'Save a modulation idea and add it to any preset: it goes into the free cords, next to what is already there. Stack several to build complex motion quickly.',
  },
  {
    title: '24 cords for each of 16 parts',
    detail:
      'Every part has its own matrix, saved in its preset and calculated separately for every voice: each note of a chord moves on its own.',
  },
];
</script>

<template>
  <section id="mod-matrix" class="border-b border-slate-800/80 bg-[#0A0E16] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="max-w-2xl">
        <p class="font-mono text-xs text-amber-500">Modulation Matrix · 24 Cords per Part</p>
        <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
          Patch anything to anything. Even a cord to a cord.
        </h2>
        <p class="mt-3 text-base text-slate-400">
          This is where a static sound becomes an instrument. Start from one of these ideas, press Play,
          then patch your own: choose a source on the left and a destination on the right.
        </p>
      </div>

      <div class="mt-10 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]">
        <!-- Ideas -->
        <div class="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-[#0D121C] px-4 py-3 sm:px-5">
          <button
            type="button"
            :class="[
              'inline-flex min-h-10 items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold text-slate-950 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500',
              playing ? 'bg-emerald-500 hover:bg-emerald-400' : 'bg-amber-500 hover:bg-amber-400',
            ]"
            @click="playing ? stop() : start()"
          >
            <Square v-if="playing" class="h-3.5 w-3.5 fill-current" />
            <Play v-else class="h-3.5 w-3.5 fill-current" />
            <span>{{ playing ? 'Stop' : 'Play Patch' }}</span>
          </button>
          <button
            v-for="p in patches"
            :key="p.name"
            type="button"
            :aria-pressed="patchName === p.name"
            :class="[
              'min-h-10 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-amber-500',
              patchName === p.name
                ? 'border-amber-500/80 bg-amber-500/10 text-amber-400'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white',
            ]"
            @click="load(p)"
          >
            {{ p.name }}
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Patch bay -->
          <div class="border-b border-slate-800 p-4 sm:p-5 lg:col-span-8 lg:border-b-0 lg:border-r">
            <p class="min-h-10 text-sm leading-relaxed text-slate-300" aria-live="polite">{{ message || idea }}</p>

            <div class="mt-4 grid grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,6fr)]">
              <div>
                <div v-for="s in sources" :key="s.id" class="flex items-center" :style="{ height: `${ROW}px` }">
                  <button
                    type="button"
                    :aria-pressed="armed === s.id"
                    :class="[
                      'flex h-11 w-full items-center justify-between gap-2 rounded-md border px-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-500',
                      armed === s.id ? 'border-white bg-slate-800' : 'border-slate-800 bg-[#0D1119] hover:border-slate-600',
                    ]"
                    @click="pickSource(s.id)"
                  >
                    <span class="min-w-0">
                      <span class="block truncate text-xs font-semibold text-white">{{ s.label }}</span>
                      <span class="hidden truncate text-[11px] text-slate-500 sm:block">{{ s.group }}</span>
                    </span>
                    <span class="h-3 w-3 shrink-0 rounded-full border-2 bg-slate-950" :style="{ borderColor: s.color }" />
                  </button>
                </div>
              </div>

              <svg
                :viewBox="`0 0 100 ${bayHeight}`"
                :style="{ height: `${bayHeight}px` }"
                preserveAspectRatio="none"
                class="block w-full"
                aria-hidden="true"
              >
                <path
                  v-for="c in cables"
                  :key="c.slot"
                  :d="c.d"
                  fill="none"
                  :stroke="c.color"
                  :stroke-width="hovered === c.slot ? 5 : 3"
                  :stroke-opacity="hovered === null || hovered === c.slot ? 0.85 : 0.25"
                  :stroke-dasharray="c.cordToCord ? '7 5' : undefined"
                  stroke-linecap="round"
                  vector-effect="non-scaling-stroke"
                  @mouseenter="hovered = c.slot"
                  @mouseleave="hovered = null"
                />
              </svg>

              <div>
                <div v-for="d in dests" :key="d.id" class="flex items-center" :style="{ height: `${ROW}px` }">
                  <button
                    type="button"
                    :class="[
                      'flex h-11 w-full items-center gap-2 rounded-md border px-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-500',
                      typeof d.id === 'number' ? 'border-dashed bg-[#0D1119]' : 'bg-[#0D1119]',
                      armed ? 'border-amber-500/60 hover:bg-slate-800' : 'border-slate-800 hover:border-slate-600',
                    ]"
                    @click="pickDest(d.id)"
                  >
                    <span class="h-3 w-3 shrink-0 rounded-full border-2 border-slate-400 bg-slate-950" />
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-xs font-semibold text-white">{{ d.label }}</span>
                      <span class="hidden truncate text-[11px] text-slate-500 sm:block">{{ d.group }}</span>
                    </span>
                    <span v-if="playing" class="hidden shrink-0 font-mono text-[11px] tabular-nums text-emerald-400 sm:block">
                      {{ liveText(d.id) }}
                    </span>
                  </button>
                </div>
              </div>
            </div>
            <p class="mt-3 text-xs text-slate-500">Dashed cables move the amount of another cord.</p>
          </div>

          <!-- Cords and controllers -->
          <div class="flex flex-col gap-6 p-4 sm:p-5 lg:col-span-4">
            <div>
              <h3 class="text-sm font-semibold text-white">Cords</h3>
              <p v-if="!cords.length" class="mt-2 text-sm text-slate-400">No cords: patch a source to a destination.</p>
              <ul class="mt-2 divide-y divide-slate-800/80">
                <li
                  v-for="{ slot, cord } in cords"
                  :key="slot"
                  class="py-2.5"
                  @mouseenter="hovered = slot"
                  @mouseleave="hovered = null"
                >
                  <div class="flex items-center gap-2 text-xs">
                    <span class="font-mono text-slate-500">{{ slotCode(slot) }}</span>
                    <span class="min-w-0 flex-1 truncate text-slate-200">
                      {{ sourceOf(cord.source).label }} <span class="text-slate-500">→</span> {{ destLabel(cord.dest) }}
                    </span>
                    <button
                      type="button"
                      class="flex h-7 w-7 items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
                      :aria-label="`Remove ${slotCode(slot)}`"
                      @click="remove(slot)"
                    >
                      <X class="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div class="mt-1 flex items-center gap-3">
                    <input
                      :value="Math.round(cord.amount * 100)"
                      type="range"
                      min="-100"
                      max="100"
                      class="rack-slider min-w-0 flex-1"
                      :aria-label="`${slotCode(slot)} amount`"
                      @input="cord.amount = Number(($event.target as HTMLInputElement).value) / 100"
                    />
                    <span class="w-12 text-right font-mono text-xs tabular-nums text-amber-400">{{ signed(cord.amount * 100) }} %</span>
                  </div>
                </li>
              </ul>
            </div>

            <div class="space-y-3 border-t border-slate-800 pt-5 text-xs text-slate-300">
              <h3 class="text-sm font-semibold text-white">Your hands</h3>
              <label class="flex items-center gap-3">
                <span class="w-20 shrink-0">Mod Wheel</span>
                <input v-model.number="wheel" type="range" min="0" max="100" class="rack-slider emerald-thumb min-w-0 flex-1" />
                <span class="w-12 text-right font-mono tabular-nums text-emerald-400">{{ wheel }} %</span>
              </label>
              <label class="flex items-center gap-3">
                <span class="w-20 shrink-0">MIDI A</span>
                <input v-model.number="macro" type="range" min="0" max="100" class="rack-slider emerald-thumb min-w-0 flex-1" />
                <span class="w-12 text-right font-mono tabular-nums text-emerald-400">{{ macro }} %</span>
              </label>
              <label class="flex items-center gap-3">
                <span class="w-20 shrink-0">LFO 1 rate</span>
                <input v-model.number="rate" type="range" min="0.2" max="10" step="0.1" class="rack-slider emerald-thumb min-w-0 flex-1" />
                <span class="w-12 text-right font-mono tabular-nums text-emerald-400">{{ rate.toFixed(1) }} Hz</span>
              </label>
            </div>
          </div>
        </div>
      </div>
      <p class="mt-3 text-xs text-slate-500">
        The cords are calculated with the rules of the Z-16 engine; the sound is a simple browser preview.
      </p>

      <!-- Features and the real screen -->
      <div class="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <figure class="self-start lg:sticky lg:top-24 lg:col-span-5">
          <button
            type="button"
            class="group relative block w-full overflow-hidden rounded-lg border border-slate-800 bg-[#06090F] focus-visible:outline-2 focus-visible:outline-amber-500"
            aria-label="Inspect the Modulation Matrix screenshot fullscreen"
            @click="emit('inspect-image', { src: screen.image, title: screen.title, alt: screen.alt })"
          >
            <img
              :src="screen.image"
              :alt="screen.alt"
              referrerpolicy="no-referrer"
              loading="lazy"
              class="block w-full transition-transform duration-300 ease-out group-hover:scale-[1.01]"
            />
            <span class="absolute right-3 top-3 rounded border border-slate-700 bg-slate-950/80 p-1.5 text-slate-200" aria-hidden="true">
              <Maximize2 class="h-3.5 w-3.5" />
            </span>
          </button>
          <figcaption class="mt-3 text-xs text-slate-500">The Modulation Matrix in SY.CORE Z-16, Patch Bay view.</figcaption>
        </figure>

        <dl class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:col-span-7">
          <div v-for="f in features" :key="f.title" class="border-t border-slate-800 pt-4">
            <dt class="font-display text-base font-semibold text-white">{{ f.title }}</dt>
            <dd class="mt-1.5 text-sm leading-relaxed text-slate-400">{{ f.detail }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>
