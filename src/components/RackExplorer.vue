<script setup lang="ts">
import { computed, ref } from 'vue';
import { ChevronLeft, ChevronRight, Maximize2, Plus } from 'lucide-vue-next';
import { type RackScreen } from '../data/z16Data';
import { useZ16Store } from '../composables/useZ16Store';

const emit = defineEmits<{
  (e: 'inspect-image', payload: { src: string; title: string; alt: string }): void;
  (e: 'open-admin'): void;
}>();

const { allRackScreens, isAdmin } = useZ16Store();

const selectedGroup = ref<'All' | RackScreen['group']>('All');
const activeId = ref<string>(allRackScreens.value[0]?.id ?? 'main-panel');
const brokenImages = ref<Record<string, boolean>>({});

const groups: Array<'All' | RackScreen['group']> = [
  'All',
  'Performance',
  'Sound Design',
  'Sampling & Mix',
  'System',
];

const visibleScreens = computed(() =>
  selectedGroup.value === 'All'
    ? allRackScreens.value
    : allRackScreens.value.filter((screen) => screen.group === selectedGroup.value),
);

const activeIndex = computed(() => {
  const idx = visibleScreens.value.findIndex((s) => s.id === activeId.value);
  return idx >= 0 ? idx : 0;
});

const activeScreen = computed(
  () => visibleScreens.value[activeIndex.value] ?? allRackScreens.value[0],
);

function selectGroup(group: 'All' | RackScreen['group']) {
  selectedGroup.value = group;
  const list =
    group === 'All'
      ? allRackScreens.value
      : allRackScreens.value.filter((s) => s.group === group);
  if (list.length > 0 && !list.some((s) => s.id === activeId.value)) {
    activeId.value = list[0].id;
  }
}

function stepScreen(delta: number) {
  const list = visibleScreens.value;
  if (list.length === 0) return;
  const nextIndex = (activeIndex.value + delta + list.length) % list.length;
  activeId.value = list[nextIndex].id;
}

function markBroken(id: string) {
  brokenImages.value = { ...brokenImages.value, [id]: true };
}
</script>

