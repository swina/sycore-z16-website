import { computed, ref } from 'vue';
import { RELEASES_URL, REPO } from '../site';

export type Os = 'Windows' | 'macOS' | 'Linux';

export interface ReleaseFile {
  name: string;
  title: string;
  os: Os | 'All systems';
  detail: string;
  experimental: boolean;
  /** The file most people on this system need */
  main: boolean;
  size: string;
  url: string;
  sha256: string;
}

export interface Release {
  tag: string;
  prerelease: boolean;
  date: string;
  pageUrl: string;
  files: ReleaseFile[];
}

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
  digest?: string | null;
}
interface GitHubRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
  assets: GitHubAsset[];
}

type Kind = Pick<ReleaseFile, 'title' | 'os' | 'detail' | 'experimental' | 'main'>;

/** What each file of a release is, by its name. Files not listed here are not shown. */
const KINDS: Array<[RegExp, Kind]> = [
  [/windows.*setup\.exe$/i, { title: 'Windows installer', os: 'Windows', detail: 'Standalone app with ASIO, VST3 and CLAP plugins: choose what to install. Windows 10 / 11, 64-bit.', experimental: false, main: true }],
  [/windows.*plugins\.zip$/i, { title: 'Windows plugins only', os: 'Windows', detail: 'VST3 and CLAP, to copy by hand into your plugin folders.', experimental: false, main: false }],
  [/macos.*\.dmg$/i, { title: 'macOS app', os: 'macOS', detail: 'Standalone app, universal: Apple Silicon and Intel.', experimental: true, main: true }],
  [/linux.*\.AppImage$/i, { title: 'Linux AppImage', os: 'Linux', detail: 'Standalone app in a single file, ALSA and JACK. Make it executable, then open it.', experimental: true, main: true }],
  [/linux.*\.deb$/i, { title: 'Linux .deb package', os: 'Linux', detail: 'Standalone app for Debian, Ubuntu and derivatives.', experimental: true, main: false }],
  [/\.z16$/i, { title: 'Factory sound pack', os: 'All systems', detail: 'Presets to import from Banks & Presets. The Windows installer already includes it.', experimental: false, main: false }],
];

function readable(bytes: number): string {
  return bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
}

function toRelease(r: GitHubRelease): Release {
  const files = r.assets.flatMap((a): ReleaseFile[] => {
    const kind = KINDS.find(([re]) => re.test(a.name))?.[1];
    if (!kind) return [];
    return [{ ...kind, name: a.name, size: readable(a.size), url: a.browser_download_url, sha256: a.digest?.replace(/^sha256:/, '') ?? '' }];
  });
  return {
    tag: r.tag_name,
    prerelease: r.prerelease,
    date: (r.published_at ?? '').slice(0, 10),
    pageUrl: r.html_url,
    files,
  };
}

function detectOs(): Os | null {
  if (typeof navigator === 'undefined') return null;
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad/i.test(ua)) return null;
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
  if (/Linux|X11/i.test(ua)) return 'Linux';
  return null;
}

const release = ref<Release | null>(null);
/** 'none': nothing published yet; 'error': GitHub can't be reached */
const status = ref<'loading' | 'ready' | 'none' | 'error'>('loading');
let started = false;

const CACHE_KEY = 'z16.release.v1';
const CACHE_MS = 10 * 60 * 1000;

/** The newest published release, betas included (GitHub's "latest" leaves them out). */
async function load(): Promise<void> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null') as { at: number; release: Release } | null;
    if (cached && Date.now() - cached.at < CACHE_MS) {
      release.value = cached.release;
      status.value = 'ready';
      return;
    }
  } catch {
    // no storage: ask GitHub
  }
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=10`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const newest = ((await res.json()) as GitHubRelease[]).filter((r) => !r.draft).map(toRelease).find((r) => r.files.length > 0);
    release.value = newest ?? null;
    status.value = newest ? 'ready' : 'none';
    if (newest) {
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), release: newest }));
      } catch {
        // no storage: asked again next time
      }
    }
  } catch {
    status.value = 'error';
  }
}

export function useReleases() {
  if (!started && typeof window !== 'undefined') {
    started = true;
    void load();
  }
  const os = detectOs();
  /** The visitor's system first, then the main file of each system */
  const files = computed(() =>
    [...(release.value?.files ?? [])].sort(
      (a, b) => Number(b.os === os) - Number(a.os === os) || Number(b.main) - Number(a.main),
    ),
  );
  return { release, status, files, os, releasesUrl: RELEASES_URL };
}
