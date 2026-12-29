<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { BookOpen, Maximize2, Play, Sparkles, Square } from 'lucide-vue-next';
import { useZ16Store } from '../composables/useZ16Store';
import { SEQ_NOTE_NAMES, SEQ_SCALES, SEQ_STYLES, seqGeneratePattern, type SeqStep } from '../lib/seqgen.js';
import { densityKeeps, stepIndex, type SeqDirection } from '../lib/seqplay';

const emit = defineEmits<{
  (e: 'open-manual'): void;
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
}>();

const { rackScreen } = useZ16Store();
const screen = computed(() => rackScreen('step-sequencer'));

const LENGTH = 32;
const styles = Object.keys(SEQ_STYLES).sort((a, b) => a.localeCompare(b));
const scales = Object.keys(SEQ_SCALES);
const directions: SeqDirection[] = ['Forward', 'Reverse', 'Ping-Pong', 'Random'];
const followKeys = [
  { label: 'Root', semitones: 0 },
  { label: '+3', semitones: 3 },
  { label: '+5', semitones: 5 },
  { label: '+7', semitones: 7 },
  { label: '−2', semitones: -2 },
];
const laneShapes = ['Ramp', 'Sine', 'Random', 'Flat'] as const;
type LaneShape = (typeof laneShapes)[number];

const style = ref('Berlin School');
const key = ref('C');
const scale = ref('Minor');
const chords = ref(false);
const direction = ref<SeqDirection>('Forward');
const density = ref(100);
const swing = ref(0);
const bpm = ref(118);
const follow = ref(0);
const lane = ref<number[]>(drawLane('Sine'));
const steps = ref<SeqStep[]>(makeSteps());

const playing = ref(false);
const current = ref(-1);

function makeSteps(): SeqStep[] {
  const cfg = SEQ_STYLES[style.value];
  const made = seqGeneratePattern({
    style: style.value,
    key: key.value,
    scale: scale.value,
    octave: cfg.octaves[0],
    octaveRange: cfg.octaves[1] - cfg.octaves[0],
    density: cfg.density * 100,
    numSteps: LENGTH,
    rhythmMode: 'weighted',
    euclidRotation: 0,
    syncopation: 30,
    melodyMode: 'line',
    arpMode: 'updown',
    arpNotes: 'chord7',
    chordsEnabled: chords.value,
    chordAlt: false,
    maxPolyphony: 3,
  });
  return made ?? [];
}

function generate() {
  steps.value = makeSteps();
}

function drawLane(shape: LaneShape): number[] {
  return Array.from({ length: LENGTH }, (_, i) => {
    if (shape === 'Ramp') return Math.round((i / (LENGTH - 1)) * 127);
    if (shape === 'Sine') return Math.round(64 - 58 * Math.cos((i / LENGTH) * 2 * Math.PI));
    if (shape === 'Random') return Math.floor(Math.random() * 128);
    return 64;
  });
}

function toggleStep(i: number) {
  steps.value[i].active = !steps.value[i].active;
}

const noteRange = computed(() => {
  const notes = steps.value.filter((s) => s.active).flatMap((s) => s.notes);
  if (!notes.length) return { low: 48, span: 12 };
  const low = Math.min(...notes);
  return { low, span: Math.max(12, Math.max(...notes) - low) };
});
const noteBottom = (note: number) => `${((note - noteRange.value.low) / noteRange.value.span) * 90}%`;
const noteName = (note: number) => `${SEQ_NOTE_NAMES[note % 12]}${Math.floor(note / 12) - 1}`;

const plays = computed(() => steps.value.map((_, i) => densityKeeps(steps.value, i, density.value / 100)));
const playingCount = computed(() => plays.value.filter(Boolean).length);

const stepLabel = (step: SeqStep, i: number) =>
  `Step ${i + 1}: ${step.active ? step.notes.map(noteName).join(', ') : 'off'}`;

// P1 lane: press and draw
const laneEl = ref<HTMLElement | null>(null);
let drawing = false;

