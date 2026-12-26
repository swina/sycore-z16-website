<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { BookOpen, Check, ChevronDown, Copy, ExternalLink, Plug, Search, X } from 'lucide-vue-next';
import { useReleases } from '../composables/useReleases';
import { REPO, REPO_URL } from '../site';
import {
  BUILD_COMMANDS,
  FACTORY_PRESETS,
  MANUAL_CHAPTERS,
} from '../data/z16Data';

export type DocTab = 'manual' | 'performance' | 'launchkey' | 'master' | 'drums';

interface Props {
  externalDocRequest?: { doc: DocTab; nonce: number } | null;
}

const props = defineProps<Props>();

// Build command switcher
const selectedBuildId = ref<string>(BUILD_COMMANDS[0].id);
const copiedCmd = ref(false);

const activeBuild = computed(
  () => BUILD_COMMANDS.find((b) => b.id === selectedBuildId.value) ?? BUILD_COMMANDS[0],
);

async function copyBuildCommand() {
  try {
    await navigator.clipboard.writeText(activeBuild.value.command);
    copiedCmd.value = true;
    window.setTimeout(() => {
      copiedCmd.value = false;
    }, 1800);
  } catch {
    copiedCmd.value = false;
  }
}

// Searchable Manual chapters
const manualQuery = ref('');
const openChapterId = ref<string>(MANUAL_CHAPTERS[0].id);

const filteredChapters = computed(() => {
  const q = manualQuery.value.trim().toLowerCase();
  if (!q) return MANUAL_CHAPTERS;
  return MANUAL_CHAPTERS.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.points.some((p) => p.toLowerCase().includes(q)),
  );
});

function toggleChapter(id: string) {
  openChapterId.value = openChapterId.value === id ? '' : id;
}

// Reader of the manual and of the guides
const docModalOpen = ref(false);
const activeDocTab = ref<DocTab>('manual');
const docCache = ref<Record<DocTab, string>>({ manual: '', performance: '', launchkey: '', master: '', drums: '' });
const docLoading = ref(false);
const docError = ref('');

// The document of the released version, from the repository; the copy in the site if GitHub is away
const { release } = useReleases();
const DOCS: Array<{ id: DocTab; file: string; label: string; about: string }> = [
  { id: 'manual', file: 'MANUAL.md', label: 'User Manual', about: 'Everything, page by page' },
  { id: 'performance', file: 'PERFORMANCE.md', label: 'Performance', about: 'Playing live: pads, stages, presets, recording' },
  { id: 'launchkey', file: 'LAUNCHKEY.md', label: 'Launchkey', about: 'The same with your hands on a Launchkey MK4' },
  { id: 'master', file: 'MASTER.md', label: 'Master', about: 'From a recording to a file to publish' },
  { id: 'drums', file: 'DRUM_MACHINE.md', label: 'Drum Machine', about: 'Patterns, library, variations, kits, fills' },
];
const activeDoc = computed(() => DOCS.find((d) => d.id === activeDocTab.value) ?? DOCS[0]);
const docRef = computed(() => release.value?.tag ?? 'main');
const docPageUrl = computed(() => `${REPO_URL}/blob/${docRef.value}/docs/manual/${activeDoc.value.file}`);

async function fetchDocument(tab: DocTab): Promise<string> {
  const { file } = DOCS.find((d) => d.id === tab) ?? DOCS[0];
  for (const url of [`https://raw.githubusercontent.com/${REPO}/${docRef.value}/docs/manual/${file}`, `/docs/${file}`]) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.text();
    } catch {
      // try the next one
    }
  }
  throw new Error('Unable to load documentation file.');
}

async function loadDocument(tab: DocTab) {
  activeDocTab.value = tab;
  docError.value = '';
  if (docCache.value[tab]) return;
  docLoading.value = true;
  try {
    docCache.value[tab] = await fetchDocument(tab);
  } catch {
    docError.value = 'Could not load the documentation.';
  } finally {
    docLoading.value = false;
  }
}

function openDocReader(tab: DocTab) {
  docModalOpen.value = true;
  loadDocument(tab);
}

watch(
  () => props.externalDocRequest,
  (req) => {
    if (req) {
      openDocReader(req.doc);
    }
  },
);

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && docModalOpen.value) {
    docModalOpen.value = false;
  }
}

onMounted(() => window.addEventListener('keydown', handleEscape));
onUnmounted(() => window.removeEventListener('keydown', handleEscape));
</script>

