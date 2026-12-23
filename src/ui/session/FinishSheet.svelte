<script lang="ts">
  /** Finishing a game: pick the winner, log the play, then rematch or leave. */
  import { onMount } from 'svelte';
  import { language, t } from '../../core/i18n.svelte';
  import { gameName } from '../../core/game-name';
  import { recordPlay, updatePlay, type PlayResult } from '../../core/play-log';
  import { navigate } from '../../core/router';
  import { store } from '../../core/session-store.svelte';
  import { copyText } from '../../core/share';
  import Confetti from '../../core/ui/Confetti.svelte';
  import Sheet from '../../core/ui/Sheet.svelte';

  let { onclose }: { onclose: () => void } = $props();

  let finishResults = $state<PlayResult[]>([]);
  let finishSources = $state<{ id: string; label: string; results: PlayResult[] }[]>([]);
  let finishSourceId = $state('');
  let finishWinner = $state('');
  let finishSaved = $state(false);
  let forgetOnClose = $state(false);

  const session = $derived(store.session);
  const players = $derived(store.players());
  const entries = $derived(store.entries);
  const sessionName = $derived(
    gameName(language(), session?.toolId, session?.gameName ?? t('game.fallback')),
  );
  const finishTied = $derived(
    finishResults.length > 1 &&
      typeof finishResults[0]?.score === 'number' &&
      finishResults[0].score === finishResults[1]?.score,
  );

  onMount(prepare);

  function fallbackResults(): PlayResult[] {
    return players.map((player) => ({ name: player.name }));
  }

  function defaultWinner(rows: PlayResult[]): string {
    const first = rows[0];
    if (!first) return '';
    if (rows.length > 1 && typeof first.score === 'number' && first.score === rows[1].score) return '';
    return first.name;
  }

  function useSource(id: string): void {
    finishSourceId = id;
    const source = finishSources.find((item) => item.id === id);
    finishResults = source ? source.results.map((row) => ({ ...row })) : fallbackResults();
    finishWinner = defaultWinner(finishResults);
  }

  function prepare(): void {
    finishSources = entries
      .map((item) => ({
        id: item.id,
        label: item.label,
        results: (item.instance.results?.() ?? []).map((row) => ({ ...row })),
      }))
      .filter((source) => source.results.length);
    const initial = finishSources.find((source) => source.id === store.activeId) ?? finishSources[0];
    finishResults = initial ? initial.results.map((row) => ({ ...row })) : fallbackResults();
    finishSourceId = initial?.id ?? '';
    finishWinner = defaultWinner(finishResults);
    finishSaved = !!session?.playId;
    forgetOnClose = false;
  }

  function savePlay(): void {
    if (!session) return;
    const names = players.map((player) => player.name);
    // Rounded up: a 4½ minute game still counts as 5 minutes of table time.
    const minutes = Math.max(1, Math.ceil((Date.now() - session.createdAt) / 60000));
    if (session.playId) {
      const updated = updatePlay(session.playId, { results: finishResults, winner: finishWinner, players: names, minutes });
      if (updated) {
        finishSaved = true;
        store.toast(t('toast.play-updated'));
        return;
      }
    }
    const saved = recordPlay({
      game: session.gameName,
      toolId: session.toolId,
      players: names,
      results: finishResults,
      winner: finishWinner,
      templateId: session.templateId,
      minutes,
    });
    store.markPlaySaved(saved.id);
    finishSaved = true;
    store.toast(t('toast.play-saved'));
  }

  function saveAndClose(): void {
    if (!finishSaved) savePlay();
    finishAndClose();
  }

  /**
   * A rematch is a new session with the same table and settings. It is offered
   * once the result is in the log, so restarting can never lose a play.
   */
  async function playAgain(): Promise<void> {
    // Always write the latest result first, even when the play was saved earlier.
    savePlay();
    onclose();
    if (await store.restart()) navigate({ name: 'session' });
  }

  function finishAndClose(): void {
    const id = session?.id;
    if (id && forgetOnClose) store.forgetSession(id);
    store.close();
    onclose();
    navigate({ name: 'home' });
  }

  function copyResult(): void {
    const lines = [`${sessionName} — ${new Date().toLocaleString(language())}`];
    lines.push(
      finishWinner ? t('finish.winner', { name: finishWinner }) : t('finish.no-single-winner'),
    );
    for (const row of finishResults) {
      lines.push(`${row.name}${typeof row.score === 'number' ? `: ${row.score}` : ''}`);
    }
    void copyText(lines.join('\n')).then((ok) => {
      store.toast(ok ? t('toast.result-copied') : t('toast.could-not-copy'), ok ? 'info' : 'error');
    });
  }
