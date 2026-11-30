/**
 * Layout audit: serve the built app, open it in headless Chrome at phone and
 * desktop widths, visit every shell screen and every tool on the shelf, and fail
 * when the page itself scrolls sideways.
 *
 * This is deliberately a real browser. jsdom/happy-dom has no layout, and a CSS
 * grep cannot tell whether a long game name pushes a card past a 320 px screen.
 * Run it after a build:
 *
 *   bun run build
 *   bun run audit:layout
 *
 * Chrome is found through CHROME_PATH or the usual install locations. The audit
 * is separate from `bun test` because the test runner does not promise a browser.
 */

import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dir, '..');
const DIST = join(ROOT, 'dist');
// 320 px is the support floor (docs/STYLE.md §6), and 640 is a 1280 px desktop
// at 200 percent zoom. Everything from the floor up must wrap, not scroll sideways.
const WIDTHS = [320, 360, 480, 640, 768, 1280];
const HEIGHT = 900;

type Measure = {
  client: number;
  scroll: number;
  overflow: boolean;
  offenders: string[];
  seatPseudo: string | null;
  seatBackground: string | null;
  brandDisplay: string | null;
};

type CdpResult<T> = {
  result?: { value?: T };
  exceptionDetails?: { text?: string; exception?: { description?: string } };
};

class Cdp {
  private next = 1;
  private readonly pending = new Map<
    number,
    { resolve: (value: unknown) => void; reject: (error: Error) => void }
  >();
  private readonly listeners = new Map<string, Array<(params: unknown) => void>>();

  private constructor(private readonly ws: WebSocket) {
    ws.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as {
        id?: number;
        method?: string;
        params?: unknown;
        result?: unknown;
        error?: { message?: string };
      };
      if (message.id !== undefined) {
        const waiter = this.pending.get(message.id);
        if (!waiter) return;
        this.pending.delete(message.id);
        if (message.error) waiter.reject(new Error(message.error.message ?? 'CDP error'));
        else waiter.resolve(message.result);
        return;
      }
      if (!message.method) return;
      const listeners = this.listeners.get(message.method);
      const listener = listeners?.shift();
      listener?.(message.params);
    });
  }

  static async connect(url: string): Promise<Cdp> {
    const ws = new WebSocket(url);
    await new Promise<void>((resolveOpen, rejectOpen) => {
      ws.addEventListener('open', () => resolveOpen(), { once: true });
      ws.addEventListener('error', () => rejectOpen(new Error('Could not connect to Chrome')), {
        once: true,
      });
    });
    return new Cdp(ws);
  }

  send<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const id = this.next++;
    return new Promise<T>((resolveSend, rejectSend) => {
      this.pending.set(id, {
        resolve: (value) => resolveSend(value as T),
        reject: rejectSend,
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method: string, timeout = 10_000): Promise<unknown> {
    return new Promise((resolveOnce, rejectOnce) => {
      const timer = setTimeout(() => rejectOnce(new Error(`Timed out waiting for ${method}`)), timeout);
      const list = this.listeners.get(method) ?? [];
      list.push((params) => {
        clearTimeout(timer);
        resolveOnce(params);
      });
      this.listeners.set(method, list);
    });
  }

  async evaluate<T>(expression: string): Promise<T> {
    const answer = await this.send<CdpResult<T>>('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (answer.exceptionDetails) {
      throw new Error(
        answer.exceptionDetails.exception?.description ??
          answer.exceptionDetails.text ??
          'Page evaluation failed',
      );
    }
    return answer.result?.value as T;
  }

  close(): void {
    this.ws.close();
  }
}

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter((item): item is string => !!item);
  for (const candidate of candidates) if (existsSync(candidate)) return candidate;
  for (const name of ['google-chrome', 'chromium', 'chromium-browser', 'msedge']) {
    const found = Bun.which(name);
    if (found) return found;
  }
  throw new Error(
    'No Chrome/Chromium found. Set CHROME_PATH to the browser executable and run again.',
  );
}

async function waitForFile(path: string, timeout = 15_000): Promise<string> {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const file = Bun.file(path);
    if (await file.exists()) {
      const text = (await file.text()).trim();
      if (text) return text;
    }
    await Bun.sleep(100);
  }
  throw new Error(`Chrome did not write ${path}`);
}

