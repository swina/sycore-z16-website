<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { Volume2, VolumeX, Play } from 'lucide-vue-next';
import {
  SIGNAL_FLOW_STAGES,
  ZPLANE_FILTER_MODELS,
  type ZPlaneFilterModel,
} from '../data/z16Data';

// Interactive Z-Plane state matching SY.CORE Z-16 parameters
const frameAId = ref<string>('ladder24');
const frameBId = ref<string>('formant-ah');
const poles = ref<6 | 12>(12);
const morphPercent = ref<number>(-40); // -100 to +100
const cutoffHz = ref<number>(1350); // 20 to 20000
const resonancePct = ref<number>(52); // 0 to 95
const drivePct = ref<number>(34); // 0 to 100

const activeStageId = ref<string>(SIGNAL_FLOW_STAGES[1].id);
const activeStage = computed(
  () => SIGNAL_FLOW_STAGES.find((s) => s.id === activeStageId.value) ?? SIGNAL_FLOW_STAGES[0],
);

const frameA = computed(
  () => ZPLANE_FILTER_MODELS.find((m) => m.id === frameAId.value) ?? ZPLANE_FILTER_MODELS[0],
);
const frameB = computed(
  () => ZPLANE_FILTER_MODELS.find((m) => m.id === frameBId.value) ?? ZPLANE_FILTER_MODELS[4],
);

// Logarithmic cutoff slider (0..1000 -> 20 Hz..20000 Hz)
const cutoffNorm = computed({
  get() {
    const minLog = Math.log(20);
    const maxLog = Math.log(20000);
    return Math.round(((Math.log(Math.max(20, Math.min(20000, cutoffHz.value))) - minLog) / (maxLog - minLog)) * 1000);
  },
  set(v: number) {
    const minLog = Math.log(20);
    const maxLog = Math.log(20000);
    cutoffHz.value = Math.round(Math.exp(minLog + (v / 1000) * (maxLog - minLog)));
  },
});

const formattedCutoff = computed(() =>
  cutoffHz.value >= 1000
    ? `${(cutoffHz.value / 1000).toFixed(2)} kHz`
    : `${cutoffHz.value} Hz`,
);

// Compute spectral magnitude response (dB) for a given model at frequency f
function modelResponseDb(
  model: ZPlaneFilterModel,
  freq: number,
  fc: number,
  res: number,
  slopeMult: number,
): number {
  const ratio = freq / Math.max(20, fc);
  const logDist = Math.log2(Math.max(0.01, ratio));
  const resPeakDb = (res / 100) * (13 * slopeMult * 0.72);

  if (model.id === 'ladder24') {
    // 4-pole ZDF transistor ladder: warm passband compression under high resonance + smooth self-oscillating bloom
    const steepness = (poles.value === 12 ? 24 : 12) * 0.92;
    const passbandDip = -(res / 100) * 3.8;
    const rolloff = ratio > 1 ? -steepness * Math.log2(ratio) : passbandDip;
    const bloom = Math.tanh((res / 100) * 1.45) * 14.5 * Math.exp(-Math.pow(logDist * 3.0, 2));
    return rolloff + bloom;
  }

  if (model.id === 'lp24' || model.id === 'lp12') {
    const steepness = (model.id === 'lp24' ? 24 : 12) * slopeMult * 0.65;
    const rolloff = ratio > 1 ? -steepness * Math.log2(ratio) : 0;
    const peak = resPeakDb * Math.exp(-Math.pow(logDist * 3.4, 2));
    return rolloff + peak;
  }

  if (model.id === 'hp24') {
    const steepness = 22 * slopeMult * 0.65;
    const rolloff = ratio < 1 ? steepness * Math.log2(ratio) : 0;
    const peak = resPeakDb * Math.exp(-Math.pow(logDist * 3.4, 2));
    return rolloff + peak;
  }

  if (model.id === 'bp12') {
    const width = 1.15 - (res / 100) * 0.65;
    const slope = -16 * slopeMult * 0.55 * Math.abs(logDist) / Math.max(0.3, width);
    const peak = (res / 100) * 8 * Math.exp(-Math.pow(logDist * 3.2, 2));
    return slope + peak;
  }

  if (model.id === 'peak-tilt') {
    return Math.max(-14, Math.min(14, logDist * 2.8 + (res / 100) * 5 * Math.exp(-Math.pow(logDist * 2.5, 2))));
  }

  if (model.formantPeaks) {
    let db = -6;
    const resScale = 0.65 + (res / 100) * 0.8;
    for (const peak of model.formantPeaks) {
      const pFreq = fc * peak.freqRatio;
      const pDist = Math.log2(Math.max(0.01, freq / Math.max(30, pFreq)));
      db += peak.gainDb * resScale * Math.exp(-Math.pow(pDist * (peak.q * 0.7), 2));
    }
    return db;
  }

  return 0;
}

