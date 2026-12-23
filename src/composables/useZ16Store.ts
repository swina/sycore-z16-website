import { computed, ref } from 'vue';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { RACK_SCREENS, type RackScreen } from '../data/z16Data';

export const BOOTSTRAP_ADMIN_EMAIL = 'swina.allen@gmail.com';

export const GALLERY_GROUPS = [
  'Performance',
  'Sound Design',
  'Sampling & Mix',
  'System',
] as const;
export type GalleryGroup = (typeof GALLERY_GROUPS)[number];

export const DOWNLOAD_CATEGORIES = [
  'Standalone App',
  'Universal Bridge (VST3/CLAP)',
  'Sound Pack (.z16)',
  'Documentation',
  'Other',
] as const;
export type DownloadCategory = (typeof DOWNLOAD_CATEGORIES)[number];

export const DOWNLOAD_PLATFORMS = [
  'Windows',
  'macOS',
  'Linux',
  'Cross-Platform',
] as const;
export type DownloadPlatform = (typeof DOWNLOAD_PLATFORMS)[number];

export interface GalleryImageDoc {
  id: string;
  tabLabel: string;
  title: string;
  group: GalleryGroup;
  imageUrl: string;
  alt: string;
  summary: string;
  highlights: string[];
  keySpecs: { label: string; value: string }[];
  published: boolean;
  sortOrder: number;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GalleryImageInput {
  tabLabel: string;
  title: string;
  group: GalleryGroup;
  imageUrl: string;
  alt: string;
  summary: string;
  highlights: string[];
  keySpecs: { label: string; value: string }[];
  published: boolean;
  sortOrder: number;
}

export interface DownloadItemDoc {
  id: string;
  title: string;
  version: string;
  category: DownloadCategory;
  platform: DownloadPlatform;
  fileSize: string;
  downloadUrl: string;
  releaseNotes: string;
  releaseDate: string;
  sha256: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface DownloadItemInput {
  title: string;
  version: string;
  category: DownloadCategory;
  platform: DownloadPlatform;
  fileSize: string;
  downloadUrl: string;
  releaseNotes: string;
  releaseDate: string;
  sha256: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  byteLength: number;
  mimeType: string;
}

// Singleton reactive state shared across components
const user = ref<User | null>(null);
const authReady = ref(false);
const isAdmin = ref(false);
const authBusy = ref(false);
const authError = ref('');

const galleryImages = ref<GalleryImageDoc[]>([]);
const downloads = ref<DownloadItemDoc[]>([]);
const loadingGallery = ref(false);
const loadingDownloads = ref(false);
const storeError = ref('');

let initialized = false;
let authUnsubscribe: (() => void) | null = null;

function generateSafeDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now()}_${rand}`;
}

function sortGallery(items: GalleryImageDoc[]): GalleryImageDoc[] {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}

function sortDownloads(items: DownloadItemDoc[]): DownloadItemDoc[] {
  return [...items].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.sortOrder - b.sortOrder || a.title.localeCompare(b.title);
  });
}

async function resolveAdminRole(u: User | null): Promise<boolean> {
  if (!u || !u.emailVerified) return false;
  if (u.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', u.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function refreshGalleryImages(): Promise<void> {
  loadingGallery.value = true;
  storeError.value = '';
  const path = 'gallery_images';
  try {
    const q = isAdmin.value
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    galleryImages.value = sortGallery(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GalleryImageDoc, 'id'>),
      })),
    );
  } catch (error) {
    storeError.value = 'Unable to load custom gallery images.';
    handleFirestoreError(error, OperationType.LIST, path);
  } finally {
    loadingGallery.value = false;
  }
}

export async function refreshDownloads(): Promise<void> {
  loadingDownloads.value = true;
  storeError.value = '';
  const path = 'downloads';
  try {
    const q = isAdmin.value
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    downloads.value = sortDownloads(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DownloadItemDoc, 'id'>),
      })),
    );
  } catch (error) {
    storeError.value = 'Unable to load downloads catalog.';
    handleFirestoreError(error, OperationType.LIST, path);
  } finally {
    loadingDownloads.value = false;
  }
}

export function initZ16Store(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // Load public catalog immediately
  void refreshGalleryImages().catch(() => {});
  void refreshDownloads().catch(() => {});

  authUnsubscribe = onAuthStateChanged(auth, async (nextUser) => {
    user.value = nextUser;
    const prevAdmin = isAdmin.value;
    isAdmin.value = await resolveAdminRole(nextUser);
    authReady.value = true;

    if (prevAdmin !== isAdmin.value) {
      void refreshGalleryImages().catch(() => {});
      void refreshDownloads().catch(() => {});
    }
  });
}

export function teardownZ16Store(): void {
  if (authUnsubscribe) {
    authUnsubscribe();
    authUnsubscribe = null;
    initialized = false;
  }
}

export async function signInWithGoogle(): Promise<void> {
  authBusy.value = true;
  authError.value = '';
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    user.value = cred.user;
    isAdmin.value = await resolveAdminRole(cred.user);
    if (!isAdmin.value) {
      authError.value =
        'Account autenticato ma privo di privilegi Admin. Accedi con l’account amministratore autorizzato.';
    } else {
      await Promise.all([refreshGalleryImages(), refreshDownloads()]);
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
    if (!msg.includes('popup-closed-by-user')) {
      authError.value = msg;
    }
  } finally {
    authBusy.value = false;
  }
}

export async function logOut(): Promise<void> {
  authBusy.value = true;
  authError.value = '';
  try {
    await signOut(auth);
    user.value = null;
    isAdmin.value = false;
    await Promise.all([refreshGalleryImages(), refreshDownloads()]);
  } catch (error) {
    authError.value = error instanceof Error ? error.message : 'Sign-out failed.';
  } finally {
    authBusy.value = false;
  }
}

/**
 * Compresses an image file client-side to WebP/JPEG <= 380 KB so it stays safely
 * within Firestore's document size limits while preserving crisp UI readability.
 */
export async function compressImageFile(file: File): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Seleziona un file immagine valido (PNG, JPG o WebP).');
  }

  const maxBytes = 380_000;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => {
      URL.revokeObjectURL(url);
      resolve(el);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Impossibile decodificare l’immagine selezionata.'));
    };
    el.src = url;
  });

  const dimensionSteps = [1440, 1200, 960, 760];
  const qualitySteps = [0.84, 0.72, 0.6, 0.48];
  const formats: ('image/webp' | 'image/jpeg')[] = ['image/webp', 'image/jpeg'];

  for (const maxDim of dimensionSteps) {
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D non disponibile nel browser.');
    }
    ctx.fillStyle = '#070A10';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const mimeType of formats) {
      for (const quality of qualitySteps) {
        const dataUrl = canvas.toDataURL(mimeType, quality);
        if (!dataUrl.startsWith(`data:${mimeType};base64,`)) continue;
        if (dataUrl.length <= maxBytes) {
          return {
            dataUrl,
            width,
            height,
            byteLength: dataUrl.length,
            mimeType,
          };
        }
      }
    }
  }

  throw new Error(
    'L’immagine è troppo pesante anche dopo la compressione. Riduci la risoluzione o usa un URL HTTPS.',
  );
}

function normalizeGalleryPayload(input: GalleryImageInput) {
  const tabLabel = input.tabLabel.trim().slice(0, 40);
  const title = input.title.trim().slice(0, 120);
  const imageUrl = input.imageUrl.trim();
  const alt = (input.alt.trim() || title).slice(0, 200);
  const summary = input.summary.trim().slice(0, 600);
  const highlights = input.highlights
    .map((h) => h.trim().slice(0, 200))
    .filter((h) => h.length > 0)
    .slice(0, 6);
  const keySpecs = input.keySpecs
    .map((s) => ({
      label: s.label.trim().slice(0, 60),
      value: s.value.trim().slice(0, 80),
    }))
    .filter((s) => s.label.length > 0 && s.value.length > 0)
    .slice(0, 6);
  const sortOrder = Math.min(10000, Math.max(0, Math.round(Number(input.sortOrder) || 0)));

  if (!tabLabel || !title || !summary) {
    throw new Error('Compila Tab Label, Titolo e Descrizione prima di salvare.');
  }
  const validUrl =
    imageUrl.startsWith('https://') ||
    imageUrl.startsWith('/assets/') ||
    imageUrl.startsWith('data:image/webp;base64,') ||
    imageUrl.startsWith('data:image/jpeg;base64,') ||
    imageUrl.startsWith('data:image/png;base64,');
  if (!validUrl || imageUrl.length < 8 || imageUrl.length > 450000) {
    throw new Error('Carica un’immagine valida (max 450 KB) oppure inserisci un URL HTTPS.');
  }

  return {
    tabLabel,
    title,
    group: input.group,
    imageUrl,
    alt,
    summary,
    highlights,
    keySpecs,
    published: Boolean(input.published),
    sortOrder,
  };
}

export async function createGalleryImage(input: GalleryImageInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !isAdmin.value) {
    throw new Error('Accesso Admin richiesto per caricare nuove immagini.');
  }
  const normalized = normalizeGalleryPayload(input);
  const docId = generateSafeDocId('img');
  const path = `gallery_images/${docId}`;
  try {
    await setDoc(doc(db, 'gallery_images', docId), {
      ...normalized,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await refreshGalleryImages();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateGalleryImage(id: string, input: GalleryImageInput): Promise<void> {
  if (!auth.currentUser?.uid || !isAdmin.value) {
    throw new Error('Accesso Admin richiesto.');
  }
  const normalized = normalizeGalleryPayload(input);
  const path = `gallery_images/${id}`;
  try {
    await updateDoc(doc(db, 'gallery_images', id), {
      ...normalized,
      updatedAt: serverTimestamp(),
    });
    await refreshGalleryImages();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Replaces one of the site's own screens (RACK_SCREENS). The replacement is a gallery document with
 * the screen's id: deleting it brings the original back.
 */
export async function saveScreenReplacement(screenId: string, input: GalleryImageInput): Promise<void> {
  if (galleryImages.value.some((item) => item.id === screenId)) {
    return updateGalleryImage(screenId, input);
  }
  const uid = auth.currentUser?.uid;
  if (!uid || !isAdmin.value) {
    throw new Error('Accesso Admin richiesto per sostituire le immagini.');
  }
  const normalized = normalizeGalleryPayload(input);
  try {
    await setDoc(doc(db, 'gallery_images', screenId), {
      ...normalized,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await refreshGalleryImages();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `gallery_images/${screenId}`);
  }
}

export async function deleteGalleryImage(id: string): Promise<void> {
  if (!auth.currentUser?.uid || !isAdmin.value) {
    throw new Error('Accesso Admin richiesto.');
  }
  const path = `gallery_images/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery_images', id));
    galleryImages.value = galleryImages.value.filter((item) => item.id !== id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function normalizeDownloadPayload(input: DownloadItemInput) {
  const title = input.title.trim().slice(0, 120);
  const version = input.version.trim().slice(0, 32);
  const fileSize = input.fileSize.trim().slice(0, 32);
  const downloadUrl = input.downloadUrl.trim().slice(0, 1000);
  const releaseNotes = input.releaseNotes.trim().slice(0, 1500);
  const releaseDate = input.releaseDate.trim().slice(0, 32);
  const sha256 = input.sha256.trim().slice(0, 128);
  const sortOrder = Math.min(10000, Math.max(0, Math.round(Number(input.sortOrder) || 0)));

  if (!title || !version || !fileSize || !downloadUrl) {
    throw new Error('Compila Titolo, Versione, Dimensione e URL di download.');
  }
  const validUrl =
    downloadUrl.startsWith('https://') ||
    downloadUrl.startsWith('http://') ||
    downloadUrl.startsWith('/');
  if (!validUrl) {
    throw new Error('L’URL di download deve iniziare con https://, http:// oppure /.');
  }

  return {
    title,
    version,
    category: input.category,
    platform: input.platform,
    fileSize,
    downloadUrl,
    releaseNotes,
    releaseDate,
    sha256,
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    sortOrder,
  };
}

export async function createDownloadItem(input: DownloadItemInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || !isAdmin.value) {
    throw new Error('Accesso Admin richiesto per pubblicare download.');
  }
  const normalized = normalizeDownloadPayload(input);
  const docId = generateSafeDocId('dl');
  const path = `downloads/${docId}`;
  try {
    await setDoc(doc(db, 'downloads', docId), {
      ...normalized,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await refreshDownloads();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDownloadItem(id: string, input: DownloadItemInput): Promise<void> {
  if (!auth.currentUser?.uid || !isAdmin.value) {
    throw new Error('Accesso Admin richiesto.');
  }
  const normalized = normalizeDownloadPayload(input);
  const path = `downloads/${id}`;
  try {
    await updateDoc(doc(db, 'downloads', id), {
      ...normalized,
      updatedAt: serverTimestamp(),
    });
    await refreshDownloads();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDownloadItem(id: string): Promise<void> {
  if (!auth.currentUser?.uid || !isAdmin.value) {
    throw new Error('Accesso Admin richiesto.');
  }
  const path = `downloads/${id}`;
  try {
    await deleteDoc(doc(db, 'downloads', id));
    downloads.value = downloads.value.filter((item) => item.id !== id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function useZ16Store() {
  const publishedGalleryImages = computed(() =>
    galleryImages.value.filter((item) => item.published),
  );

  const allRackScreens = computed<RackScreen[]>(() => {
    const toScreen = (item: GalleryImageDoc, id: string): RackScreen => ({
      id,
      tabLabel: item.tabLabel,
      title: item.title,
      group: item.group,
      image: item.imageUrl,
      alt: item.alt,
      summary: item.summary,
      highlights: item.highlights.length > 0 ? item.highlights : [item.summary],
      keySpecs:
        item.keySpecs.length > 0
          ? item.keySpecs
          : [
              { label: 'Module Group', value: item.group },
              { label: 'Source', value: 'Studio Gallery Upload' },
            ],
    });
    const uploaded = new Map(publishedGalleryImages.value.map((item) => [item.id, item]));
    const screens = RACK_SCREENS.map((screen) => {
      const replacement = uploaded.get(screen.id);
      uploaded.delete(screen.id);
      return replacement ? toScreen(replacement, screen.id) : screen;
    });
    return [...screens, ...[...uploaded.values()].map((item) => toScreen(item, `custom-${item.id}`))];
  });

  /** One of the site's own screens, as replaced from the admin console. */
  function rackScreen(id: string): RackScreen {
    return allRackScreens.value.find((screen) => screen.id === id) ?? RACK_SCREENS[0];
  }

  const publishedDownloads = computed(() =>
    downloads.value.filter((item) => item.published),
  );

  return {
    user,
    authReady,
    isAdmin,
    authBusy,
    authError,
    galleryImages,
    publishedGalleryImages,
    allRackScreens,
    rackScreen,
    downloads,
    publishedDownloads,
    loadingGallery,
    loadingDownloads,
    storeError,
    initZ16Store,
    teardownZ16Store,
    refreshGalleryImages,
    refreshDownloads,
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
  };
}
