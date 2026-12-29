<script setup lang="ts">
import { computed } from 'vue';
import { BookOpen, Disc3, Keyboard, ListMusic, Maximize2, Mic } from 'lucide-vue-next';
import { useZ16Store } from '../composables/useZ16Store';
import VideoCard from './VideoCard.vue';

const emit = defineEmits<{
  (e: 'open-guide', guide: 'performance' | 'launchkey'): void;
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
}>();

const { rackScreen } = useZ16Store();

const screens = computed(() =>
  [
    { id: 'performance', caption: 'Performance: the parts above, the sounds to play below, the controls of each part, and the stages' },
    { id: 'setlist', caption: 'Setlist: two tracks, each with its performance' },
  ].map(({ id, caption }) => {
    const { image: src, title, alt } = rackScreen(id);
    return { id, caption, src, title, alt };
  }),
);

const cards = [
  {
    icon: Keyboard,
    title: 'Novation Launchkey MK4, nothing to learn',
    where: 'Standalone app',
    detail:
      'Plug it in and it is the page: pads with their colours, faders on the volumes, encoders on the selected part, names and values on the display.',
    points: [
      'The buttons under the faders recall the eight stages, Record starts and ends a recording.',
      '▲ ▼ beside the encoders change the sound of the selected part while it plays; those beside the pads, the performance.',
      'It can play the rack too: sixteen parts on the pads, their volumes and mutes, sounds and drum patterns.',
    ],
  },
  {
    icon: ListMusic,
    title: 'Setlist with crossfade',
    where: 'Standalone app',
    detail:
      'Put the tracks of a concert in a row, MP3, WAV or FLAC. Each one brings the performance to play over it, ready before the track begins.',
    points: [
      'A crossfade up to 30 seconds for the whole setlist, or a different one for each track.',
      'A track can recall a stage and start the performance with it, after the seconds you choose.',
    ],
  },
  {
    icon: Mic,
    title: 'REC: what you hear, in a WAV',
    where: 'Standalone app',
    detail:
      'One button records the output in a 24-bit stereo file, called after the performance with its style, tempo and key, in the folder you choose.',
    points: [
      'With Play: the recording waits, and begins exactly with the performance.',
      'With or without the tracks of the setlist; or in 32-bit float, before the limiter, to make a master of it.',
    ],
  },
];

const demos = [
  { style: 'Berlin School', names: 'Berlin Night Train · Radio Telescope · Autumn Motorway · Crystal Observatory · Phase Garden · Night Running' },
  { style: 'Drum & Bass', names: 'Concrete Rain · Glass Elevator · Iron Swarm · Jungle Paper · Midnight Ferry' },
  { style: 'Ambient', names: 'Still Water Hours · Cloud Harbour · Snow on Antennas · Deep Greenhouse' },
  { style: 'EDM', names: 'Skyline Lift · Neon Parade · Afterglow Avenue' },
  { style: 'Rock · Pop · Funk · Reggae', names: 'Gasoline Sunset · Postcard Summer · Corner Pocket · Sunday Dub' },
  { style: 'Techno · Electronic', names: 'Tunnel Nine · Soft Circuits' },
  { style: 'Industrial · Experimental', names: 'Rust Cathedral · Broken Barometer' },
];
</script>

