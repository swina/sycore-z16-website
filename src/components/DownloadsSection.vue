<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderArchive,
  Lock,
  Plug,
  Settings2,
} from 'lucide-vue-next';
import {
  DOWNLOAD_CATEGORIES,
  useZ16Store,
  type DownloadCategory,
} from '../composables/useZ16Store';

const emit = defineEmits<{
  (e: 'open-admin', tab: 'gallery' | 'downloads'): void;
}>();

const { publishedDownloads, loadingDownloads, isAdmin } = useZ16Store();

type CategoryFilter = 'All' | DownloadCategory;
const activeCategory = ref<CategoryFilter>('All');
const copiedHashId = ref<string | null>(null);

const categoryFilters = computed(() => {
  const counts = new Map<string, number>();
  for (const item of publishedDownloads.value) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }
  return [
    { id: 'All' as CategoryFilter, label: 'All Packages', count: publishedDownloads.value.length },
    ...DOWNLOAD_CATEGORIES.map((cat) => ({
      id: cat as CategoryFilter,
      label: cat,
      count: counts.get(cat) ?? 0,
    })).filter((entry) => entry.count > 0 || activeCategory.value === entry.id),
  ];
});

const filteredDownloads = computed(() => {
  if (activeCategory.value === 'All') return publishedDownloads.value;
  return publishedDownloads.value.filter((item) => item.category === activeCategory.value);
});

async function copySha(id: string, sha256: string) {
  try {
    await navigator.clipboard.writeText(sha256);
    copiedHashId.value = id;
    window.setTimeout(() => {
      if (copiedHashId.value === id) copiedHashId.value = null;
    }, 1800);
  } catch {
    copiedHashId.value = null;
  }
}

function isRelativePath(url: string): boolean {
  return url.startsWith('/');
}
</script>

