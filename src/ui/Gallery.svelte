<script lang="ts">
  import { t } from '../core/i18n.svelte';
  import { listRecentImports, type RecentImport } from '../core/recent-imports';
  import { navigate } from '../core/router';
  import { seatNames } from '../core/session';
  import { store } from '../core/session-store.svelte';
  import { copyText } from '../core/share';
  import { KEYS, readJson, writeJson } from '../core/storage';
  import { parseTemplate, resolveTemplate, type TemplateVariant } from '../core/template/parse';
  import { toolSchema } from '../core/tool-file';
  import { templateIdUrl } from '../core/template/share-link';
  import { applyVariant, rulesFirst, toolsForSession } from '../core/template/session-tools';
  import { ensureTemplateMarks, templateMarkLazy, templateMarksVersion } from '../core/ui/marks.svelte';
  import { templateFacts, toolNames } from '../core/ui/template-meta';
  import SeatNames from '../core/ui/SeatNames.svelte';
  import Sheet from '../core/ui/Sheet.svelte';
  import { listTemplates, templateText, type TemplateSummary } from '../data/templates';

  const templates = listTemplates();
  // Pandaqi has its own collection chip, so it is not repeated in the tag list.
  const tags = [...new Set(templates.flatMap((template) => template.tags))].filter((tag) => tag !== 'pandaqi').sort();

  let query = $state('');
  let playersFilter = $state('any');
  let timeFilter = $state('any');
  let tagFilter = $state('any');
  let mode = $state<'all' | 'pandaqi' | 'favourites' | 'recent'>('all');
  let favourites = $state<string[]>(readJson<string[]>(KEYS.favorites, []));
  let recent = $state<string[]>(readJson<string[]>(KEYS.recent, []));
  let chosen = $state<TemplateSummary | null>(null);
  let chosenText = $state('');
  let chosenVariants = $state<TemplateVariant[]>([]);
  let variantId = $state('');
  let seatDraft = $state<string[]>([]);
  let showFilters = $state(false);
  const narrowed = $derived([playersFilter, timeFilter, tagFilter].filter((value) => value !== 'any').length);
  let imports = $state<RecentImport[]>(listRecentImports());
  let {
    onupload,
  }: {
    onupload: (files: File[]) => void;
  } = $props();

  const shown = $derived(
    templates
      .filter((template) => {
        if (mode === 'pandaqi' && !template.tags.includes('pandaqi')) return false;
        if (mode === 'favourites' && !favourites.includes(template.id)) return false;
        if (mode === 'recent' && !recent.includes(template.id)) return false;
        if (tagFilter !== 'any' && !template.tags.includes(tagFilter)) return false;
        if (playersFilter !== 'any') {
          const range = rangeOf(template);
          if (playersFilter === '1-2' && range.max > 2) return false;
          if (playersFilter === '3-4' && (range.max < 3 || range.min > 4)) return false;
          if (playersFilter === '5+' && range.max < 5) return false;
        }
        if (timeFilter !== 'any') {
          const minutes = minutesOf(template);
          if (minutes === null) return false;
          if (timeFilter === 'short' && minutes > 20) return false;
          if (timeFilter === 'medium' && (minutes < 21 || minutes > 60)) return false;
          if (timeFilter === 'long' && minutes <= 60) return false;
        }
        const needle = query.trim().toLowerCase();
        if (!needle) return true;
        return (
          template.name.toLowerCase().includes(needle) ||
          template.tools.some((tool) => tool.includes(needle)) ||
          template.tags.some((tag) => tag.includes(needle))
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name)),
  );

  $effect(() => {
    ensureTemplateMarks();
  });

  /** A template may name a mark; unknown names simply draw nothing. */
  function iconOf(template: TemplateSummary): string {
    void templateMarksVersion();
    return templateMarkLazy(template.icon, template.id);
  }

  function rangeOf(template: TemplateSummary): { min: number; max: number } {
    const raw = template.players ?? '';
    const [min, max] = raw.split('-').map((value) => Number(value));
    if (!Number.isFinite(min)) return { min: 1, max: 8 };
    return { min, max: Number.isFinite(max) ? max : min };
  }

  /** Minutes from a free-text length: `20m`, `1h`, `10-60m`; null when unknown. */
  function minutesOf(template: TemplateSummary): number | null {
    const raw = (template.time ?? '').toLowerCase();
    const match = raw.match(/(\d+)\s*(h|m)/);
    if (!match) return null;
    const value = Number(match[1]);
    if (!Number.isFinite(value)) return null;
    return match[2] === 'h' ? value * 60 : value;
  }

  /** One blank seat per player, waiting for the names the table types in. */
  function seedSeats(count: number): string[] {
    return Array.from({ length: Math.max(1, Math.min(20, count)) }, () => '');
  }

  function toggleFavourite(id: string): void {
    favourites = favourites.includes(id) ? favourites.filter((item) => item !== id) : [...favourites, id];
    writeJson(KEYS.favorites, favourites);
  }

  function choose(template: TemplateSummary): void {
    chosen = template;
    seatDraft = seedSeats(template.players ? rangeOf(template).min : 2);
    chosenText = '';
    chosenVariants = [];
    variantId = '';
    void templateText(template.id).then((text) => {
      if (chosen?.id !== template.id) return;
      chosenText = text ?? '';
      const parsed = parseTemplate(chosenText).template;
      chosenVariants = parsed.variants;
      // A template that names its players fills the seats in as they arrive.
      if (parsed.players.length) seatDraft = parsed.players.slice(0, 20);
    });
  }

  /** A paired image, the template's own name, then the built-in drawing. */
  function importIcon(entry: RecentImport): string {
    void templateMarksVersion();
    return templateMarkLazy(entry.icon, entry.source);
  }

  function chooseImport(entry: RecentImport): void {
    const parsed = parseTemplate(entry.text).template;
    const range = parsed.game.players;
    const tools = [...new Set(parsed.tools.map((tool) => tool.toolId))];
    if (!tools.includes('rules') && (parsed.rules.trim() || parsed.setup.length)) tools.push('rules');
    chosen = {
      id: `import-${entry.at}`,
      name: parsed.game.name || entry.name,
      players: range ? (range.min === range.max ? String(range.min) : `${range.min}-${range.max}`) : undefined,
      time: parsed.game.time,
      tags: parsed.game.tags,
      tools,
    };
    chosenText = entry.text;
    chosenVariants = parsed.variants;
    variantId = '';
    seatDraft = parsed.players.length ? parsed.players.slice(0, 20) : seedSeats(range?.min ?? 2);
  }

  /** "What should we play?" offers a game from the current filters, not all of them. */
  function surprise(): void {
    if (!shown.length) {
      store.toast(t('gallery.no-filter-match'), 'error');
      return;
    }
    choose(shown[Math.floor(Math.random() * shown.length)]);
  }

  /** A bundled template has a short link of its own; an imported one only has its text. */
  function copyTemplateLink(id: string): void {
    void copyText(templateIdUrl(id)).then((ok) => {
      store.toast(ok ? t('toast.template-link-copied') : t('toast.could-not-copy'), ok ? 'info' : 'error');
    });
  }

  async function startChosen(): Promise<void> {
    const template = chosen;
    const text = chosenText;
    if (!template || !text) return;
    const parsed = parseTemplate(text);
    // An installed tool file resolves here too, so a saved template previews its tools.
    const resolved = resolveTemplate(parsed.template, (id) => toolSchema(id));
    const range = parsed.template.game.players;
    const names = seatDraft.length ? seatDraft.map((name) => name.trim()) : seatNames(2);
    const baseTools = toolsForSession(parsed.template, resolved.tools);
    const variant = parsed.template.variants.find((item) => item.id === variantId);
    // The rules come first: that is where a table starts, so it opens there.
    const tools = rulesFirst(variant ? applyVariant(baseTools, variant) : baseTools);
    await store.start({
      gameName: parsed.template.game.name || template.name,
      players: names,
      tools: tools.map((tool) => ({
        toolId: tool.toolId,
        instanceId: tool.instanceId,
        values: tool.values,
      })),
      templateText: text,
      templateId: template.id,
      notes: parsed.template.notes,
    });
    recent = [template.id, ...recent.filter((id) => id !== template.id)].slice(0, 8);
    writeJson(KEYS.recent, recent);
    chosen = null;
    navigate({ name: 'session' });
    if (range && names.length < range.min) store.toast(t('gallery.wants-players', { count: range.min }));
  }
</script>

<div class="gallery">
  <header class="head">
    <div>
      <h1>{t('gallery.title')}</h1>
      <p class="dim">{t('gallery.hint', { count: templates.length })}</p>
    </div>
    <a class="cutout back" href="#/">{t('nav.home')}</a>
  </header>

  <div class="filters">
    <label class="search">
      <span class="sr-only">{t('gallery.search')}</span>
      <input type="search" bind:value={query} placeholder={t('gallery.search-games')} />
    </label>
    <div class="chips" role="group" aria-label={t('gallery.collection')}>
      {#each [['all', t('gallery.all')], ['pandaqi', t('gallery.pandaqi')], ['favourites', t('gallery.favourites')], ['recent', t('gallery.recent')]] as item (item[0])}
        <button type="button" class:active={mode === item[0]} onclick={() => (mode = item[0] as typeof mode)}>{item[1]}</button>
      {/each}
    </div>
    <div class="filter-bar">
      <button
        type="button"
        class="filter-toggle"
        aria-expanded={showFilters}
        aria-controls="gallery-selects"
        onclick={() => (showFilters = !showFilters)}
      >{t('gallery.filters')}{narrowed ? ` (${narrowed})` : ''}</button>
      <button type="button" class="surprise" onclick={surprise}>{t('gallery.surprise')}</button>
    </div>
    <div class="selects" id="gallery-selects" class:open={showFilters}>
      <label class="field">
        <span>{t('gallery.players')}</span>
        <select bind:value={playersFilter}>
          <option value="any">{t('gallery.any')}</option>
          <option value="1-2">{t('gallery.players-small')}</option>
          <option value="3-4">{t('gallery.players-mid')}</option>
          <option value="5+">{t('gallery.players-big')}</option>
        </select>
      </label>
      <label class="field">
        <span>{t('gallery.length')}</span>
        <select bind:value={timeFilter}>
          <option value="any">{t('gallery.any')}</option>
          <option value="short">{t('gallery.time-short')}</option>
          <option value="medium">{t('gallery.time-medium')}</option>
          <option value="long">{t('gallery.time-long')}</option>
        </select>
      </label>
      <label class="field">
        <span>{t('gallery.tag')}</span>
        <select bind:value={tagFilter}>
          <option value="any">{t('gallery.any')}</option>
          {#each tags as tag (tag)}
            <option value={tag}>{tag}</option>
          {/each}
        </select>
      </label>
    </div>
  </div>

  {#if imports.length}
    <section class="imports">
      <h2>{t('gallery.recently-imported')}</h2>
      <div class="chips">
        {#each imports as entry (entry.at)}
          <button type="button" class="import-chip" onclick={() => chooseImport(entry)}>
            <span class="import-mark" aria-hidden="true">{@html importIcon(entry)}</span>
            {entry.name}
          </button>
        {/each}
      </div>
    </section>
  {/if}

  {#if shown.length}
    <ul class="list">
      {#each shown as template (template.id)}
        <li>
          <button type="button" class="card" onclick={() => choose(template)}>
            <span class="card-head">
              <span class="card-mark" aria-hidden="true">{@html iconOf(template)}</span>
              <span class="title">{template.name}</span>
            </span>
            <span class="meta">{templateFacts(template)}</span>
            <span class="tools">{toolNames(template.tools)}</span>
          </button>
          <button
            type="button"
            class="star icon"
            class:on={favourites.includes(template.id)}
            aria-label={favourites.includes(template.id)
              ? t('gallery.unfavourite', { name: template.name })
              : t('gallery.favourite', { name: template.name })}
            aria-pressed={favourites.includes(template.id)}
            onclick={() => toggleFavourite(template.id)}
          >★</button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="empty">{t('gallery.empty')}</p>
    <a class="cutout primary link" href="#/editor">{t('gallery.write')}</a>
  {/if}

  <section class="upload" aria-labelledby="upload-title">
    <h2 id="upload-title">{t('gallery.bring')}</h2>
    <p>{t('gallery.bring-hint')}</p>
    <label class="field">
      <span>{t('import.files')}</span>
      <input
        type="file"
        multiple
        accept=".gamebuddy,.gamebuddy-theme,.ruletree,.ruletree.md,.txt,.json,image/svg+xml,image/png,image/jpeg,image/webp"
        onchange={(event) => {
          const input = event.currentTarget as HTMLInputElement;
          const files = Array.from(input.files ?? []);
          if (files.length) onupload(files);
          input.value = '';
        }}
      />
    </label>
    <p class="hint">{t('gallery.file-hint')}</p>
  </section>
</div>

{#if chosen}
  {@const current = chosen}
  <Sheet title={current.name} onclose={() => (chosen = null)}>
    <p class="dim">
      {templateFacts(current)}{#if current.tags.length}{' · '}{current.tags.join(', ')}{/if}
    </p>
    <p class="dim small">{t('gallery.tools', { tools: toolNames(current.tools) || t('gallery.no-tools') })}</p>
    {#if chosenVariants.length}
      <div class="variants" role="group" aria-label={t('seats.variant')}>
        <button type="button" class:active={variantId === ''} onclick={() => (variantId = '')}>{t('seats.base')}</button>
        {#each chosenVariants as variant (variant.id)}
          <button type="button" class:active={variantId === variant.id} onclick={() => (variantId = variant.id)}>{variant.name}</button>
        {/each}
      </div>
    {/if}
    {#if current.players?.includes('-')}
      <p class="dim small">{t('gallery.seats-range', { range: current.players })}</p>
    {/if}
    <SeatNames
      names={seatDraft}
      label={t('gallery.seats')}
      min={current.players ? rangeOf(current).min : 1}
      max={current.players ? rangeOf(current).max : 20}
      onchange={(next) => (seatDraft = next)}
    />
    <button type="button" class="wide primary" onclick={startChosen} disabled={!chosenText}>
      {chosenText ? t('seats.start') : t('gallery.loading')}
    </button>
    <!-- Occasional actions stay quiet so Start game is the one thing that stands out. -->
    <div class="aside">
      {#if templates.some((item) => item.id === current.id)}
        <button type="button" class="ghost" onclick={() => copyTemplateLink(current.id)}>{t('gallery.copy-link')}</button>
      {/if}
      <button type="button" class="ghost" onclick={() => toggleFavourite(current.id)}>
        {favourites.includes(current.id) ? t('gallery.remove-favourite') : t('gallery.add-favourite')}
      </button>
    </div>
  </Sheet>
{/if}

<style>
  .gallery {
    max-width: 48rem;
    margin: 0 auto;
    padding: var(--space-4) var(--space-3) var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-3);
  }
  h1 {
    margin: 0;
    font-size: var(--text-2xl);
    color: var(--forest);
  }
  .dim {
    margin: var(--space-1) 0 0;
    color: var(--text-dim);
  }
  .small {
    font-size: var(--text-sm);
  }
  .back {
    min-height: 48px;
    display: inline-flex;
    align-items: center;
    padding: 0 var(--space-4);
    color: var(--text);
    text-decoration: none;
    font-weight: 600;
  }
  .filters {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .search input {
    width: 100%;
    min-height: 52px;
  }
  .filter-bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .filter-toggle {
    min-height: 48px;
    padding: 0 var(--space-4);
    cursor: pointer;
  }
  .filter-toggle[aria-expanded='true'] {
    --cutout-fill: var(--accent-soft);
    color: var(--accent-deep);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .chips button {
    min-height: 48px;
    padding: 0 var(--space-3);
    color: var(--text-dim);
    cursor: pointer;
  }
  .chips button.active {
    --cutout-fill: var(--accent);
    --cutout-filter: var(--filter-key);
    color: var(--accent-text);
    font-weight: 800;
    box-shadow: none;
  }
  .selects {
    display: none;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-2);
  }
  .selects.open {
    display: grid;
  }
  /* With room to spare the three filters simply stay on the page. */
  @media (min-width: 40rem) {
    .filter-toggle {
      display: none;
    }
    .selects {
      display: grid;
    }
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    color: var(--text-dim);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  .field select,
  .field input {
    min-height: 48px;
    min-width: 8.5rem;
    padding: 0 var(--space-3) 0 var(--space-4);
  }
  .surprise {
    min-height: 48px;
    padding: 0 var(--space-5);
    --cutout-fill: var(--accent-soft);
    color: var(--accent-deep);
    font-weight: 800;
    cursor: pointer;
  }
  .imports {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .imports h2 {
    margin: 0;
    font-size: var(--text-base);
  }
  .import-chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 48px;
    padding: 0 var(--space-4);
    border-radius: var(--radius-pill);
    background: var(--surface-2);
    color: var(--text);
    cursor: pointer;
  }
  .import-mark {
    display: inline-flex;
    width: 20px;
    height: 20px;
  }
  .import-mark :global(svg),
  .import-mark :global(img) {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
  .upload {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin-top: var(--space-4);
    padding-top: var(--space-4);
    border-top: 1px solid var(--line);
  }
  .upload h2 {
    margin: 0;
    font-size: var(--text-lg);
  }
  .upload p {
    margin: 0;
    max-width: 46rem;
    color: var(--text-dim);
  }
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    /* An implicit auto track grows to its card's min-content width, which is wider
       than a 320 px phone once the scrollbar is counted. Pin the track to the
       container so a long game name wraps inside the card instead. */
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
  }
  @media (min-width: 34rem) {
    .list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .list li {
    position: relative;
    min-width: 0;
  }
  .card {
    width: 100%;
    min-width: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
    text-align: left;
    padding: var(--space-4) var(--space-6) var(--space-4) var(--space-4);
    border-radius: var(--radius-card);
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-card);
    cursor: pointer;
  }
  .card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-lift);
  }
  .card-head {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    min-height: 44px;
  }
  .card-mark {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: var(--radius);
    background: var(--accent-soft);
    color: var(--accent-deep);
  }
  .card-mark :global(svg),
  .card-mark :global(img) {
    width: 26px;
    height: 26px;
    object-fit: contain;
  }
  .title {
    min-width: 0;
    font-family: var(--font-display);
    font-weight: 800;
    font-size: var(--text-xl);
    line-height: 1.1;
  }
  .meta {
    font-family: var(--font-body);
    text-transform: none;
    letter-spacing: 0;
    color: var(--text-dim);
    font-size: var(--text-sm);
  }
  .tools {
    font-family: var(--font-body);
    color: var(--text-dim);
    font-size: var(--text-xs);
    font-weight: 700;
  }
  .star {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
    min-width: 48px;
    min-height: 48px;
    border-radius: var(--radius-round);
    background: transparent;
    box-shadow: none;
    color: var(--text-faint);
    font-size: var(--text-xl);
    cursor: pointer;
  }
  .star.on {
    color: var(--accent);
  }
  .empty {
    color: var(--text-dim);
  }
  /* Layout only: the shared .primary key owns the fill, the edge and the shape. */
  .primary {
    min-height: 50px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 var(--space-5);
    text-decoration: none;
    cursor: pointer;
  }
  .link {
    width: fit-content;
  }
  .wide {
    min-height: 54px;
    cursor: pointer;
  }
  .aside {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2);
  }
  .aside button {
    min-height: 44px;
    padding: 0 var(--space-3);
    font-size: 0.9rem;
  }
  .variants {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }
  .variants button {
    min-height: 44px;
    padding: 0 var(--space-4);
    color: var(--text);
  }
  .variants button.active {
    --cutout-fill: var(--accent-soft);
    color: var(--accent-deep);
    font-weight: 800;
  }
  .selects .field select {
    width: 100%;
    min-width: 0;
    padding: 0 var(--space-2);
  }
</style>