async function openPage(port: number): Promise<{ wsUrl: string }> {
  const response = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
  if (!response.ok) throw new Error(`Chrome target creation failed: ${response.status}`);
  const target = (await response.json()) as { webSocketDebuggerUrl?: string };
  if (!target.webSocketDebuggerUrl) throw new Error('Chrome returned no page WebSocket');
  return { wsUrl: target.webSocketDebuggerUrl };
}

const measureExpression = `(() => {
  const de = document.documentElement;
  const client = de.clientWidth;
  const scroll = de.scrollWidth;
  const overflow = scroll > client + 1;
  const offenders = overflow
    ? [...document.querySelectorAll('body *')]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          if (rect.width === 0 || style.display === 'none' || style.visibility === 'hidden') return false;
          if (style.position === 'fixed') return false;
          let parent = el.parentElement;
          while (parent && parent !== document.body) {
            const p = getComputedStyle(parent);
            if (p.overflowX === 'auto' || p.overflowX === 'scroll') return false;
            parent = parent.parentElement;
          }
          return rect.right > client + 1 || rect.left < -1;
        })
        .slice(0, 8)
        .map((el) => {
          const rect = el.getBoundingClientRect();
          const text = (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 36);
          return el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] + ' "' + text + '" [' + Math.round(rect.left) + '..' + Math.round(rect.right) + ']';
        })
    : [];
  const seat = document.querySelector('.seats-toggle');
  const brand = document.querySelector('.brand-text');
  return {
    client,
    scroll,
    overflow,
    offenders,
    seatPseudo: seat ? getComputedStyle(seat, '::before').content : null,
    seatBackground: seat ? getComputedStyle(seat).backgroundColor : null,
    brandDisplay: brand ? getComputedStyle(brand).display : null,
  };
})()`;

