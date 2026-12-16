/**
 * Decides where a template's `[tree] src:` comes from: a bundled id, a stored
 * local `.ruletree` file, or a URL/path the library fetches itself.
 */
export type TreeSource =
  | { kind: 'bundled'; id: string }
  | { kind: 'stored'; name: string }
  | { kind: 'remote'; src: string };

const TREE_FILE = /\.ruletree(\.md)?$/i;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/** A bare name has no folder part and no URL scheme. */
function isBareName(value: string): boolean {
  return !!value && !/[\\/]/.test(value) && !SCHEME.test(value);
}

export function bundledIdFor(src: string, ids: readonly string[]): string | undefined {
  const trimmed = src.trim().toLowerCase();
  if (!isBareName(trimmed)) return undefined;
  if (ids.includes(trimmed)) return trimmed;
  const base = trimmed.replace(/\.ruletree(\.md)?$/i, '');
  return base !== trimmed && ids.includes(base) ? base : undefined;
}

export function resolveTreeSource(src: string, ids: readonly string[]): TreeSource {
  const trimmed = src.trim();
  const bundled = bundledIdFor(trimmed, ids);
  if (bundled) return { kind: 'bundled', id: bundled };
  // Only a bare file name may use a stored copy. A URL or folder path is always
  // fetched, even when a stored file shares its last segment.
  if (isBareName(trimmed) && TREE_FILE.test(trimmed)) return { kind: 'stored', name: trimmed };
  return { kind: 'remote', src: trimmed };
}
