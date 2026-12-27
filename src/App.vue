<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { Lock } from 'lucide-vue-next';
import TopNav from './components/TopNav.vue';
import HeroSection from './components/HeroSection.vue';
import ListenSection from './components/ListenSection.vue';
import RackExplorer from './components/RackExplorer.vue';
import MorphFilterLab from './components/MorphFilterLab.vue';
import LiveSection from './components/LiveSection.vue';
import MasterSection from './components/MasterSection.vue';
import SequencerSection from './components/SequencerSection.vue';
import MatrixSection from './components/MatrixSection.vue';
import DrumAndBridgeSection from './components/DrumAndBridgeSection.vue';
import ArchitectureSection from './components/ArchitectureSection.vue';
import SpecsAndReference from './components/SpecsAndReference.vue';
import BuildAndManual, { type DocTab } from './components/BuildAndManual.vue';
import DownloadsSection from './components/DownloadsSection.vue';
import AdminPanelModal from './components/AdminPanelModal.vue';
import ImageLightbox from './components/ImageLightbox.vue';
import { AUTHOR, ISSUES_URL, LICENSE_URL, REPO_URL } from './site';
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
      <ListenSection />
      <RackExplorer
        @inspect-image="openLightbox"
        @open-admin="openAdmin('gallery')"
      />
      <LiveSection @inspect-image="openLightbox" @open-guide="openDocument" />
      <MasterSection @inspect-image="openLightbox" @open-guide="openDocument('master')" />
      <SequencerSection @inspect-image="openLightbox" @open-manual="openDocument('manual')" />
      <MorphFilterLab />
      <MatrixSection @inspect-image="openLightbox" />
      <DrumAndBridgeSection
        @open-drum-spec="openDocument('drums')"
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
            16-Channel Multitimbral Morph Filter Sampler &amp; Synthesizer · Native Rust DSP · VST3 / CLAP
          </p>
          <p class="mt-3 max-w-xl text-xs leading-relaxed text-slate-400">
            © 2026 {{ AUTHOR }}, who conceived and developed SY.CORE Z-16. Free software under the
            <a :href="LICENSE_URL" target="_blank" rel="noopener" class="underline underline-offset-2 hover:text-white">GNU GPL v3 or later</a>.
            The music you make with it is yours.
          </p>
          <p class="mt-2 max-w-xl text-xs leading-relaxed text-slate-500">
            Not affiliated with any other manufacturer. VST and ASIO are trademarks of Steinberg Media Technologies GmbH.
            Novation and Launchkey are trademarks of Focusrite Audio Engineering Ltd.
          </p>
        </div>

        <nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a href="#listen" class="transition-colors hover:text-white">Listen</a>
          <a href="#rack-views" class="transition-colors hover:text-white">Rack Views</a>
          <a href="#live" class="transition-colors hover:text-white">Performance</a>
          <a href="#master" class="transition-colors hover:text-white">Master</a>
          <a href="#step-sequencer" class="transition-colors hover:text-white">Step Sequencer</a>
          <a href="#morph-lab" class="transition-colors hover:text-white">Morph Lab</a>
          <a href="#mod-matrix" class="transition-colors hover:text-white">Mod Matrix</a>
          <a href="#drum-machine" class="transition-colors hover:text-white">Drum Machine</a>
          <a href="#keyboard-split" class="transition-colors hover:text-white">3-Zone Split</a>
          <a href="#daw-plugin" class="transition-colors hover:text-white">VST3 / CLAP</a>
          <a href="#specifications" class="transition-colors hover:text-white">Specs</a>
          <a href="#manual" class="transition-colors hover:text-white">Manual</a>
          <a href="#download" class="transition-colors hover:text-amber-400">Downloads</a>
          <a :href="REPO_URL" target="_blank" rel="noopener" class="transition-colors hover:text-white">Source Code</a>
          <a :href="ISSUES_URL" target="_blank" rel="noopener" class="transition-colors hover:text-white">Report a Problem</a>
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
