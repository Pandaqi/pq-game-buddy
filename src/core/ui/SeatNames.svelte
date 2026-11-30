<script lang="ts">
  /**
   * The players of a game being set up: one name per seat, chosen before the game
   * starts so the session never has to ask. A blank seat keeps the app's own
   * "Player N", said in whatever language is active, so a table that does not care
   * about names can start without typing anything.
   */
  import { seatVars } from '../colour';
  import { t } from '../i18n.svelte';
  import { PLAYER_COLORS } from '../session';

  let {
    names,
    min = 1,
    max = 20,
    label = '',
    onchange,
  }: {
    names: string[];
    /** The fewest and most seats this game takes: below or above, the buttons fold. */
    min?: number;
    max?: number;
    /** Said by a screen reader for the whole list; the inputs carry their own names. */
    label?: string;
    onchange: (next: string[]) => void;
  } = $props();

  function rename(index: number, name: string): void {
    const next = names.slice();
    next[index] = name;
    onchange(next);
  }

  function add(): void {
    if (names.length < max) onchange([...names, '']);
  }

  function remove(index: number): void {
    if (names.length <= min) return;
    onchange(names.filter((_, at) => at !== index));
  }
</script>

<div class="roster" role="group" aria-label={label || undefined}>
  {#each names as name, index (index)}
    <div class="seat">
      <span
        class="dot"
        style={seatVars(PLAYER_COLORS[index % PLAYER_COLORS.length])}
        aria-hidden="true"
      >{index + 1}</span>
      <input
        type="text"
        value={name}
        placeholder={t('players.default', { count: index + 1 })}
        aria-label={t('players.default', { count: index + 1 })}
        autocapitalize="words"
        autocomplete="off"
        spellcheck="false"
        oninput={(event) => rename(index, (event.currentTarget as HTMLInputElement).value)}
      />
      <button
        type="button"
        class="remove"
        onclick={() => remove(index)}
        disabled={names.length <= min}
        aria-label={t('players.remove', { name: t('players.default', { count: index + 1 }) })}
      >✕</button>
    </div>
  {/each}
  {#if names.length < max}
    <button type="button" class="add" onclick={add}>{t('players.add')}</button>
  {/if}
</div>

<style>
  .roster {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .seat {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .dot {
    display: inline-grid;
    place-items: center;
    width: 38px;
    height: 38px;
    flex: none;
    border-radius: var(--radius-round);
    background: var(--player);
    color: var(--seat-ink, var(--on-seat));
    font-family: var(--font-display);
    font-weight: 800;
    font-size: var(--text-sm);
  }
  .seat input {
    flex: 1;
    min-height: 48px;
  }
  .remove {
    min-width: 48px;
    min-height: 48px;
    color: var(--text-dim);
  }
  .add {
    min-height: 48px;
    color: var(--text);
  }
</style>