</script>

<Sheet title={t('finish.title')} {onclose}>
  {#if finishWinner}<Confetti />{/if}
  <p class="dim small">{t('finish.hint')}</p>

  {#if finishSources.length > 1}
    <div class="sources" role="group" aria-label={t('finish.source')}>
      {#each finishSources as source (source.id)}
        <button type="button" class:active={finishSourceId === source.id} onclick={() => useSource(source.id)}>
          {source.label}
        </button>
      {/each}
    </div>
  {/if}

  {#if finishTied}
    <p class="tie" role="status">{t('finish.tied')}</p>
  {/if}

  <ul class="finish-list">
    {#each finishResults as row (row.name)}
      <li>
        <label>
          <input
            type="radio"
            name="finish-winner"
            value={row.name}
            checked={finishWinner === row.name}
            onchange={() => (finishWinner = row.name)}
          />
          <span>{row.name}</span>
        </label>
        {#if typeof row.score === 'number'}<span class="finish-score">{row.score}</span>{/if}
      </li>
    {/each}
    <li>
      <label>
        <input
          type="radio"
          name="finish-winner"
          value=""
          checked={finishWinner === ''}
          onchange={() => (finishWinner = '')}
        />
        <span>{t('finish.no-winner')}</span>
      </label>
    </li>
  </ul>

  {#if finishSaved}
    <p class="saved" role="status">{t('finish.in-log')}</p>
    <button type="button" class="wide primary" onclick={playAgain}>{t('finish.play-again')}</button>
    <div class="pair">
      <button type="button" class="wide" onclick={savePlay}>{t('finish.update')}</button>
      <button type="button" class="wide" onclick={copyResult}>{t('finish.copy')}</button>
    </div>
    <button type="button" class="ghost quiet" onclick={finishAndClose}>
      {forgetOnClose ? t('finish.forget-close') : t('finish.close-home')}
    </button>
  {:else}
    <!-- One obvious way out, and the rest kept quiet beneath it. -->
    <button type="button" class="wide primary" onclick={saveAndClose}>{t('finish.save-close')}</button>
    <div class="pair">
      <button type="button" class="wide" onclick={savePlay}>{t('finish.save')}</button>
      <button type="button" class="wide" onclick={copyResult}>{t('finish.copy')}</button>
    </div>
    <button type="button" class="ghost quiet discard" onclick={finishAndClose}>{t('finish.close-unsaved')}</button>
  {/if}

  <label class="check">
    <input type="checkbox" bind:checked={forgetOnClose} />
    <span>{t('finish.forget')}</span>
  </label>
  <p class="dim small">{t('finish.forget-hint')}</p>
</Sheet>

<style>
  .dim {
    color: var(--text-dim);
  }
  .small {
    font-size: var(--text-sm);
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
  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
  }
  .quiet {
    align-self: center;
    min-height: 48px;
    padding: 0 var(--space-2);
    color: var(--text-dim);
    font-size: var(--text-sm);
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
  .discard {
    color: var(--danger);
  }
  .finish-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .finish-list li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    min-height: 52px;
    padding: 0 var(--space-2);
    border-radius: var(--radius-pill);
  }
  .finish-list li:hover {
    background: var(--surface-2);
  }
  .finish-list label {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    cursor: pointer;
  }
  .finish-score {
    font-family: var(--font-num);
    font-size: var(--text-lg);
    font-weight: 800;
    font-variant-numeric: lining-nums tabular-nums;
  }
  .sources {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }
  .sources button {
    min-height: 48px;
    padding: 0 var(--space-4);
    color: var(--text);
  }
  .sources button.active {
    --cutout-fill: var(--accent-soft);
    color: var(--accent-deep);
    font-weight: 800;
  }
  .saved {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-lg);
    background: var(--accent-soft);
    font-size: var(--text-sm);
  }
  .check {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 48px;
  }
  .tie,
  .saved {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-lg);
    background: var(--accent-soft);
    font-size: var(--text-sm);
  }
</style>
