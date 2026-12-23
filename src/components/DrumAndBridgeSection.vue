<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import {
  Play,
  Square,
  Shuffle,
  Sparkles,
  BookOpen,
  Plug,
  Download,
  Repeat,
  Sliders,
  Maximize2,
} from 'lucide-vue-next';
import KeyboardSplitCard from './KeyboardSplitCard.vue';
import { useZ16Store } from '../composables/useZ16Store';

const { rackScreen } = useZ16Store();

const emit = defineEmits<{
  (e: 'open-drum-spec'): void;
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
}>();

interface DrumTrack {
  id: string;
  label: string;
  note: string;
  length: number;
  muted: boolean;
  steps: number[]; // 0 = off, 1 = normal (vel 96), 2 = accent (vel 127), 3 = ratchet (x2)
}

type DrumStyle = 'Techno' | 'House' | 'Acid' | 'Drum & Bass' | 'Hip Hop' | 'Electro';

const styles: DrumStyle[] = ['Techno', 'House', 'Acid', 'Drum & Bass', 'Hip Hop', 'Electro'];
const banks = ['A', 'B', 'C', 'D'] as const;
type BankKey = (typeof banks)[number];

const bpm = ref<number>(126);
const swing = ref<number>(14);
const selectedStyle = ref<DrumStyle>('Techno');
const activeBank = ref<BankKey>('A');
const pendingBank = ref<BankKey | null>(null);
const fillArmed = ref(false);
const repeaterDiv = ref<1 | 2 | 3>(1);
const isPlaying = ref(false);
const currentStep = ref<number>(-1);
const complexity = ref<'Simple' | 'Complex'>('Complex');

