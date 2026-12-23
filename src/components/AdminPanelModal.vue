<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { RACK_SCREENS, type RackScreen } from '../data/z16Data';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link as LinkIcon,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-vue-next';
import {
  DOWNLOAD_CATEGORIES,
  DOWNLOAD_PLATFORMS,
  GALLERY_GROUPS,
  useZ16Store,
  type DownloadCategory,
  type DownloadItemDoc,
  type DownloadPlatform,
  type GalleryGroup,
  type GalleryImageDoc,
} from '../composables/useZ16Store';

interface Props {
  open: boolean;
  initialTab?: 'gallery' | 'downloads';
}

const props = withDefaults(defineProps<Props>(), {
  initialTab: 'gallery',
});

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const {
  user,
  authReady,
  isAdmin,
  authBusy,
  authError,
  galleryImages,
  downloads,
  signInWithGoogle,
  logOut,
  compressImageFile,
  createGalleryImage,
  updateGalleryImage,
  saveScreenReplacement,
  deleteGalleryImage,
  createDownloadItem,
  updateDownloadItem,
  deleteDownloadItem,
  refreshGalleryImages,
  refreshDownloads,
} = useZ16Store();

const activeTab = ref<'gallery' | 'downloads'>(props.initialTab);

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      activeTab.value = props.initialTab;
    }
  },
);

watch(
  () => props.initialTab,
  (tab) => {
    activeTab.value = tab;
  },
);

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    emit('close');
  }
}

onMounted(() => window.addEventListener('keydown', handleEscape));
onUnmounted(() => window.removeEventListener('keydown', handleEscape));

// ==========================================
// GALLERY FORM STATE
// ==========================================
const editingImageId = ref<string | null>(null);

// The site's own 13 screens: a replacement is the gallery image with the screen's id
const replacements = computed(() => new Map(galleryImages.value.map((item) => [item.id, item])));
const extraImages = computed(() => galleryImages.value.filter((item) => !RACK_SCREENS.some((s) => s.id === item.id)));
const editingScreen = computed(() => RACK_SCREENS.find((s) => s.id === editingImageId.value) ?? null);

function startReplaceScreen(screen: RackScreen) {
  const current = replacements.value.get(screen.id);
  startEditImage(
    current ?? {
      id: screen.id,
      tabLabel: screen.tabLabel,
      title: screen.title,
      group: screen.group,
      imageUrl: screen.image,
      alt: screen.alt,
      summary: screen.summary,
      highlights: screen.highlights,
      keySpecs: screen.keySpecs,
      published: true,
      sortOrder: RACK_SCREENS.indexOf(screen),
      createdBy: '',
    },
  );
  imageInputMode.value = 'upload';
}
const imageInputMode = ref<'upload' | 'url'>('upload');
const isDraggingFile = ref(false);
const compressingImage = ref(false);
const compressedMeta = ref('');
const gallerySubmitting = ref(false);
const galleryFeedback = ref<{ type: 'ok' | 'err'; text: string } | null>(null);
const confirmDeleteImageId = ref<string | null>(null);

const imageForm = reactive({
  tabLabel: '',
  title: '',
  group: 'Performance' as GalleryGroup,
  imageUrl: '',
  alt: '',
  summary: '',
  highlightsText: '',
  keySpecsText: '',
  published: true,
  sortOrder: 100,
});

function resetImageForm() {
  editingImageId.value = null;
  imageInputMode.value = 'upload';
  compressedMeta.value = '';
  imageForm.tabLabel = '';
  imageForm.title = '';
  imageForm.group = 'Performance';
  imageForm.imageUrl = '';
  imageForm.alt = '';
  imageForm.summary = '';
  imageForm.highlightsText = '';
  imageForm.keySpecsText = '';
  imageForm.published = true;
  imageForm.sortOrder = (galleryImages.value.length + 1) * 10;
}

function startEditImage(item: GalleryImageDoc) {
  editingImageId.value = item.id;
  imageInputMode.value = item.imageUrl.startsWith('data:image/') ? 'upload' : 'url';
  compressedMeta.value = item.imageUrl.startsWith('data:image/')
    ? `Immagine caricata (${Math.round(item.imageUrl.length / 1024)} KB)`
    : '';
  imageForm.tabLabel = item.tabLabel;
  imageForm.title = item.title;
  imageForm.group = item.group;
  imageForm.imageUrl = item.imageUrl;
  imageForm.alt = item.alt;
  imageForm.summary = item.summary;
  imageForm.highlightsText = item.highlights.join('\n');
  imageForm.keySpecsText = item.keySpecs.map((s) => `${s.label}: ${s.value}`).join('\n');
  imageForm.published = item.published;
  imageForm.sortOrder = item.sortOrder;
  galleryFeedback.value = null;
}