const svgWidth = 640;
const svgHeight = 220;

function buildPath(mode: 'A' | 'B' | 'MORPH'): string {
  const steps = 110;
  const minLog = Math.log(20);
  const maxLog = Math.log(20000);
  const slopeMult = poles.value === 12 ? 1.35 : 0.85;
  const t = (morphPercent.value + 100) / 200; // 0 -> A, 1 -> B
  const driveLift = (drivePct.value / 100) * 2.4;

  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const norm = i / steps;
    const freq = Math.exp(minLog + norm * (maxLog - minLog));
    const dbA = modelResponseDb(frameA.value, freq, cutoffHz.value, resonancePct.value, slopeMult);
    const dbB = modelResponseDb(frameB.value, freq, cutoffHz.value, resonancePct.value, slopeMult);

    let db = dbA * (1 - t) + dbB * t + driveLift * (mode === 'MORPH' ? 1 : 0);
    if (mode === 'A') db = dbA;
    if (mode === 'B') db = dbB;

    const clamped = Math.max(-34, Math.min(20, db));
    const x = (norm * svgWidth).toFixed(1);
    const y = (svgHeight - ((clamped + 34) / 54) * (svgHeight - 24) - 12).toFixed(1);
    pts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`);
  }
  return pts.join(' ');
}

const frameAPath = computed(() => buildPath('A'));
const frameBPath = computed(() => buildPath('B'));
const morphPath = computed(() => buildPath('MORPH'));

const morphFillPath = computed(() => `${morphPath.value} L${svgWidth},${svgHeight} L0,${svgHeight} Z`);

const cutoffMarkerX = computed(() => ((cutoffNorm.value / 1000) * svgWidth).toFixed(1));

// Direct drag on SVG canvas (horizontal = Cutoff, vertical = Resonance)
const svgRef = ref<SVGSVGElement | null>(null);
const draggingCanvas = ref(false);

function updateFromPointer(event: PointerEvent) {
  if (!svgRef.value) return;
  const rect = svgRef.value.getBoundingClientRect();
  const nx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  const ny = Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height));
  cutoffNorm.value = Math.round(nx * 1000);
  resonancePct.value = Math.round(ny * 95);
}

function onCanvasPointerDown(event: PointerEvent) {
  draggingCanvas.value = true;
  (event.currentTarget as Element).setPointerCapture(event.pointerId);
  updateFromPointer(event);
}

function onCanvasPointerMove(event: PointerEvent) {
  if (!draggingCanvas.value) return;
  updateFromPointer(event);
}

function onCanvasPointerUp() {
  draggingCanvas.value = false;
}

// Preset quick patches for the lab
interface QuickPatch {
  name: string;
  frameA: string;
  frameB: string;
  poles: 6 | 12;
  morph: number;
  cutoff: number;
  res: number;
  drive: number;
}

const quickPatches: QuickPatch[] = [
  { name: 'Analog Ladder', frameA: 'ladder24', frameB: 'lp12', poles: 12, morph: -78, cutoff: 1120, res: 66, drive: 48 },
  { name: 'Acid Phaser', frameA: 'lp24', frameB: 'phaser-6s', poles: 12, morph: 20, cutoff: 1180, res: 62, drive: 45 },
  { name: 'Vocal Choir', frameA: 'formant-ah', frameB: 'formant-ee', poles: 12, morph: 10, cutoff: 960, res: 54, drive: 18 },
  { name: 'Metallic Comb', frameA: 'metal-comb', frameB: 'bp12', poles: 12, morph: -35, cutoff: 1650, res: 68, drive: 34 },
];

function loadQuickPatch(patch: QuickPatch) {
  frameAId.value = patch.frameA;
  frameBId.value = patch.frameB;
  poles.value = patch.poles;
  morphPercent.value = patch.morph;
  cutoffHz.value = patch.cutoff;
  resonancePct.value = patch.res;
  drivePct.value = patch.drive;
}

// Live Web Audio API Z-Plane Audition Engine
const droneActive = ref(false);
const activeNoteLabel = ref<string | null>(null);

let audioCtx: AudioContext | null = null;
let droneGain: GainNode | null = null;
let droneFilterA: BiquadFilterNode | null = null;
let droneFilterB: BiquadFilterNode | null = null;
let droneDrive: WaveShaperNode | null = null;
let droneOscs: OscillatorNode[] = [];

function makeDriveCurve(amount: number): Float32Array<ArrayBuffer> {
  const k = 1 + (amount / 100) * 28;
  const samples = 256;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
  }
  return curve;
}

function ensureAudioCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new window.AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function syncAudioParams() {
  if (!audioCtx || !droneFilterA || !droneFilterB || !droneDrive) return;
  const now = audioCtx.currentTime;
  const t = (morphPercent.value + 100) / 200;
  const baseFc = Math.max(40, Math.min(18000, cutoffHz.value));
  const qVal = 0.7 + (resonancePct.value / 100) * (poles.value === 12 ? 14 : 7.5);

  droneFilterA.type = frameA.value.webAudioType;
  droneFilterB.type = frameB.value.webAudioType;

  const shiftA = frameA.value.formantPeaks?.[0]?.freqRatio ?? 1;
  const shiftB = frameB.value.formantPeaks?.[1]?.freqRatio ?? 1.25;

  droneFilterA.frequency.setTargetAtTime(Math.min(18000, baseFc * (1 - t * 0.35) * shiftA), now, 0.03);
  droneFilterA.Q.setTargetAtTime(qVal, now, 0.03);
  droneFilterA.gain.setTargetAtTime(frameA.value.formantPeaks ? 10 * (1 - t) : 4, now, 0.03);

  droneFilterB.frequency.setTargetAtTime(Math.min(18000, baseFc * (0.65 + t * 0.7) * shiftB), now, 0.03);
  droneFilterB.Q.setTargetAtTime(Math.max(0.8, qVal * 0.85), now, 0.03);
  droneFilterB.gain.setTargetAtTime(frameB.value.formantPeaks ? 10 * t : 4, now, 0.03);

  droneDrive.curve = makeDriveCurve(drivePct.value);
}

watch([frameAId, frameBId, poles, morphPercent, cutoffHz, resonancePct, drivePct], () => {
  syncAudioParams();
});

function stopDrone() {
  if (droneGain && audioCtx) {
    const now = audioCtx.currentTime;
    droneGain.gain.cancelScheduledValues(now);
    droneGain.gain.setTargetAtTime(0.0001, now, 0.04);
  }
  const toStop = [...droneOscs];
  droneOscs = [];
  window.setTimeout(() => {
    toStop.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
  }, 140);
  droneActive.value = false;
  activeNoteLabel.value = null;
}

function toggleDrone() {
  if (droneActive.value) {
    stopDrone();
    return;
  }
  const ctx = ensureAudioCtx();
  const now = ctx.currentTime;

  droneFilterA = ctx.createBiquadFilter();
  droneFilterB = ctx.createBiquadFilter();
  droneDrive = ctx.createWaveShaper();
  droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0.0001, now);
  droneGain.gain.exponentialRampToValueAtTime(0.14, now + 0.08);

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const sub = ctx.createOscillator();
  osc1.type = 'sawtooth';
  osc2.type = 'sawtooth';
  sub.type = 'triangle';

  osc1.frequency.setValueAtTime(130.81, now); // C3
  osc2.frequency.setValueAtTime(130.81, now);
  osc2.detune.setValueAtTime(9, now);
  sub.frequency.setValueAtTime(65.41, now); // C2 sub

  const subGain = ctx.createGain();
  subGain.gain.value = 0.45;

  osc1.connect(droneFilterA);
  osc2.connect(droneFilterA);
  sub.connect(subGain);
  subGain.connect(droneFilterA);

  droneFilterA.connect(droneFilterB);
  droneFilterB.connect(droneDrive);
  droneDrive.connect(droneGain);
  droneGain.connect(ctx.destination);

  syncAudioParams();

  osc1.start(now);
  osc2.start(now);
  sub.start(now);
  droneOscs = [osc1, osc2, sub];
  droneActive.value = true;
  activeNoteLabel.value = 'DRONE C3';
}

const auditionNotes = [
  { label: 'C3', freqs: [130.81] },
  { label: 'Eb3', freqs: [155.56] },
  { label: 'G3', freqs: [196.0] },
  { label: 'Cmaj9', freqs: [130.81, 164.81, 196.0, 246.94, 293.66] },
];

function triggerAudition(label: string, freqs: number[]) {
  const ctx = ensureAudioCtx();
  const now = ctx.currentTime;

  const filterA = ctx.createBiquadFilter();
  const filterB = ctx.createBiquadFilter();
  const drive = ctx.createWaveShaper();
  const amp = ctx.createGain();

  const t = (morphPercent.value + 100) / 200;
  const baseFc = Math.max(50, Math.min(18000, cutoffHz.value));
  const qVal = 0.8 + (resonancePct.value / 100) * (poles.value === 12 ? 12 : 6.5);

  filterA.type = frameA.value.webAudioType;
  filterA.frequency.setValueAtTime(baseFc, now);
  filterA.Q.setValueAtTime(qVal, now);
  filterA.gain.setValueAtTime(frameA.value.formantPeaks ? 10 * (1 - t) : 4, now);

  filterB.type = frameB.value.webAudioType;
  filterB.frequency.setValueAtTime(Math.min(18000, baseFc * (0.7 + t * 0.65)), now);
  filterB.Q.setValueAtTime(Math.max(0.8, qVal * 0.8), now);
  filterB.gain.setValueAtTime(frameB.value.formantPeaks ? 10 * t : 4, now);

  drive.curve = makeDriveCurve(drivePct.value);

  const peakGain = Math.min(0.16, 0.24 / Math.sqrt(freqs.length));
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(peakGain, now + 0.03);
  amp.gain.exponentialRampToValueAtTime(peakGain * 0.55, now + 0.35);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

  filterA.connect(filterB);
  filterB.connect(drive);
  drive.connect(amp);
  amp.connect(ctx.destination);

  freqs.forEach((f) => {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f, now);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 10, now);
    osc.connect(filterA);
    osc.start(now);
    osc.stop(now + 1.3);
  });

  activeNoteLabel.value = label;
  window.setTimeout(() => {
    if (!droneActive.value && activeNoteLabel.value === label) {
      activeNoteLabel.value = null;
    }
  }, 900);
}

onUnmounted(() => {
  stopDrone();
  if (audioCtx) {
    audioCtx.close().catch(() => {});
  }
});
</script>

<template>
  <section id="zplane-lab" class="border-b border-slate-800/80 bg-[#070A10] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <!-- Section Heading -->
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">Interactive Z-Plane &amp; ZDF Ladder Lab</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Morph across eleven spectral models, including ZDF Ladder 24.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Drag directly across the filter display to sweep Cutoff and Resonance, pair the new
            zero-delay-feedback LADDER 24 with any Z-Plane frame, and audition the live Web Audio preview below.
          </p>
        </div>

        <!-- Quick Patch Selector -->
        <div class="flex flex-wrap items-center gap-1.5 rounded-md border border-slate-800 bg-[#0D1119] p-1">
          <button
            v-for="patch in quickPatches"
            :key="patch.name"
            type="button"
            class="min-h-9 rounded px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap"
            @click="loadQuickPatch(patch)"
          >
            {{ patch.name }}
          </button>
        </div>
      </div>

      <!-- Interactive Z-Plane Synthesizer Panel -->
      <div class="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <!-- Left 7 Cols: Recessed OLED Filter Graph + Live Audition Rail -->
        <div class="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B0F17] p-5 sm:p-6 lg:col-span-7">
          <div>
            <!-- OLED Readout Header -->
            <div class="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-800/80 pb-3.5">
              <div class="font-mono text-xs text-slate-300">
                <span class="text-amber-400">A: {{ frameA.code }}</span>
                <span class="mx-2 text-slate-600" aria-hidden="true">→</span>
                <span class="text-emerald-400">B: {{ frameB.code }}</span>
              </div>
              <div class="flex items-center gap-4 font-mono text-xs tabular-nums text-slate-400">
                <span>{{ poles }}-POLE ({{ poles === 12 ? '24 dB' : '12 dB' }})</span>
                <span class="text-white">{{ formattedCutoff }}</span>
                <span class="text-amber-400">MORPH {{ morphPercent > 0 ? `+${morphPercent}` : morphPercent }}%</span>
              </div>
            </div>

            <!-- Interactive SVG Frequency Response Scope -->
            <div class="mt-4 overflow-hidden rounded-md border border-slate-800/90 bg-[#05080D]">
              <svg
                ref="svgRef"
                :viewBox="`0 0 ${svgWidth} ${svgHeight}`"
                class="block h-56 w-full cursor-crosshair select-none touch-none sm:h-64"
                role="img"
                aria-label="Interactive Z-Plane filter frequency response graph. Drag horizontally for cutoff and vertically for resonance."
                @pointerdown="onCanvasPointerDown"
                @pointermove="onCanvasPointerMove"
                @pointerup="onCanvasPointerUp"
                @pointercancel="onCanvasPointerUp"
              >
                <defs>
                  <linearGradient id="zplaneMorphFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#10B981" stop-opacity="0.24" />
                    <stop offset="100%" stop-color="#10B981" stop-opacity="0.01" />
                  </linearGradient>
                </defs>

                <!-- Log Grid Lines -->
                <g stroke="#1E293B" stroke-opacity="0.55" stroke-width="1">
                  <line v-for="x in [80, 160, 240, 320, 400, 480, 560]" :key="`v-${x}`" :x1="x" y1="0" :x2="x" :y2="svgHeight" />
                  <line v-for="y in [44, 88, 132, 176]" :key="`h-${y}`" x1="0" :y1="y" :x2="svgWidth" :y2="y" />
                </g>

                <!-- Cutoff Marker -->
                <line
                  :x1="cutoffMarkerX"
                  y1="0"
                  :x2="cutoffMarkerX"
                  :y2="svgHeight"
                  stroke="#F59E0B"
                  stroke-opacity="0.45"
                  stroke-dasharray="4 4"
                  stroke-width="1.2"
                />

                <!-- Reference Frame A (Amber subtle) & Frame B (Emerald subtle) -->
                <path :d="frameAPath" fill="none" stroke="#F59E0B" stroke-opacity="0.32" stroke-width="1.25" />
                <path :d="frameBPath" fill="none" stroke="#38BDF8" stroke-opacity="0.28" stroke-width="1.25" />

                <!-- Interpolated Active Z-Plane Curve -->
                <path :d="morphFillPath" fill="url(#zplaneMorphFill)" />
                <path :d="morphPath" fill="none" stroke="#10B981" stroke-width="2.4" stroke-linejoin="round" />

                <!-- Frequency axis labels -->
                <g fill="#64748B" font-family="JetBrains Mono, monospace" font-size="10">
                  <text x="8" :y="svgHeight - 6">20 Hz</text>
                  <text x="150" :y="svgHeight - 6">120 Hz</text>
                  <text x="305" :y="svgHeight - 6">640 Hz</text>
                  <text x="455" :y="svgHeight - 6">3.5 kHz</text>
                  <text :x="svgWidth - 44" :y="svgHeight - 6">20 kHz</text>
                </g>
              </svg>
            </div>

            <p class="mt-3 text-xs text-slate-400">
              <span class="text-slate-300">{{ frameA.name }}:</span> {{ frameA.character }}
            </p>
          </div>

          <!-- Web Audio Live Audition Controls -->
          <div class="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                :class="[
                  'inline-flex min-h-10 items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500',
                  droneActive
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-amber-500 text-slate-950 hover:bg-amber-400',
                ]"
                @click="toggleDrone"
              >
                <VolumeX v-if="droneActive" class="h-4 w-4" />
                <Volume2 v-else class="h-4 w-4" />
                <span>{{ droneActive ? 'Stop Drone' : 'Drone C3' }}</span>
              </button>

              <button
                v-for="note in auditionNotes"
                :key="note.label"
                type="button"
                class="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap shrink-0"
                @click="triggerAudition(note.label, note.freqs)"
              >
                <Play class="h-3 w-3" />
                <span>{{ note.label }}</span>
              </button>
            </div>

            <span class="font-mono text-xs text-slate-500 tabular-nums">
              {{ activeNoteLabel ? `Playing ${activeNoteLabel}` : 'Web Audio Preview' }}
            </span>
          </div>
        </div>

        <!-- Right 5 Cols: Filter Model Selectors & Sliders -->
        <div class="rounded-lg border border-slate-800 bg-[#0B0F17] p-5 sm:p-6 lg:col-span-5">
          <div class="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <h3 class="font-display text-base font-semibold text-white">Filter Controls</h3>
            <div class="inline-flex rounded-md border border-slate-800 bg-[#070A10] p-0.5" role="group" aria-label="Filter pole count">
              <button
                type="button"
                :class="[
                  'min-h-8 rounded px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap',
                  poles === 6 ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-white',
                ]"
                @click="poles = 6"
              >
                6-Pole
              </button>
              <button
                type="button"
                :class="[
                  'min-h-8 rounded px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap',
                  poles === 12 ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-white',
                ]"
                @click="poles = 12"
              >
                12-Pole
              </button>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label for="zplane-frame-a" class="block font-mono text-xs text-slate-400">Frame A</label>
              <select
                id="zplane-frame-a"
                v-model="frameAId"
                class="mt-1.5 min-h-10 w-full rounded-md border border-slate-700 bg-[#070A10] px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
              >
                <option v-for="model in ZPLANE_FILTER_MODELS" :key="model.id" :value="model.id">
                  {{ model.code }} — {{ model.name }}
                </option>
              </select>
            </div>

            <div>
              <label for="zplane-frame-b" class="block font-mono text-xs text-slate-400">Frame B</label>
              <select
                id="zplane-frame-b"
                v-model="frameBId"
                class="mt-1.5 min-h-10 w-full rounded-md border border-slate-700 bg-[#070A10] px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
              >
                <option v-for="model in ZPLANE_FILTER_MODELS" :key="model.id" :value="model.id">
                  {{ model.code }} — {{ model.name }}
                </option>
              </select>
            </div>
          </div>

          <!-- Precision Sliders -->
          <div class="mt-6 space-y-5">
            <div>
              <div class="flex items-center justify-between text-xs">
                <label for="zplane-morph" class="font-medium text-slate-300">Morph A ↔ B</label>
                <span class="font-mono tabular-nums text-amber-400">
                  {{ morphPercent > 0 ? `+${morphPercent}%` : `${morphPercent}%` }}
                </span>
              </div>
              <input
                id="zplane-morph"
                v-model.number="morphPercent"
                type="range"
                min="-100"
                max="100"
                step="1"
                class="rack-slider mt-2 w-full"
              />
            </div>

            <div>
              <div class="flex items-center justify-between text-xs">
                <label for="zplane-cutoff" class="font-medium text-slate-300">Cutoff Frequency</label>
                <span class="font-mono tabular-nums text-emerald-400">{{ formattedCutoff }}</span>
              </div>
              <input
                id="zplane-cutoff"
                v-model.number="cutoffNorm"
                type="range"
                min="0"
                max="1000"
                step="1"
                class="rack-slider emerald-thumb mt-2 w-full"
              />
            </div>

            <div>
              <div class="flex items-center justify-between text-xs">
                <label for="zplane-resonance" class="font-medium text-slate-300">Resonance</label>
                <span class="font-mono tabular-nums text-slate-200">{{ resonancePct }}%</span>
              </div>
              <input
                id="zplane-resonance"
                v-model.number="resonancePct"
                type="range"
                min="0"
                max="95"
                step="1"
                class="rack-slider emerald-thumb mt-2 w-full"
              />
            </div>

            <div>
              <div class="flex items-center justify-between text-xs">
                <label for="zplane-drive" class="font-medium text-slate-300">Nonlinear ADAA Drive</label>
                <span class="font-mono tabular-nums text-amber-400">{{ drivePct }}%</span>
              </div>
              <input
                id="zplane-drive"
                v-model.number="drivePct"
                type="range"
                min="0"
                max="100"
                step="1"
                class="rack-slider mt-2 w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Interactive 6-Stage Native Rust Audio Signal Flow -->
      <div class="mt-14 border-t border-slate-800/80 pt-12">
        <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p class="font-mono text-xs text-slate-400">Zero-Allocation Audio Thread</p>
            <h3 class="mt-1 font-display text-xl font-semibold text-white">
              Audio Signal Flow Pipeline
            </h3>
          </div>
          <p class="font-mono text-xs text-slate-500">Select any DSP stage to inspect its Rust module</p>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <button
            v-for="stage in SIGNAL_FLOW_STAGES"
            :key="stage.id"
            type="button"
            :class="[
              'flex flex-col items-start rounded-md border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-amber-500',
              activeStageId === stage.id
                ? 'border-amber-500/70 bg-[#121826] text-white'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200',
            ]"
            @click="activeStageId = stage.id"
          >
            <span
              :class="[
                'font-mono text-xs tabular-nums',
                activeStageId === stage.id ? 'text-amber-400' : 'text-slate-500',
              ]"
            >
              {{ stage.step }}
            </span>
            <span class="mt-1.5 font-display text-sm font-semibold leading-snug text-white">
              {{ stage.name }}
            </span>
            <span class="mt-1 font-mono text-[11px] text-slate-500">
              {{ stage.shortSpec }}
            </span>
          </button>
        </div>

        <!-- Stage Detail Strip -->
        <div class="mt-4 grid grid-cols-1 gap-6 rounded-md border border-slate-800 bg-[#0B0F17] p-6 lg:grid-cols-12">
          <div class="lg:col-span-5">
            <p class="font-mono text-xs text-emerald-400">{{ activeStage.moduleFile }}</p>
            <h4 class="mt-1.5 font-display text-lg font-semibold text-white">
              {{ activeStage.step }}. {{ activeStage.name }}
            </h4>
            <p class="mt-2 text-sm leading-relaxed text-slate-300">
              {{ activeStage.description }}
            </p>
          </div>
          <ul class="space-y-2.5 border-t border-slate-800/80 pt-4 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <li
              v-for="item in activeStage.details"
              :key="item"
              class="text-sm leading-relaxed text-slate-300"
            >
              <span class="mr-2 font-mono text-amber-500" aria-hidden="true">—</span>
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
