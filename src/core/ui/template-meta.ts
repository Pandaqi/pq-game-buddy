/** The player count, length and tool names of a template, worded for a person. */

import { t, toolTitle } from '../i18n.svelte';
import { manifest } from '../manifest.generated';

export function playersText(players: string | undefined): string {
  if (!players) return t('home.any-players');
  return players === '1' ? t('home.players-one') : t('home.players', { count: players });
}

export function templateFacts(template: { players?: string; time?: string }): string {
  return [playersText(template.players), template.time].filter(Boolean).join(' · ');
}

/** Ids come from the template file; a player reads the tool's own name. */
export function toolNames(ids: string[]): string {
  return ids
    .map((id) => toolTitle(id, manifest.find((module) => module.id === id)?.title ?? id))
    .join(' · ');
}
