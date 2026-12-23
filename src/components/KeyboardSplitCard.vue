<script setup lang="ts">
import { computed, ref } from 'vue';
import { Keyboard } from 'lucide-vue-next';

interface SplitZone {
  id: number;
  name: string;
  enabled: boolean;
  low: number; // MIDI 0..127
  high: number;
  parts: string;
  latch: boolean;
  latchMode: 'FIFO' | 'BLOCK';
  hold: number;
  colorBar: string;
  colorText: string;
}

const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToName(n: number): string {
  const clamped = Math.max(0, Math.min(127, Math.round(n)));
  const octave = Math.floor(clamped / 12) - 1;
  return `${noteNames[clamped % 12]}${octave}`;
}

const splitEnabled = ref(true);
const keyboardMidiCh = ref(1);
const testedMidiNote = ref<number>(60); // C4

const zones = ref<SplitZone[]>([
  {
    id: 1,
    name: 'Split 1 · Bass Layer',
    enabled: true,
    low: 24, // C1
    high: 59, // B3
    parts: 'CH 01 + CH 02',
    latch: true,
    latchMode: 'FIFO',
    hold: 1,
    colorBar: 'bg-amber-500/80 border-amber-400',
    colorText: 'text-amber-400',
  },
  {
    id: 2,
    name: 'Split 2 · Keys / Organ',
    enabled: true,
    low: 48, // C3 (overlaps Split 1 from C3..B3!)
    high: 83, // B5
    parts: 'CH 03',
    latch: false,
    latchMode: 'FIFO',
    hold: 3,
    colorBar: 'bg-emerald-500/75 border-emerald-400',
    colorText: 'text-emerald-400',
  },
  {
    id: 3,
    name: 'Split 3 · Formant Lead',
    enabled: true,
    low: 72, // C5 (overlaps Split 2 from C5..B5!)
    high: 108, // C8
    parts: 'CH 04 + CH 05',
    latch: false,
    latchMode: 'BLOCK',
    hold: 2,
    colorBar: 'bg-sky-500/75 border-sky-400',
    colorText: 'text-sky-400',
  },
]);

function clampRange(zone: SplitZone, changed: 'low' | 'high') {
  if (changed === 'low' && zone.low > zone.high) {
    zone.high = zone.low;
  } else if (changed === 'high' && zone.high < zone.low) {
    zone.low = zone.high;
  }
}

const testKeys = [
  { midi: 36, label: 'C2' },
  { midi: 43, label: 'G2' },
  { midi: 48, label: 'C3' },
  { midi: 55, label: 'G3' },
  { midi: 60, label: 'C4' },
  { midi: 67, label: 'G4' },
  { midi: 72, label: 'C5' },
  { midi: 79, label: 'G5' },
  { midi: 84, label: 'C6' },
  { midi: 96, label: 'C7' },
];

const triggeredZones = computed(() => {
  if (!splitEnabled.value) return [];
  return zones.value.filter(
    (z) => z.enabled && testedMidiNote.value >= z.low && testedMidiNote.value <= z.high,
  );
});
</script>