<template>
  <!-- User Manual & Sound Design Quick Reference -->
  <section id="manual" class="border-b border-slate-800/80 bg-[#0A0E16] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">User Manual &amp; Guides</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Workflow reference for studio and stage.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Documentation covering 4-point PolyBLEP oscillators, OSC B + PWM, stereo WIDTH,
            ANALOG DRIFT, ZDF LADDER 24, the performance page, mastering, the 11-track Drum Machine, 3-zone Keyboard Split, and the VST3 / CLAP plugin.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative w-full sm:w-56">
            <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              v-model="manualQuery"
              type="search"
              placeholder="Search manual topics"
              aria-label="Search manual topics"
              class="min-h-10 w-full rounded-md border border-slate-800 bg-[#070A10] pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            class="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap shrink-0"
            @click="openDocReader('manual')"
          >
            <BookOpen class="h-4 w-4" />
            <span>Full Manual</span>
          </button>

          <button
            type="button"
            class="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-emerald-400 transition-colors hover:border-emerald-500/60 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap shrink-0"
            @click="openDocReader('drums')"
          >
            <BookOpen class="h-4 w-4" />
            <span>Drum Guide</span>
          </button>
        </div>
      </div>

      <!-- Expandable Chapters -->
      <div class="mt-10 divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0D1119]">
        <div v-if="filteredChapters.length === 0" class="px-6 py-10 text-center">
          <p class="text-sm font-medium text-white">No matching manual chapters.</p>
          <button
            type="button"
            class="mt-3 min-h-9 rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
            @click="manualQuery = ''"
          >
            Clear Search
          </button>
        </div>

        <div v-for="chapter in filteredChapters" :key="chapter.id">
          <button
            type="button"
            class="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-900/50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-amber-500"
            :aria-expanded="openChapterId === chapter.id"
            @click="toggleChapter(chapter.id)"
          >
            <div class="min-w-0">
              <p class="font-mono text-xs text-slate-500">
                <span class="text-amber-500">{{ chapter.number }}.</span>
                <span class="mx-2" aria-hidden="true">·</span>
                <span>{{ chapter.category }}</span>
              </p>
              <h3 class="mt-1 font-display text-lg font-semibold text-white">
                {{ chapter.title }}
              </h3>
              <p class="mt-1 text-sm text-slate-400">{{ chapter.summary }}</p>
            </div>
            <ChevronDown
              :class="[
                'h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200',
                openChapterId === chapter.id ? 'rotate-180 text-amber-400' : '',
              ]"
            />
          </button>

          <div v-if="openChapterId === chapter.id" class="border-t border-slate-800/70 bg-[#080B12] px-6 py-5">
            <ul class="space-y-2.5">
              <li
                v-for="point in chapter.points"
                :key="point"
                class="text-sm leading-relaxed text-slate-300"
              >
                <span class="mr-2 font-mono text-emerald-400" aria-hidden="true">›</span>
                <span>{{ point }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Source code, plugin & factory sound pack -->
  <section id="build-source" class="border-b border-slate-800/80 bg-[#0A0E16] py-20 lg:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <!-- Left Column: build & plugin (7 cols) -->
        <div class="space-y-6 lg:col-span-7">
          <div class="rounded-lg border border-slate-800 bg-[#0B0F17] p-6 sm:p-8">
            <p class="font-mono text-xs text-amber-500">Open Source · GNU GPL v3</p>
            <h2 class="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Build SY.CORE Z-16 yourself.
            </h2>
            <p class="mt-2.5 text-sm leading-relaxed text-slate-400">
              The complete source code is on
              <a :href="REPO_URL" target="_blank" rel="noopener" class="text-amber-400 underline underline-offset-2 hover:text-amber-300">GitHub</a>:
              study it, change it and share it under the same license. You don’t need this to use Z-16:
              the <a href="#download" class="text-amber-400 underline underline-offset-2 hover:text-amber-300">downloads</a> are ready to install.
            </p>

            <!-- Target Switcher -->
            <div
              class="mt-6 inline-flex flex-wrap items-center gap-1 rounded-md border border-slate-800 bg-[#070A10] p-1"
              role="tablist"
              aria-label="Build target commands"
            >
              <button
                v-for="item in BUILD_COMMANDS"
                :key="item.id"
                type="button"
                role="tab"
                :aria-selected="selectedBuildId === item.id"
                :class="[
                  'min-h-9 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500',
                  selectedBuildId === item.id
                    ? 'bg-slate-800 text-amber-400'
                    : 'text-slate-400 hover:text-slate-200',
                ]"
                @click="selectedBuildId = item.id"
              >
                {{ item.label }}
              </button>
            </div>

            <!-- Command Display -->
            <div class="mt-4 overflow-hidden rounded-md border border-slate-800 bg-[#05080D]">
              <div class="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5">
                <span class="font-mono text-xs text-slate-400">{{ activeBuild.platform }}</span>
                <button
                  type="button"
                  class="inline-flex min-h-8 items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap"
                  @click="copyBuildCommand"
                >
                  <Check v-if="copiedCmd" class="h-3.5 w-3.5 text-emerald-400" />
                  <Copy v-else class="h-3.5 w-3.5" />
                  <span>{{ copiedCmd ? 'Copied' : 'Copy Command' }}</span>
                </button>
              </div>
              <pre class="overflow-x-auto px-4 py-4 font-mono text-xs text-emerald-400 sm:text-sm"><code>{{ activeBuild.command }}</code></pre>
            </div>

            <p class="mt-3 text-xs leading-relaxed text-slate-400">
              {{ activeBuild.notes }}
            </p>
          </div>

          <!-- Plugin card -->
          <div class="rounded-lg border border-slate-800 bg-[#0B0F17] p-6 sm:p-7">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2 font-mono text-xs text-emerald-400">
                <Plug class="h-3.5 w-3.5" />
                <span>SY.CORE Z-16 · VST3 / CLAP Plugin</span>
              </div>
              <span class="font-mono text-xs text-slate-500">In the Windows Installer</span>
            </div>

            <h3 class="mt-2 font-display text-xl font-bold tracking-tight text-white">
              The whole rack inside your DAW.
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-300">
              The same engine and the same interface as the standalone app, on an instrument track: MIDI
              channels 1–16, multi-out, host tempo and transport, macros as automatable parameters, and
              the complete state saved in the project.
            </p>

            <dl class="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-4 text-xs sm:grid-cols-3">
              <div>
                <dt class="text-slate-500">Plugin Formats</dt>
                <dd class="mt-1 font-mono text-slate-200">VST3 · CLAP</dd>
              </div>
              <div>
                <dt class="text-slate-500">Sync &amp; Control</dt>
                <dd class="mt-1 font-mono text-slate-200">Host Tempo + 16-Ch MIDI</dd>
              </div>
              <div>
                <dt class="text-slate-500">Available For</dt>
                <dd class="mt-1 font-mono text-amber-400">Windows 10 / 11</dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- Right Column: Factory Bank & Sound Pack Panel (5 cols) -->
        <div class="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B0F17] p-6 sm:p-8 lg:col-span-5">
          <div>
            <p class="font-mono text-xs text-emerald-400">Factory Bank · Z-16_Factory_2026.z16</p>
            <h3 class="mt-2 font-display text-2xl font-bold tracking-tight text-white">
              Built-in Factory Presets &amp; Packs
            </h3>
            <p class="mt-2 text-sm text-slate-400">
              Ready at the first start: the 49-preset Factory 2026 pack, all synthesis and no samples, foundational patches in
              <span class="font-mono text-xs text-slate-300">00_Factory_Bank</span>, the synthesized
              <span class="font-mono text-xs text-slate-300">Z16 Synth Kit</span> for the Drum Machine
              (an acoustic and a percussion kit are one click away),
              and portable <span class="font-mono text-xs text-slate-300">.z16</span> Sound Packs.
            </p>

            <ul class="mt-6 divide-y divide-slate-800/80 border-y border-slate-800/80">
              <li
                v-for="preset in FACTORY_PRESETS"
                :key="preset.num"
                class="py-3.5"
              >
                <div class="flex items-baseline justify-between gap-3">
                  <p class="font-display text-sm font-semibold text-white">
                    <span class="mr-2 font-mono text-xs tabular-nums text-amber-400">{{ preset.num }}</span>
                    {{ preset.name }}
                  </p>
                  <span class="font-mono text-xs text-slate-500">{{ preset.category }}</span>
                </div>
                <p class="mt-1 text-xs leading-relaxed text-slate-400">
                  {{ preset.character }}
                </p>
              </li>
            </ul>
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap"
              @click="openDocReader('manual')"
            >
              <BookOpen class="h-4 w-4" />
              <span>Open User Manual</span>
            </button>
            <button
              type="button"
              class="inline-flex min-h-11 items-center rounded-md border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white whitespace-nowrap"
              @click="openDocReader('drums')"
            >
              Drum Machine Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Reader of the manual and of the guides -->
  <Teleport to="body">
    <div
      v-if="docModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="full-manual-title"
      @click.self="docModalOpen = false"
    >
      <div class="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-slate-700 bg-[#0B0F17] shadow-2xl">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-4">
          <div>
            <h2 id="full-manual-title" class="font-display text-base font-bold text-white">
              SY.CORE Z-16 — {{ activeDoc.label }}
            </h2>
            <p class="font-mono text-xs text-slate-400">
              {{ activeDoc.about }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <div class="flex flex-wrap rounded-md border border-slate-800 bg-[#070A10] p-0.5" role="tablist" aria-label="Documents">
              <button
                v-for="doc in DOCS"
                :key="doc.id"
                type="button"
                role="tab"
                :aria-selected="activeDocTab === doc.id"
                :class="[
                  'min-h-8 rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                  activeDocTab === doc.id ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-white',
                ]"
                @click="loadDocument(doc.id)"
              >
                {{ doc.label }}
              </button>
            </div>

            <a
              :href="docPageUrl"
              target="_blank"
              rel="noopener"
              class="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-slate-800 px-3 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <span>Formatted on GitHub</span>
              <ExternalLink class="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-md border border-slate-800 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
              aria-label="Close documentation reader"
              @click="docModalOpen = false"
            >
              <X class="h-5 w-5" />
            </button>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5">
          <p v-if="docLoading" class="font-mono text-sm text-slate-400">Loading document…</p>
          <p v-else-if="docError" class="text-sm text-red-400">{{ docError }}</p>
          <pre
            v-else
            class="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-300"
          >{{ docCache[activeDocTab] }}</pre>
        </div>
      </div>
    </div>
  </Teleport>
</template>
