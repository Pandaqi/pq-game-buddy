<script lang="ts">
  /** Rename, add and remove the people at the table. */
  import { seatVars } from '../../core/colour';
  import { t } from '../../core/i18n.svelte';
  import { store } from '../../core/session-store.svelte';
  import Sheet from '../../core/ui/Sheet.svelte';

  let { onclose }: { onclose: () => void } = $props();

  let newName = $state('');
  const players = $derived(store.players());

  function addPlayerNow(): void {
    store.addPlayer(newName);
    newName = '';
  }

  function sync(): void {
    const count = store.syncPlayersToTools();
    if (!count) return;
    store.toast(count === 1 ? t('toast.players-synced-one') : t('toast.players-synced', { count }));
  }
</script>

<Sheet title={t('players.title')} {onclose}>
  <ul class="player-list">
    {#each players as player (player.id)}
      <li>
        <span class="dot" style={seatVars(player.color)}>{player.initial}</span>
        <input
          type="text"
          value={player.name}
          aria-label={t('players.name', { name: player.name })}
          onchange={(event) => store.renamePlayer(player.id, (event.currentTarget as HTMLInputElement).value)}
        />
        <button
          type="button"
          onclick={() => store.removePlayer(player.id)}
          aria-label={t('players.remove', { name: player.name })}
          disabled={players.length <= 1}
        >
          ✕
        </button>
      </li>
    {/each}
  </ul>
  <label class="field">
    <span>{t('players.add-label')}</span>
    <input type="text" bind:value={newName} onkeydown={(event) => { if (event.key === 'Enter') addPlayerNow(); }} />
  </label>
  <button type="button" class="primary" onclick={addPlayerNow}>{t('players.add')}</button>
  <button type="button" class="wide" onclick={() => { sync(); onclose(); }}>{t('players.sync')}</button>
</Sheet>

<style>
  .player-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .player-list li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .dot {
    display: inline-grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: var(--radius-round);
    background: var(--player);
    color: var(--seat-ink, var(--on-seat));
    font-family: var(--font-display);
    font-weight: 800;
    font-size: var(--text-sm);
    flex: none;
  }
  .player-list input {
    flex: 1;
    min-height: 48px;
  }
  .player-list button {
    min-width: 48px;
    min-height: 48px;
    color: var(--text-dim);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    color: var(--text-dim);
  }
  .primary {
    min-height: 54px;
    font-weight: 800;
    font-size: var(--text-lg);
  }
  .wide {
    min-height: 54px;
    font: inherit;
    font-family: var(--font-display);
    font-weight: 700;
  }
</style>