<template>
  <div
    id="keyboard-split"
    class="mt-16 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]"
  >
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-[#0D121C] px-6 py-4">
      <div>
        <div class="flex items-center gap-2 font-mono text-xs text-amber-500">
          <Keyboard class="h-3.5 w-3.5" />
          <span>New · 3-Zone Keyboard Split &amp; Per-Split Latch</span>
        </div>
        <h3 class="mt-1 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
          Divide one MIDI keyboard across three overlapping zones.
        </h3>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center gap-2 font-mono text-xs text-slate-400">
          <label for="ks-ch">KBD CH</label>
          <select
            id="ks-ch"
            v-model.number="keyboardMidiCh"
            class="min-h-9 rounded border border-slate-700 bg-[#070A10] px-2 py-1 font-mono text-xs text-white focus:border-amber-500 focus:outline-none"
          >
            <option v-for="ch in 16" :key="ch" :value="ch">CH {{ String(ch).padStart(2, '0') }}</option>
          </select>
        </div>

        <button
          type="button"
          :class="[
            'min-h-9 rounded-md border px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap',
            splitEnabled
              ? 'border-emerald-500/80 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white',
          ]"
          @click="splitEnabled = !splitEnabled"
        >
          {{ splitEnabled ? 'SPLIT: ON' : 'SPLIT: OFF' }}
        </button>
      </div>
    </div>

    <div class="p-6">
      <!-- 128-Note Visual Span Bar -->
      <div class="rounded-md border border-slate-800 bg-[#06090F] p-4">
        <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
          <span>128-Note Span (C-1 to G9) · Overlapping ranges trigger all matching splits</span>
          <span class="tabular-nums text-white">
            Test Key: {{ midiToName(testedMidiNote) }} (MIDI {{ testedMidiNote }})
          </span>
        </div>

        <!-- 3 Zone Tracks -->
        <div class="relative mt-3 space-y-2">
          <!-- Playhead indicator line -->
          <div
            class="pointer-events-none absolute inset-y-0 z-10 w-px bg-white/80"
            :style="{ left: `${(testedMidiNote / 127) * 100}%` }"
            aria-hidden="true"
          />

          <div
            v-for="zone in zones"
            :key="`bar-${zone.id}`"
            class="relative h-6 overflow-hidden rounded-xs border border-slate-800/80 bg-slate-950"
          >
            <div
              v-if="splitEnabled && zone.enabled"
              :class="['absolute inset-y-0 border-x transition-all duration-150', zone.colorBar]"
              :style="{
                left: `${(zone.low / 127) * 100}%`,
                width: `${Math.max(1.5, ((zone.high - zone.low + 1) / 128) * 100)}%`,
              }"
            >
              <span class="block truncate px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-950">
                {{ zone.parts }} ({{ midiToName(zone.low) }}–{{ midiToName(zone.high) }})
              </span>
            </div>
          </div>
        </div>

        <!-- Interactive Test Keys Strip -->
        <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="key in testKeys"
              :key="key.midi"
              type="button"
              :class="[
                'min-h-8 rounded border px-2.5 py-1 font-mono text-xs transition-colors',
                testedMidiNote === key.midi
                  ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white',
              ]"
              @click="testedMidiNote = key.midi"
            >
              {{ key.label }}
            </button>
          </div>

          <p class="font-mono text-xs text-slate-400">
            <template v-if="!splitEnabled">
              Split bypassed — notes route to CH {{ String(keyboardMidiCh).padStart(2, '0') }} MIDI IN
            </template>
            <template v-else-if="triggeredZones.length === 0">
              No active split covers {{ midiToName(testedMidiNote) }}
            </template>
            <template v-else>
              Fires:
              <span class="text-emerald-400">
                {{ triggeredZones.map((z) => z.parts).join(' + ') }}
              </span>
            </template>
          </p>
        </div>
      </div>

      <!-- 3 Split Zone Controls -->
      <div class="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          v-for="zone in zones"
          :key="zone.id"
          class="rounded-md border border-slate-800 bg-[#0D121C] p-4"
        >
          <div class="flex items-center justify-between gap-2">
            <p :class="['font-display text-sm font-semibold', zone.colorText]">
              {{ zone.name }}
            </p>
            <button
              type="button"
              :class="[
                'min-h-7 rounded border px-2 py-0.5 font-mono text-[11px] transition-colors',
                zone.enabled
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-500',
              ]"
              @click="zone.enabled = !zone.enabled"
            >
              {{ zone.enabled ? 'ON' : 'OFF' }}
            </button>
          </div>

          <p class="mt-1 font-mono text-xs text-slate-400">
            Parts: <span class="text-slate-200">{{ zone.parts }}</span>
          </p>

          <div class="mt-4 space-y-3">
            <div>
              <div class="flex items-center justify-between font-mono text-[11px] text-slate-400">
                <span>LOW NOTE</span>
                <span class="tabular-nums text-white">{{ midiToName(zone.low) }}</span>
              </div>
              <input
                v-model.number="zone.low"
                type="range"
                min="0"
                max="127"
                :aria-label="`${zone.name} low note`"
                class="rack-slider mt-1.5 w-full"
                @input="clampRange(zone, 'low')"
              />
            </div>

            <div>
              <div class="flex items-center justify-between font-mono text-[11px] text-slate-400">
                <span>HIGH NOTE</span>
                <span class="tabular-nums text-white">{{ midiToName(zone.high) }}</span>
              </div>
              <input
                v-model.number="zone.high"
                type="range"
                min="0"
                max="127"
                :aria-label="`${zone.name} high note`"
                class="rack-slider emerald-thumb mt-1.5 w-full"
                @input="clampRange(zone, 'high')"
              />
            </div>
          </div>

          <!-- Per-Split Latch Controls -->
          <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 font-mono text-[11px]">
            <button
              type="button"
              :class="[
                'min-h-8 rounded border px-2.5 py-1 transition-colors',
                zone.latch
                  ? 'border-amber-500/70 bg-amber-500/15 text-amber-300'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white',
              ]"
              @click="zone.latch = !zone.latch"
            >
              LATCH: {{ zone.latch ? 'ON' : 'OFF' }}
            </button>

            <div class="flex items-center gap-1.5 text-slate-400">
              <button
                type="button"
                class="min-h-8 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 hover:border-slate-600"
                @click="zone.latchMode = zone.latchMode === 'FIFO' ? 'BLOCK' : 'FIFO'"
              >
                {{ zone.latchMode }}
              </button>
              <button
                type="button"
                class="min-h-8 rounded border border-slate-700 bg-slate-900 px-2 py-1 tabular-nums text-slate-200 hover:border-slate-600"
                @click="zone.hold = (zone.hold % 5) + 1"
              >
                HOLD {{ zone.hold }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <p class="mt-4 text-xs text-slate-400">
        Pitch bend, Mod Wheel, Aftertouch, Sustain, and CCs forward to every active split’s parts;
        bind any pedal or button via MIDI Learn to switch each split’s Latch on stage and export splits to
        <span class="font-mono text-slate-300">keyboard_split.json</span>.
      </p>
    </div>
  </div>
</template>