function drawAt(e: PointerEvent) {
  if (!drawing || !laneEl.value) return;
  const box = laneEl.value.getBoundingClientRect();
  const i = Math.floor(((e.clientX - box.left) / box.width) * LENGTH);
  const v = Math.round((1 - (e.clientY - box.top) / box.height) * 127);
  if (i >= 0 && i < LENGTH) lane.value[i] = Math.max(0, Math.min(127, v));
}
function startDraw(e: PointerEvent) {
  drawing = true;
  laneEl.value?.setPointerCapture(e.pointerId);
  drawAt(e);
}
function endDraw() {
  drawing = false;
}

// ---------- Web Audio preview: two oscillators into a low-pass moved by P1 ----------
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let timer: number | null = null;
let nextTime = 0;
let count = 0;
let visuals: { time: number; step: number }[] = [];
let frame: number | null = null;

function playStep(step: SeqStep, i: number, time: number, stepSec: number) {
  if (!ctx || !out) return;
  // tied: held into the next step
  const length = step.tie ? stepSec * 1.15 : (stepSec * step.gate) / 100;
  const level = ((step.velocity / 127) * (step.accent ? 1.2 : 1) * 0.2) / Math.sqrt(step.notes.length);
  const cutoff = 180 * Math.pow(2, (lane.value[i] / 127) * 4.6);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 9;
  filter.frequency.setValueAtTime(cutoff * 1.8, time);
  filter.frequency.exponentialRampToValueAtTime(cutoff, time + Math.min(0.12, length));
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, time);
  amp.gain.linearRampToValueAtTime(level, time + 0.004);
  amp.gain.setValueAtTime(level, time + Math.max(0.005, length));
  amp.gain.linearRampToValueAtTime(0, time + Math.max(0.005, length) + 0.04);
  filter.connect(amp).connect(out);

  for (const note of step.notes) {
    const hz = 440 * Math.pow(2, (note + follow.value - 69) / 12);
    for (const [type, detune] of [['sawtooth', -5], ['square', 5]] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = hz;
      osc.detune.value = detune;
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + length + 0.06);
    }
  }
}

// Notes are placed on the audio clock a little ahead, so the timer's jitter is not heard
function schedule() {
  if (!ctx) return;
  while (nextTime < ctx.currentTime + 0.12) {
    const i = stepIndex(direction.value, count, LENGTH);
    const base = 60 / bpm.value / 4;
    const sw = swing.value / 100;
    const stepSec = base * (count % 2 === 0 ? 1 + sw : 1 - sw);
    if (plays.value[i]) playStep(steps.value[i], i, nextTime, stepSec);
    visuals.push({ time: nextTime, step: i });
    nextTime += stepSec;
    count++;
  }
}

function showStep() {
  if (!ctx || !playing.value) return;
  while (visuals.length && visuals[0].time <= ctx.currentTime) current.value = visuals.shift()!.step;
  frame = requestAnimationFrame(showStep);
}

async function start() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    out.connect(limiter).connect(ctx.destination);
  }
  playing.value = true;
  await ctx.resume();
  if (!playing.value || timer !== null) return;
  out!.gain.cancelScheduledValues(ctx.currentTime);
  out!.gain.setValueAtTime(0.9, ctx.currentTime);
  count = 0;
  visuals = [];
  nextTime = ctx.currentTime + 0.05;
  schedule();
  timer = window.setInterval(schedule, 25);
  showStep();
}

function stop() {
  playing.value = false;
  current.value = -1;
  if (timer !== null) window.clearInterval(timer);
  if (frame !== null) cancelAnimationFrame(frame);
  timer = frame = null;
  if (ctx && out) out.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
}

onUnmounted(() => {
  stop();
  ctx?.close().catch(() => {});
});

