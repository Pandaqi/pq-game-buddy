/** Hash router: works over file://, deep links restore the session. */

/**
 * A hash is user input: `#/template/%` makes `decodeURIComponent` throw, and a typo in a
 * link should land the router on the same route with the text as written, not on a crash.
 */
function decodeSegment(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

export type Route =
  | { name: 'home' }
  | { name: 'session'; tab?: string }
  | { name: 'settings' }
  | { name: 'selftest' }
  | { name: 'log' }
  | { name: 'templates' }
  | { name: 'editor' }
  | { name: 'template'; id: string }
  | { name: 'display'; instanceId: string }
  | { name: 'import'; payload: string }
  | { name: 'toolfile'; payload: string }
  | { name: 'notfound'; path: string };

export function parseRoute(hash: string): Route {
  const raw = String(hash ?? '').replace(/^#/, '');
  const path = raw.replace(/^\/+/, '');
  if (!path) return { name: 'home' };
  const [head, ...rest] = path.split('/');
  switch (head) {
    case 'play':
      return { name: 'session', tab: rest[0] || undefined };
    case 'tool':
      return { name: 'session', tab: rest[0] || undefined };
    // `#/toolfile/<payload>` is a shared tool file: decoded, shown, then installed.
    case 'toolfile':
      return { name: 'toolfile', payload: rest.join('/') };
    case 'settings':
      return { name: 'settings' };
    case 'selftest':
      return { name: 'selftest' };
    case 'log':
      return { name: 'log' };
    case 'templates':
      return { name: 'templates' };
    case 'editor':
      return { name: 'editor' };
    // A bundled template by id, so a website can link to one game: the text comes from
    // the shelf that holds it, not from the URL.
    case 'template':
      return { name: 'template', id: decodeSegment(rest[0] || '') };
    case 'display':
      return { name: 'display', instanceId: decodeSegment(rest.join('/')) };
    case 'import':
      return { name: 'import', payload: rest.join('/') };
    case 'home':
      return { name: 'home' };
    default:
      return { name: 'notfound', path };
  }
}

export function routeTo(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'session':
      return route.tab ? `#/play/${route.tab}` : '#/play';
    case 'settings':
      return '#/settings';
    case 'selftest':
      return '#/selftest';
    case 'log':
      return '#/log';
    case 'templates':
      return '#/templates';
    case 'editor':
      return '#/editor';
    case 'template':
      return `#/template/${encodeURIComponent(route.id)}`;
    case 'display':
      return `#/display/${encodeURIComponent(route.instanceId)}`;
    case 'import':
      return `#/import/${route.payload}`;
    case 'toolfile':
      return `#/toolfile/${route.payload}`;
    default:
      return '#/';
  }
}

export function navigate(route: Route): void {
  if (typeof location === 'undefined') return;
  const target = routeTo(route);
  if (location.hash === target) return;
  location.hash = target;
}

/**
 * The absolute address of the app root. A page in the site build declares it on <body>
 * as `data-root` (`../` for a tool, `../../` for a template), relative to the page it
 * was written on; the single file, the dev shell and the plain hosted shell carry
 * none, and their own address already is the app. Resolved once: after the first
 * navigation the document lives at the root, where that relative path would point
 * above it.
 */
let cachedRoot = '';
export function appRootUrl(): string {
  if (cachedRoot) return cachedRoot;
  if (typeof document === 'undefined' || typeof location === 'undefined') return '';
  const declared = document.body?.dataset.root ?? '';
  if (!declared) return '';
  try {
    cachedRoot = new URL(declared, location.href).href;
  } catch {
    return '';
  }
  return cachedRoot;
}

/**
 * Moves the address back to the app root while keeping the hash. A page in the site
 * build is one way into the app, not a place to stay: without this, every later route,
 * reload and copied link keeps the path of the page the visitor arrived on, and that
 * page's own boot marker reopens over whatever screen the app is actually showing.
 * Called once, at boot, before the first route is read; after that the document lives
 * at the root and follows the hash, so there is nothing left to move. Replaces the
 * history entry, so Back still leaves the app instead of the page.
 */
export function normalizeUrl(hash?: string): void {
  if (typeof location === 'undefined' || typeof history === 'undefined') return;
  const root = appRootUrl();
  if (!root) return;
  if (new URL(root).pathname === location.pathname) return;
  try {
    history.replaceState(history.state, '', `${root}${hash ?? location.hash}`);
  } catch {
    /* a browser that refuses the rewrite keeps the page address; the app still works */
  }
}
