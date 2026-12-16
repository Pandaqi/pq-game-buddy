import './helpers/language';
import { describe, expect, test } from 'bun:test';
import { parseTemplate } from '../src/core/template/parse';
import { serializeTemplate } from '../src/core/template/serialize';
import { findTreeFile, listTreeFiles, saveTreeFile } from '../src/core/template/tree-files';
import { bundledIdFor, resolveTreeSource } from '../src/core/tree/resolve';
import { removeKey, KEYS } from '../src/core/storage';
import { bundledTreeIds, treeLoaders } from '../src/data/trees.generated';
import { mountRulesAid } from '../src/core/tree/engine';
import { templateTexts as part0 } from '../src/data/template-text/part-0.generated';
import { templateTexts as part1 } from '../src/data/template-text/part-1.generated';
import { templateTexts as part2 } from '../src/data/template-text/part-2.generated';
import { templateTexts as part3 } from '../src/data/template-text/part-3.generated';

const templateTexts = [...part0, ...part1, ...part2, ...part3];

describe('[tree] section', () => {
  test('reads a bundled tree id', () => {
    const { template, diagnostics } = parseTemplate('[game]\nname: X\n\n[tree]\nsrc: catan-turn\n');
    expect(diagnostics).toEqual([]);
    expect(template.tree).toMatchObject({ src: 'catan-turn', text: '' });
  });

  test('keeps inline text verbatim and reads its format', () => {
    const text =
      '[game]\nname: X\n\n[tree]\ntext: |\n  Start here\n    Next step\n  ### Ending\nformat: headings\n';
    const { template, diagnostics } = parseTemplate(text);
    expect(diagnostics).toEqual([]);
    expect(template.tree?.text).toBe('Start here\n  Next step\n### Ending');
    expect(template.tree?.format).toBe('headings');
  });

  test('an empty tree block is an error and gives no tree', () => {
    const { template, diagnostics } = parseTemplate('[game]\nname: X\n\n[tree]\n');
    expect(template.tree).toBeUndefined();
    expect(diagnostics.some((item) => item.message.includes('[tree]'))).toBe(true);
  });

  test('an unknown tree key is a warning, not a failure', () => {
    const { template, diagnostics } = parseTemplate('[game]\nname: X\n\n[tree]\nsrc: catan-turn\nurl: x\n');
    expect(template.tree?.src).toBe('catan-turn');
    expect(diagnostics).toHaveLength(1);
    expect(diagnostics[0].severity).toBe('warning');
  });

  test('a template without a tree has no tree field', () => {
    const { template } = parseTemplate('[game]\nname: X\n');
    expect(template.tree).toBeUndefined();
  });

  test('serializing an inline tree round-trips it', () => {
    const parsed = parseTemplate(
      '[game]\nname: X\n\n[tree]\ntext: |\n  Start here\n    Next step\nformat: headings\n',
    ).template;
    const written = serializeTemplate({
      game: { name: 'X', format: 1 },
      players: [],
      tools: [],
      tree: { src: parsed.tree?.src, text: parsed.tree?.text, format: parsed.tree?.format },
    });
    const again = parseTemplate(written).template;
    expect(again.tree).toMatchObject({
      src: '',
      text: 'Start here\n  Next step',
      format: 'headings',
    });
  });

  test('serializing a src tree writes a [tree] section', () => {
    const written = serializeTemplate({
      game: { name: 'X', format: 1 },
      players: [],
      tools: [],
      tree: { src: 'catan-turn' },
    });
    expect(written).toContain('[tree]\nsrc: catan-turn');
    expect(parseTemplate(written).template.tree?.src).toBe('catan-turn');
  });
});

describe('bundled templates and trees', () => {
  const withTree = templateTexts.map((item) => ({
    id: item.id,
    tree: parseTemplate(item.text).template.tree,
  }));

  test('every bundled template points at a tree this build carries', () => {
    const missing: string[] = [];
    for (const item of withTree) {
      if (!item.tree) continue;
      const src = item.tree.src.trim();
      const bare = !/[\\/]/.test(src) && !/^[a-z][a-z0-9+.-]*:/i.test(src);
      if (bare && !bundledTreeIds.includes(src)) missing.push(`${item.id}: ${src}`);
    }
    expect(missing).toEqual([]);
  });

  test('the bundled trees are the 100 turn guides from the package', () => {
    expect(bundledTreeIds.length).toBeGreaterThanOrEqual(100);
    expect(bundledTreeIds).toContain('catan-turn');
    expect(withTree.filter((item) => item.tree?.src).length).toBeGreaterThanOrEqual(86);
  });

  test('every bundled tree carries all 14 interface languages', async () => {
    const codes = ['de', 'en', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'tr', 'vi', 'zh'];
    for (const id of bundledTreeIds) {
      const texts = await treeLoaders[id]();
      expect(Object.keys(texts).sort()).toEqual(codes);
      expect(texts.en.length).toBeGreaterThan(0);
    }
  });
});