async function processUploadedFile(file: File) {
  compressingImage.value = true;
  galleryFeedback.value = null;
  try {
    const result = await compressImageFile(file);
    imageForm.imageUrl = result.dataUrl;
    const kb = Math.round(result.byteLength / 1024);
    const fmt = result.mimeType.replace('image/', '').toUpperCase();
    compressedMeta.value = `${result.width}×${result.height} · ${kb} KB ${fmt}`;

    if (!imageForm.title) {
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      imageForm.title = cleanName.slice(0, 120);
    }
    if (!imageForm.tabLabel) {
      const cleanTab = file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim()
        .toUpperCase();
      imageForm.tabLabel = cleanTab.slice(0, 18);
    }
    if (!imageForm.alt) {
      imageForm.alt = `SY.CORE Z-16 — ${imageForm.title || 'Studio Screenshot'}`;
    }
  } catch (error) {
    galleryFeedback.value = {
      type: 'err',
      text: error instanceof Error ? error.message : 'Errore durante la compressione dell’immagine.',
    };
  } finally {
    compressingImage.value = false;
  }
}

function handleFileInputChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    void processUploadedFile(file);
  }
  input.value = '';
}

function handleFileDrop(event: DragEvent) {
  isDraggingFile.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) {
    void processUploadedFile(file);
  }
}

function parseHighlights(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function parseKeySpecs(text: string): { label: string; value: string }[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(':');
      if (idx === -1) return { label: 'Spec', value: line };
      return {
        label: line.slice(0, idx).trim(),
        value: line.slice(idx + 1).trim(),
      };
    })
    .filter((item) => item.label && item.value)
    .slice(0, 6);
}

async function submitImageForm() {
  gallerySubmitting.value = true;
  galleryFeedback.value = null;
  try {
    const payload = {
      tabLabel: imageForm.tabLabel,
      title: imageForm.title,
      group: imageForm.group,
      imageUrl: imageForm.imageUrl,
      alt: imageForm.alt || imageForm.title,
      summary: imageForm.summary,
      highlights: parseHighlights(imageForm.highlightsText),
      keySpecs: parseKeySpecs(imageForm.keySpecsText),
      published: imageForm.published,
      sortOrder: imageForm.sortOrder,
    };

    if (editingScreen.value) {
      const { id, tabLabel } = editingScreen.value;
      await saveScreenReplacement(id, payload);
      galleryFeedback.value = { type: 'ok', text: `“${tabLabel}” aggiornata in tutto il sito.` };
    } else if (editingImageId.value) {
      await updateGalleryImage(editingImageId.value, payload);
      galleryFeedback.value = { type: 'ok', text: 'Immagine aggiornata nella galleria Rack Explorer.' };
    } else {
      await createGalleryImage(payload);
      galleryFeedback.value = { type: 'ok', text: 'Nuova immagine pubblicata nella galleria Rack Explorer.' };
    }
    resetImageForm();
  } catch (error) {
    galleryFeedback.value = {
      type: 'err',
      text: error instanceof Error ? error.message : 'Salvataggio fallito.',
    };
  } finally {
    gallerySubmitting.value = false;
  }
}

async function toggleImagePublished(item: GalleryImageDoc) {
  galleryFeedback.value = null;
  try {
    await updateGalleryImage(item.id, {
      tabLabel: item.tabLabel,
      title: item.title,
      group: item.group,
      imageUrl: item.imageUrl,
      alt: item.alt,
      summary: item.summary,
      highlights: item.highlights,
      keySpecs: item.keySpecs,
      published: !item.published,
      sortOrder: item.sortOrder,
    });
  } catch (error) {
    galleryFeedback.value = {
      type: 'err',
      text: error instanceof Error ? error.message : 'Aggiornamento stato fallito.',
    };
  }
}

async function handleDeleteImage(id: string) {
  galleryFeedback.value = null;
  try {
    await deleteGalleryImage(id);
    if (editingImageId.value === id) resetImageForm();
    confirmDeleteImageId.value = null;
    galleryFeedback.value = {
      type: 'ok',
      text: RACK_SCREENS.some((s) => s.id === id) ? 'Immagine originale ripristinata.' : 'Immagine rimossa.',
    };
  } catch (error) {
    galleryFeedback.value = {
      type: 'err',
      text: error instanceof Error ? error.message : 'Eliminazione fallita.',
    };
  }
}

// ==========================================
// DOWNLOADS FORM STATE
// ==========================================
const editingDownloadId = ref<string | null>(null);
const downloadSubmitting = ref(false);
const downloadFeedback = ref<{ type: 'ok' | 'err'; text: string } | null>(null);
const confirmDeleteDownloadId = ref<string | null>(null);

