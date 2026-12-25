<script setup lang="ts">
import { computed, ref } from 'vue';
import { ArrowRight, Maximize2 } from 'lucide-vue-next';
import { useReleases } from '../composables/useReleases';
import { useZ16Store } from '../composables/useZ16Store';
import { REPO_URL } from '../site';

const emit = defineEmits<{
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
}>();

const { rackScreen } = useZ16Store();
const { release } = useReleases();

const heroSlide = ref<'main' | 'splash'>('main');
const imgFailed = ref(false);

const slides = computed(() => ({
  main: {
    src: rackScreen('main-panel').image,
    title: 'Main Panel — Recessed OLED & 16 Hardware Macros',
    alt: 'SY.CORE Z-16 Main Panel showing recessed OLED display, live filter curve, and MIDI A to P encoders',
  },
  splash: {
    src: rackScreen('splashscreen').image,
    title: 'Hardware Boot Screen — 12-Pole Morph Filter Scope',
    alt: 'SY.CORE Z-16 2U studio rack boot screen with Morph Filter Scope and 48 kHz 32-bit Rust DSP readout',
  },
}));

function selectSlide(next: 'main' | 'splash') {
  imgFailed.value = false;
  heroSlide.value = next;
}
</script>

<template>
  <section id="top" class="relative overflow-hidden border-b border-slate-800/80 bg-[#070A10]">
    <!-- Subtle top architectural light falloff -->
    <div
      class="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-60"
      style="background: radial-gradient(60% 60% at 50% 0%, rgba(245, 158, 11, 0.09), transparent 72%);"
      aria-hidden="true"
    />

    <div class="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
      <div class="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <!-- Left Proposition Column -->
        <div class="lg:col-span-5">
          <p class="font-mono text-xs tracking-wide text-slate-400">
            <span>19&quot; 2U Studio Rack</span>
            <span class="mx-2 text-slate-600" aria-hidden="true">·</span>
            <span>Native Rust DSP</span>
            <span class="mx-2 text-slate-600" aria-hidden="true">·</span>
            <span>Standalone + VST3 / CLAP</span>
          </p>

          <h1
            class="mt-5 font-display font-bold tracking-tight text-white text-balance"
            style="font-size: clamp(2.25rem, 3.8vw, 3.5rem); line-height: 1.08;"
          >
            Sixteen channels of morphing filters and native Rust DSP.
          </h1>

          <p class="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
            Inspired by the hardware rack samplers of the 1990s, SY.CORE Z-16 combines a 128-voice
            4-point PolyBLEP dual-oscillator synth, ZDF <span class="font-mono text-sm text-emerald-400">LADDER 24</span>
            and morphing spectral filters, a 24-cord modulation matrix, sixteen generative step sequencers, an 11-track polymetric Drum Machine, a 16-pad performance page, 3-zone Keyboard Split,
            and native <span class="font-mono text-sm text-slate-200">.E4B</span> /
            <span class="font-mono text-sm text-slate-200">.SF2</span> /
            <span class="font-mono text-sm text-slate-200">.SFZ</span> playback—as a standalone app,
            or as a VST3 / CLAP plugin inside your DAW. Free and open source.
          </p>

          <div class="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#download"
              class="inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
            >
              <span>{{ release ? `Download ${release.tag}` : 'Get SY.CORE Z-16' }}</span>
              <ArrowRight class="h-4 w-4 shrink-0" />
            </a>

            <a
              href="#step-sequencer"
              class="inline-flex min-h-11 items-center rounded-md border border-slate-700 bg-slate-900/70 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 whitespace-nowrap shrink-0"
            >
              Try It in the Browser
            </a>
          </div>

          <p class="mt-4 text-xs text-slate-400">
            Free software, GNU GPL v3 ·
            <a :href="REPO_URL" target="_blank" rel="noopener" class="underline underline-offset-2 hover:text-white">Source code on GitHub</a>
          </p>
        </div>

        <!-- Right Focal Hardware Frame -->
        <div class="lg:col-span-7">
          <div class="overflow-hidden rounded-lg border border-slate-800 bg-[#0D1119] shadow-2xl shadow-black/70">
            <!-- Minimal Frame Bar -->
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-[#0A0E16] px-4 py-2.5">
              <div class="inline-flex items-center gap-1 rounded-md bg-slate-900 p-1" role="group" aria-label="Switch hero hardware preview">
                <button
                  type="button"
                  :class="[
                    'min-h-8 rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                    heroSlide === 'main'
                      ? 'bg-slate-800 text-amber-400'
                      : 'text-slate-400 hover:text-slate-200',
                  ]"
                  @click="selectSlide('main')"
                >
                  Main Panel
                </button>
                <button
                  type="button"
                  :class="[
                    'min-h-8 rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                    heroSlide === 'splash'
                      ? 'bg-slate-800 text-amber-400'
                      : 'text-slate-400 hover:text-slate-200',
                  ]"
                  @click="selectSlide('splash')"
                >
                  Boot Scope
                </button>
              </div>

              <button
                type="button"
                class="inline-flex min-h-9 items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap"
                @click="emit('inspect-image', slides[heroSlide])"
              >
                <Maximize2 class="h-3.5 w-3.5" />
                <span>Inspect Fullscreen</span>
              </button>
            </div>

            <!-- Screenshot Surface -->
            <button
              type="button"
              class="group relative block w-full overflow-hidden bg-[#080B12] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-500"
              :aria-label="`Inspect ${slides[heroSlide].title} fullscreen`"
              @click="emit('inspect-image', slides[heroSlide])"
            >
              <img
                v-if="!imgFailed"
                :src="slides[heroSlide].src"
                :alt="slides[heroSlide].alt"
                referrerpolicy="no-referrer"
                class="block aspect-[3/2] w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.01]"
                @error="imgFailed = true"
              />
              <div
                v-else
                class="flex aspect-[3/2] w-full flex-col items-center justify-center bg-slate-900 p-8 text-center"
              >
                <p class="font-display text-lg font-semibold text-white">SY.CORE Z-16 Faceplate</p>
                <p class="mt-1 text-sm text-slate-400">{{ slides[heroSlide].title }}</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Full-Width 4-Column Hairline Technical Strip -->
      <dl class="mt-14 grid grid-cols-2 divide-y divide-slate-800/80 border-y border-slate-800/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div class="py-5 sm:pr-6">
          <dt class="text-xs text-slate-400">Dual-Osc &amp; Polyphony</dt>
          <dd class="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
            16 Ch <span class="text-slate-600">/</span> 128 Vox
          </dd>
          <p class="mt-1 text-xs text-slate-500">4-Pt PolyBLEP · OSC B + PWM · Drift · 3-Zone Split</p>
        </div>

        <div class="py-5 sm:px-6">
          <dt class="text-xs text-slate-400">Morph Filter &amp; ZDF Ladder</dt>
          <dd class="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-emerald-400">
            11 Models
          </dd>
          <p class="mt-1 text-xs text-slate-500">LADDER 24 (ZDF) · 6/12-pole morph · ADAA drive</p>
        </div>

        <div class="py-5 sm:px-6">
          <dt class="text-xs text-slate-400">Drums &amp; Modulation</dt>
          <dd class="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-amber-400">
            11 Trk <span class="text-slate-600">/</span> 24 Cords
          </dd>
          <p class="mt-1 text-xs text-slate-500">Polymetric Drum Machine · Euclidean · Cord-to-Cord</p>
        </div>

        <div class="py-5 sm:pl-6">
          <dt class="text-xs text-slate-400">Multi-Out &amp; Plugin</dt>
          <dd class="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
            VST3 <span class="text-slate-600">/</span> CLAP
          </dd>
          <p class="mt-1 text-xs text-slate-500">Native plugin · 8 Stereo / 8 Mono outs</p>
        </div>
      </dl>
    </div>
  </section>
</template>
