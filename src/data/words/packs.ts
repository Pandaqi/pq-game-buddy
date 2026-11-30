/**
 * Word data, one dictionary per language. The big list lives in `dictionaries/`
 * and is fetched when a player picks that language; a short core list is a chunk
 * of its own and answers when the fetch is impossible (offline copy, file://, no
 * connection). Nothing here is part of the start-up.
 */

import { languageInfo } from '../../core/langs';
import { VERSION } from '../../core/version.generated';

export type WordLang =
  | 'en'
  | 'nl'
  | 'de'
  | 'fr'
  | 'es'
  | 'pt'
  | 'it'
  | 'id'
  | 'tr'
  | 'vi'
  | 'pl'
  | 'ja'
  | 'zh'
  | 'ko';

export interface WordEntry {
  word: string;
  /** The full category path from the source library, e.g. `nouns/animals/birds`. */
  category: string;
  /** The picker's theme, e.g. `nouns/animals`, or `names` for proper names. */
  theme: string;
  /** 0 core, 1 easy, 2 medium, 3 hard, 4 hardcore. */
  tier: number;
}

export interface WordPack {
  code: WordLang;
  name: string;
  words: string[];
  entries: WordEntry[];
  /** Theme id → label in this language. Empty for the offline core list. */
  themes: Record<string, string>;
  license: string;
  source: string;
  /** False when this is the short core list rather than the full dictionary. */
  live: boolean;
}

export const WORD_PACK_LICENSE = 'CC BY-SA 4.0';

export const WORD_LANGS: WordLang[] = [
  'en',
  'nl',
  'de',
  'fr',
  'es',
  'pt',
  'it',
  'id',
  'tr',
  'vi',
  'pl',
  'ja',
  'zh',
  'ko',
];

const LOADERS: Record<WordLang, () => Promise<{ default: string }>> = {
  en: () => import('./en'),
  nl: () => import('./nl'),
  de: () => import('./de'),
  fr: () => import('./fr'),
  es: () => import('./es'),
  pt: () => import('./pt'),
  it: () => import('./it'),
  id: () => import('./id'),
  tr: () => import('./tr'),
  vi: () => import('./vi'),
  pl: () => import('./pl'),
  ja: () => import('./ja'),
  zh: () => import('./zh'),
  ko: () => import('./ko'),
};

const cache: Partial<Record<WordLang, WordPack>> = {};
const pending = new Map<WordLang, Promise<WordPack>>();

/** The name in the language's own words, from the one list of languages the app keeps. */
export function packName(lang: WordLang): string {
  return languageInfo(lang)?.label ?? 'English';
}

export function cachedPack(lang: WordLang): WordPack | undefined {
  return cache[lang];
}

export function parseWords(text: string): string[] {
  // A pack is edited by appending, so the same word can be written twice; keep the
  // first one and keep the count the screen shows honest.
  // Japanese and Chinese write without spaces, so a CJK pack separates its words with
  // the ideographic comma or a newline and a single character can be a whole word.
  const cjk = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7a3]/;
  const seen = new Set<string>();
  for (const word of text.split(/[,\s、]+/)) {
    const clean = word.trim().toLowerCase();
    if (clean.length > 1 || (clean.length === 1 && cjk.test(clean))) seen.add(clean);
  }
  return [...seen];
}

function themeOf(category: string): string {
  const parts = category.split('/').filter(Boolean);
  if (parts[0] === 'names') return 'names';
  return parts.slice(0, 2).join('/') || '';
}

function tierOf(value: unknown): number {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.max(0, Math.min(4, Math.floor(number)));
}

