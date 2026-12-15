import { defineConfig } from 'vitepress';

/**
 * GitHub Pages serves a project site at /<repo>/. Actions declares the repository,
 * so the base follows the real URL instead of a hardcoded name. A user site
 * (`<name>.github.io`) is served from the root. DOCS_BASE overrides both, for a
 * custom domain or an unusual host.
 */
const repository = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? '';
const owner = process.env.GITHUB_REPOSITORY?.split('/')[0] ?? 'Pandaqi';
const base =
  process.env.DOCS_BASE ??
  (repository && !repository.endsWith('.github.io') ? `/${repository}/` : '/');

// GitHub Pages serves the docs at <owner>.github.io/<repository>/. DOCS_URL
// overrides the origin for a custom domain.
const origin = (
  process.env.DOCS_URL ?? `https://${owner.toLowerCase()}.github.io`
).replace(/\/$/, '');
const site = `${origin}${base}`;
const beschrijving =
  'Docs for Game Buddy: small tools for game night, in one page that works offline.';

function titelVanPad(relativePath: string): string {
  const bestand = relativePath.replace(/\.md$/, '').split('/').pop() ?? '';
  if (!bestand || bestand === 'index') return '';
  const woorden = bestand.replace(/-/g, ' ');
  return woorden.charAt(0).toUpperCase() + woorden.slice(1);
}

/** The URL VitePress serves this page at, including the base path. */
function canonicalUrl(relativePath: string): string {
  const clean = relativePath
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '');
  return `${site}${clean}`;
}

export default defineConfig({
  base,
  title: 'Game Buddy',
  description: beschrijving,
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: site },
  transformPageData(pageData) {
    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push([
      'link',
      { rel: 'canonical', href: canonicalUrl(pageData.relativePath) },
    ]);
    if (!pageData.frontmatter.description) {
      const titel =
        pageData.title ??
        pageData.frontmatter.title ??
        titelVanPad(pageData.relativePath);
      const tekst = titel ? `${titel} — ${beschrijving}` : beschrijving;
      pageData.description = tekst;
      pageData.frontmatter.description = tekst;
    }
  },
  head: [
    ['link', { rel: 'icon', href: `${base}icon.png` }],
    ['meta', { name: 'theme-color', content: '#1f5c40' }],
  ],
  themeConfig: {
    logo: '/icon.png',
    nav: [
      { text: 'Start here', link: '/start/quickstart', activeMatch: '/start/' },
      { text: 'Make it yours', link: '/advanced/make-a-template', activeMatch: '/advanced/' },
      { text: 'Reference', link: '/reference/template-format', activeMatch: '/reference/' },
      { text: 'Open Game Buddy', link: 'https://buddy.pandaqi.com/' },
    ],
    sidebar: [
      {
        text: 'Start here',
        items: [
          { text: 'Play your first game', link: '/start/quickstart' },
          { text: 'Find the right game', link: '/start/pick-a-game' },
          { text: 'A game from start to finish', link: '/start/first-session' },
          { text: 'On your phone or tablet', link: '/start/phone' },
          { text: 'Without internet', link: '/start/offline' },
          { text: 'When something breaks', link: '/start/when-something-breaks' },
        ],
      },
      {
        text: 'Make it yours',
        items: [
          { text: 'Make your own template', link: '/advanced/make-a-template' },
          { text: 'Share and import', link: '/advanced/share-and-import' },
          { text: 'Themes', link: '/advanced/themes' },
          { text: 'Settings, explained', link: '/advanced/settings' },
          { text: 'The play log', link: '/advanced/play-log' },
          { text: 'Display, print and keys', link: '/advanced/display-print-keys' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'The tools', link: '/reference/tools' },
          { text: 'Template format', link: '/reference/template-format' },
          { text: 'Turn guide', link: '/reference/turn-guide' },
          { text: 'Theme format', link: '/reference/theme-format' },
          { text: 'Tool file format', link: '/reference/tool-file-format' },
          { text: 'Architecture', link: '/reference/architecture' },
          { text: 'Adding a tool', link: '/reference/tool-authoring' },
          { text: 'Style', link: '/reference/style' },
          { text: 'Accessibility', link: '/reference/accessibility' },
          { text: 'Adding a language', link: '/reference/languages' },
          { text: 'Word data', link: '/reference/word-data' },
          { text: 'Licensing', link: '/reference/licensing' },
          { text: 'Contributing', link: '/reference/contributing' },
          { text: 'Releasing', link: '/reference/releasing' },
        ],
      },
    ],
    search: {
      provider: 'local',
    },
    editLink: {
      pattern: 'https://github.com/Pandaqi/pq-game-buddy/edit/main/docs/:path',
      text: 'Edit this page',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/Pandaqi/pq-game-buddy' }],
    footer: {
      message: 'Code under MIT. Templates under CC BY-SA 4.0.',
      copyright: 'Made by Tiamo at pandaqi.com',
    },
  },
});