async function main(): Promise<void> {
  if (!existsSync(join(DIST, 'index.html'))) {
    throw new Error('dist/index.html is missing. Run `bun run build` first.');
  }

  const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(request) {
      const pathname = decodeURIComponent(new URL(request.url).pathname);
      const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const file = Bun.file(join(DIST, relative));
      if (await file.exists()) return new Response(file);
      return new Response('Not found', { status: 404 });
    },
  });
  const base = `http://127.0.0.1:${server.port}/`;
  const profile = await mkdtemp(join(tmpdir(), 'pqgb-audit-'));
  const chrome = Bun.spawn(
    [
      findChrome(),
      '--headless=new',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-extensions',
      '--disable-background-networking',
      '--disable-sync',
      '--lang=en-US',
      '--mute-audio',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-allow-origins=*',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdout: 'ignore', stderr: 'ignore' },
  );

  let cdp: Cdp | null = null;
  const failures: string[] = [];
  try {
    const portText = await waitForFile(join(profile, 'DevToolsActivePort'));
    const port = Number(portText.split(/\r?\n/)[0]);
    if (!Number.isFinite(port)) throw new Error(`Bad DevTools port: ${portText}`);
    const page = await openPage(port);
    cdp = await Cdp.connect(page.wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    const loaded = cdp.once('Page.loadEventFired');
    await cdp.send('Page.navigate', { url: base });
    await loaded;
    await Bun.sleep(600);

    const titles = await cdp.evaluate<string[]>(`(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      location.hash = '#/';
      await wait(500);
      const show = [...document.querySelectorAll('button')].find((b) => /show all/i.test(b.textContent || ''));
      show?.click();
      await wait(350);
      return [...document.querySelectorAll('.shelf .tool .title')].map((el) => el.textContent.trim());
    })()`);
    if (!titles.length) throw new Error('No tools found on the home shelf');

    const routes: Array<[string, string]> = [
      ['home', '#/'],
      ['gallery', '#/templates'],
      ['editor', '#/editor'],
      ['log', '#/log'],
      ['settings', '#/settings'],
    ];

    const record = (width: number, label: string, measure: Measure, headerOpen: boolean) => {
      const where = `${width}px · ${label}${headerOpen ? ' (header open)' : ''}`;
      if (measure.overflow) {
        failures.push(
          `${where}: page is ${measure.scroll}px wide in a ${measure.client}px viewport` +
            (measure.offenders.length ? `; ${measure.offenders.join('; ')}` : ''),
        );
      }
      if (measure.seatPseudo && measure.seatPseudo !== 'none') {
        failures.push(`${where}: folded roster still has a cutout layer (${measure.seatPseudo})`);
      }
      if (measure.seatBackground && measure.seatBackground !== 'rgba(0, 0, 0, 0)') {
        failures.push(`${where}: folded roster has a background (${measure.seatBackground})`);
      }
      if (headerOpen && width <= 544 && measure.brandDisplay !== 'none') {
        failures.push(`${where}: the wordmark is still drawn at a narrow width`);
      }
      if (headerOpen && width > 544 && measure.brandDisplay === 'none') {
        failures.push(`${where}: the wordmark vanished on a wide screen`);
      }
    };

    for (const width of WIDTHS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height: HEIGHT,
        deviceScaleFactor: 1,
        mobile: false,
      });
      console.log(`\n${width}px`);

      for (const [label, hash] of routes) {
        await cdp.evaluate(`location.hash = ${JSON.stringify(hash)}`);
        await Bun.sleep(550);
        const measure = await cdp.evaluate<Measure>(measureExpression);
        record(width, label, measure, true);
        console.log(`  ${measure.overflow ? 'FAIL' : 'ok  '} ${label}`);
      }

      for (const title of titles) {
        const state = await cdp.evaluate<{ ok: boolean; error?: string }>(`(async () => {
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          location.hash = '#/';
          await wait(400);
          const input = document.querySelector('input[type="search"]');
          if (!input) return { ok: false, error: 'no tool search' };
          input.value = ${JSON.stringify(title)};
          input.dispatchEvent(new Event('input', { bubbles: true }));
          await wait(150);
          const tile = [...document.querySelectorAll('.shelf .tool')].find(
            (el) => el.querySelector('.title')?.textContent.trim() === ${JSON.stringify(title)},
          );
          if (!tile) return { ok: false, error: 'no tool tile' };
          tile.click();
          for (let i = 0; i < 40 && !document.querySelector('.session .panel'); i += 1) await wait(100);
          await wait(300);
          return { ok: !!document.querySelector('.session') };
        })()`);
        if (!state.ok) {
          failures.push(`${width}px · ${title}: could not open (${state.error ?? 'unknown'})`);
          console.log(`  FAIL ${title} (could not open)`);
          continue;
        }

        const folded = await cdp.evaluate<Measure>(measureExpression);
        record(width, title, folded, false);
        // The full header is where the extra fold arrow lives; it must fit too.
        await cdp.evaluate(`document.querySelector('.chrome-peek')?.click()`);
        await Bun.sleep(250);
        const opened = await cdp.evaluate<Measure>(measureExpression);
        record(width, title, opened, true);
        const bad = folded.overflow || opened.overflow || failures.some((item) => item.startsWith(`${width}px · ${title}`));
        console.log(`  ${bad ? 'FAIL' : 'ok  '} ${title}`);
      }
    }

    console.log(`\nAudited ${routes.length + titles.length} screens across ${WIDTHS.length} widths.`);
    if (failures.length) {
      console.error(`\n${failures.length} layout failure(s):\n${failures.map((item) => `- ${item}`).join('\n')}`);
      process.exitCode = 1;
    } else {
      console.log('No horizontal overflow found.');
    }
  } finally {
    cdp?.close();
    chrome.kill();
    server.stop();
    await Bun.sleep(150);
    await rm(profile, { recursive: true, force: true }).catch(() => undefined);
  }
}

await main();
