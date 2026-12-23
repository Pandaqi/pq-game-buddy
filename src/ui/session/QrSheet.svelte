<script lang="ts">
  /** A share link as a QR code. It needs a real origin: a phone cannot open a file path. */
  import { onMount } from 'svelte';
  import { t } from '../../core/i18n.svelte';
  import { store } from '../../core/session-store.svelte';
  import { templateShareUrl } from '../../core/template/share-link';
  import Sheet from '../../core/ui/Sheet.svelte';

  let { onclose }: { onclose: () => void } = $props();

  let image = $state('');
  let error = $state('');

  onMount(() => {
    if (!/^https?:$/.test(location.protocol)) {
      error = t('toast.qr-hosted');
      return;
    }
    const link = templateShareUrl(store.exportTemplate());
    // One symbol holds 2953 bytes in byte mode.
    if (new TextEncoder().encode(link).length > 2953) {
      error = t('toast.qr-too-big');
      return;
    }
    void import('../../core/qr')
      .then(({ qrSvg }) => (image = qrSvg(link).svg))
      .catch(() => (error = t('toast.qr-too-big')));
  });
</script>

<Sheet title={t('qr.title')} {onclose}>
  {#if image}
    <div class="qr">{@html image}</div>
    <p class="dim small">{t('qr.hint')}</p>
  {:else}
    <p class="dim">{error || t('qr.drawing')}</p>
  {/if}
</Sheet>

<style>
  .dim {
    color: var(--text-dim);
  }
  .small {
    font-size: var(--text-sm);
  }
  .qr {
    display: grid;
    place-items: center;
    padding: var(--space-3);
    border-radius: var(--radius);
    background: #ffffff;
  }
  .qr :global(svg) {
    display: block;
    width: min(22rem, 78vw);
    height: auto;
  }
</style>
