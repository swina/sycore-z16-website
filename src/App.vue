<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { Lock } from 'lucide-vue-next';
import TopNav from './components/TopNav.vue';
import HeroSection from './components/HeroSection.vue';
import RackExplorer from './components/RackExplorer.vue';
import ZPlaneLab from './components/ZPlaneLab.vue';
import DrumAndBridgeSection from './components/DrumAndBridgeSection.vue';
import ArchitectureSection from './components/ArchitectureSection.vue';
import SpecsAndReference from './components/SpecsAndReference.vue';
import BuildAndManual, { type DocTab } from './components/BuildAndManual.vue';
import DownloadsSection from './components/DownloadsSection.vue';
import AdminPanelModal from './components/AdminPanelModal.vue';
import ImageLightbox from './components/ImageLightbox.vue';
import { initZ16Store, teardownZ16Store, useZ16Store } from './composables/useZ16Store';

const { isAdmin } = useZ16Store();

const lightboxImage = ref<{ src: string; title: string; alt: string } | null>(null);
const docRequest = ref<{ doc: DocTab; nonce: number } | null>(null);
const adminModalOpen = ref(false);
const adminTab = ref<'gallery' | 'downloads'>('gallery');

function openLightbox(payload: { src: string; title: string; alt: string }) {
  lightboxImage.value = payload;
}

function openDocument(doc: DocTab) {
  docRequest.value = { doc, nonce: Date.now() };
}

function openAdmin(tab: 'gallery' | 'downloads' = 'gallery') {
  adminTab.value = tab;
  adminModalOpen.value = true;
}

onMounted(() => {
  initZ16Store();
});

onUnmounted(() => {
  teardownZ16Store();
});
</script>

<template>
  <div class="min-h-screen bg-[#070A10] text-slate-100">
    <TopNav />

    <main>
      <HeroSection @inspect-image="openLightbox" />
      <RackExplorer
        @inspect-image="openLightbox"
        @open-admin="openAdmin('gallery')"
      />
      <ZPlaneLab />
      <DrumAndBridgeSection
        @open-drum-spec="openDocument('drums')"
        @inspect-image="openLightbox"
      />
      <ArchitectureSection @inspect-image="openLightbox" />
      <SpecsAndReference />
      <BuildAndManual :external-doc-request="docRequest" />
      <DownloadsSection @open-admin="openAdmin" />
    </main>

    <!-- Quiet Studio Footer -->
    <footer class="border-t border-slate-800/80 bg-[#05080D] py-12">
      <div class="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <a href="#top" class="font-display text-base font-bold tracking-tight text-white">
            SY.CORE <span class="text-amber-500">Z-16</span>
          </a>
          <p class="mt-1 font-mono text-xs text-slate-500">
            16-Channel Multitimbral Z-Plane Sampler &amp; Synthesizer · Native Rust DSP · Universal Bridge (VST3 / CLAP)
          </p>
        </div>

        <nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a href="#rack-views" class="transition-colors hover:text-white">Rack Views</a>
          <a href="#zplane-lab" class="transition-colors hover:text-white">Z-Plane Lab</a>
          <a href="#drum-machine" class="transition-colors hover:text-white">Drum Machine</a>
          <a href="#step-sequencer" class="transition-colors hover:text-white">Step Sequencer</a>
          <a href="#keyboard-split" class="transition-colors hover:text-white">3-Zone Split</a>
          <a href="#daw-bridge" class="transition-colors hover:text-white">VST3 / CLAP Bridge</a>
          <a href="#specifications" class="transition-colors hover:text-white">Specs</a>
          <a href="#manual" class="transition-colors hover:text-white">Manual</a>
          <a href="#download" class="transition-colors hover:text-amber-400">Downloads</a>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 transition-colors hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500"
            @click="openAdmin('gallery')"
          >
            <Lock class="h-3 w-3" />
            <span>{{ isAdmin ? 'Admin Active' : 'Admin' }}</span>
          </button>
        </nav>
      </div>
    </footer>

    <ImageLightbox
      :active-image="lightboxImage"
      @close="lightboxImage = null"
      @select="lightboxImage = $event"
    />

    <AdminPanelModal
      :open="adminModalOpen"
      :initial-tab="adminTab"
      @close="adminModalOpen = false"
    />
  </div>
</template>