function makeStylePattern(style: DrumStyle, complex: boolean): number[][] {
  // 8 core tracks representing the 11-track Z-16 Drum Machine:
  // 0: Kick, 1: Snare, 2: Clap, 3: Closed HH, 4: Open HH, 5: Rim/Clave, 6: Low Tom, 7: Cowbell
  if (style === 'Techno') {
    return [
      [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, complex ? 1 : 0, 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, complex ? 1 : 0],
      [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
      [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, complex ? 3 : 1],
      [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      [0, 0, 0, complex ? 1 : 0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0, 0, 0, 0, 0, 0, complex ? 2 : 0, 1],
      [0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0, 0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0],
    ];
  }
  if (style === 'House') {
    return [
      [2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0, 1, 0, 0, 0, 0, 0, complex ? 1 : 0],
      [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
      [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
      [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0],
      [0, 0, 0, 1, 0, 0, complex ? 1 : 0, 0, 0, 0, 0, 1, 0, 0, complex ? 1 : 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0, 0, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0],
    ];
  }
  if (style === 'Acid') {
    return [
      [2, 0, 0, 1, 2, 0, 0, 0, 2, 0, 1, 0, 2, 0, 0, 0],
      [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, complex ? 3 : 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0],
      [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1],
      [0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, complex ? 1 : 0, 0, 0, 1, 1],
      [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0],
    ];
  }
  if (style === 'Drum & Bass') {
    return [
      [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 2, 0, 0, complex ? 1 : 0, 0, 1, 0, 0, 2, 0, 0, complex ? 1 : 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      [2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, complex ? 3 : 2, 1],
      [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
      [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ];
  }
  if (style === 'Hip Hop') {
    return [
      [2, 0, 0, 0, 0, 0, 0, 1, 1, 0, 2, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, complex ? 1 : 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      [1, 0, 1, 0, 1, 0, 1, complex ? 3 : 0, 1, 0, 1, 0, 1, 0, 1, 1],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    ];
  }
  // Electro
  return [
    [2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0],
    [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, complex ? 1 : 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, complex ? 3 : 1, 1],
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1],
    [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0],
  ];
}

function createInitialTracks(style: DrumStyle, complex: boolean): DrumTrack[] {
  const matrix = makeStylePattern(style, complex);
  const defs = [
    { id: 'kick', label: 'Kick', note: 'C1' },
    { id: 'snare', label: 'Snare', note: 'D1' },
    { id: 'clap', label: 'Clap', note: 'D#1' },
    { id: 'chh', label: 'Closed HH', note: 'F#1' },
    { id: 'ohh', label: 'Open HH', note: 'A#1' },
    { id: 'rim', label: 'Rim Shot', note: 'C#1' },
    { id: 'tom', label: 'Low Tom', note: 'F1' },
    { id: 'cowbell', label: 'Cowbell', note: 'G#2' },
  ];
  return defs.map((d, i) => ({
    ...d,
    length: 16,
    muted: false,
    steps: [...matrix[i]],
  }));
}

const bankPatterns = ref<Record<BankKey, DrumTrack[]>>({
  A: createInitialTracks('Techno', true),
  B: createInitialTracks('Acid', true),
  C: createInitialTracks('House', true),
  D: createInitialTracks('Drum & Bass', true),
});

const tracks = computed(() => bankPatterns.value[activeBank.value]);

function toggleStep(trackIdx: number, stepIdx: number) {
  const track = tracks.value[trackIdx];
  if (stepIdx >= track.length) return;
  // Cycle: Off -> On -> Accent -> Ratchet -> Off
  track.steps[stepIdx] = (track.steps[stepIdx] + 1) % 4;
}

function cycleTrackLength(trackIdx: number) {
  const lengths = [16, 12, 15, 8];
  const track = tracks.value[trackIdx];
  const idx = lengths.indexOf(track.length);
  track.length = lengths[(idx + 1) % lengths.length];
}

function generateStyle() {
  const fresh = makeStylePattern(selectedStyle.value, complexity.value === 'Complex');
  const styleBpms: Record<DrumStyle, number> = {
    Techno: 130,
    House: 124,
    Acid: 134,
    'Drum & Bass': 170,
    'Hip Hop': 92,
    Electro: 128,
  };
  bpm.value = styleBpms[selectedStyle.value];
  tracks.value.forEach((track, i) => {
    track.length = 16;
    track.steps = [...fresh[i]];
  });
}

// Bjorklund Euclidean pattern generator
function bjorklund(steps: number, pulses: number, rotate: number): number[] {
  const out = new Array<number>(steps).fill(0);
  if (pulses <= 0) return out;
  for (let i = 0; i < steps; i++) {
    if (Math.floor(((i + rotate) * pulses) / steps) !== Math.floor(((i + rotate - 1) * pulses) / steps)) {
      out[i] = i % 4 === 0 ? 2 : 1;
    }
  }
  return out;
}

function generateEuclidean() {
  const pulseChoices = [4, 5, 3, 11, 3, 5, 3, 5];
  tracks.value.forEach((track, i) => {
    const p = Math.max(1, pulseChoices[i] + (Math.random() > 0.5 ? 1 : 0) - (i === 0 ? 0 : 1));
    const rot = i === 0 ? 0 : Math.floor(Math.random() * 7);
    track.length = i === 5 ? 12 : i === 7 ? 15 : 16;
    track.steps = bjorklund(16, Math.min(14, p), rot);
  });
}

function selectBank(bank: BankKey) {
  if (!isPlaying.value) {
    activeBank.value = bank;
    pendingBank.value = null;
  } else if (bank !== activeBank.value) {
    pendingBank.value = bank;
  }
}

// Web Audio Z16 Synth Kit Drum Engine
let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let timerId: number | null = null;
let stepCounter = 0;

function ensureAudio(): AudioContext {
  if (!audioCtx) {
    audioCtx = new window.AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  if (!noiseBuffer) {
    const len = audioCtx.sampleRate * 0.5;
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return audioCtx;
}

function triggerDrumVoice(id: string, time: number, accent: boolean) {
  const ctx = ensureAudio();
  const gainScale = accent ? 1.0 : 0.68;

  if (id === 'kick') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    g.gain.setValueAtTime(0.45 * gainScale, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.26);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.28);
    return;
  }

  if (id === 'snare' || id === 'clap') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer!;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(id === 'clap' ? 1400 : 1850, time);
    filt.Q.value = id === 'clap' ? 1.4 : 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28 * gainScale, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + (id === 'clap' ? 0.16 : 0.14));
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start(time);
    src.stop(time + 0.18);

    if (id === 'snare') {
      const body = ctx.createOscillator();
      const bg = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(195, time);
      body.frequency.exponentialRampToValueAtTime(110, time + 0.08);
      bg.gain.setValueAtTime(0.22 * gainScale, time);
      bg.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      body.connect(bg);
      bg.connect(ctx.destination);
      body.start(time);
      body.stop(time + 0.11);
    }
    return;
  }

  if (id === 'chh' || id === 'ohh') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer!;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);
    const g = ctx.createGain();
    const dur = id === 'ohh' ? 0.22 : 0.045;
    g.gain.setValueAtTime(0.16 * gainScale, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(time);
    src.stop(time + dur + 0.02);
    return;
  }

  if (id === 'tom') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, time);
    osc.frequency.exponentialRampToValueAtTime(76, time + 0.16);
    g.gain.setValueAtTime(0.28 * gainScale, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.24);
    return;
  }

  // Rim / Cowbell FM metallic hit
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const bp = ctx.createBiquadFilter();
  const g = ctx.createGain();
  osc1.type = 'square';
  osc2.type = 'square';
  osc1.frequency.setValueAtTime(id === 'cowbell' ? 545 : 880, time);
  osc2.frequency.setValueAtTime(id === 'cowbell' ? 815 : 1320, time);
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(id === 'cowbell' ? 920 : 1700, time);
  bp.Q.value = 3.2;
  g.gain.setValueAtTime(0.14 * gainScale, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + (id === 'cowbell' ? 0.12 : 0.05));
  osc1.connect(bp);
  osc2.connect(bp);
  bp.connect(g);
  g.connect(ctx.destination);
  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + 0.14);
  osc2.stop(time + 0.14);
}

function scheduleNextStep() {
  if (!isPlaying.value) return;
  const ctx = ensureAudio();
  const globalStep = stepCounter % 16;

  // Quantized bank switch at bar boundary
  if (globalStep === 0 && pendingBank.value) {
    activeBank.value = pendingBank.value;
    pendingBank.value = null;
  }

  currentStep.value = globalStep;
  const stepDurSec = 60 / bpm.value / 4;
  const now = ctx.currentTime + 0.015;

  tracks.value.forEach((track) => {
    if (track.muted) return;
    const localStep = stepCounter % track.length;
    let state = track.steps[localStep];

    // Live 1-bar fill overlay on last beat
    if (fillArmed.value && globalStep >= 12) {
      if (track.id === 'snare' && globalStep >= 12) state = 2;
      if (track.id === 'tom' && (globalStep === 14 || globalStep === 15)) state = 2;
    }

    if (state === 0) return;

    const hits = repeaterDiv.value > 1 ? repeaterDiv.value : state === 3 ? 2 : 1;
    const subDur = stepDurSec / hits;
    for (let h = 0; h < hits; h++) {
      triggerDrumVoice(track.id, now + h * subDur, state === 2 && h === 0);
    }
  });

  if (fillArmed.value && globalStep === 15) {
    fillArmed.value = false;
  }

  stepCounter += 1;
  const isOddStep = globalStep % 2 === 0;
  const swingFactor = isOddStep ? 1 + (swing.value / 100) * 0.45 : 1 - (swing.value / 100) * 0.45;
  timerId = window.setTimeout(scheduleNextStep, Math.max(40, stepDurSec * 1000 * swingFactor));
}

function togglePlay() {
  if (isPlaying.value) {
    isPlaying.value = false;
    currentStep.value = -1;
    pendingBank.value = null;
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    return;
  }
  ensureAudio();
  stepCounter = 0;
  isPlaying.value = true;
  scheduleNextStep();
}

watch(complexity, () => {
  generateStyle();
});

onUnmounted(() => {
  isPlaying.value = false;
  if (timerId !== null) window.clearTimeout(timerId);
  if (audioCtx) audioCtx.close().catch(() => {});
});

const pluginHighlights = [
  {
    title: 'The Whole Instrument, Not a Remote',
    detail: 'The same engine and the same interface run inside the plugin: the standalone app does not need to be open.',
  },
  {
    title: 'Sample-Accurate Transport & MIDI',
    detail: 'Locks Z-16’s 16 step sequencers, LFOs, and 11-track Drum Machine directly to your DAW tempo and Start/Stop.',
  },
  {
    title: 'Everything Saved in the Project',
    detail: 'Sixteen parts, mixer, buses, split, drums and macros reopen with your DAW project. Samples stay as files on your disk.',
  },
  {
    title: 'Shared Banks, Independent Instances',
    detail: 'Load as many instances as you need. Banks, presets and templates are shared with the standalone app.',
  },
];
</script>

<template>
  <section id="drum-machine" class="border-b border-slate-800/80 bg-[#070A10] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <!-- Drum Machine Header -->
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">New · Live Performance Drum Engine</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            11-track polymetric Drum Machine, built into the rack.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Sequence 8 quantized pattern banks (A–H) with per-track step lengths, accents, ratchets,
            Chain mode, Autofill, Repeater (÷2/÷3/÷4), 20 style generators, and a Bjorklund Euclidean
            rhythm engine—driving Z-16’s synthesized Z16 Synth Kit or your own samples.
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-10 items-center gap-2 self-start rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap lg:self-end"
          @click="emit('open-drum-spec')"
        >
          <BookOpen class="h-4 w-4" />
          <span>Read the Drum Machine Guide</span>
        </button>
      </div>

      <!-- Interactive Live Web Audio Drum Sequencer Demo -->
      <div class="mt-10 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]">
        <!-- Transport & Generator Header -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0D121C] px-4 py-3 sm:px-5">
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              :class="[
                'inline-flex min-h-10 items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500',
                isPlaying
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400',
              ]"
              @click="togglePlay"
            >
              <Square v-if="isPlaying" class="h-3.5 w-3.5 fill-current" />
              <Play v-else class="h-3.5 w-3.5 fill-current" />
              <span>{{ isPlaying ? 'Stop' : 'Play Kit' }}</span>
            </button>

            <!-- Pattern Banks A-D -->
            <div class="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#070A10] p-1" role="group" aria-label="Pattern banks">
              <button
                v-for="bank in banks"
                :key="bank"
                type="button"
                :class="[
                  'min-h-8 min-w-8 rounded px-2 font-mono text-xs font-semibold transition-colors',
                  activeBank === bank
                    ? 'bg-amber-500 text-slate-950'
                    : pendingBank === bank
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/60'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white',
                ]"
                @click="selectBank(bank)"
              >
                {{ bank }}
              </button>
            </div>

            <!-- Fill & Repeater -->
            <button
              type="button"
              :class="[
                'min-h-10 rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap',
                fillArmed
                  ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white',
              ]"
              @click="fillArmed = !fillArmed"
            >
              {{ fillArmed ? 'Fill Armed' : 'Fill' }}
            </button>

            <button
              type="button"
              :class="[
                'inline-flex min-h-10 items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap',
                repeaterDiv > 1
                  ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white',
              ]"
              @click="repeaterDiv = repeaterDiv === 1 ? 2 : repeaterDiv === 2 ? 3 : 1"
            >
              <Repeat class="h-3.5 w-3.5" />
              <span>{{ repeaterDiv === 1 ? 'Repeat Off' : `Repeat ÷${repeaterDiv}` }}</span>
            </button>
          </div>

          <!-- Style, Complexity & Euclidean Controls -->
          <div class="flex flex-wrap items-center gap-2">
            <select
              v-model="selectedStyle"
              aria-label="Select drum style"
              class="min-h-10 rounded-md border border-slate-700 bg-[#070A10] px-2.5 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            >
              <option v-for="style in styles" :key="style" :value="style">{{ style }}</option>
            </select>

            <button
              type="button"
              class="min-h-10 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap"
              @click="complexity = complexity === 'Complex' ? 'Simple' : 'Complex'"
            >
              {{ complexity }}
            </button>

            <button
              type="button"
              class="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-amber-400 transition-colors hover:border-amber-500/60 hover:bg-slate-800 whitespace-nowrap"
              @click="generateStyle"
            >
              <Sparkles class="h-3.5 w-3.5" />
              <span>Generate</span>
            </button>

            <button
              type="button"
              class="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-emerald-400 transition-colors hover:border-emerald-500/60 hover:bg-slate-800 whitespace-nowrap"
              @click="generateEuclidean"
            >
              <Shuffle class="h-3.5 w-3.5" />
              <span>Euclidean</span>
            </button>
          </div>
        </div>

        <!-- Step Sequencer Grid -->
        <div class="overflow-x-auto p-4 sm:p-5">
          <div class="min-w-[740px]">
            <!-- Step Ruler -->
            <div class="mb-2 grid grid-cols-[152px_repeat(16,minmax(0,1fr))] items-center gap-1.5">
              <div class="font-mono text-[11px] text-slate-500">TRACK · LEN · M</div>
              <div
                v-for="s in 16"
                :key="`ruler-${s}`"
                :class="[
                  'text-center font-mono text-[11px] tabular-nums',
                  currentStep === s - 1
                    ? 'font-bold text-white'
                    : (s - 1) % 4 === 0
                      ? 'text-slate-300'
                      : 'text-slate-600',
                  (s - 1) % 4 === 0 && s > 1 ? 'ml-1' : '',
                ]"
              >
                {{ s }}
              </div>
            </div>

            <!-- Track Rows -->
            <div class="space-y-1.5">
              <div
                v-for="(track, tIdx) in tracks"
                :key="track.id"
                class="grid grid-cols-[152px_repeat(16,minmax(0,1fr))] items-center gap-1.5"
              >
                <!-- Track Info + Polymetric Length + Mute -->
                <div class="flex items-center justify-between gap-1 pr-2">
                  <button
                    type="button"
                    class="truncate text-left font-mono text-xs text-slate-200 hover:text-amber-400"
                    :title="`Audition ${track.label} (${track.note})`"
                    @click="triggerDrumVoice(track.id, ensureAudio().currentTime + 0.01, true)"
                  >
                    {{ track.label }}
                  </button>
                  <div class="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      :title="`Polymetric track length (${track.length} steps) — click to cycle`"
                      :class="[
                        'rounded border px-1.5 py-0.5 font-mono text-[10px] tabular-nums transition-colors',
                        track.length < 16
                          ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white',
                      ]"
                      @click="cycleTrackLength(tIdx)"
                    >
                      {{ track.length }}
                    </button>
                    <button
                      type="button"
                      :aria-label="`Mute ${track.label}`"
                      :class="[
                        'rounded border px-1.5 py-0.5 font-mono text-[10px] transition-colors',
                        track.muted
                          ? 'border-red-500/70 bg-red-500/20 text-red-300'
                          : 'border-slate-800 bg-slate-900 text-slate-500 hover:text-slate-200',
                      ]"
                      @click="track.muted = !track.muted"
                    >
                      M
                    </button>
                  </div>
                </div>

                <!-- 16 Step Buttons -->
                <button
                  v-for="(state, sIdx) in track.steps"
                  :key="`${track.id}-${sIdx}`"
                  type="button"
                  :disabled="sIdx >= track.length"
                  :aria-label="`${track.label} step ${sIdx + 1}`"
                  :class="[
                    'relative h-8 rounded-xs border transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-amber-500',
                    sIdx % 4 === 0 && sIdx > 0 ? 'ml-1' : '',
                    sIdx >= track.length
                      ? 'cursor-not-allowed border-slate-900 bg-slate-950/60 opacity-30'
                      : state === 2
                        ? 'border-amber-400 bg-amber-500/90 text-slate-950'
                        : state === 3
                          ? 'border-emerald-400 bg-emerald-500/35 text-emerald-200'
                          : state === 1
                            ? 'border-emerald-500/70 bg-emerald-500/75 text-slate-950'
                            : sIdx % 4 === 0
                              ? 'border-slate-800 bg-slate-900/90 hover:border-slate-600'
                              : 'border-slate-800/70 bg-[#080B12] hover:border-slate-600',
                    isPlaying && currentStep % track.length === sIdx
                      ? 'ring-1 ring-white'
                      : '',
                  ]"
                  @click="toggleStep(tIdx, sIdx)"
                >
                  <span v-if="state === 3" class="font-mono text-[10px] font-bold">×2</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Tempo / Swing / Legend Footer -->
        <div class="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 bg-[#0D121C] px-4 py-3 sm:px-5">
          <div class="flex flex-wrap items-center gap-5">
            <div class="flex items-center gap-2.5">
              <label for="dm-bpm" class="font-mono text-xs text-slate-400">BPM</label>
              <input
                id="dm-bpm"
                v-model.number="bpm"
                type="range"
                min="75"
                max="175"
                class="rack-slider w-24"
              />
              <span class="w-8 font-mono text-xs tabular-nums text-amber-400">{{ bpm }}</span>
            </div>

            <div class="flex items-center gap-2.5">
              <label for="dm-swing" class="font-mono text-xs text-slate-400">SWING</label>
              <input
                id="dm-swing"
                v-model.number="swing"
                type="range"
                min="0"
                max="50"
                class="rack-slider emerald-thumb w-20"
              />
              <span class="w-8 font-mono text-xs tabular-nums text-emerald-400">{{ swing }}%</span>
            </div>
          </div>

          <p class="font-mono text-[11px] text-slate-400">
            Click step: On <span class="text-emerald-400">■</span> · Accent <span class="text-amber-400">■</span> · Ratchet <span class="text-emerald-300">×2</span> · Click length number for polymetry
          </p>
        </div>
      </div>

      <!-- 16 Independent Per-Part Step Sequencers (SEQ) Spotlight -->
      <div
        id="step-sequencer"
        class="mt-16 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]"
      >
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Left: Real Step Sequencer Hardware Screenshot -->
          <div class="flex flex-col border-b border-slate-800 bg-[#06090F] lg:col-span-7 lg:border-b-0 lg:border-r">
            <div class="flex items-center justify-between gap-3 border-b border-slate-800/80 bg-[#0D121C] px-5 py-3">
              <span class="font-mono text-xs text-amber-400">
                STEP SEQUENCER (SEQ) · CH 01–16
              </span>
              <button
                type="button"
                class="inline-flex min-h-8 items-center gap-1.5 rounded border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap"
                @click="
                  emit('inspect-image', {
                    src: rackScreen('step-sequencer').image,
                    title: 'Step Sequencer (SEQ) — 16 Independent Per-Part Sequencers',
                    alt: 'SY.CORE Z-16 Step Sequencer interface showing 16-step pitch and velocity bars, Pages A to D, MIDI Clock and Density controls, and Berlin School Sequence Generator',
                  })
                "
              >
                <Maximize2 class="h-3.5 w-3.5" />
                <span>Inspect Fullscreen</span>
              </button>
            </div>

            <button
              type="button"
              class="group relative block flex-1 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-500"
              aria-label="Inspect Step Sequencer screenshot fullscreen"
              @click="
                emit('inspect-image', {
                  src: rackScreen('step-sequencer').image,
                  title: 'Step Sequencer (SEQ) — 16 Independent Per-Part Sequencers',
                  alt: 'SY.CORE Z-16 Step Sequencer interface showing 16-step pitch and velocity bars, Pages A to D, MIDI Clock and Density controls, and Berlin School Sequence Generator',
                })
              "
            >
              <img
                :src="rackScreen('step-sequencer').image"
                alt="SY.CORE Z-16 Step Sequencer showing 16-step pitch bars, velocity sliders, Page A to D selectors, MIDI Clock sync, and Berlin School Sequence Generator"
                referrerpolicy="no-referrer"
                loading="lazy"
                class="block aspect-[3/2] h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.01]"
              />
            </button>
          </div>

          <!-- Right: Section 6 Feature Breakdown -->
          <div class="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <p class="font-mono text-xs text-emerald-400">Manual Section 6 · Sample-Accurate Audio Thread</p>
              <h3 class="mt-2 font-display text-2xl font-bold tracking-tight text-white">
                16 independent per-part Step Sequencers.
              </h3>
              <p class="mt-2.5 text-sm leading-relaxed text-slate-300">
                Every multitimbral part carries its own polyphonic sequencer saved directly inside the
                preset—running sample-accurately in the Rust audio thread with up to 64 steps × 4 notes,
                24 PPQN MIDI clock lock, and 8 per-step modulation lanes.
              </p>

              <ul class="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4 text-xs leading-relaxed text-slate-300">
                <li>
                  <span class="mr-2 font-mono text-amber-500" aria-hidden="true">›</span>
                  <strong class="text-white">Trigger &amp; Key Follow:</strong> MANUAL, TRANSPORT (MIDI Start/Stop), or KEY modes with STAY / FOLLOW root transposition and MIDI Learn triggers.
                </li>
                <li>
                  <span class="mr-2 font-mono text-amber-500" aria-hidden="true">›</span>
                  <strong class="text-white">24-Style Sequence Generator:</strong> Motif melodies, Euclidean/Weighted rhythms, chords/arps, 14 scales, and Berlin School / Acid Slide / Walking basslines.
                </li>
                <li>
                  <span class="mr-2 font-mono text-amber-500" aria-hidden="true">›</span>
                  <strong class="text-white">Step Parameters P1–P8:</strong> Draw 8 per-step modulation lanes targeting any Modulation Matrix destination—preserved even when switching presets.
                </li>
                <li>
                  <span class="mr-2 font-mono text-amber-500" aria-hidden="true">›</span>
                  <strong class="text-white">Live Density &amp; 500-Pattern Session:</strong> Thin active steps dynamically via CC-mapped SEQ DENSITY and recall up to 500 generated patterns with mini piano-roll browsing.
                </li>
              </ul>
            </div>

            <dl class="mt-6 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-4 font-mono text-xs">
              <div>
                <dt class="text-[11px] text-slate-500">Length</dt>
                <dd class="mt-0.5 tabular-nums text-white">64 Steps (A–D)</dd>
              </div>
              <div>
                <dt class="text-[11px] text-slate-500">Polyphony</dt>
                <dd class="mt-0.5 tabular-nums text-amber-400">4 Notes + Tie</dd>
              </div>
              <div>
                <dt class="text-[11px] text-slate-500">Automation</dt>
                <dd class="mt-0.5 tabular-nums text-emerald-400">P1–P8 Lanes</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <!-- Interactive 3-Zone Keyboard Split Panel -->
      <KeyboardSplitCard />

      <!-- Native VST3 / CLAP plugin -->
      <div
        id="daw-plugin"
        class="mt-16 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]"
      >
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Left Explanation -->
          <div class="border-b border-slate-800 p-6 sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r">
            <div class="flex items-center gap-2 font-mono text-xs text-emerald-400">
              <Plug class="h-3.5 w-3.5" />
              <span>Native Plugin · Included in the Windows Installer</span>
            </div>

            <h3 class="mt-2.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Use SY.CORE Z-16 inside your DAW as a VST3 or CLAP instrument.
            </h3>

            <p class="mt-3 text-sm leading-relaxed text-slate-300">
              Prefer working inside your DAW timeline? The Windows installer adds the
              <strong class="font-semibold text-white">SY.CORE Z-16</strong> plugin in VST3 and CLAP
              format: 16 parts on 16 MIDI channels, up to 8 stereo outputs, host tempo and transport for
              sequencers and drums, and the 16 macros as parameters you can automate.
            </p>

            <!-- Signal path -->
            <div class="mt-6 grid grid-cols-1 gap-3 border-y border-slate-800/80 py-5 sm:grid-cols-3">
              <div>
                <p class="font-mono text-[11px] text-slate-500">01. DAW Host</p>
                <p class="mt-1 font-display text-sm font-semibold text-white">MIDI &amp; Transport</p>
                <p class="mt-0.5 text-xs text-slate-400">Ableton, Reaper, Bitwig, Cubase, FL Studio</p>
              </div>
              <div>
                <p class="font-mono text-[11px] text-amber-400">02. SY.CORE Z-16</p>
                <p class="mt-1 font-display text-sm font-semibold text-white">VST3 / CLAP Plugin</p>
                <p class="mt-0.5 text-xs text-slate-400">16 parts · Morph filter · Drum Machine</p>
              </div>
              <div>
                <p class="font-mono text-[11px] text-emerald-400">03. DAW Mixer</p>
                <p class="mt-1 font-display text-sm font-semibold text-white">8 Stereo Outputs</p>
                <p class="mt-0.5 text-xs text-slate-400">Main Out 1-2 plus Out 3-4 … 15-16</p>
              </div>
            </div>

            <div class="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#download"
                class="inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap"
              >
                <Download class="h-4 w-4" />
                <span>Download</span>
              </a>
              <span class="font-mono text-xs text-slate-400">
                VST3 · CLAP · Windows 10 / 11
              </span>
            </div>
            <p class="mt-4 text-xs leading-relaxed text-slate-500">
              On macOS and Linux Z-16 is available as a standalone app for now. For developers, the source code
              also contains Universal Bridge, a small plugin that plays the running standalone app through the DAW.
            </p>
          </div>

          <!-- Right Highlights Grid -->
          <div class="divide-y divide-slate-800/80 p-6 sm:p-8 lg:col-span-5">
            <div
              v-for="item in pluginHighlights"
              :key="item.title"
              class="py-3.5 first:pt-0 last:pb-0"
            >
              <p class="flex items-center gap-2 font-display text-sm font-semibold text-white">
                <Sliders class="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span>{{ item.title }}</span>
              </p>
              <p class="mt-1 text-xs leading-relaxed text-slate-400">
                {{ item.detail }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
