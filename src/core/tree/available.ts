/**
 * Bridge between the session screen and the lazily loaded turn guide.
 *
 * `scripts/build.ts --without-rules-aid` swaps this module for a stub with
 * `TREES_ENABLED = false`, so no tree code, data or style enters that build.
 */
import type { Component } from 'svelte';

export const TREES_ENABLED = true;

let panel: Promise<Component<any>> | null = null;

/** The overlay is a chunk of its own: only tapping the guide fetches it. */
export function loadTreePanel(): Promise<Component<any>> {
  panel ??= import('../../ui/session/TurnGuide.svelte').then((module) => module.default);
  return panel;
}
