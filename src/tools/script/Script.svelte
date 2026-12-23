<script lang="ts">
  import { t } from '../../core/i18n.svelte';
  import type { ToolContext } from '../../core/registry';
  import EmptyState from '../../core/ui/EmptyState.svelte';
  import Sheet from '../../core/ui/Sheet.svelte';
  import { formatClock } from '../../core/template/schema';
  import { progressOf, stepLabel, waitFor } from './logic';
  import type { ScriptInstance } from './tool.svelte';

  let { ctx, instance }: { ctx: ToolContext; instance: ScriptInstance } = $props();
  const data = $derived(instance.data);

  let now = $state(Date.now());
  let editorOpen = $state(false);
  let stepsDraft = $state('');
  // A device without speech still loses nothing: every step is written on screen.
  const speechReady =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  $effect(() =>
    ctx.clock.subscribe(() => {
      now = Date.now();
      if (data.autoAdvance && data.waitUntil !== null && !data.paused && now >= data.waitUntil && data.index < data.steps.length - 1) {
        const step = data.steps[data.index];
        if (step?.verb === 'wait') instance.next();
      }
    }),
  );

  const step = $derived(data.steps[data.index]);
  const progress = $derived(progressOf(data));
  const left = $derived(data.waitUntil ? Math.max(0, data.waitUntil - now) : 0);
  const waiting = $derived(!!step && step.verb === 'wait');
  const finished = $derived(data.index >= data.steps.length);

  function openEditor(): void {
    stepsDraft = data.steps.map((item) => `${item.verb}: ${item.arg}`).join('\n');
    editorOpen = true;
  }
</script>