/** Validates a fetched dictionary: junk rows are dropped, never thrown. */
export function parseDictionary(lang: WordLang, raw: unknown): WordPack | null {
  const payload = (raw ?? {}) as { words?: unknown; themes?: unknown; source?: unknown; license?: unknown };
  const rows = Array.isArray(payload.words) ? payload.words : [];
  const entries: WordEntry[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    // A row is [word, category, tier]; anything shorter is a broken line, not a word.
    if (!Array.isArray(row) || typeof row[0] !== 'string' || typeof row[1] !== 'string') continue;
    const word = row[0].trim();
    if (!word) continue;
    const key = word.normalize('NFC').toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const category = row[1];
    entries.push({ word, category, theme: themeOf(category), tier: tierOf(row[2]) });
  }
  if (!entries.length) return null;
  const themes: Record<string, string> = {};
  if (payload.themes && typeof payload.themes === 'object') {
    for (const [id, label] of Object.entries(payload.themes as Record<string, unknown>)) {
      if (typeof label === 'string' && label.trim()) themes[id] = label;
    }
  }
  return {
    code: lang,
    name: packName(lang),
    words: entries.map((entry) => entry.word),
    entries,
    themes,
    license: typeof payload.license === 'string' ? payload.license : WORD_PACK_LICENSE,
    source: typeof payload.source === 'string' ? payload.source : '',
    live: true,
  };
}

/** The small list that travels inside the app: no themes, no fetch, always there. */
function corePack(lang: WordLang, text: string): WordPack {
  const entries = parseWords(text).map<WordEntry>((word) => ({
    word,
    category: 'offline/core',
    theme: '',
    tier: 1,
  }));
  return {
    code: lang,
    name: packName(lang),
    words: entries.map((entry) => entry.word),
    entries,
    themes: {},
    license: WORD_PACK_LICENSE,
    source: 'Offline core list',
    live: false,
  };
}

function emptyPack(lang: WordLang): WordPack {
  return {
    code: lang,
    name: packName(lang),
    words: [],
    entries: [],
    themes: {},
    license: WORD_PACK_LICENSE,
    source: 'No word data in this build',
    live: false,
  };
}

/**
 * A hosted page fetches its dictionary; a copied HTML file, a `file://` page or a
 * player who is plainly offline goes straight to the core chunk. The single-file
 * build marks its body with `data-offline="1"`, so it never even asks.
 */
function canFetchDictionary(): boolean {
  if (typeof document === 'undefined' || typeof fetch !== 'function') return false;
  if (document.body?.dataset.offline === '1') return false;
  if (typeof location === 'undefined') return false;
  // A service worker may have the dictionary cached even when the browser says
  // it is offline, so a failed fetch is answered by the core list rather than by
  // refusing to ask.
  return location.protocol === 'http:' || location.protocol === 'https:';
}

function dictionaryUrl(lang: WordLang): string {
  const root = document.body?.dataset.root ?? './';
  // The version is part of the URL so a release cannot serve last release's list
  // from a browser or service-worker cache.
  return new URL(`${root}dictionaries/${lang}.json?v=${VERSION}`, location.href).href;
}

async function fetchDictionary(lang: WordLang): Promise<WordPack | null> {
  if (!canFetchDictionary()) return null;
  try {
    const response = await fetch(dictionaryUrl(lang));
    if (!response.ok) return null;
    return parseDictionary(lang, await response.json());
  } catch {
    return null;
  }
}

async function load(lang: WordLang): Promise<WordPack> {
  const remote = await fetchDictionary(lang);
  if (remote) return remote;
  try {
    const raw = await (LOADERS[lang] ?? LOADERS.en)();
    return corePack(lang, raw.default);
  } catch {
    return emptyPack(lang);
  }
}

/**
 * One promise per language, so two screens asking at once share one request. A
 * failed dictionary is not an error: the core list answers and the tool works.
 */
export async function loadWordPack(lang: WordLang): Promise<WordPack> {
  const ready = cache[lang];
  // A core list is a fallback, not a verdict: try the dictionary again when the
  // app is opened online, in case the first attempt was made without a connection.
  if (ready?.live || (ready && !canFetchDictionary())) return ready;
  const inFlight = pending.get(lang);
  if (inFlight) return inFlight;
  const promise = load(lang)
    .then((pack) => {
      cache[lang] = pack;
      return pack;
    })
    .finally(() => pending.delete(lang));
  pending.set(lang, promise);
  return promise;
}
