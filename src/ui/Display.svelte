<script lang="ts">
  import { onMount } from 'svelte';
  import { createDisplayChannel } from '../core/display';
  import { t } from '../core/i18n.svelte';
  import { store } from '../core/session-store.svelte';

  let { instanceId }: { instanceId: string } = $props();

  let ready = $state(false);
  let broken = $state('');

  const entry = $derived.by(() => {
    void store.version;
    return store.entries.find((item) => item.id === instanceId) ?? null;
  });

  /* Score has a readout of its own: names and totals, big enough for the sofa. */
  const standings = $derived.by(() => {
    void store.version;
    if (!entry || entry.toolId !== 'score') return null;
    const data = entry.instance.data as { hidden?: boolean; revealed?: boolean };
    return { rows: entry.instance.results?.() ?? [], secret: !!data.hidden && !data.revealed };
  });

  onMount(() => {
    if (!store.session) void store.loadLatest();
    ready = true;
    const channel = createDisplayChannel((message) => {
      const target = store.entries.find((item) => item.id === message.instanceId);
      if (!target) return;
      try {
        target.instance.load(message.state);
        store.bump();
      } catch (error) {
        broken = String(error);
      }
    });
    return () => channel.close();
  });
</script>

<div class="display">
  {#if entry}
    {@const Tool = entry.module.component}
    <header class="bar no-print">
      <span class="title">{entry.label}</span>
      <a href="#/play">{t('display.back')}</a>
    </header>
    {#if standings}
      <ol class="board">
        {#each standings.rows as row, index (row.name)}
          <li class:leader={!standings.secret && index === 0 && row.score !== standings.rows[1]?.score}>
            <span class="name">{row.name}</span>
            <span class="points">{standings.secret ? '•••' : row.score}</span>
          </li>
        {/each}
      </ol>
    {:else}
    <div class="stage">
      <svelte:boundary>
        <Tool ctx={entry.ctx} instance={entry.instance} />
        {#snippet failed(error)}
          <p class="error" role="alert">{t('display.broke', { error: String(error) })}</p>
        {/snippet}
      </svelte:boundary>
    </div>
    {/if}
  {:else if ready}
    <div class="empty">
      <h1>{t('display.empty-title')}</h1>
      <p>{t('display.empty-hint')}</p>
      <a class="link" href="#/">{t('app.home')}</a>
    </div>
  {:else}
    <p class="empty">{t('display.loading')}</p>
  {/if}
  {#if broken}<p class="error no-print">{broken}</p>{/if}
</div>

<style>
  .display {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--bg);
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-1) var(--space-3);
    border-bottom: 1px solid var(--line);
    font-size: var(--text-sm);
    color: var(--text-dim);
  }
  .bar a {
    min-height: 40px;
    display: inline-flex;
    align-items: center;
    color: var(--text-dim);
  }
  .stage {
    flex: 1;
    font-size: 1.15em;
  }
  .stage :global(.num),
  .stage :global(.clock),
  .stage :global(.total) {
    font-size: 1.2em;
  }
  .board {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2vh;
    width: min(100%, 72rem);
    margin: 0 auto;
    padding: var(--space-4);
    list-style: none;
  }
  .board li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: 1vh var(--space-5);
    border-radius: var(--radius-lg);
    background: var(--surface);
    box-shadow: var(--shadow-card);
    font-size: min(7vh, 7vw);
  }
  /* The leader stands out from across the room. */
  .board li.leader {
    background: var(--accent-soft);
    color: var(--accent-deep);
  }
  .name {
    min-width: 0;
    font-family: var(--font-display);
    font-weight: 800;
  }
  .points {
    font-family: var(--font-num);
    font-variant-numeric: lining-nums tabular-nums;
    font-weight: 800;
    font-size: 1.4em;
  }
  .empty {
    margin: auto;
    padding: var(--space-6) var(--space-4);
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    align-items: center;
  }
  h1 {
    font-size: var(--text-2xl);
    margin: 0;
  }
  .link {
    min-height: 52px;
    display: inline-flex;
    align-items: center;
    padding: 0 var(--space-4);
    border-radius: var(--radius);
    color: var(--text);
    text-decoration: none;
  }
  .error {
    color: var(--danger);
    padding: var(--space-2) var(--space-3);
  }
</style>
