<script lang="ts">
  /** The session's overflow menu, grouped: end the game, the table, sharing, the app. */
  import { language, t } from '../../core/i18n.svelte';
  import { displayUrl } from '../../core/display';
  import { gameName } from '../../core/game-name';
  import { store } from '../../core/session-store.svelte';
  import { settings } from '../../core/settings.svelte';
  import { copyText, download } from '../../core/share';
  import { suggestFilename } from '../../core/template/serialize';
  import { shareTooLong, templateShareUrl } from '../../core/template/share-link';
  import { exportToolFile, isInstalledToolFile } from '../../core/tool-file';
  import Sheet from '../../core/ui/Sheet.svelte';

  let {
    sourceUrl = '',
    onclose,
    onfinish,
    onplayers,
    onqr,
    onclosegame,
    onlanguage,
    onsounds,
  }: {
    sourceUrl?: string;
    onclose: () => void;
    onfinish: () => void;
    onplayers: () => void;
    onqr: () => void;
    onclosegame: () => void;
    onlanguage?: () => void;
    onsounds?: () => void;
  } = $props();

  const session = $derived(store.session);
  const entries = $derived.by(() => {
    void store.version;
    return store.entries;
  });
  const entry = $derived.by(() => {
    void store.version;
    return store.activeEntry;
  });
  /** Installed tool files this game uses: each one can travel as its own file. */
  const toolFileEntries = $derived(entries.filter((item) => isInstalledToolFile(item.toolId)));

  function run(action: () => void): void {
    action();
    onclose();
  }

  function copySummary(): void {
    if (!session) return;
    const name = gameName(language(), session.toolId, session.gameName);
    const lines = [`${name} — ${new Date().toLocaleString(language())}`, ''];
    for (const item of entries) {
      lines.push(`# ${item.label}`, item.instance.summary(), '');
    }
    void copyText(lines.join('\n')).then((ok) => {
      store.toast(ok ? t('toast.summary-copied') : t('toast.could-not-copy'), ok ? 'info' : 'error');
    });
  }

  function saveTemplate(): void {
    if (!session) return;
    download(suggestFilename(session.gameName), store.exportTemplate());
    store.toast(t('toast.template-saved'));
  }

  function saveToolFile(id: string): void {
    const text = exportToolFile(id);
    if (!text) return;
    download(`${id}.gamebuddy-tool`, text);
    store.toast(t('toast.template-saved'));
  }

  function shareLink(): void {
    const text = store.exportTemplate();
    if (shareTooLong(text)) {
      store.toast(t('toast.share-too-long'), 'error');
      return;
    }
    void copyText(templateShareUrl(text)).then((ok) => {
      store.toast(ok ? t('toast.share-copied') : t('toast.could-not-copy'), ok ? 'info' : 'error');
    });
  }

  function exportSession(): void {
    if (!session) return;
    const name = suggestFilename(session.gameName).replace(/\.gamebuddy$/, '-session.json');
    download(name, store.exportSessionJson(), 'application/json');
    store.toast(t('toast.session-exported'));
  }

  function syncPlayers(): void {
    const count = store.syncPlayersToTools();
    const message = count
      ? count === 1
        ? t('toast.players-synced-one')
        : t('toast.players-synced', { count })
      : t('toast.no-sync-tools');
    store.toast(message, count ? 'info' : 'error');
  }
</script>

<Sheet title={t('menu.title')} {onclose}>
  <!-- What a table reaches for mid-game. Everything occasional is folded below. -->
  <button type="button" class="wide primary" onclick={() => run(onfinish)}>{t('menu.finish')}</button>

  <div class="group">
    <button type="button" class="wide" onclick={() => run(onplayers)}>{t('session.edit-players')}</button>
    <a class="cutout link" href="#/log">{t('menu.log')}</a>
    <button type="button" class="wide" onclick={() => run(shareLink)}>{t('menu.share')}</button>
    <button type="button" class="wide" onclick={() => run(onqr)}>{t('menu.qr')}</button>
    {#if entry}
      <a class="cutout link" href={displayUrl(entry.id)} target="_blank" rel="noopener noreferrer">{t('menu.display')}</a>
    {/if}
    {#if sourceUrl}
      <a class="cutout link" href={sourceUrl} target="_blank" rel="noopener noreferrer">{t('menu.game-page')}</a>
    {/if}
  </div>

  <details class="more">
    <summary>{t('menu.save-export')}</summary>
    <div class="group">
      <button type="button" class="wide" onclick={() => run(copySummary)}>{t('menu.copy-summary')}</button>
      <button type="button" class="wide" onclick={() => window.print()}>{t('menu.print')}</button>
      <button type="button" class="wide" onclick={() => run(saveTemplate)}>{t('menu.save-template')}</button>
      <button type="button" class="wide" onclick={() => run(exportSession)}>{t('menu.export-session')}</button>
      {#each toolFileEntries as item (item.id)}
        <button type="button" class="wide" onclick={() => run(() => saveToolFile(item.toolId))}>{t('menu.save-tool', { name: item.toolId })}</button>
      {/each}
      <button type="button" class="wide" onclick={() => run(syncPlayers)}>{t('menu.sync')}</button>
      <button type="button" class="wide" onclick={() => { store.saveNow(); store.toast(t('toast.saved')); }}>{t('menu.save-now')}</button>
    </div>
  </details>

  <div class="app-row">
    <a class="quiet" href="#/settings">{t('menu.settings')}</a>
    <button type="button" class="ghost quiet chrome-mute" aria-pressed={settings.values.muted} onclick={() => settings.set('muted', !settings.values.muted)}>
      {settings.values.muted ? t('app.unmute') : t('app.mute')}
    </button>
    {#if onsounds}
      <button type="button" class="ghost quiet chrome-sound" onclick={() => run(onsounds)}>{t('app.sound-board')}</button>
    {/if}
    {#if onlanguage}
      <button type="button" class="ghost quiet" onclick={() => run(onlanguage)}>{t('app.language')}</button>
    {/if}
  </div>

  <button type="button" class="wide danger" onclick={() => run(onclosegame)}>{t('menu.close')}</button>
  <p class="dim">{t('menu.close-hint')}</p>
</Sheet>

<style>
  .group {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
  }
  /* A lone key at the end of an odd group takes the whole row. */
  .group > :global(:last-child:nth-child(odd)) {
    grid-column: 1 / -1;
  }
  .more summary {
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    font-weight: 700;
    border-block: 1px solid var(--line);
    list-style: none;
  }
  .more summary::after {
    content: '▾';
    color: var(--text-dim);
  }
  .more[open] summary::after {
    content: '▴';
  }
  .more .group {
    padding-top: var(--space-3);
  }
  .app-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-1) var(--space-3);
  }
  .quiet {
    min-height: 48px;
    display: inline-flex;
    align-items: center;
    padding: 0 var(--space-2);
    color: var(--text-dim);
    font-size: var(--text-sm);
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
  .wide,
  .link {
    min-height: 54px;
    font: inherit;
    font-family: var(--font-display);
    font-weight: 700;
  }
  .link {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 var(--space-3);
    text-align: center;
    color: var(--text);
    text-decoration: none;
  }
  .primary {
    font-weight: 800;
    font-size: var(--text-lg);
  }
  .dim {
    color: var(--text-dim);
    font-size: var(--text-sm);
  }
</style>