<template>
  <section id="download" class="border-b border-slate-800/80 bg-[#070A10] py-20 lg:py-24">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">Official Releases &amp; Downloads</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Standalone installers, VST3/CLAP Bridge, and sound packs.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Download the latest SY.CORE Z-16 desktop builds, the separate Universal Bridge companion
            plugin for DAW integration, and portable <span class="font-mono text-sm text-slate-300">.z16</span> banks.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-700 bg-[#0D1119] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500 whitespace-nowrap"
            @click="emit('open-admin', 'downloads')"
          >
            <Settings2 v-if="isAdmin" class="h-3.5 w-3.5 text-amber-400" />
            <Lock v-else class="h-3.5 w-3.5 text-slate-400" />
            <span>{{ isAdmin ? 'Manage Downloads' : 'Admin Console' }}</span>
          </button>
        </div>
      </div>

      <!-- Category Filter Strip -->
      <div
        v-if="publishedDownloads.length > 0"
        class="mt-8 flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-4"
        role="tablist"
        aria-label="Filter downloads by category"
      >
        <button
          v-for="cat in categoryFilters"
          :key="cat.id"
          type="button"
          role="tab"
          :aria-selected="activeCategory === cat.id"
          :class="[
            'min-h-9 rounded px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500',
            activeCategory === cat.id
              ? 'bg-slate-800 text-amber-400'
              : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200',
          ]"
          @click="activeCategory = cat.id"
        >
          <span>{{ cat.label }}</span>
          <span class="ml-1.5 tabular-nums text-slate-500">{{ cat.count }}</span>
        </button>
      </div>

      <!-- Loading State -->
      <div
        v-if="loadingDownloads && publishedDownloads.length === 0"
        class="mt-8 rounded-lg border border-slate-800 bg-[#0B0F17] px-6 py-12 text-center"
      >
        <p class="font-mono text-xs text-slate-400">Loading release catalog…</p>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="publishedDownloads.length === 0"
        class="mt-8 rounded-lg border border-dashed border-slate-800 bg-[#0B0F17] p-8 sm:p-10"
      >
        <div class="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div class="max-w-xl">
            <div class="flex items-center gap-2 font-mono text-xs text-amber-500">
              <FolderArchive class="h-4 w-4" />
              <span>Release Catalog Ready</span>
            </div>
            <h3 class="mt-2 font-display text-xl font-bold text-white">
              No download packages published yet.
            </h3>
            <p class="mt-1.5 text-sm leading-relaxed text-slate-400">
              Sign in to the Admin Console to publish standalone installers, Universal Bridge
              (VST3 / CLAP) binaries, <span class="font-mono text-xs text-slate-300">.z16</span> Sound Packs,
              or load the starter release set in one click.
            </p>
          </div>
          <button
            type="button"
            class="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap"
            @click="emit('open-admin', 'downloads')"
          >
            <Lock class="h-4 w-4" />
            <span>Populate Downloads in Admin</span>
          </button>
        </div>
      </div>

      <!-- Downloads Catalog Grid -->
      <div v-else class="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article
          v-for="item in filteredDownloads"
          :key="item.id"
          :class="[
            'flex flex-col justify-between rounded-lg border p-6 transition-colors',
            item.featured
              ? 'border-amber-500/40 bg-[#0D1119]'
              : 'border-slate-800 bg-[#0B0F17] hover:border-slate-700',
          ]"
        >
          <div>
            <!-- Metadata Top Row (Zero static pills — monospace + separators) -->
            <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <div class="flex flex-wrap items-center gap-1.5 text-slate-400">
                <span
                  :class="
                    item.category === 'Universal Bridge (VST3/CLAP)'
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  "
                >
                  {{ item.category }}
                </span>
                <span aria-hidden="true" class="text-slate-600">·</span>
                <span>{{ item.platform }}</span>
                <span v-if="item.featured" aria-hidden="true" class="text-slate-600">·</span>
                <span v-if="item.featured" class="text-emerald-400">Primary Release</span>
              </div>
              <span class="tabular-nums text-slate-300">{{ item.version }}</span>
            </div>

            <!-- Title -->
            <h3 class="mt-3 flex items-start gap-2 font-display text-lg font-bold tracking-tight text-white">
              <Plug
                v-if="item.category === 'Universal Bridge (VST3/CLAP)'"
                class="mt-1 h-4 w-4 shrink-0 text-emerald-400"
              />
              <span>{{ item.title }}</span>
            </h3>

            <!-- Release Notes -->
            <p
              v-if="item.releaseNotes"
              class="mt-2 text-sm leading-relaxed text-slate-400"
            >
              {{ item.releaseNotes }}
            </p>
          </div>

          <!-- Footer Telemetry & Download Action -->
          <div class="mt-6 border-t border-slate-800/80 pt-4">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <dl class="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs">
                <div>
                  <dt class="inline text-slate-500">Size </dt>
                  <dd class="inline tabular-nums text-slate-200">{{ item.fileSize }}</dd>
                </div>
                <div v-if="item.releaseDate">
                  <dt class="inline text-slate-500">Date </dt>
                  <dd class="inline tabular-nums text-slate-300">{{ item.releaseDate }}</dd>
                </div>
              </dl>

              <a
                :href="item.downloadUrl"
                :download="isRelativePath(item.downloadUrl) ? '' : undefined"
                :target="isRelativePath(item.downloadUrl) ? undefined : '_blank'"
                :rel="isRelativePath(item.downloadUrl) ? undefined : 'noopener noreferrer'"
                :class="[
                  'inline-flex min-h-10 items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400',
                  item.featured
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'border border-slate-700 bg-slate-900 text-white hover:border-amber-500/60 hover:text-amber-400',
                ]"
              >
                <Download class="h-3.5 w-3.5" />
                <span>Download</span>
                <ExternalLink v-if="!isRelativePath(item.downloadUrl)" class="h-3 w-3 opacity-75" />
              </a>
            </div>

            <!-- Optional SHA-256 checksum line -->
            <div
              v-if="item.sha256"
              class="mt-3 flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-[#070A10] px-3 py-1.5 font-mono text-[11px]"
            >
              <span class="truncate text-slate-500">
                SHA-256: <span class="text-slate-300">{{ item.sha256 }}</span>
              </span>
              <button
                type="button"
                class="inline-flex shrink-0 items-center gap-1 text-slate-400 transition-colors hover:text-amber-400"
                @click="copySha(item.id, item.sha256)"
              >
                <Check v-if="copiedHashId === item.id" class="h-3 w-3 text-emerald-400" />
                <Copy v-else class="h-3 w-3" />
                <span>{{ copiedHashId === item.id ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