const features = [
  {
    title: 'A generator that writes music, not random notes',
    detail:
      '24 styles from House to Berlin School, Acid Slide and Walking bass, over 14 scales. Motifs repeat and vary, strong beats land on chord tones, chord progressions follow the style. Rhythm can be weighted, Euclidean or random.',
  },
  {
    title: 'P1–P8: eight modulation lanes per step',
    detail:
      'Draw or generate eight values for every step and send each one to any Modulation Matrix destination: cutoff, morph, pan, effects. The routing travels with the sequence, also when you change preset.',
  },
  {
    title: 'Live Density',
    detail:
      'One knob or MIDI CC thins the groove while it plays. The weakest steps drop out first, the strong beats last, and the pattern itself is never touched.',
  },
  {
    title: 'Played by your keys',
    detail:
      'Hold a note to run the sequence, or let the last key transpose it. Start it with the MIDI transport, or with any learned note, pad or controller.',
  },
  {
    title: 'Every step in detail',
    detail:
      'Up to 64 steps with 4 notes each, plus velocity, gate, accent, probability and ties across several steps for real legato and acid slides.',
  },
  {
    title: 'Locked to your clock',
    detail:
      'Steps are placed to the sample by the audio engine, from 1/128 to 4 bars with triplets and dotted values. It follows MIDI clock and, as a plugin, the DAW.',
  },
  {
    title: 'Nothing you generate is lost',
    detail:
      'The library has 600 sequences of the factory and up to 500 of yours. Search them, listen, step through them while playing, take them in and out as MIDI files.',
  },
  {
    title: 'Sixteen at once',
    detail:
      'Every part has its own sequencer, with its own length, rate, direction and swing, saved inside the preset. Stack them for polymetric layers.',
  },
];
</script>

