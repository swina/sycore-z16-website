<script setup lang="ts">
import { ref } from 'vue';
import { Menu, X } from 'lucide-vue-next';

const mobileOpen = ref(false);

const navLinks = [
  { href: '#rack-views', label: 'Rack Views' },
  { href: '#live', label: 'Live' },
  { href: '#step-sequencer', label: 'Sequencer' },
  { href: '#morph-lab', label: 'Morph Lab' },
  { href: '#mod-matrix', label: 'Mod Matrix' },
  { href: '#drum-machine', label: 'Drums' },
  { href: '#specifications', label: 'Specs' },
  { href: '#manual', label: 'Manual' },
];

function closeMobile() {
  mobileOpen.value = false;
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070A10]/90 backdrop-blur-md">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
      <!-- Zone 1: Single-line Brand Wordmark -->
      <a
        href="#top"
        class="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
      >
        SY.CORE <span class="text-amber-500">Z-16</span>
      </a>

      <!-- Zone 2: 8 concise single-line navigation links -->
      <nav aria-label="Primary navigation" class="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-slate-300">
        <a
          v-for="link in navLinks"
          :key="link.href"
          :href="link.href"
          class="relative py-1 transition-colors duration-150 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-amber-500 after:transition-all after:duration-150 hover:after:w-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
        >
          {{ link.label }}
        </a>
      </nav>

      <!-- Zone 3: 1 primary action -->
      <div class="flex items-center gap-3 shrink-0">
        <a
          href="#download"
          class="hidden sm:inline-flex min-h-10 items-center justify-center rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0"
        >
          Download
        </a>

        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center rounded-md border border-slate-800 text-slate-300 transition-colors hover:bg-slate-900 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500 lg:hidden"
          :aria-expanded="mobileOpen"
          aria-label="Toggle navigation menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>
    </div>

    <!-- Mobile navigation drawer -->
    <div
      v-if="mobileOpen"
      class="border-t border-slate-800 bg-[#0B0F18] px-4 py-4 lg:hidden"
    >
      <nav class="flex flex-col space-y-1">
        <a
          v-for="link in navLinks"
          :key="link.href"
          :href="link.href"
          class="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800/70 hover:text-white"
          @click="closeMobile"
        >
          {{ link.label }}
        </a>
        <a
          href="#download"
          class="mt-2 flex min-h-11 items-center justify-center rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
          @click="closeMobile"
        >
          Download
        </a>
      </nav>
    </div>
  </header>
</template>
