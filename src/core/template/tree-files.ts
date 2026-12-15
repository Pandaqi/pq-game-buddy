/**
 * Turn guides that arrive as `.ruletree` files. They stay on this device, like
 * template images, and a template's `[tree] src:` can name one instead of a
 * URL. Stored as plain text under the lowercased file name.
 */

import { KEYS, readJson, writeJson } from '../storage';

export interface StoredTree {
  name: string;
  text: string;
  at: number;
}

const MAX_ONE = 400_000;
const MAX_TOTAL = 1_500_000;
const TREE_NAME = /\.ruletree(\.md)?$/i;

function cleanName(name: string): string {
  return (name.split(/[\\/]/).pop() ?? '').trim().toLowerCase();
}

function withLocale(name: string, code: string): string | undefined {
  if (/\.ruletree\.md$/i.test(name)) return name.replace(/\.ruletree\.md$/i, `.${code}.ruletree.md`);
  if (/\.ruletree$/i.test(name)) return name.replace(/\.ruletree$/i, `.${code}.ruletree`);
  return undefined;
}

export function listTreeFiles(): StoredTree[] {
  const raw = readJson<unknown[]>(KEYS.treeFiles, []);
  return raw.filter((item): item is StoredTree => {
    if (!item || typeof item !== 'object') return false;
    const entry = item as Partial<StoredTree>;
    return typeof entry.name === 'string' && typeof entry.text === 'string' && TREE_NAME.test(entry.name);
  });
}

export function saveTreeFile(name: string, text: string): boolean {
  const key = cleanName(name);
  if (!TREE_NAME.test(key) || !text.trim() || text.length > MAX_ONE) return false;
  const others = listTreeFiles().filter((item) => item.name !== key);
  if (text.length + others.reduce((sum, item) => sum + item.text.length, 0) > MAX_TOTAL) return false;
  return writeJson(KEYS.treeFiles, [{ name: key, text, at: Date.now() }, ...others].slice(0, 24));
}

/** The stored file for a template's `src`, trying a language variant first. */
export function findTreeFile(src: string, locale = 'en'): StoredTree | undefined {
  const name = cleanName(src);
  if (!TREE_NAME.test(name)) return undefined;
  const code = locale.split('-')[0].toLowerCase();
  const files = new Map(listTreeFiles().map((item) => [item.name, item]));
  const candidates: string[] = [];
  const localized = code && code !== 'en' ? withLocale(name, code) : undefined;
  if (localized) {
    candidates.push(localized);
    // `turn.en.ruletree` + `nl` also looks for `turn.nl.ruletree`, then the base.
    const base = name.replace(/\.en(\.ruletree(?:\.md)?)$/i, '$1');
    if (base !== name) {
      candidates.push(base, withLocale(base, code) ?? '');
    }
  }
  candidates.push(name);
  for (const candidate of candidates) {
    if (!candidate) continue;
    const found = files.get(candidate);
    if (found) return found;
  }
  return undefined;
}
