<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { Play } from 'lucide-vue-next';

/** A YouTube video that asks YouTube for nothing until it is started: before, only our own picture. */
defineProps<{ id: string; title: string; poster: string; length: string }>();

const on = ref(false);
const frame = ref<HTMLIFrameElement | null>(null);

async function start() {
  on.value = true;
  await nextTick();
  frame.value?.focus();
}
</script>

<template>
  <div class="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-800 bg-black">
    <iframe
      v-if="on"
      ref="frame"
      :src="`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`"
      :title="title"
      class="absolute inset-0 h-full w-full"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    />
    <button
      v-else
      type="button"
      class="group absolute inset-0 block h-full w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-500"
      :aria-label="`Play the video: ${title}, ${length}`"
      @click="start"
    >
      <img :src="poster" alt="" width="1280" height="720" loading="lazy" class="block h-full w-full object-cover" />
      <span class="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10" aria-hidden="true" />
      <span
        class="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-500 text-slate-950 shadow-lg shadow-black/60 transition-colors group-hover:bg-amber-400"
        aria-hidden="true"
      >
        <Play class="ml-1 h-7 w-7" fill="currentColor" />
      </span>
      <span class="absolute bottom-3 right-3 rounded bg-slate-950/85 px-2 py-1 font-mono text-xs text-slate-200" aria-hidden="true">{{ length }}</span>
    </button>
  </div>
</template>
