<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next';
import { useZ16Store } from '../composables/useZ16Store';

interface Props {
  activeImage: { src: string; title: string; alt: string } | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'select', payload: { src: string; title: string; alt: string }): void;
}>();

const { allRackScreens } = useZ16Store();

const currentIndex = computed(() => {
  if (!props.activeImage) return -1;
  return allRackScreens.value.findIndex((s) => s.image === props.activeImage?.src);
});

function navigate(delta: number) {
  const list = allRackScreens.value;
  if (currentIndex.value < 0 || list.length === 0) return;
  const next = list[(currentIndex.value + delta + list.length) % list.length];
  emit('select', { src: next.image, title: next.title, alt: next.alt });
}

function handleKeydown(event: KeyboardEvent) {
  if (!props.activeImage) return;
  if (event.key === 'Escape') emit('close');
  if (event.key === 'ArrowLeft') navigate(-1);
  if (event.key === 'ArrowRight') navigate(1);
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.activeImage"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      :aria-label="props.activeImage.title"
      @click.self="emit('close')"
    >
      <div class="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-slate-700 bg-[#0A0E16] shadow-2xl">
        <div class="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3.5">
          <div class="min-w-0">
            <p class="truncate font-display text-sm font-semibold text-white sm:text-base">
              {{ props.activeImage.title }}
            </p>
            <p v-if="currentIndex >= 0" class="font-mono text-xs tabular-nums text-slate-400">
              Screen {{ String(currentIndex + 1).padStart(2, '0') }} of {{ allRackScreens.length }} · Use arrow keys or Esc
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              v-if="currentIndex >= 0"
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:border-amber-500/60 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
              aria-label="Previous screenshot"
              @click="navigate(-1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </button>
            <button
              v-if="currentIndex >= 0"
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:border-amber-500/60 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
              aria-label="Next screenshot"
              @click="navigate(1)"
            >
              <ChevronRight class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-200 transition-colors hover:border-amber-500/60 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
              aria-label="Close fullscreen view"
              @click="emit('close')"
            >
              <X class="h-4 w-4" />
            </button>
          </div>
        </div>

        <div class="flex flex-1 items-center justify-center overflow-auto bg-[#05080D] p-3 sm:p-5">
          <img
            :src="props.activeImage.src"
            :alt="props.activeImage.alt"
            referrerpolicy="no-referrer"
            class="max-h-[78vh] w-auto max-w-full rounded border border-slate-800/80 object-contain"
          />
        </div>
      </div>
    </div>
  </Teleport>
</template>
