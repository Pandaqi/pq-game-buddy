/**
 * What happens when files are dropped on the app or chosen in a file picker.
 * It lives outside `App.svelte` because only two steps need the screen.
 */
import { t } from './i18n.svelte';
import { rememberImport } from './recent-imports';
import { navigate } from './router';
import { parseSessionFile } from './session';
import { store } from './session-store.svelte';
import { settings } from './settings.svelte';
import { readFileText } from './share';
import { parseTemplate } from './template/parse';
import { assetName, isImageFile, isScriptFile, isSessionFile, isThemeFile, isTemplateFile, isToolFile, isTreeFile, rememberAsset } from './template/assets';
import { saveTreeFile } from './template/tree-files';
import { parseTheme } from './theme';
import { installToolFile } from './tool-file';

export interface ImportHost {
  /** Show the seat chooser for a template. */
  openTemplate: (text: string, source: string) => void;
  /** Close an open import sheet when the batch held no game. */
  closeSheet: () => void;
}

/**
 * One drop or one file picker can carry a template, a saved game, its images
 * and a theme. Images are stored under their base name, so the template's
 * `icon:` finds one, and a template with no `icon:` falls back to its own name.
 */
export async function importFiles(files: File[], host: ImportHost): Promise<void> {
  // A file nothing below claims is named, never skipped in silence.
  for (const file of files) {
    const known =
      isImageFile(file) || isScriptFile(file.name) || isSessionFile(file.name) || isThemeFile(file.name) ||
      isTemplateFile(file.name) || isToolFile(file.name) || isTreeFile(file.name);
    if (!known) store.toast(t('toast.unknown-file', { name: file.name }), 'error');
  }

  const images = files.filter((file) => isImageFile(file));
  const toolFiles = files.filter((file) => isToolFile(file.name));
  const themes = files.filter((file) => isThemeFile(file.name));
  const sessions = files.filter((file) => isSessionFile(file.name));
  const templates = files.filter((file) => isTemplateFile(file.name) && !isThemeFile(file.name));
  const trees = files.filter((file) => isTreeFile(file.name));

  let imagesSaved = 0;
  for (const file of images) {
    if (await rememberAsset(file)) imagesSaved += 1;
  }

  // A tool file's `[script] file:` reaches a `.js` in the same batch.
  const scripts: Record<string, string> = {};
  for (const file of files.filter((entry) => isScriptFile(entry.name))) {
    try {
      scripts[file.name] = await readFileText(file);
    } catch {
      // A file that will not read is simply not offered to the definition.
    }
  }

  // Definitions are installed first: a game and the tool it names can arrive together.
  const toolsReady: string[] = [];
  for (const file of toolFiles) {
    try {
      const result = installToolFile(await readFileText(file), scripts);
      if (!result.ok || !result.definition) {
        const first = result.diagnostics.find((item) => item.severity === 'error');
        store.toast(
          first ? `${file.name}: ${first.message}` : t('toast.tool-unreadable', { name: file.name }),
          'error',
        );
        continue;
      }
      toolsReady.push(result.definition.name);
    } catch {
      store.toast(t('toast.tool-unreadable', { name: file.name }), 'error');
    }
  }

  let themeName = '';
  if (themes.length) {
    try {
      const text = await readFileText(themes[0]);
      const theme = parseTheme(text);
      settings.setTheme(text);
      themeName = theme.name || themes[0].name.replace(/\.(gamebuddy-theme|theme)$/i, '');
    } catch {
      store.toast(t('toast.theme-broken'), 'error');
    }
  }

  // Only one game can be open, so the first session file wins.
  let openedSession = false;
  for (const file of sessions) {
    if (openedSession) break;
    try {
      const record = parseSessionFile(await readFileText(file));
      if (!record) {
        store.toast(t('toast.not-session', { name: file.name }), 'error');
        continue;
      }
      await store.resume(record);
      openedSession = true;
    } catch {
      store.toast(t('toast.would-not-open', { name: file.name }), 'error');
    }
  }

  let treesSaved = 0;
  for (const file of trees) {
    try {
      if (saveTreeFile(file.name, await readFileText(file))) treesSaved += 1;
    } catch {
      // A tree file that will not read is skipped.
    }
  }

  let extra = 0;
  // A game with errors still opens to show them, but is not announced as ready.
  let broken = 0;
  for (const [index, file] of templates.entries()) {
    try {
      const text = await readFileText(file);
      const source = assetName(file.name);
      // A session already took the screen: keep the rest for the gallery.
      if (!openedSession && index === 0) {
        if (parseTemplate(text).diagnostics.some((item) => item.severity === 'error')) broken += 1;
        host.openTemplate(text, source);
      } else {
        const parsed = parseTemplate(text);
        rememberImport(text, parsed.template.game.name, source, parsed.template.game.icon);
        extra += 1;
      }
    } catch {
      store.toast(t('toast.would-not-open', { name: file.name }), 'error');
    }
  }

  if (openedSession) {
    const notes: string[] = [];
    if (toolsReady.length) notes.push(countOf('tools', toolsReady.length));
    if (imagesSaved) notes.push(countOf('images', imagesSaved));
    if (treesSaved) notes.push(countOf('trees', treesSaved));
    if (themeName) notes.push(t('count.theme', { name: themeName }));
    if (extra) notes.push(countOf('imported', extra));
    store.toast(
      notes.length ? t('toast.saved-opened-also', { notes: notes.join(', ') }) : t('toast.saved-opened'),
    );
    navigate({ name: 'session' });
    return;
  }

  const parts: string[] = [];
  if (toolsReady.length) parts.push(countOf('tools', toolsReady.length));
  const ready = templates.length - broken;
  if (ready) parts.push(countOf('templates', ready));
  if (imagesSaved) parts.push(countOf('images', imagesSaved));
  if (treesSaved) parts.push(countOf('trees', treesSaved));
  if (themeName) parts.push(t('count.theme', { name: themeName }));
  if (!parts.length) {
    const understood = sessions.length || templates.length || files.some((file) => !isImageFile(file));
    if (!understood) {
      store.toast(t('toast.nothing'), 'error');
    }
    return;
  }
  if (!templates.length) host.closeSheet();
  if (extra) parts.push(countOf('imported', extra));
  store.toast(t('toast.ready', { parts: parts.join(', ') }));
}

/** "1 image" / "4 images": a count that reads right in every language. */
function countOf(what: 'images' | 'templates' | 'tools' | 'imported' | 'trees', count: number): string {
  if (what === 'images') return count === 1 ? t('count.images-one') : t('count.images-many', { count });
  if (what === 'trees') return count === 1 ? t('count.trees-one') : t('count.trees-many', { count });
  if (what === 'templates') {
    return count === 1 ? t('count.templates-one') : t('count.templates-many', { count });
  }
  if (what === 'tools') return count === 1 ? t('count.tools-one') : t('count.tools-many', { count });
  return count === 1 ? t('count.imported-one') : t('count.imported-many', { count });
}
