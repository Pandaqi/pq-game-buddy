<script lang="ts">
  /** A running game: a thin header, the tool tabs, then the active tool. */
  import { onMount } from 'svelte';
  import type { Component } from 'svelte';
  import { seatVars } from '../../core/colour';
  import { createDisplayChannel } from '../../core/display';
  import { language, t } from '../../core/i18n.svelte';
  import { gameName } from '../../core/game-name';
  import { scrollToStart } from '../../core/dom';
  import { navigate } from '../../core/router';
  import { store } from '../../core/session-store.svelte';
  import { parseTemplate } from '../../core/template/parse';
  import { assetMark } from '../../core/template/assets';
  import { toolFileDefinition } from '../../core/tool-file';
  import { TREES_ENABLED, loadTreePanel } from '../../core/tree/available';
  import { BRAND_MARK } from '../../core/ui/brand-mark';
  import { mark } from '../../core/ui/icons';
  import PlayerChip from '../../core/ui/PlayerChip.svelte';
  import FinishSheet from './FinishSheet.svelte';
  import MenuSheet from './MenuSheet.svelte';
  import PlayersSheet from './PlayersSheet.svelte';
  import QrSheet from './QrSheet.svelte';

  let { onlanguage, onsounds }: { onlanguage?: () => void; onsounds?: () => void } = $props();

  type Overlay = 'none' | 'menu' | 'players' | 'finish' | 'qr';
  let overlay = $state<Overlay>('none');
  let treeOpen = $state(false);
  let TreePanel = $state<Component<any> | null>(null);
  const display = createDisplayChannel();

  // Feed the display tab: no network, just a broadcast of the active tool's state.
  $effect(() => {
    void store.version;
    const active = store.activeEntry;
    if (!active) return;
    display.post({ instanceId: active.id, toolId: active.toolId, state: active.instance.state() });
  });

  const session = $derived(store.session);

  /**
   * The game's own page and turn guide come from the template text stored in the
   * session, so this needs no extra field and covers imports as well.
   */
  const parsedTemplate = $derived.by(() => {
    const text = session?.templateText;
    return text ? parseTemplate(text).template : null;
  });
  const sourceUrl = $derived.by(() => {
    const url = parsedTemplate?.game.source ?? '';
    return /^https?:\/\//.test(url) ? url : '';
  });
  /** The template's optional [tree] block; absent means no guide button at all. */
  const treeSpec = $derived(parsedTemplate?.tree ?? null);

  async function openTree(): Promise<void> {
    if (!treeSpec || !TREES_ENABLED) return;
    try {
      TreePanel ??= await loadTreePanel();
      treeOpen = true;
    } catch {
      store.toast(t('tree.error'), 'error');
    }
  }

  /** Seat names as this language says them: a generated seat is translated here. */
  const players = $derived(store.players());

  /**
   * A template session names its table in the start sheet, so the roster editor has
   * done its job and folds away. A session whose seats are still the app's own
   * ("Player 1") keeps it, because nobody has named them yet.
   */
  const canEditPlayers = $derived(!session?.templateText || players.some((player) => player.seat));

  /** The name to say now: a one-tool session is translated again from its id. */
  const sessionName = $derived(
    gameName(language(), session?.toolId, session?.gameName ?? t('game.fallback')),
  );
  const entries = $derived.by(() => {
    void store.version;
    return store.entries;
  });
  const entry = $derived.by(() => {
    void store.version;
    return store.activeEntry;
  });
  const canUndo = $derived.by(() => {
    void store.version;
    return !!entry && entry.undo.canUndo();
  });
  const undoLabel = $derived.by(() => {
    void store.version;
    return entry?.undo.label() ?? null;
  });

  // A tool tab swap is not a route change, so it asks for the same reset itself.
  // The tab row scrolls sideways, so the chosen tab is brought into view too.
  let tabRow = $state<HTMLElement | null>(null);
  let shownTool = '';
  $effect(() => {
    const id = store.activeId ?? '';
    if (id === shownTool) return;
    shownTool = id;
    scrollToStart();
    const tab = tabRow?.querySelector<HTMLElement>('[aria-selected="true"]');
    tab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  });

  // An installed definition's own seats and accent win over the shared runtime's.
  function familyOf(item: { toolId: string; module: { family: string } }): string {
    return toolFileDefinition(item.toolId)?.family ?? item.module.family;
  }
  function iconOf(item: { toolId: string; module: { icon: string } }): string {
    const definition = toolFileDefinition(item.toolId);
    return definition ? assetMark(definition.icon) || item.module.icon : item.module.icon;
  }
  const seats = $derived(
    (entry ? toolFileDefinition(entry.toolId)?.seats : undefined) ?? entry?.module.seats ?? 'multi',
  );
  // The seat strip is chrome, not content, so it stays folded until it is asked
  // for. The choice sticks per tool instance.
  let seatPrefs = $state<Record<string, boolean>>({});
  const seatsOpen = $derived(seatPrefs[entry?.id ?? ''] ?? false);
  const seatCount = $derived(session?.players.length ?? 0);
  const seatSummary = $derived(
    seatCount === 1 ? t('session.players-one') : t('session.players-many', { count: seatCount }),
  );

  function toggleSeats(): void {
    if (!entry) return;
    seatPrefs = { ...seatPrefs, [entry.id]: !seatsOpen };
  }

  function closeGame(): void {
    store.close();
    navigate({ name: 'home' });
  }

  // Ctrl/Cmd+Z undoes the active tool, except while typing in a field.
  onMount(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey) return;
      if (event.key.toLowerCase() !== 'z') return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
      if (!store.activeEntry?.undo.canUndo()) return;
      event.preventDefault();
      store.undoActive();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<div class="session" data-family={entry ? familyOf(entry) : 'track'}>
  <header class="head">
    <a class="home no-print" href="#/" aria-label={t('app.home')}>
      <img src={BRAND_MARK} alt="" />
    </a>
    <div class="title">
      <h1>{sessionName}</h1>
    </div>
    <div class="head-actions">
      {#if TREES_ENABLED && treeSpec}
        <button type="button" class="tree-button" onclick={openTree} aria-haspopup="dialog" aria-label={t('tree.button')}>
          <span class="tree-button-mark" aria-hidden="true">{@html mark('guide')}</span>
          <span class="tree-label">{t('tree.button')}</span>
        </button>
      {/if}
      <button type="button" class="menu" onclick={() => (overlay = 'menu')} aria-label={t('session.menu')}>⋯</button>
    </div>
  </header>
  {#if entry && seats !== 'none'}
    <div class="seats" class:open={seatsOpen}>
      <button
        type="button"
        class="seats-toggle plain"
        aria-expanded={seatsOpen}
        aria-label={seatsOpen ? t('session.seats-hide') : t('session.seats-show')}
        onclick={toggleSeats}
      >
        <span class="seats-dots" aria-hidden="true">
          {#each players.slice(0, 4) as player (player.id)}
            <span class="mini" style={seatVars(player.color)}>{player.initial}</span>
          {/each}
        </span>
        <span class="seats-label">{seatSummary}</span>
        <span class="chev" class:open={seatsOpen} aria-hidden="true">▾</span>
      </button>

      {#if seatsOpen}
        <div class="players">
          {#each players as player (player.id)}
            <PlayerChip name={player.name} initial={player.initial} color={player.color} active={player.active} onclick={() => store.setActivePlayer(player.id)} />
          {/each}
          {#if canEditPlayers}
            <button type="button" class="add-player" onclick={() => (overlay = 'players')} aria-label={t('session.edit-players')}>+</button>
          {/if}
        </div>
      {/if}
    </div>
  {/if}

  {#if store.unavailable.length}
    <p class="warn" role="status">
      {t('session.unavailable', { tools: store.unavailable.map((item) => item.toolId).join(', ') })}
    </p>
  {/if}

  {#if entries.length > 1}
    <div class="tabs no-print" bind:this={tabRow} role="tablist" aria-label={t('session.tools')}>
      {#each entries as item (item.id)}
        <button
          type="button"
          role="tab"
          id={`tab-${item.id}`}
          aria-controls="session-panel"
          aria-selected={store.activeId === item.id}
          class:active={store.activeId === item.id}
          onclick={() => store.setTab(item.id)}
          data-family={familyOf(item)}
        >
          <span class="tab-mark" aria-hidden="true">{@html iconOf(item)}</span>
          {item.label}
        </button>
      {/each}
    </div>
  {/if}

  {#if entry}
    {@const Tool = entry.module.component}
    {#key store.activeId}
    <div class="panel" id="session-panel" role="tabpanel" aria-labelledby={`tab-${store.activeId}`}>
      <svelte:boundary>
        <Tool ctx={entry.ctx} instance={entry.instance} />
        {#snippet failed(error, reset)}
          <div class="broken" role="alert">
            <h2>{t('session.tool-broke', { label: entry.label })}</h2>
            <pre>{String(error)}</pre>
            <button type="button" onclick={reset}>{t('app.try-again')}</button>
          </div>
        {/snippet}
      </svelte:boundary>
    </div>
    {/key}
  {:else}
    <p class="dim pad">{t('session.no-tools')}</p>
  {/if}

  {#if canUndo}
    <button type="button" class="undo" onclick={() => store.undoActive()}>
      {undoLabel ? t('session.undo-with', { label: undoLabel }) : t('session.undo')}
    </button>
  {/if}
</div>

{#if overlay === 'menu'}
  <MenuSheet
    {sourceUrl}
    {onlanguage}
    {onsounds}
    onclose={() => (overlay === 'menu' ? (overlay = 'none') : null)}
    onfinish={() => (overlay = 'finish')}
    onplayers={() => (overlay = 'players')}
    onqr={() => (overlay = 'qr')}
    onclosegame={closeGame}
  />
{:else if overlay === 'players'}
  <PlayersSheet onclose={() => (overlay = 'none')} />
{:else if overlay === 'finish'}
  <FinishSheet onclose={() => (overlay = 'none')} />
{:else if overlay === 'qr'}
  <QrSheet onclose={() => (overlay = 'none')} />
{/if}

{#if treeOpen && treeSpec && TreePanel}
  {@const Guide = TreePanel}
  <Guide tree={treeSpec} onclose={() => (treeOpen = false)} />
{/if}

<style>
  /* A thin header and one row of tabs, then the tool owns the screen. The app
     header is not drawn here (App), so the home mark is the way out. */
  .session {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-2) clamp(var(--space-2), 2vw, var(--space-5)) var(--space-7);
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .home {
    display: grid;
    place-items: center;
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: var(--radius-round);
  }
  .home img {
    width: 38px;
    height: 38px;
    object-fit: contain;
    transform: rotate(-6deg);
  }
  h1 {
    font-size: var(--text-xl);
    margin: 0;
    color: var(--forest);
    line-height: 1.15;
    overflow-wrap: break-word;
  }
  .title {
    flex: 1;
    min-width: 0;
  }
  .dim {
    color: var(--text-dim);
  }
  .head-actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: none;
  }
  .tree-button {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 48px;
    padding: 0 var(--space-4) 0 var(--space-3);
    background: var(--accent-soft);
    color: var(--accent-deep);
    font-size: var(--text-sm);
    white-space: nowrap;
  }
  .tree-button-mark {
    display: inline-grid;
    place-items: center;
  }
  .tree-button-mark :global(svg) {
    width: 21px;
    height: 21px;
  }
  .menu {
    min-width: 48px;
    min-height: 48px;
    color: var(--text);
    font-size: var(--text-lg);
    box-shadow: none;
    flex: none;
  }
  .seats {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    padding: 0 var(--space-2);
  }
  .seats:not(.open) {
    margin-bottom: calc(-1 * var(--space-1));
  }
  .seats-toggle {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: 30px;
    padding: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    color: var(--text-dim);
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .seats-toggle:hover {
    background: transparent;
    color: var(--text);
    filter: none;
    transform: none;
    box-shadow: none;
  }
  .seats-label {
    line-height: 1;
    white-space: nowrap;
  }
  .seats-dots {
    display: inline-flex;
  }
  .mini {
    display: inline-grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: var(--radius-round);
    background: var(--player);
    color: var(--seat-ink, var(--on-seat));
    font-family: var(--font-display);
    font-size: 0.65rem;
    font-weight: 800;
  }
  .mini + .mini {
    margin-left: -6px;
  }
  .chev {
    font-size: 0.9em;
    transition: transform var(--motion-pop) var(--ease-out);
  }
  .chev.open {
    transform: rotate(180deg);
  }
  .players {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: 0 0 var(--space-1);
  }
  .add-player {
    flex: none;
    min-width: 48px;
    min-height: 48px;
    color: var(--text-dim);
    box-shadow: none;
    font-size: var(--text-lg);
  }
  .warn {
    margin: 0 var(--space-2);
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-pill);
    background: var(--danger-soft);
    font-size: var(--text-sm);
  }
  /* One row that scrolls sideways: a six-tool game must not push the tool off
     the screen. */
  .tabs {
    display: flex;
    gap: var(--space-2);
    overflow-x: auto;
    padding: 4px var(--space-2);
    scrollbar-width: none;
  }
  .tabs::-webkit-scrollbar {
    display: none;
  }
  .tabs button {
    flex: none;
  }
  /* Each tab is data-family-scoped, so its wash is the colour of that tool: a row of
     tabs reads as the template's palette at a glance. */
  .tabs button {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: 48px;
    padding: var(--space-1) var(--space-4);
    --cutout-fill: var(--accent-soft);
    color: var(--text);
    text-align: left;
    box-shadow: none;
  }
  .tabs button.active {
    --cutout-fill: var(--accent);
    --cutout-filter: var(--filter-key);
    color: var(--accent-text);
    box-shadow: none;
  }
  .tab-mark {
    display: inline-grid;
    place-items: center;
  }
  .tab-mark :global(svg) {
    width: 20px;
    height: 20px;
  }
  /* Transparent: a tool's own blocks are the cards. */
  .panel {
    background: transparent;
    box-shadow: none;
    padding: 0;
    overflow: visible;
    animation: bloom var(--motion-bounce) var(--ease-bounce);
  }
  .undo {
    position: sticky;
    bottom: var(--space-3);
    align-self: center;
    min-height: 48px;
    padding: 0 var(--space-5);
    --cutout-fill: var(--ink);
    color: var(--paper);
    animation: bloom var(--motion-settle) var(--ease-bounce);
  }
  .broken {
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    background: var(--danger-soft);
    border-radius: var(--radius-card);
  }
  .broken pre {
    white-space: pre-wrap;
    font-size: var(--text-sm);
    color: var(--danger);
    margin: 0;
  }
  .broken button {
    min-height: 48px;
  }
  .pad {
    padding: var(--space-4);
  }
  /* On a phone the game's name needs the room: the guide key keeps its mark only. */
  @media (max-width: 30rem) {
    .tree-label {
      display: none;
    }
    .tree-button {
      justify-content: center;
      min-width: 48px;
      padding: 0 var(--space-2);
    }
  }
</style>
