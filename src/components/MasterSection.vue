<script setup lang="ts">
import { computed } from 'vue';
import { BookOpen, Maximize2 } from 'lucide-vue-next';
import { useZ16Store } from '../composables/useZ16Store';

const emit = defineEmits<{
  (e: 'open-guide'): void;
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
}>();

const { rackScreen } = useZ16Store();
const screen = computed(() => {
  const { image: src, title, alt } = rackScreen('master');
  return { src, title, alt };
});

const targets = [
  { name: 'Streaming', loudness: '-14 LUFS', file: '24-bit WAV' },
  { name: 'CD', loudness: '-11 LUFS', file: '16-bit WAV, 44.1 kHz' },
  { name: 'Club', loudness: '-8 LUFS', file: '24-bit WAV' },
  { name: 'Custom', loudness: '-40 to -5 LUFS', file: 'As you choose' },
];

const tools = [
  {
    title: 'A and B, equally loud',
    detail:
      'The recording and its master play together, in step. Change from one to the other without losing the point, at the same loudness, so that you judge the sound and not the volume.',
  },
  {
    title: 'An equalizer you can see',
    detail:
      'Six bands to drag on the spectrum, heard while you move them. The two spectra lie one over the other, of the whole piece or live, with the difference under them.',
  },
  {
    title: 'A compressor for each register',
    detail:
      'Lows, mids and highs on their own. It sets itself on the levels of the recording and gives each band its level back, so the balance stays yours.',
  },
  {
    title: 'A limiter that keeps its word',
    detail:
      'It looks ahead and measures the peaks between the samples too. The whole piece is gone through until the loudness is the one you asked for, under the ceiling.',
  },
];
</script>

<template>
  <section id="master" class="border-b border-slate-800/80 bg-[#0A0E16] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">Master · Standalone app</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            From the performance to a file you can publish.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Record what you play, choose where it goes, listen to the result against the original, save it as WAV or MP3. Your recording is
            never touched, and any WAV, FLAC or MP3 will do.
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-10 items-center gap-2 self-start rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap lg:self-end"
          @click="emit('open-guide')"
        >
          <BookOpen class="h-4 w-4" />
          <span>Read the Master Guide</span>
        </button>
      </div>

      <button
        type="button"
        class="group relative mt-10 block w-full overflow-hidden rounded-lg border border-slate-800 bg-[#06090F] text-left focus-visible:outline-2 focus-visible:outline-amber-500"
        :aria-label="`Inspect ${screen.title} screenshot fullscreen`"
        @click="emit('inspect-image', screen)"
      >
        <img :src="screen.src" :alt="screen.alt" width="1200" height="830" loading="lazy" referrerpolicy="no-referrer" class="block h-auto w-full" />
        <span
          class="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded bg-slate-950/85 px-2.5 py-1.5 font-mono text-[11px] text-slate-200 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        >
          <Maximize2 class="h-3 w-3 text-amber-400" />
          <span>Inspect</span>
        </span>
      </button>

      <div class="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <table class="w-full self-start border-collapse text-left text-sm lg:col-span-5">
          <caption class="pb-3 text-left text-xs text-slate-400">
            Loudness of the whole piece (EBU R 128). True peaks under -1 dBTP. From any master, also an MP3 of 128 to 320 kbps.
          </caption>
          <thead>
            <tr class="border-b border-slate-700 text-xs text-slate-400">
              <th scope="col" class="py-2 pr-4 font-medium">For</th>
              <th scope="col" class="py-2 pr-4 font-medium">Loudness</th>
              <th scope="col" class="py-2 font-medium">File</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="target in targets" :key="target.name" class="border-b border-slate-800/80">
              <th scope="row" class="py-3 pr-4 font-display text-base font-semibold text-white">{{ target.name }}</th>
              <td class="py-3 pr-4 font-mono text-xs tabular-nums text-amber-400">{{ target.loudness }}</td>
              <td class="py-3 text-xs text-slate-300">{{ target.file }}</td>
            </tr>
          </tbody>
        </table>

        <dl class="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:col-span-7">
          <div v-for="tool in tools" :key="tool.title">
            <dt class="font-display text-base font-semibold text-white">{{ tool.title }}</dt>
            <dd class="mt-1.5 text-sm leading-relaxed text-slate-400">{{ tool.detail }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>