const downloadForm = reactive({
  title: '',
  version: '',
  category: 'Standalone App' as DownloadCategory,
  platform: 'Windows' as DownloadPlatform,
  fileSize: '',
  downloadUrl: '',
  releaseNotes: '',
  releaseDate: new Date().toISOString().slice(0, 10),
  sha256: '',
  featured: false,
  published: true,
  sortOrder: 10,
});

function resetDownloadForm() {
  editingDownloadId.value = null;
  downloadForm.title = '';
  downloadForm.version = '';
  downloadForm.category = 'Standalone App';
  downloadForm.platform = 'Windows';
  downloadForm.fileSize = '';
  downloadForm.downloadUrl = '';
  downloadForm.releaseNotes = '';
  downloadForm.releaseDate = new Date().toISOString().slice(0, 10);
  downloadForm.sha256 = '';
  downloadForm.featured = false;
  downloadForm.published = true;
  downloadForm.sortOrder = (downloads.value.length + 1) * 10;
}

function startEditDownload(item: DownloadItemDoc) {
  editingDownloadId.value = item.id;
  downloadForm.title = item.title;
  downloadForm.version = item.version;
  downloadForm.category = item.category;
  downloadForm.platform = item.platform;
  downloadForm.fileSize = item.fileSize;
  downloadForm.downloadUrl = item.downloadUrl;
  downloadForm.releaseNotes = item.releaseNotes;
  downloadForm.releaseDate = item.releaseDate;
  downloadForm.sha256 = item.sha256;
  downloadForm.featured = item.featured;
  downloadForm.published = item.published;
  downloadForm.sortOrder = item.sortOrder;
  downloadFeedback.value = null;
}

async function submitDownloadForm() {
  downloadSubmitting.value = true;
  downloadFeedback.value = null;
  try {
    const payload = {
      title: downloadForm.title,
      version: downloadForm.version,
      category: downloadForm.category,
      platform: downloadForm.platform,
      fileSize: downloadForm.fileSize,
      downloadUrl: downloadForm.downloadUrl,
      releaseNotes: downloadForm.releaseNotes,
      releaseDate: downloadForm.releaseDate,
      sha256: downloadForm.sha256,
      featured: downloadForm.featured,
      published: downloadForm.published,
      sortOrder: downloadForm.sortOrder,
    };

    if (editingDownloadId.value) {
      await updateDownloadItem(editingDownloadId.value, payload);
      downloadFeedback.value = { type: 'ok', text: 'Pacchetto download aggiornato.' };
    } else {
      await createDownloadItem(payload);
      downloadFeedback.value = { type: 'ok', text: 'Nuovo pacchetto aggiunto alla sezione Download.' };
    }
    resetDownloadForm();
  } catch (error) {
    downloadFeedback.value = {
      type: 'err',
      text: error instanceof Error ? error.message : 'Salvataggio download fallito.',
    };
  } finally {
    downloadSubmitting.value = false;
  }
}

async function toggleDownloadPublished(item: DownloadItemDoc) {
  downloadFeedback.value = null;
  try {
    await updateDownloadItem(item.id, {
      title: item.title,
      version: item.version,
      category: item.category,
      platform: item.platform,
      fileSize: item.fileSize,
      downloadUrl: item.downloadUrl,
      releaseNotes: item.releaseNotes,
      releaseDate: item.releaseDate,
      sha256: item.sha256,
      featured: item.featured,
      published: !item.published,
      sortOrder: item.sortOrder,
    });
  } catch (error) {
    downloadFeedback.value = {
      type: 'err',
      text: error instanceof Error ? error.message : 'Aggiornamento stato fallito.',
    };
  }
}

async function handleDeleteDownload(id: string) {
  downloadFeedback.value = null;
  try {
    await deleteDownloadItem(id);
    if (editingDownloadId.value === id) resetDownloadForm();
    confirmDeleteDownloadId.value = null;
    downloadFeedback.value = { type: 'ok', text: 'Download eliminato.' };
  } catch (error) {
    downloadFeedback.value = {
      type: 'err',
      text: error instanceof Error ? error.message : 'Eliminazione fallita.',
    };
  }
}