describe('turn guide mount', () => {
  test('mounts a bundled tree through the library in the active language', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const mounted = await mountRulesAid({ host, locale: 'nl', tree: { src: 'catan-turn', text: '' } });
    expect(host.querySelector('.pq-tree-svg')).not.toBeNull();
    expect(host.querySelectorAll('.pq-toolbar button').length).toBeGreaterThan(0);
    const style = document.getElementById('pq-rules-aid-style');
    expect(style?.textContent).toContain('.pq-toolbar');
    expect(host.textContent).toContain('Catan');
    mounted.destroy();
    expect(host.querySelector('.pq-tree-svg')).toBeNull();
    host.remove();
  });
});

describe('tree source resolution', () => {
  const ids = ['catan-turn', 'keebble-turn'];

  test('a bare id and an id with a tree suffix resolve to the bundled tree', () => {
    expect(resolveTreeSource('catan-turn', ids)).toEqual({ kind: 'bundled', id: 'catan-turn' });
    expect(resolveTreeSource(' catan-turn.ruletree ', ids)).toEqual({ kind: 'bundled', id: 'catan-turn' });
    expect(resolveTreeSource('Catan-Turn', ids)).toEqual({ kind: 'bundled', id: 'catan-turn' });
    expect(bundledIdFor('Catan-Turn.RULETREE', ids)).toBe('catan-turn');
    expect(bundledIdFor('trees/catan-turn', ids)).toBeUndefined();
  });

  test('a bare .ruletree name resolves to a stored file', () => {
    expect(resolveTreeSource('my turn.ruletree', ids)).toEqual({ kind: 'stored', name: 'my turn.ruletree' });
    expect(resolveTreeSource('my-turn.RULETREE.md', ids).kind).toBe('stored');
  });

  test('a URL or path is never shadowed by a stored file with the same name', () => {
    expect(resolveTreeSource('https://example.com/turn.ruletree', ids)).toEqual({
      kind: 'remote',
      src: 'https://example.com/turn.ruletree',
    });
    expect(resolveTreeSource('trees/turn.ruletree', ids)).toEqual({ kind: 'remote', src: 'trees/turn.ruletree' });
    expect(resolveTreeSource('//cdn.example.com/turn.ruletree', ids).kind).toBe('remote');
    expect(resolveTreeSource('C:\\trees\\turn.ruletree', ids).kind).toBe('remote');
  });

  test('a bundled id wins over a stored file with the same name', () => {
    expect(resolveTreeSource('catan-turn.ruletree', ids)).toEqual({ kind: 'bundled', id: 'catan-turn' });
  });

  test('a bare name that is not a tree file stays with the library', () => {
    expect(resolveTreeSource('turn.json', ids)).toEqual({ kind: 'remote', src: 'turn.json' });
  });
});

describe('stored tree files', () => {
  test('a dropped .ruletree is kept by name and found by src, with a language variant first', () => {
    removeKey(KEYS.treeFiles);
    expect(saveTreeFile('My Turn.ruletree', 'Start @start\n  Next @next\n')).toBe(true);
    expect(listTreeFiles().map((item) => item.name)).toEqual(['my turn.ruletree']);
    expect(findTreeFile('my turn.ruletree', 'en')?.text).toContain('Start');
    expect(saveTreeFile('my turn.nl.ruletree', 'Start @start\n  Verder @next\n')).toBe(true);
    expect(findTreeFile('my turn.ruletree', 'nl')?.text).toContain('Verder');
    expect(findTreeFile('my turn.ruletree', 'de')?.text).toContain('Next');
    removeKey(KEYS.treeFiles);
  });

  test('a non-tree or empty file is refused', () => {
    expect(saveTreeFile('notes.txt', 'x')).toBe(false);
    expect(saveTreeFile('empty.ruletree', '   ')).toBe(false);
  });
});