<template>
  <section id="step-sequencer" class="border-b border-slate-800/80 bg-[#070A10] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">Generative Step Sequencer · One per Part</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Sixteen sequencers that write, play and evolve.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Pick a style and a scale, press Generate, then reshape the result while it plays.
            This demo runs the generator of the app itself; the sound is a simple browser preview.
          </p>
        </div>
        <button
          type="button"
          class="inline-flex min-h-10 items-center gap-2 self-start rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap lg:self-end"
          @click="emit('open-manual')"
        >
          <BookOpen class="h-4 w-4" />
          <span>Read the Manual</span>
        </button>
      </div>

      <!-- Demo -->
      <div class="mt-10 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]">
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
            <span>{{ playing ? 'Stop' : 'Play Sequence' }}</span>
          </button>

          <select v-model="style" aria-label="Sequence style" class="seq-select" @change="generate">
            <option v-for="s in styles" :key="s" :value="s">{{ s }}</option>
          </select>
          <select v-model="key" aria-label="Key" class="seq-select" @change="generate">
            <option v-for="k in SEQ_NOTE_NAMES" :key="k" :value="k">{{ k }}</option>
          </select>
          <select v-model="scale" aria-label="Scale" class="seq-select" @change="generate">
            <option v-for="s in scales" :key="s" :value="s">{{ s }}</option>
          </select>
          <button
            type="button"
            :aria-pressed="chords"
            :class="['seq-button', chords ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300' : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white']"
            @click="chords = !chords; generate()"
          >
            Chords
          </button>
          <button
            type="button"
            class="seq-button inline-flex items-center gap-1.5 border-slate-700 bg-slate-900 text-amber-400 hover:border-amber-500/60"
            @click="generate"
          >
            <Sparkles class="h-3.5 w-3.5" />
            <span>Generate</span>
          </button>
        </div>

        <!-- Notes and P1 lane -->
        <div class="overflow-x-auto p-4 sm:p-5">
          <div class="min-w-[760px]">
            <div class="flex items-baseline justify-between font-mono text-[11px] text-slate-500">
              <span>NOTES · click a step to switch it on or off</span>
              <span class="tabular-nums">{{ playingCount }} of {{ LENGTH }} steps playing</span>
            </div>
            <div class="mt-2 grid grid-cols-[repeat(32,minmax(0,1fr))] gap-1">
              <button
                v-for="(step, i) in steps"
                :key="i"
                type="button"
                :aria-label="stepLabel(step, i)"
                :aria-pressed="step.active"
                :title="stepLabel(step, i)"
                :class="[
                  'relative h-36 rounded-xs border focus-visible:outline-2 focus-visible:outline-amber-500',
                  current === i
                    ? 'border-white bg-slate-800/80'
                    : i % 4 === 0
                      ? 'border-slate-700/80 bg-slate-900/90 hover:border-slate-500'
                      : 'border-slate-800/70 bg-[#080B12] hover:border-slate-500',
                ]"
                @click="toggleStep(i)"
              >
                <template v-if="step.active">
                  <span
                    v-for="note in step.notes"
                    :key="note"
                    :class="[
                      'absolute inset-x-0.5 h-2 rounded-xs',
                      !plays[i] ? 'bg-slate-700' : step.accent ? 'bg-amber-400' : 'bg-emerald-400',
                    ]"
                    :style="{ bottom: noteBottom(note) }"
                  />
                </template>
              </button>
            </div>

            <div class="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
              <span>P1 → FILTER CUTOFF · draw across the lane</span>
              <span class="flex gap-1">
                <button
                  v-for="shape in laneShapes"
                  :key="shape"
                  type="button"
                  class="min-h-8 rounded border border-slate-800 bg-slate-900 px-2.5 text-[11px] text-slate-300 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
                  @click="lane = drawLane(shape)"
                >
                  {{ shape }}
                </button>
              </span>
            </div>
            <div
              ref="laneEl"
              class="mt-2 grid h-20 cursor-crosshair touch-none select-none grid-cols-[repeat(32,minmax(0,1fr))] gap-1"
              role="img"
              aria-label="Step parameter P1, one value per step, moving the filter cutoff"
              @pointerdown="startDraw"
              @pointermove="drawAt"
              @pointerup="endDraw"
              @pointercancel="endDraw"
            >
              <div v-for="(v, i) in lane" :key="i" class="relative rounded-xs bg-[#080B12]">
                <div
                  :class="['absolute inset-x-0 bottom-0 rounded-xs', current === i ? 'bg-white' : 'bg-amber-500/70']"
                  :style="{ height: `${(v / 127) * 100}%` }"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Live controls -->
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-800 bg-[#0D121C] px-4 py-3 font-mono text-xs text-slate-400 sm:px-5">
          <label class="flex items-center gap-2.5">
            LIVE DENSITY
            <input v-model.number="density" type="range" min="0" max="100" class="rack-slider emerald-thumb w-32" />
            <span class="w-10 tabular-nums text-emerald-400">{{ density }}%</span>
          </label>
          <label class="flex items-center gap-2.5">
            SWING
            <input v-model.number="swing" type="range" min="0" max="50" class="rack-slider w-20" />
            <span class="w-8 tabular-nums text-amber-400">{{ swing }}%</span>
          </label>
          <label class="flex items-center gap-2.5">
            BPM
            <input v-model.number="bpm" type="range" min="60" max="170" class="rack-slider w-24" />
            <span class="w-8 tabular-nums text-amber-400">{{ bpm }}</span>
          </label>
          <label class="flex items-center gap-2.5">
            DIRECTION
            <select v-model="direction" class="seq-select">
              <option v-for="d in directions" :key="d" :value="d">{{ d }}</option>
            </select>
          </label>
          <div class="flex items-center gap-1.5" role="group" aria-label="Key follow: transpose the sequence">
            <span class="mr-1">KEY FOLLOW</span>
            <button
              v-for="k in followKeys"
              :key="k.label"
              type="button"
              :aria-pressed="follow === k.semitones"
              :class="[
                'min-h-8 rounded border px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-amber-500',
                follow === k.semitones
                  ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white',
              ]"
              @click="follow = k.semitones"
            >
              {{ k.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Features and the real screen -->
      <div class="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <dl class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:col-span-7">
          <div v-for="f in features" :key="f.title" class="border-t border-slate-800 pt-4">
            <dt class="font-display text-base font-semibold text-white">{{ f.title }}</dt>
            <dd class="mt-1.5 text-sm leading-relaxed text-slate-400">{{ f.detail }}</dd>
          </div>
        </dl>

        <figure class="self-start lg:sticky lg:top-24 lg:col-span-5">
          <button
            type="button"
            class="group relative block w-full overflow-hidden rounded-lg border border-slate-800 bg-[#06090F] focus-visible:outline-2 focus-visible:outline-amber-500"
            aria-label="Inspect the Step Sequencer screenshot fullscreen"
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
          <figcaption class="mt-3 text-xs text-slate-500">The Step Sequencer page in SY.CORE Z-16.</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.seq-select {
  min-height: 2.5rem;
  border: 1px solid #334155;
  border-radius: 0.375rem;
  background: #070a10;
  padding: 0.375rem 0.625rem;
  font-size: 0.75rem;
  color: #fff;
}
.seq-select:focus-visible {
  outline: 2px solid #f59e0b;
}
.seq-button {
  min-height: 2.5rem;
  border-width: 1px;
  border-radius: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
}
</style>
