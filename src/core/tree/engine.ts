/**
 * Loads pq-rules-aid on demand and mounts one turn guide in the overlay.
 * This module is only reached through the TurnGuide chunk, never at start-up.
 */
import type { RulesAidOptions } from '@pandaqi/pq-rules-aid';
import { bundledTreeIds, treeLoaders } from '../../data/trees.generated';
import rulesAidStyle from '../../data/rules-aid-style.generated';
import type { TemplateTree } from '../template/parse';
import { findTreeFile } from '../template/tree-files';
import { resolveTreeSource } from './resolve';

export type TreeSpec = Pick<TemplateTree, 'src' | 'text' | 'format'>;

export interface MountOptions {
  host: HTMLElement;
  locale: string;
  tree: TreeSpec;
  /** True when the bundled tree has no text in this language and falls back to English. */
  onEnglishOnly?: (englishOnly: boolean) => void;
}

export interface MountedRulesAid {
  destroy(): void;
}

const STYLE_ID = 'pq-rules-aid-style';

/** Game Buddy's paper and moss tokens mapped onto the library's public variables. */
const TREE_TOKENS: Record<string, string> = {
  '--pq-tree-surface': 'transparent',
  '--pq-tree-surface-2': 'var(--surface-2)',
  '--pq-tree-overlay': 'var(--scrim)',
  '--pq-tree-ink': 'var(--ink)',
  '--pq-tree-muted': 'var(--text-dim)',
  '--pq-tree-inverse': 'var(--paper)',
  '--pq-tree-accent': 'var(--accent)',
  '--pq-tree-accent-strong': 'var(--accent-deep)',
  '--pq-tree-accent-soft': 'var(--accent-soft)',
  '--pq-tree-on-accent': 'var(--accent-text)',
  '--pq-tree-success': 'var(--success)',
  '--pq-tree-warning': 'var(--warning)',
  '--pq-tree-danger': 'var(--danger)',
  '--pq-tree-focus': 'var(--focus)',
  '--pq-tree-node-bg': 'var(--surface)',
  '--pq-tree-node-border': 'var(--line)',
  '--pq-tree-node-border-strong': 'var(--forest)',
  '--pq-tree-node-shadow': 'var(--shadow-card)',
  '--pq-tree-decision-bg': 'var(--accent-soft)',
  '--pq-tree-decision-border': 'var(--accent)',
  '--pq-tree-end-bg': 'var(--surface-2)',
  '--pq-tree-end-border': 'var(--forest)',
  '--pq-tree-media-bg': 'var(--field)',
  '--pq-tree-edge': 'var(--text-dim)',
  '--pq-tree-edge-muted': 'var(--line)',
  '--pq-tree-label-bg': 'var(--surface)',
  '--pq-tree-label-border': 'var(--line)',
  '--pq-tree-group-bg': 'var(--surface-2)',
  '--pq-tree-group-border': 'var(--line)',
  '--pq-tree-group-ink': 'var(--text-dim)',
  '--pq-tree-font': 'var(--font-body)',
  '--pq-tree-font-heading': 'var(--font-display)',
  '--pq-tree-radius': 'var(--radius)',
  '--pq-tree-radius-sm': 'var(--radius-sm)',
  '--pq-tree-node-pad-x': '16px',
  '--pq-tree-node-pad-y': '13px',
  '--pq-tree-toolbar-bg': 'var(--surface)',
  '--pq-tree-toolbar-ink': 'var(--text)',
  '--pq-tree-button-bg': 'var(--surface-2)',
  '--pq-tree-button-hover': 'var(--accent-soft)',
  '--pq-tree-panel-bg': 'var(--surface)',
  '--pq-tree-panel-border': 'var(--line)',
  '--pq-tree-panel-ink': 'var(--text)',
};

function ensureStyle(): void {
  if (!rulesAidStyle || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = rulesAidStyle;
  document.head.append(style);
}

function applyTokens(host: HTMLElement): void {
  for (const [name, value] of Object.entries(TREE_TOKENS)) host.style.setProperty(name, value);
  // Layout measures text in pixels, so hand over the resolved size, not `rem`.
  host.style.setProperty('--pq-tree-font-size', getComputedStyle(document.body).fontSize);
}

export async function mountRulesAid({
  host,
  locale,
  tree,
  onEnglishOnly,
}: MountOptions): Promise<MountedRulesAid> {
  ensureStyle();
  applyTokens(host);
  const code = locale.split('-')[0].toLowerCase();
  const base: RulesAidOptions = {
    mode: 'walk',
    settings: false,
    toolbar: true,
    theme: 'neutral',
    height: '100%',
    locale,
    persist: false,
    // On a phone a tree reads top to bottom. Wide screens keep the file's own choice.
    ...(window.matchMedia('(max-width: 720px)').matches ? { direction: 'down' as const } : {}),
  };
  let options: RulesAidOptions;
  if (tree.text.trim()) {
    options = {
      ...base,
      text: tree.text,
      filename: tree.format === 'headings' ? 'tree.ruletree.md' : 'tree.ruletree',
      format: tree.format,
    };
  } else {
    const src = tree.src.trim();
    const source = resolveTreeSource(src, bundledTreeIds);
    if (source.kind === 'bundled') {
      const texts = await treeLoaders[source.id]();
      onEnglishOnly?.(code !== 'en' && !texts[code]);
      options = { ...base, text: texts[code] ?? texts.en ?? '', texts };
    } else {
      const stored = source.kind === 'stored' ? findTreeFile(source.name, locale) : undefined;
      options = stored ? { ...base, text: stored.text, filename: stored.name } : { ...base, src };
    }
  }
  const { RulesAid, loadMessages } = await import('@pandaqi/pq-rules-aid');
  try {
    await loadMessages(code);
  } catch {
    // An unknown language keeps the table the library falls back to.
  }
  const instance = new RulesAid(host, options);
  return { destroy: () => instance.destroy() };
}