<div class="script">
  {#if !data.steps.length}
    <EmptyState
      title={t('script.empty-title')}
      body={t('script.empty-body')}
    >
      {#snippet action()}
        <button type="button" class="primary" onclick={openEditor}>{t('script.write-first')}</button>
      {/snippet}
    </EmptyState>
  {:else}
    <div class="progress" aria-hidden="true"><div style="width: {progress.percent}%"></div></div>
    <p class="counter">{t('script.step-counter', {
        index: Math.min(data.index + 1, data.steps.length),
        total: data.steps.length,
      })}{#if step} · {stepLabel(step)}{/if}</p>

    <section class="narration" aria-live={data.voice && speechReady ? 'off' : 'polite'}>
      {#if finished}
        <p class="big">{t('script.done')}</p>
        <p class="dim">{t('script.done-hint')}</p>
      {:else if waiting}
        <p class="big">{formatClock(left, true)}</p>
        <p class="dim">{data.paused ? t('script.paused') : t('script.waiting')}</p>
      {:else if step}
        <p class="big">{step.arg || stepLabel(step)}</p>
        {#if step.verb === 'note'}
          <p class="host">{t('script.host-note')}</p>
        {:else if step.verb === 'timer' || step.verb === 'reveal'}
          <p class="host">{t('script.host-controls', { tool: step.arg.split(/\s+/)[0] })}</p>
        {/if}
      {/if}
    </section>

    <div class="row">
      <button type="button" onclick={() => instance.back()} disabled={data.index === 0}>{t('script.back')}</button>
      <button type="button" class="primary" onclick={() => instance.next()}>
        {#if waiting && left > 0}{t('script.skip-wait')}{:else if finished}{t('script.finish')}{:else}{t('script.next')}{/if}
      </button>
    </div>
    <div class="row">
      {#if waiting}
        <button type="button" onclick={() => instance.togglePause()}>{data.paused ? t('script.resume-wait') : t('script.pause-wait')}</button>
      {/if}
      <button type="button" onclick={() => instance.restart()}>{t('script.restart')}</button>
      <button type="button" onclick={openEditor}>{t('script.edit-steps')}</button>
    </div>

    <label class="check">
      <input type="checkbox" checked={data.autoAdvance} onchange={(event) => instance.setAutoAdvance((event.currentTarget as HTMLInputElement).checked)} />
      <span>{t('script.auto-check')}</span>
    </label>
    <label class="check">
      <input type="checkbox" checked={data.voice} onchange={(event) => instance.setVoice((event.currentTarget as HTMLInputElement).checked)} />
      <span>{t('script.voice-check')}</span>
    </label>
    {#if !speechReady}
      <p class="host">{t('script.no-voice')}</p>
    {/if}
  {/if}

  {#if data.eventDeck || data.deck.length}
    <section class="panel">
      <header>
        <h2>{t('script.event-deck')}</h2>
        <span class="dim small">{t('script.left', { count: data.deck.length })}</span>
      </header>
      {#if data.lastCard}
        <p class="card" role="status">{data.lastCard}</p>
      {/if}
      <div class="row">
        <button type="button" onclick={() => instance.drawCard()}>{t('script.draw-card')}</button>
        <button type="button" onclick={() => instance.reshuffle()}>{t('script.reshuffle')}</button>
      </div>
      {#if data.drawn.length > 1}
        <ol class="drawn">
          {#each data.drawn.slice(1) as card, index (index)}
            <li>{card}</li>
          {/each}
        </ol>
      {/if}
    </section>
  {/if}

  {#if data.steps.length > 1}
    <details class="panel">
      <summary>{t('script.every-step')}</summary>
      <ol class="all">
        {#each data.steps as item, index (index)}
          <li class:current={index === data.index}>
            <span class="verb">{item.verb}</span>
            <span>{item.arg}</span>
          </li>
        {/each}
      </ol>
    </details>
  {/if}
</div>

{#if editorOpen}
  <Sheet title={t('script.steps-title')} onclose={() => (editorOpen = false)}>
    <p class="dim small">{t('script.steps-hint')}</p>
    <label class="field">
      <span>{t('script.steps')}</span>
      <textarea rows="12" bind:value={stepsDraft} spellcheck="true"></textarea>
    </label>
    <button type="button" class="wide primary" onclick={() => { instance.setSteps(stepsDraft); editorOpen = false; }}>{t('script.save-steps')}</button>
    {#if data.steps.some((item) => item.verb === 'wait' && waitFor(item.arg) === 0)}
      <p class="dim small">{t('script.wait-needs')}</p>
    {/if}
  </Sheet>
{/if}

<style>
  .script {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-3);
  }
  .progress {
    height: 8px;
    border-radius: var(--radius-pill);
    background: var(--surface-2);
    overflow: hidden;
  }
  .progress div {
    height: 100%;
    background: var(--accent);
    transition: width 160ms ease-out;
  }
  .counter {
    margin: 0;
    color: var(--text-dim);
    font-size: var(--text-sm);
  }
  .narration {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-height: 9rem;
    justify-content: center;
    text-align: center;
    padding: var(--space-4);
    border-radius: var(--radius-lg);
    background: var(--accent-soft);
  }
  .big {
    margin: 0;
    font-size: clamp(1.4rem, 6vw, 2rem);
    font-weight: 700;
    line-height: 1.3;
  }
  .host {
    margin: 0;
    color: var(--text-dim);
    font-size: var(--text-sm);
  }


  .row button.primary {
    --cutout-fill: var(--accent);
    color: var(--accent-text);
    font-weight: 800;
  }
  .row button:disabled {
    opacity: 0.55;
  }




  h2 {
    margin: 0;
    font-size: var(--text-base);
  }
  summary {
    cursor: pointer;
    font-weight: 700;
    min-height: 44px;
  }
  .card {
    margin: 0;
    padding: var(--space-3);
    border-radius: var(--radius);
    background: var(--surface-2);
    font-size: var(--text-lg);
    font-weight: 700;
  }
  .drawn {
    margin: 0;
    padding-left: var(--space-4);
    color: var(--text-dim);
    font-size: var(--text-sm);
  }
  .all {
    margin: var(--space-2) 0 0;
    padding-left: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: var(--text-sm);
  }
  .all li.current {
    font-weight: 700;
  }
  .verb {
    display: inline-block;
    min-width: 4.5rem;
    color: var(--text-dim);
    font-family: var(--font-mono);
    text-transform: uppercase;
    font-size: var(--text-xs);
  }






  button:not(.wide) {
    min-height: 44px;
  }
</style>