<template>
  <section id="rack-views" class="border-b border-slate-800/80 bg-[#0A0E16] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <!-- Header & Group Filter -->
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">Complete Interface Walkthrough</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Every rack panel, built for hands-on studio speed.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Explore all {{ allRackScreens.length }} live screens of SY.CORE Z-16—from the recessed OLED faceplate,
            16-part Step Sequencer, and patchbay modulation matrix to multi-out bus routing and Rust multi-core diagnostics.
          </p>
        </div>

        <!-- Group Filter Controls + Admin Upload Action -->
        <div class="flex flex-wrap items-center gap-2.5">
          <div
            class="inline-flex flex-wrap items-center gap-1 rounded-md border border-slate-800 bg-[#070A10] p-1"
            role="group"
            aria-label="Filter rack views by category"
          >
            <button
              v-for="group in groups"
              :key="group"
              type="button"
              :class="[
                'min-h-9 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500',
                selectedGroup === group
                  ? 'bg-slate-800 text-amber-400'
                  : 'text-slate-400 hover:text-slate-200',
              ]"
              @click="selectGroup(group)"
            >
              {{ group }}
            </button>
          </div>

          <button
            v-if="isAdmin"
            type="button"
            class="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-400 transition-colors hover:bg-amber-500/20 whitespace-nowrap"
            @click="emit('open-admin')"
          >
            <Plus class="h-3.5 w-3.5" />
            <span>Add Image</span>
          </button>
        </div>
      </div>

      <!-- Module Tabs Strip -->
      <div class="mt-8 flex items-center gap-2 overflow-x-auto pb-2" role="tablist" aria-label="SY.CORE Z-16 modules">
        <button
          v-for="screen in visibleScreens"
          :key="screen.id"
          type="button"
          role="tab"
          :aria-selected="activeScreen.id === screen.id"
          :class="[
            'min-h-10 rounded-md border px-1.5 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500',
            activeScreen.id === screen.id
              ? 'border-amber-500/80 bg-amber-500/10 text-amber-400'
              : 'border-slate-800 bg-[#070A10] text-slate-400 hover:border-slate-700 hover:text-slate-200',
          ]"
          @click="activeId = screen.id"
        >
          {{ screen.tabLabel }}
        </button>
      </div>

      <!-- Featured Viewport + Module Readout -->
      <div class="mt-6 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <!-- Screenshot Bezel (8 cols) -->
        <div class="flex flex-col overflow-hidden rounded-lg border border-slate-800 bg-[#070A10] lg:col-span-8">
          <div class="flex items-center justify-between gap-4 border-b border-slate-800/80 px-4 py-2.5">
            <div class="flex items-center gap-2 font-mono text-xs tabular-nums text-slate-400">
              <span class="text-amber-400">{{ String(activeIndex + 1).padStart(2, '0') }} / {{ String(visibleScreens.length).padStart(2, '0') }}</span>
              <span aria-hidden="true">·</span>
              <span class="truncate text-slate-300">{{ activeScreen.tabLabel }}</span>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
                aria-label="Previous rack view"
                @click="stepScreen(-1)"
              >
                <ChevronLeft class="h-4 w-4" />
              </button>
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
                aria-label="Next rack view"
                @click="stepScreen(1)"
              >
                <ChevronRight class="h-4 w-4" />
              </button>
              <button
                type="button"
                class="ml-1 inline-flex h-9 items-center gap-1.5 rounded border border-slate-800 bg-slate-900 px-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap"
                @click="
                  emit('inspect-image', {
                    src: activeScreen.image,
                    title: activeScreen.title,
                    alt: activeScreen.alt,
                  })
                "
              >
                <Maximize2 class="h-3.5 w-3.5" />
                <span class="hidden sm:inline">Zoom</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            class="group relative block flex-1 bg-[#05080D] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-500"
            :aria-label="`Open ${activeScreen.title} fullscreen`"
            @click="
              emit('inspect-image', {
                src: activeScreen.image,
                title: activeScreen.title,
                alt: activeScreen.alt,
              })
            "
          >
            <img
              v-if="!brokenImages[activeScreen.id]"
              :src="activeScreen.image"
              :alt="activeScreen.alt"
              referrerpolicy="no-referrer"
              class="block aspect-[3/2] h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.01]"
              @error="markBroken(activeScreen.id)"
            />
            <div
              v-else
              class="flex aspect-[3/2] w-full flex-col items-center justify-center bg-slate-900 p-8 text-center"
            >
              <p class="font-display text-base font-semibold text-white">{{ activeScreen.title }}</p>
              <p class="mt-1 text-xs text-slate-400">{{ activeScreen.group }}</p>
            </div>
          </button>
        </div>

        <!-- Module Engineering Readout (4 cols) -->
        <div class="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0D1119] p-6 lg:col-span-4">
          <div>
            <p class="font-mono text-xs text-slate-400">
              <span>{{ activeScreen.group }}</span>
              <span class="mx-2 text-slate-600" aria-hidden="true">·</span>
              <span class="text-emerald-400">{{ activeScreen.tabLabel }}</span>
            </p>

            <h3 class="mt-3 font-display text-xl font-bold tracking-tight text-white">
              {{ activeScreen.title }}
            </h3>

            <p class="mt-3 text-sm leading-relaxed text-slate-300">
              {{ activeScreen.summary }}
            </p>

            <ul class="mt-6 space-y-3 border-t border-slate-800/90 pt-5">
              <li
                v-for="point in activeScreen.highlights"
                :key="point"
                class="text-sm leading-relaxed text-slate-300"
              >
                <span class="mr-2 font-mono text-amber-500" aria-hidden="true">—</span>
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>

          <!-- Hairline Key Specs -->
          <dl class="mt-6 grid grid-cols-1 divide-y divide-slate-800/90 border-t border-slate-800/90 pt-2">
            <div
              v-for="spec in activeScreen.keySpecs"
              :key="spec.label"
              class="flex items-center justify-between gap-4 py-2.5 text-xs"
            >
              <dt class="text-slate-400">{{ spec.label }}</dt>
              <dd class="font-mono font-medium tabular-nums text-white">{{ spec.value }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Compact Screen Thumbnail Index -->
      <div class="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        <button
          v-for="screen in allRackScreens"
          :key="`thumb-${screen.id}`"
          type="button"
          :class="[
            'group overflow-hidden rounded border text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-amber-500',
            activeScreen.id === screen.id
              ? 'border-amber-500 bg-slate-900'
              : 'border-slate-800/90 bg-[#070A10] opacity-75 hover:border-slate-600 hover:opacity-100',
          ]"
          @click="
            selectedGroup = 'All';
            activeId = screen.id;
          "
        >
          <img
            v-if="!brokenImages[screen.id]"
            :src="screen.image"
            :alt="`${screen.tabLabel} thumbnail`"
            referrerpolicy="no-referrer"
            loading="lazy"
            class="aspect-[16/10] w-full object-cover object-top"
            @error="markBroken(screen.id)"
          />
          <div class="px-2 py-1.5 font-mono text-[11px] truncate text-slate-300 group-hover:text-white">
            {{ screen.tabLabel }}
          </div>
        </button>
      </div>
    </div>
  </section>
</template>
