<script lang="ts">
  /**
   * Full-screen turn guide: a lazily loaded overlay over the session, so the
   * tree gets the whole screen on a phone and one clear button closes it again.
   */
  import { onMount } from 'svelte';
  import { trapFocus } from '../../core/dom';
  import { language, t } from '../../core/i18n.svelte';
  import { mountRulesAid, type MountedRulesAid, type TreeSpec } from '../../core/tree/engine';

  let { tree, onclose }: { tree: TreeSpec; onclose: () => void } = $props();

  let panel = $state<HTMLElement | null>(null);
  let host = $state<HTMLElement | null>(null);
  let closeButton = $state<HTMLButtonElement | null>(null);
  let loading = $state(true);
  let error = $state('');
  let englishOnly = $state(false);
  let mounted: MountedRulesAid | null = null;
  let destroyed = false;

  onMount(() => {
    const restoreTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const untrap = trapFocus(panel);
    const onKey = (event: KeyboardEvent): void => {
      // A library panel (search, help, detail) handles Escape first and marks it
      // handled: close that panel, not the whole guide.
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        event.stopImmediatePropagation();
        onclose();
      }
    };
    window.addEventListener('keydown', onKey);
    closeButton?.focus();
    const target = host;
    if (target) {
      mountRulesAid({
        host: target,
        locale: language(),
        tree,
        onEnglishOnly: (value) => {
          englishOnly = value;
        },
      })
        .then((result) => {
          if (destroyed) {
            result.destroy();
            return;
          }
          mounted = result;
          loading = false;
        })
        .catch((reason: unknown) => {
          if (destroyed) return;
          loading = false;
          error = reason instanceof Error ? reason.message : String(reason ?? '');
        });
    }
    return () => {
      destroyed = true;
      window.removeEventListener('keydown', onKey);
      untrap();
      mounted?.destroy();
      restoreTo?.focus();
    };
  });
</script>

<div
  class="turn-guide"
  data-family="reference"
  bind:this={panel}
  role="dialog"
  aria-modal="true"
  aria-label={t('tree.title')}
  tabindex="-1"
>
  <header class="guide-head">
    <h2>{t('tree.title')}</h2>
    <button
      type="button"
      class="guide-close"
      bind:this={closeButton}
      onclick={onclose}
      aria-label={t('tree.close')}
    >
      <span aria-hidden="true">✕</span>
      <span>{t('tree.close')}</span>
    </button>
  </header>
  {#if englishOnly}
    <p class="guide-note" role="status">{t('tree.untranslated')}</p>
  {/if}
  <div class="guide-body">
    <div class="tree-host" bind:this={host}></div>
    {#if loading || error}
      <div class="guide-status" class:is-error={!!error} role={error ? 'alert' : 'status'}>
        {#if error}
          <p class="guide-error-title">{t('tree.error')}</p>
          <pre>{error}</pre>
        {:else}
          <p>{t('tree.loading')}</p>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .turn-guide {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    flex-direction: column;
    background: var(--paper);
    color: var(--text);
  }
  .guide-head {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: calc(env(safe-area-inset-top, 0px) + var(--space-2)) var(--space-3) var(--space-2)
      var(--space-4);
    background: var(--surface);
    box-shadow: var(--shadow-card);
  }
  h2 {
    margin: 0;
    min-width: 0;
    font-size: var(--text-lg);
    color: var(--forest);
    overflow-wrap: break-word;
  }
  .guide-close {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    flex: none;
    min-height: 48px;
    padding: 0 var(--space-4);
    background: var(--accent-soft);
    color: var(--accent-deep);
    white-space: nowrap;
  }
  .guide-note {
    margin: 0;
    padding: var(--space-2) var(--space-4);
    background: var(--accent-soft);
    color: var(--accent-deep);
    font-size: var(--text-sm);
    font-weight: 700;
  }
  /* The guide follows Game Buddy's tokens; the library's own theme panel would fight them. */
  .turn-guide :global(.pq-toolbar button[data-action="settings"]) {
    display: none;
  }
  /* Published rules-aid 1.0.0 loses the primary fill on its toolbar button. Drop this after 1.0.0. */
  .turn-guide :global(.pq-toolbar button.pq-button--primary) {
    background: var(--pq-tree-accent);
    color: var(--pq-tree-on-accent);
  }
  .guide-body {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  .tree-host {
    position: absolute;
    inset: 0;
    height: 100%;
  }
  .guide-status {
    position: absolute;
    inset: 0;
    z-index: 5;
    display: grid;
    place-items: center;
    padding: var(--space-5);
    background: var(--paper);
    color: var(--text-dim);
    font-weight: 700;
    text-align: center;
  }
  .guide-status.is-error {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .guide-status p {
    margin: 0;
  }
  .guide-error-title {
    color: var(--danger);
    font-family: var(--font-display);
    font-size: var(--text-lg);
  }
  .guide-status pre {
    margin: 0;
    max-width: 100%;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--text-dim);
  }
</style>