async function refreshAll() {
  await Promise.all([refreshGalleryImages(), refreshDownloads()]);
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-console-title"
      @click.self="emit('close')"
    >
      <div class="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-slate-700 bg-[#0A0E16] shadow-2xl">
        <!-- Top Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#070A10] px-5 py-4">
          <div class="flex items-center gap-3">
            <div class="flex h-9 w-9 items-center justify-center rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-400">
              <Lock class="h-4 w-4" />
            </div>
            <div>
              <h2 id="admin-console-title" class="font-display text-base font-bold text-white">
                SY.CORE Z-16 — Admin Studio Console
              </h2>
              <p class="font-mono text-xs text-slate-400">
                <template v-if="user && isAdmin">
                  Admin: {{ user.email }} · Gallery &amp; Downloads CMS
                </template>
                <template v-else-if="user">
                  Signed in as {{ user.email }} (Read-Only)
                </template>
                <template v-else>
                  Google Authentication required for Gallery uploads &amp; Downloads management
                </template>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              v-if="isAdmin"
              type="button"
              class="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
              title="Refresh data from Firestore"
              @click="refreshAll"
            >
              <RefreshCw class="h-3.5 w-3.5" />
              <span class="hidden sm:inline">Sync</span>
            </button>
            <button
              v-if="user"
              type="button"
              :disabled="authBusy"
              class="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-red-500/50 hover:text-red-300"
              @click="logOut"
            >
              <LogOut class="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              class="flex h-9 w-9 items-center justify-center rounded-md border border-slate-800 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-500"
              aria-label="Close Admin Console"
              @click="emit('close')"
            >
              <X class="h-4 w-4" />
            </button>
          </div>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-y-auto">
          <!-- Auth Loading -->
          <div v-if="!authReady" class="p-12 text-center font-mono text-sm text-slate-400">
            Checking session…
          </div>

          <!-- Auth Gate (Not Signed In or Not Admin) -->
          <div
            v-else-if="!user || !isAdmin"
            class="mx-auto max-w-lg px-6 py-16 text-center"
          >
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-slate-800 bg-[#0D1119] text-amber-400">
              <Lock class="h-5 w-5" />
            </div>
            <h3 class="mt-4 font-display text-2xl font-bold text-white">
              {{ user ? 'Accesso riservato agli amministratori' : 'Accedi alla Console Admin' }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-400">
              <template v-if="!user">
                Effettua il login con il tuo account Google amministratore per caricare nuove
                immagini nella galleria Rack Explorer e gestire i pacchetti nella sezione Download.
              </template>
              <template v-else>
                L’account <span class="font-mono text-slate-200">{{ user.email }}</span> non dispone
                dei permessi di scrittura amministratore su Firestore. Esci e accedi con l’account
                amministratore configurato.
              </template>
            </p>

            <p
              v-if="authError"
              class="mt-4 rounded-md border border-red-500/30 bg-red-950/30 px-4 py-2.5 text-xs text-red-300"
            >
              {{ authError }}
            </p>

            <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                :disabled="authBusy"
                class="inline-flex min-h-11 items-center gap-2 rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
                @click="signInWithGoogle"
              >
                <Lock class="h-4 w-4" />
                <span>{{ authBusy ? 'Autenticazione…' : user ? 'Cambia Account Google' : 'Accedi con Google' }}</span>
              </button>
            </div>
          </div>

          <!-- Authenticated Admin Workspace -->
          <div v-else class="flex flex-col">
            <!-- Section Switcher Tabs -->
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#090D14] px-5 py-3">
              <div class="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#070A10] p-1" role="tablist">
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeTab === 'gallery'"
                  :class="[
                    'inline-flex min-h-9 items-center gap-2 rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                    activeTab === 'gallery'
                      ? 'bg-slate-800 text-amber-400'
                      : 'text-slate-400 hover:text-white',
                  ]"
                  @click="activeTab = 'gallery'"
                >
                  <ImageIcon class="h-3.5 w-3.5" />
                  <span>Gallery Images</span>
                  <span class="font-mono tabular-nums text-slate-500">{{ galleryImages.length }}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="activeTab === 'downloads'"
                  :class="[
                    'inline-flex min-h-9 items-center gap-2 rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                    activeTab === 'downloads'
                      ? 'bg-slate-800 text-amber-400'
                      : 'text-slate-400 hover:text-white',
                  ]"
                  @click="activeTab = 'downloads'"
                >
                  <Download class="h-3.5 w-3.5" />
                  <span>Downloads Catalog</span>
                  <span class="font-mono tabular-nums text-slate-500">{{ downloads.length }}</span>
                </button>
              </div>

            </div>

            <!-- ========================================== -->
            <!-- TAB 1: GALLERY IMAGES MANAGER              -->
            <!-- ========================================== -->
            <div
              v-if="activeTab === 'gallery'"
              class="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12"
            >
              <!-- Form Column (7 cols) -->
              <form class="space-y-4 lg:col-span-7" @submit.prevent="submitImageForm">
                <div class="flex items-center justify-between">
                  <h3 class="font-display text-base font-semibold text-white">
                    {{ editingScreen ? `Sostituisci: ${editingScreen.tabLabel}` : editingImageId ? 'Modifica Immagine Galleria' : 'Aggiungi una Nuova Vista' }}
                  </h3>
                  <button
                    v-if="editingImageId"
                    type="button"
                    class="text-xs text-slate-400 hover:text-white"
                    @click="resetImageForm"
                  >
                    Annulla modifica
                  </button>
                </div>

                <p v-if="editingScreen" class="text-xs leading-relaxed text-slate-400">
                  Trascina il nuovo screenshot e salva: cambia in tutte le sezioni che mostrano questa vista.
                  Puoi anche ritoccare titolo e testi. L’ideale è la finestra dell’app a 1202 × 832.
                </p>

                <!-- Image Source Switcher -->
                <div class="rounded-md border border-slate-800 bg-[#070A10] p-4">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-xs text-slate-400">Sorgente Immagine</span>
                    <div class="inline-flex rounded border border-slate-800 bg-[#0B0F17] p-0.5 text-xs">
                      <button
                        type="button"
                        :class="[
                          'inline-flex items-center gap-1.5 rounded px-2.5 py-1 transition-colors',
                          imageInputMode === 'upload'
                            ? 'bg-slate-800 text-amber-400'
                            : 'text-slate-400 hover:text-white',
                        ]"
                        @click="imageInputMode = 'upload'"
                      >
                        <Upload class="h-3 w-3" />
                        <span>Upload File</span>
                      </button>
                      <button
                        type="button"
                        :class="[
                          'inline-flex items-center gap-1.5 rounded px-2.5 py-1 transition-colors',
                          imageInputMode === 'url'
                            ? 'bg-slate-800 text-amber-400'
                            : 'text-slate-400 hover:text-white',
                        ]"
                        @click="imageInputMode = 'url'"
                      >
                        <LinkIcon class="h-3 w-3" />
                        <span>URL HTTPS</span>
                      </button>
                    </div>
                  </div>

                  <!-- Drag & Drop Uploader -->
                  <div v-if="imageInputMode === 'upload'" class="mt-3">
                    <label
                      :class="[
                        'flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed px-4 py-6 text-center transition-colors',
                        isDraggingFile
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-slate-700 bg-[#0B0F17] hover:border-slate-500',
                      ]"
                      @dragover.prevent="isDraggingFile = true"
                      @dragleave.prevent="isDraggingFile = false"
                      @drop.prevent="handleFileDrop"
                    >
                      <Upload class="h-5 w-5 text-amber-400" />
                      <span class="mt-2 text-xs font-medium text-slate-200">
                        {{ compressingImage ? 'Compressione WebP in corso…' : 'Trascina qui uno screenshot PNG / JPG / WebP oppure clicca' }}
                      </span>
                      <span class="mt-1 font-mono text-[11px] text-slate-500">
                        Ottimizzazione automatica client-side (max 1440px · &lt; 380 KB)
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        class="sr-only"
                        @change="handleFileInputChange"
                      />
                    </label>
                  </div>

                  <!-- Direct URL Input -->
                  <div v-else class="mt-3">
                    <input
                      v-model="imageForm.imageUrl"
                      type="text"
                      placeholder="https://... oppure /assets/aistudio/..."
                      class="w-full rounded-md border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <!-- Live Preview -->
                  <div v-if="imageForm.imageUrl" class="mt-3 flex items-center gap-3 rounded border border-slate-800 bg-[#0B0F17] p-2.5">
                    <img
                      :src="imageForm.imageUrl"
                      :alt="imageForm.alt || 'Preview'"
                      class="h-16 w-28 shrink-0 rounded border border-slate-800 object-cover"
                    />
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-xs font-medium text-white">Anteprima pronta</p>
                      <p class="font-mono text-[11px] text-emerald-400">
                        {{ compressedMeta || 'URL configurato' }}
                      </p>
                    </div>
                    <button
                      type="button"
                      class="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                      aria-label="Remove preview image"
                      @click="imageForm.imageUrl = ''; compressedMeta = ''"
                    >
                      <X class="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <!-- Metadata Fields -->
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Tab Label *</label>
                    <input
                      v-model="imageForm.tabLabel"
                      type="text"
                      required
                      maxlength="40"
                      placeholder="es. DRUM SEQ"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Categoria Rack *</label>
                    <select
                      v-model="imageForm.group"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                    >
                      <option v-for="g in GALLERY_GROUPS" :key="g" :value="g">{{ g }}</option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <div class="sm:col-span-3">
                    <label class="block font-mono text-[11px] text-slate-400">Titolo *</label>
                    <input
                      v-model="imageForm.title"
                      type="text"
                      required
                      maxlength="120"
                      placeholder="es. 11-Track Polymetric Drum Machine View"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Ordine</label>
                    <input
                      v-model.number="imageForm.sortOrder"
                      type="number"
                      min="0"
                      max="10000"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-sm text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label class="block font-mono text-[11px] text-slate-400">Descrizione *</label>
                  <textarea
                    v-model="imageForm.summary"
                    rows="2"
                    required
                    maxlength="600"
                    placeholder="Breve descrizione tecnica mostrata sotto lo screenshot in Rack Explorer…"
                    class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Highlights (1 per riga, max 6)</label>
                    <textarea
                      v-model="imageForm.highlightsText"
                      rows="3"
                      placeholder="Euclidean pattern generator&#10;Per-step velocity &amp; accent"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-xs text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Key Specs (Etichetta: Valore, max 6)</label>
                    <textarea
                      v-model="imageForm.keySpecsText"
                      rows="3"
                      placeholder="Tracks: 11 Polymetric&#10;Engine: Z16 Synth Kit"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-xs text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <label class="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                    <input
                      v-model="imageForm.published"
                      type="checkbox"
                      class="h-4 w-4 rounded border-slate-700 bg-[#070A10] accent-amber-500"
                    />
                    <span>Pubblica immediatamente in Rack Explorer</span>
                  </label>

                  <button
                    type="submit"
                    :disabled="gallerySubmitting || compressingImage"
                    class="inline-flex min-h-10 items-center gap-2 rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
                  >
                    <Check v-if="editingImageId" class="h-3.5 w-3.5" />
                    <Plus v-else class="h-3.5 w-3.5" />
                    <span>
                      {{ gallerySubmitting ? 'Salvataggio…' : editingImageId ? 'Salva Modifiche' : 'Pubblica Immagine' }}
                    </span>
                  </button>
                </div>

                <p
                  v-if="galleryFeedback"
                  :class="[
                    'rounded-md border px-3.5 py-2 text-xs',
                    galleryFeedback.type === 'ok'
                      ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-300'
                      : 'border-red-500/30 bg-red-950/30 text-red-300',
                  ]"
                >
                  {{ galleryFeedback.text }}
                </p>
              </form>

              <!-- Existing Custom Images List (5 cols) -->
              <div class="flex flex-col rounded-md border border-slate-800 bg-[#070A10] lg:col-span-5">
                <div class="border-b border-slate-800 px-4 py-3">
                  <h4 class="font-mono text-xs text-slate-300">Viste del Sito ({{ RACK_SCREENS.length }})</h4>
                </div>
                <ul class="divide-y divide-slate-800/80 border-b border-slate-800">
                  <li
                    v-for="screen in RACK_SCREENS"
                    :key="screen.id"
                    :class="['flex items-center gap-3 px-3.5 py-2.5', editingImageId === screen.id ? 'bg-amber-500/10' : '']"
                  >
                    <img
                      :src="replacements.get(screen.id)?.imageUrl ?? screen.image"
                      :alt="screen.alt"
                      loading="lazy"
                      class="h-10 w-16 shrink-0 rounded border border-slate-800 object-cover"
                    />
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-xs font-semibold text-white">{{ screen.tabLabel }}</p>
                      <p class="font-mono text-[11px]" :class="replacements.has(screen.id) ? 'text-emerald-400' : 'text-slate-500'">
                        {{ !replacements.has(screen.id) ? 'Originale' : replacements.get(screen.id)?.published ? 'Sostituita' : 'Sostituita, nascosta' }}
                      </p>
                    </div>
                    <button
                      type="button"
                      class="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1119] px-2 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 hover:text-amber-400"
                      @click="startReplaceScreen(screen)"
                    >
                      <Upload class="h-3 w-3" />
                      <span>Sostituisci</span>
                    </button>
                    <button
                      v-if="replacements.has(screen.id)"
                      type="button"
                      class="rounded border px-2 py-1 text-[11px]"
                      :class="confirmDeleteImageId === screen.id ? 'border-red-600 bg-red-600 text-white' : 'border-slate-800 text-slate-400 hover:text-white'"
                      @click="confirmDeleteImageId === screen.id ? handleDeleteImage(screen.id) : (confirmDeleteImageId = screen.id)"
                    >
                      {{ confirmDeleteImageId === screen.id ? 'Conferma' : 'Ripristina' }}
                    </button>
                  </li>
                </ul>

                <div class="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <h4 class="font-mono text-xs text-slate-300">Viste Aggiunte ({{ extraImages.length }})</h4>
                </div>

                <div v-if="extraImages.length === 0" class="p-6 text-center text-xs text-slate-500">
                  Nessuna vista aggiunta. Quelle nuove appaiono dopo le viste del sito,
                  in Rack Explorer e nel Lightbox.
                </div>

                <ul v-else class="divide-y divide-slate-800/80 overflow-y-auto">
                  <li v-for="item in extraImages" :key="item.id" class="p-3.5">
                    <div class="flex items-start gap-3">
                      <img
                        :src="item.imageUrl"
                        :alt="item.alt"
                        class="h-14 w-22 shrink-0 rounded border border-slate-800 object-cover"
                      />
                      <div class="min-w-0 flex-1">
                        <p class="font-mono text-[11px] text-amber-400">
                          {{ item.tabLabel }}
                          <span class="text-slate-600">·</span>
                          <span class="text-slate-400">{{ item.group }}</span>
                          <span class="text-slate-600">·</span>
                          <span :class="item.published ? 'text-emerald-400' : 'text-slate-500'">
                            {{ item.published ? 'Live' : 'Draft' }}
                          </span>
                        </p>
                        <p class="mt-0.5 truncate text-xs font-semibold text-white">
                          {{ item.title }}
                        </p>

                        <div class="mt-2 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            class="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1119] px-2 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 hover:text-amber-400"
                            @click="startEditImage(item)"
                          >
                            <Pencil class="h-3 w-3" />
                            <span>Modifica</span>
                          </button>
                          <button
                            type="button"
                            class="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1119] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white"
                            @click="toggleImagePublished(item)"
                          >
                            <EyeOff v-if="item.published" class="h-3 w-3" />
                            <Eye v-else class="h-3 w-3" />
                            <span>{{ item.published ? 'Nascondi' : 'Pubblica' }}</span>
                          </button>

                          <template v-if="confirmDeleteImageId === item.id">
                            <button
                              type="button"
                              class="inline-flex items-center gap-1 rounded bg-red-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-500"
                              @click="handleDeleteImage(item.id)"
                            >
                              Conferma
                            </button>
                            <button
                              type="button"
                              class="rounded px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                              @click="confirmDeleteImageId = null"
                            >
                              Annulla
                            </button>
                          </template>
                          <button
                            v-else
                            type="button"
                            class="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1119] px-2 py-1 text-[11px] text-slate-400 hover:border-red-500/50 hover:text-red-400"
                            @click="confirmDeleteImageId = item.id"
                          >
                            <Trash2 class="h-3 w-3" />
                            <span>Elimina</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            <!-- ========================================== -->
            <!-- TAB 2: DOWNLOADS CATALOG MANAGER           -->
            <!-- ========================================== -->
            <div
              v-else
              class="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12"
            >
              <!-- Form Column (7 cols) -->
              <form class="space-y-4 lg:col-span-7" @submit.prevent="submitDownloadForm">
                <div class="flex items-center justify-between">
                  <h3 class="font-display text-base font-semibold text-white">
                    {{ editingDownloadId ? 'Modifica Pacchetto Download' : 'Nuovo Pacchetto Download' }}
                  </h3>
                  <button
                    v-if="editingDownloadId"
                    type="button"
                    class="text-xs text-slate-400 hover:text-white"
                    @click="resetDownloadForm"
                  >
                    Annulla modifica
                  </button>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div class="sm:col-span-2">
                    <label class="block font-mono text-[11px] text-slate-400">Titolo Pacchetto *</label>
                    <input
                      v-model="downloadForm.title"
                      type="text"
                      required
                      maxlength="120"
                      placeholder="es. SY.CORE Z-16 Standalone (Windows x64)"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Versione *</label>
                    <input
                      v-model="downloadForm.version"
                      type="text"
                      required
                      maxlength="32"
                      placeholder="es. 1.0"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Categoria *</label>
                    <select
                      v-model="downloadForm.category"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                    >
                      <option v-for="c in DOWNLOAD_CATEGORIES" :key="c" :value="c">{{ c }}</option>
                    </select>
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Piattaforma *</label>
                    <select
                      v-model="downloadForm.platform"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white focus:border-amber-500 focus:outline-none"
                    >
                      <option v-for="p in DOWNLOAD_PLATFORMS" :key="p" :value="p">{{ p }}</option>
                    </select>
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Dimensione *</label>
                    <input
                      v-model="downloadForm.fileSize"
                      type="text"
                      required
                      maxlength="32"
                      placeholder="es. 44.6 MB"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label class="block font-mono text-[11px] text-slate-400">URL Download Diretto *</label>
                  <input
                    v-model="downloadForm.downloadUrl"
                    type="text"
                    required
                    maxlength="1000"
                    placeholder="https://github.com/.../releases/download/v1.0.0/file.zip"
                    class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-xs text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label class="block font-mono text-[11px] text-slate-400">Note di Rilascio / Changelog</label>
                  <textarea
                    v-model="downloadForm.releaseNotes"
                    rows="3"
                    maxlength="1500"
                    placeholder="Novità incluse in questa build, requisiti driver ASIO/CoreAudio, note di installazione…"
                    class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Data Rilascio</label>
                    <input
                      v-model="downloadForm.releaseDate"
                      type="date"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-xs text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">SHA-256 (opzionale)</label>
                    <input
                      v-model="downloadForm.sha256"
                      type="text"
                      maxlength="128"
                      placeholder="Checksum hex"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-xs text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label class="block font-mono text-[11px] text-slate-400">Ordine</label>
                    <input
                      v-model.number="downloadForm.sortOrder"
                      type="number"
                      min="0"
                      max="10000"
                      class="mt-1 w-full rounded-md border border-slate-800 bg-[#070A10] px-3 py-2 font-mono text-sm text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div class="flex flex-wrap items-center gap-4">
                    <label class="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                      <input
                        v-model="downloadForm.featured"
                        type="checkbox"
                        class="h-4 w-4 rounded border-slate-700 bg-[#070A10] accent-amber-500"
                      />
                      <span>In evidenza (Primary Release)</span>
                    </label>
                    <label class="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                      <input
                        v-model="downloadForm.published"
                        type="checkbox"
                        class="h-4 w-4 rounded border-slate-700 bg-[#070A10] accent-amber-500"
                      />
                      <span>Pubblicato</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    :disabled="downloadSubmitting"
                    class="inline-flex min-h-10 items-center gap-2 rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
                  >
                    <Check v-if="editingDownloadId" class="h-3.5 w-3.5" />
                    <Plus v-else class="h-3.5 w-3.5" />
                    <span>
                      {{ downloadSubmitting ? 'Salvataggio…' : editingDownloadId ? 'Salva Modifiche' : 'Pubblica Download' }}
                    </span>
                  </button>
                </div>

                <p
                  v-if="downloadFeedback"
                  :class="[
                    'rounded-md border px-3.5 py-2 text-xs',
                    downloadFeedback.type === 'ok'
                      ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-300'
                      : 'border-red-500/30 bg-red-950/30 text-red-300',
                  ]"
                >
                  {{ downloadFeedback.text }}
                </p>
              </form>

              <!-- Existing Downloads List (5 cols) -->
              <div class="flex flex-col rounded-md border border-slate-800 bg-[#070A10] lg:col-span-5">
                <div class="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <h4 class="font-mono text-xs text-slate-300">Pacchetti Pubblicati ({{ downloads.length }})</h4>
                  <span class="font-mono text-[11px] text-slate-500">Firestore Live</span>
                </div>

                <div v-if="downloads.length === 0" class="p-6 text-center text-xs text-slate-500">
                  Le versioni di Z-16 arrivano da sole dalle release di GitHub. Qui puoi aggiungere altro: pack di suoni, guide.
                </div>

                <ul v-else class="divide-y divide-slate-800/80 overflow-y-auto">
                  <li v-for="item in downloads" :key="item.id" class="p-3.5">
                    <div class="flex items-baseline justify-between gap-2 font-mono text-[11px]">
                      <span class="truncate text-amber-400">
                        {{ item.category }}
                        <span class="text-slate-600">·</span>
                        <span class="text-slate-400">{{ item.platform }}</span>
                      </span>
                      <span class="shrink-0 tabular-nums text-slate-300">{{ item.version }}</span>
                    </div>
                    <p class="mt-1 text-xs font-semibold text-white">{{ item.title }}</p>
                    <p class="mt-0.5 font-mono text-[11px] text-slate-500">
                      {{ item.fileSize }}
                      <span class="mx-1">·</span>
                      <span :class="item.published ? 'text-emerald-400' : 'text-slate-500'">
                        {{ item.published ? 'Live' : 'Draft' }}
                      </span>
                      <template v-if="item.featured">
                        <span class="mx-1">·</span>
                        <span class="text-amber-400">Featured</span>
                      </template>
                    </p>

                    <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        class="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1119] px-2 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 hover:text-amber-400"
                        @click="startEditDownload(item)"
                      >
                        <Pencil class="h-3 w-3" />
                        <span>Modifica</span>
                      </button>
                      <button
                        type="button"
                        class="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1119] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white"
                        @click="toggleDownloadPublished(item)"
                      >
                        <EyeOff v-if="item.published" class="h-3 w-3" />
                        <Eye v-else class="h-3 w-3" />
                        <span>{{ item.published ? 'Nascondi' : 'Pubblica' }}</span>
                      </button>

                      <template v-if="confirmDeleteDownloadId === item.id">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1 rounded bg-red-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-500"
                          @click="handleDeleteDownload(item.id)"
                        >
                          Conferma
                        </button>
                        <button
                          type="button"
                          class="rounded px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                          @click="confirmDeleteDownloadId = null"
                        >
                          Annulla
                        </button>
                      </template>
                      <button
                        v-else
                        type="button"
                        class="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1119] px-2 py-1 text-[11px] text-slate-400 hover:border-red-500/50 hover:text-red-400"
                        @click="confirmDeleteDownloadId = item.id"
                      >
                        <Trash2 class="h-3 w-3" />
                        <span>Elimina</span>
                      </button>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