<template>
  <section id="live" class="border-b border-slate-800/80 bg-[#070A10] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">Performance</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Play the whole rack with sixteen pads.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            One Play for everything. The upper pads choose a part, the lower ones bring in its sequences, its sounds or the
            drum patterns, always in time. Begin with a demo, or with a template in your key. Works on a touch screen, with any MIDI controller, and inside the plugin too.
          </p>
        </div>

        <button
          type="button"
          class="inline-flex min-h-10 items-center gap-2 self-start rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap lg:self-end"
          @click="emit('open-guide', 'performance')"
        >
          <BookOpen class="h-4 w-4" />
          <span>Read the Performance Guide</span>
        </button>
      </div>

      <dl class="mt-10 grid grid-cols-1 divide-y divide-slate-800/80 border-y border-slate-800/80 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div class="py-5 sm:pr-6">
          <dt class="font-display text-base font-semibold text-white">Loop, or a single time</dt>
          <dd class="mt-1.5 text-sm leading-relaxed text-slate-400">
            A touch starts a sequence in loop from the next bar; two quick touches play it once, then what was there comes back.
          </dd>
        </div>
        <div class="py-5 sm:px-6">
          <dt class="font-display text-base font-semibold text-white">Eight stages</dt>
          <dd class="mt-1.5 text-sm leading-relaxed text-slate-400">
            Keep who plays what, with encoders, volumes and pans, give it a name such as Intro or Drop, and recall it all together. Fade in, fade out, or stop at the end of the bar.
          </dd>
        </div>
        <div class="py-5 sm:pl-6">
          <dt class="font-display text-base font-semibold text-white">Drums that fill by themselves</dt>
          <dd class="mt-1.5 text-sm leading-relaxed text-slate-400">
            Each drum pattern has its own autofill: off, or a fill on the last bar of every two, four, eight…
          </dd>
        </div>
      </dl>

      <figure class="mt-10">
        <VideoCard
          id="PdvstNhmnCw"
          title="A live performance without touching the mouse"
          poster="/assets/video/performance.jpg"
          length="3:16"
        />
        <figcaption class="mt-3 text-sm text-slate-400">
          <span class="text-slate-200">A live performance without touching the mouse.</span>
          Parts, stages, sounds and encoders of <em class="not-italic text-slate-300">Night Running</em>, all from a Novation Launchkey MK4.
          The video is on YouTube, and loads when you start it.
        </figcaption>
      </figure>

      <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <figure v-for="screen in screens" :key="screen.id" class="overflow-hidden rounded-lg border border-slate-800 bg-[#0D1119]">
          <button
            type="button"
            class="group relative block w-full bg-[#06090F] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-500"
            :aria-label="`Inspect ${screen.title} screenshot fullscreen`"
            @click="emit('inspect-image', { src: screen.src, title: screen.title, alt: screen.alt })"
          >
            <img
              :src="screen.src"
              :alt="screen.alt"
              width="1200"
              height="830"
              loading="lazy"
              referrerpolicy="no-referrer"
              class="block h-auto w-full"
            />
            <span
              class="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded bg-slate-950/85 px-2.5 py-1.5 font-mono text-[11px] text-slate-200 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
            >
              <Maximize2 class="h-3 w-3 text-amber-400" />
              <span>Inspect</span>
            </span>
          </button>
          <figcaption class="border-t border-slate-800/90 px-4 py-3 text-xs text-slate-400">{{ screen.caption }}</figcaption>
        </figure>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <article v-for="card in cards" :key="card.title" class="rounded-lg border border-slate-800 bg-[#0D1119] p-6">
          <p class="flex items-center gap-2 font-mono text-xs text-slate-400">
            <component :is="card.icon" class="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span>{{ card.where }}</span>
          </p>
          <h3 class="mt-2.5 font-display text-xl font-bold tracking-tight text-white">{{ card.title }}</h3>
          <p class="mt-3 text-sm leading-relaxed text-slate-300">{{ card.detail }}</p>
          <ul class="mt-4 space-y-2">
            <li v-for="point in card.points" :key="point" class="text-xs leading-relaxed text-slate-400">
              <span class="mr-2 font-mono text-emerald-400" aria-hidden="true">›</span>
              <span>{{ point }}</span>
            </li>
          </ul>
        </article>
      </div>

      <div class="mt-6 rounded-lg border border-slate-800 bg-[#0B0F17] p-6">
        <h3 class="flex items-center gap-2 font-display text-base font-semibold text-white">
          <Disc3 class="h-4 w-4 shrink-0 text-amber-500" />
          <span>Twenty-six performances ready to play</span>
        </h3>
        <dl class="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-[max-content_1fr]">
          <template v-for="demo in demos" :key="demo.style">
            <dt class="font-mono text-xs text-amber-400">{{ demo.style }}</dt>
            <dd class="text-xs leading-relaxed text-slate-300">{{ demo.names }}</dd>
          </template>
        </dl>
      </div>
    </div>
  </section>
</template>
