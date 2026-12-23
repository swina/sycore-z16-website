<script setup lang="ts">
import { computed } from 'vue';
import { Maximize2 } from 'lucide-vue-next';
import { useZ16Store } from '../composables/useZ16Store';

const emit = defineEmits<{
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
}>();

const { rackScreen } = useZ16Store();

const pillars = computed(() => [
  {
    index: '01.',
    span: 'lg:col-span-7',
    title: '4-Point PolyBLEP Dual-Osc Synth & ZDF LADDER 24',
    meta: 'Independent OSC B + PWM · Stereo WIDTH · ANALOG DRIFT · LADDER 24',
    description:
      'Clean upper-register Saw, Square/PWM, and Sub oscillators powered by 4-point cubic B-spline PolyBLEP, independent OSC B tuning (±24 st), continuous stereo WIDTH, per-voice ANALOG DRIFT, and a warm zero-delay-feedback transistor ladder filter.',
    image: rackScreen('voice-filter').image,
    alt: 'SY.CORE Z-16 Voice and Filter editor showing the morph filter controls, dual oscillators, envelopes, and LFOs',
    highlights: [
      'ANALOG DRIFT adds independent ±6 ct oscillator wander, ±3 ct note tolerance, and ±0.15 oct voice-card cutoff spread.',
      'Route any LFO to Synth Pulse Width (±45% PWM) or Synth OSC B Level; dial WIDTH from 0% unison to 100% stereo spread.',
    ],
  },
  {
    index: '02.',
    span: 'lg:col-span-5',
    title: '24-Slot Cord-to-Cord Matrix & 3-Zone Keyboard Split',
    meta: '33 Sources · 74 Destinations · 3 Split Ranges + Per-Split Latch',
    description:
      'Patch Envelopes, clock-synced LFOs, MIDI A–P macros, and Sequencer P1–P8 across 24 bipolar cords—then divide a single controller into up to three overlapping or adjacent Keyboard Split zones with independent FIFO/BLOCK Latch.',
    image: rackScreen('mod-matrix').image,
    alt: 'SY.CORE Z-16 24-slot Patch Bay modulation matrix with colored cord-to-cord routing cables',
    highlights: [
      'Modulate Coord 01–24 depth dynamically from ModWheel, Aftertouch, or Env 3 in Patch Bay, Pin, or Classic view.',
      'MIDI-learn any pedal or button to toggle Latch per Keyboard Split zone hands-free on stage.',
    ],
  },
  {
    index: '03.',
    span: 'lg:col-span-5',
    title: 'Native .E4B / .SF2 Sampling, 8-Bus Out & VST3 / CLAP',
    meta: '4-Point Hermite · .z16 Sound Packs · Native Plugin',
    description:
      'Load your own .E4B libraries, batch .SF2/.ZIP banks, .SFZ instruments, and chromatic .WAV folders—routed across 8 stereo / 8 mono buses or straight into your DAW mixer from the plugin.',
    image: rackScreen('output-bus').image,
    alt: 'SY.CORE Z-16 Output and Bus Matrix showing 8 stereo buses and global Aux FX A and B returns',
    highlights: [
      'The VST3 / CLAP plugin runs the same Rust engine and interface inside your DAW, and saves everything in the project.',
      'Self-contained .z16 Sound Packs bundle full banks and rendered WAV samples into one portable archive.',
    ],
  },
  {
    index: '04.',
    span: 'lg:col-span-7',
    title: '16-Category Preset Gen (Organ & Drum/Perc) & 11-Track Drums',
    meta: 'Drawbar Organ · One-Shot Drum/Perc · 32-Harmonic FFT · Polymetric Drums',
    description:
      'Synthesize drawbar tonewheel organs, punchy one-shot drums, and Analog Ladder 24 patches with offline FFT harmonic inspection—plus drive live arrangements with the built-in 11-track polymetric Drum Machine and 16 per-part 64-step sequencers.',
    image: rackScreen('preset-gen').image,
    alt: 'SY.CORE Z-16 Parametric Preset Generator with live FFT spectrum and 32-harmonic analyzer',
    highlights: [
      'Organ builds 8\'/4\'/2 2/3\'/2\'/16\' drawbar voices with key click; Drum/Perc synthesizes pitched kicks, noise hats, and FM percussion.',
      'Mark any Preset FX Template as ★ DEFAULT so every generated patch inherits your preferred FX chain automatically.',
    ],
  },
]);
</script>

<template>
  <section id="architecture" class="border-b border-slate-800/80 bg-[#0A0E16] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="max-w-2xl">
        <p class="font-mono text-xs text-amber-500">Core Engine Architecture</p>
        <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
          Built like a studio rack, engineered in native Rust.
        </h2>
        <p class="mt-3 text-base text-slate-400">
          Zero audio-thread heap allocations, 4-point PolyBLEP oscillators, ZDF ladder and morphing
          filters, 11-track polymetric drums, and a native VST3 / CLAP plugin in one cohesive chassis.
        </p>
      </div>

      <!-- Asymmetric 12-Column Editorial Bento -->
      <div class="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <article
          v-for="pillar in pillars"
          :key="pillar.index"
          :class="[
            'flex flex-col justify-between overflow-hidden rounded-lg border border-slate-800 bg-[#0D1119]',
            pillar.span,
          ]"
        >
          <div class="p-6 sm:p-7">
            <p class="font-mono text-xs text-slate-400">{{ pillar.meta }}</p>
            <h3 class="mt-2.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              <span class="mr-2 font-mono text-amber-500">{{ pillar.index }}</span>{{ pillar.title }}
            </h3>
            <p class="mt-3 text-sm leading-relaxed text-slate-300">
              {{ pillar.description }}
            </p>
            <ul class="mt-4 space-y-2">
              <li
                v-for="point in pillar.highlights"
                :key="point"
                class="text-xs leading-relaxed text-slate-400"
              >
                <span class="mr-2 font-mono text-emerald-400" aria-hidden="true">›</span>
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            class="group relative block border-t border-slate-800/90 bg-[#06090F] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-500"
            :aria-label="`Inspect ${pillar.title} screenshot fullscreen`"
            @click="
              emit('inspect-image', {
                src: pillar.image,
                title: pillar.title,
                alt: pillar.alt,
              })
            "
          >
            <img
              :src="pillar.image"
              :alt="pillar.alt"
              referrerpolicy="no-referrer"
              loading="lazy"
              class="block aspect-[16/9] w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.015]"
            />
            <span
              class="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded bg-slate-950/85 px-2.5 py-1.5 font-mono text-[11px] text-slate-200 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
            >
              <Maximize2 class="h-3 w-3 text-amber-400" />
              <span>Inspect</span>
            </span>
          </button>
        </article>
      </div>
    </div>
  </section>
</template>
