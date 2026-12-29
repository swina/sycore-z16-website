<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef } from 'vue';
import { Pause, Play } from 'lucide-vue-next';
import { listenTracks, type ListenTrack } from '../data/listen';

const audio = ref<HTMLAudioElement | null>(null);
const current = shallowRef<ListenTrack | null>(null); // compared with those of the list: not a proxy
const playing = ref(false);
const time = ref(0);
const failed = ref(false);
/** Where to begin, until the file is known */
let wanted: number | null = null;

const stage = computed(() => {
  if (!current.value || time.value <= 0) return null;
  return [...current.value.stages].reverse().find(([from]) => time.value >= from)?.[1] ?? null;
});

const isOn = (track: ListenTrack) => current.value === track;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const played = (track: ListenTrack, i: number) => isOn(track) && time.value / track.seconds > i / track.peaks.length;

/** Files taken whole. The server doesn't send a piece of a file, so the browser can't jump in one that is still
 *  arriving: to jump, the track goes on from here. Only when it is asked for. */
const whole = new Map<string, Promise<string>>();
function wholeFile(src: string): Promise<string> {
  let file = whole.get(src);
  if (!file) {
    file = fetch(src).then(async (res) => {
      if (!res.ok) throw new Error(`${res.status}`);
      return URL.createObjectURL(await res.blob());
    });
    file.catch(() => whole.delete(src)); // tried again the next time
    whole.set(src, file);
  }
  return file;
}
/** Grows at every start and jump: only the last one counts */
let asked = 0;

/** One player for all: a track stops the one before. */
async function start(track: ListenTrack, from?: number) {
  const player = audio.value;
  if (!player) return;
  failed.value = false;
  const mine = ++asked;
  if (isOn(track)) from ??= wanted ?? undefined; // PLAY while a jump is still on its way
  if (!isOn(track)) {
    player.pause();
    current.value = track;
    wanted = null;
    time.value = 0;
    if (from === undefined) player.src = track.src;
  }
  if (from !== undefined) {
    wanted = from; // the clock waits there
    time.value = from;
    let src = track.src;
    try {
      src = await wholeFile(track.src);
    } catch {
      // as it comes: the browser does what it can
    }
    if (mine !== asked) return;
    if (player.src !== new URL(src, location.href).href) player.src = src;
    else if (player.readyState > 0) known();
  }
  try {
    await player.play();
  } catch (e) {
    // another track was chosen meanwhile: not an error
    if ((e as DOMException).name !== 'AbortError') failed.value = true;
  }
}

function toggle(track: ListenTrack) {
  if (isOn(track) && playing.value) audio.value?.pause();
  else void start(track);
}

function seek(track: ListenTrack, event: Event) {
  void start(track, Number((event.target as HTMLInputElement).value));
}

function known() {
  if (audio.value && wanted !== null) audio.value.currentTime = wanted;
  wanted = null;
}

function moved() {
  if (wanted === null) time.value = audio.value?.currentTime ?? 0;
}

function ended() {
  playing.value = false;
  time.value = 0;
}

onUnmounted(() => {
  audio.value?.pause();
  whole.forEach((file) => void file.then(URL.revokeObjectURL, () => {}));
});
</script>

<template>
  <section id="listen" class="border-b border-slate-800/80 bg-[#0A0E16] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="max-w-2xl">
        <p class="font-mono text-xs text-amber-500">Listen</p>
        <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
          Hear it first. Then open it and take it apart.
        </h2>
        <p class="mt-3 text-base text-slate-400">
          Four of the performances that come with the app, going from one stage to the next. Load the same one and play it
          your way.
        </p>
        <p class="mt-4 border-l-2 border-amber-500 pl-4 text-base text-slate-200">
          Made with the Z-16 and nothing else: its synthesizer, its step sequencers, its drum machine and its effects, recorded
          straight from its own output. No other instruments, no plugins, no DAW.
        </p>
      </div>

      <audio
        ref="audio"
        preload="none"
        @loadedmetadata="known"
        @play="playing = true"
        @pause="playing = false"
        @ended="ended"
        @timeupdate="moved"
        @error="failed = current !== null"
      />

      <ul class="mt-10 divide-y divide-slate-800/80 border-y border-slate-800/80">
        <li
          v-for="track in listenTracks"
          :key="track.name"
          class="grid grid-cols-[3rem_1fr] items-center gap-x-4 gap-y-4 py-6 lg:grid-cols-[3rem_20rem_1fr] lg:gap-x-6"
        >
          <button
            type="button"
            class="flex h-12 w-12 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            :class="isOn(track) ? 'border-amber-500 bg-amber-500 text-slate-950' : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/60 hover:text-amber-400'"
            :aria-label="`${isOn(track) && playing ? 'Pause' : 'Play'} ${track.name}`"
            @click="toggle(track)"
          >
            <Pause v-if="isOn(track) && playing" class="h-5 w-5" />
            <Play v-else class="ml-0.5 h-5 w-5" />
          </button>

          <div class="min-w-0">
            <h3 class="font-display text-lg font-semibold text-white">{{ track.name }}</h3>
            <p class="mt-0.5 font-mono text-xs text-amber-400">{{ track.style }} · {{ track.bpm }} BPM</p>
            <p class="mt-1.5 text-sm leading-relaxed text-slate-400">{{ track.text }}</p>
          </div>

          <div class="col-span-2 min-w-0 lg:col-span-1">
            <div class="relative h-14 rounded has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-amber-500">
              <div class="flex h-full items-center gap-px sm:gap-0.5" aria-hidden="true">
                <span
                  v-for="(peak, i) in track.peaks"
                  :key="i"
                  class="min-w-0 flex-1 rounded-full"
                  :class="played(track, i) ? 'bg-amber-500' : 'bg-slate-700'"
                  :style="{ height: `${peak}%` }"
                />
              </div>
              <input
                type="range"
                min="0"
                :max="Math.floor(track.seconds)"
                step="1"
                :value="isOn(track) ? time : 0"
                class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                :aria-label="`Position in ${track.name}`"
                :aria-valuetext="`${clock(isOn(track) ? time : 0)} of ${clock(track.seconds)}`"
                @input="seek(track, $event)"
              />
            </div>
            <div class="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
              <span>{{ clock(isOn(track) ? time : 0) }}<span v-if="isOn(track) && stage" class="ml-3 text-violet-300">Stage {{ stage }}</span></span>
              <span>{{ clock(track.seconds) }}</span>
            </div>
          </div>
        </li>
      </ul>

      <p v-if="failed" role="alert" class="mt-4 text-sm text-red-400">This track could not be played. Try again in a moment.</p>
    </div>
  </section>
</template>
