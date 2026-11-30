#!/usr/bin/env node
/** Opens the bundled offline build, or prints its path with --path. */

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'pq-game-buddy.html');

if (!existsSync(file)) {
  console.error('The offline build is missing. Reinstall the package.');
  process.exit(1);
}

if (process.argv.includes('--path')) {
  console.log(file);
  process.exit(0);
}

const [command, args] =
  process.platform === 'win32'
    ? ['cmd', ['/c', 'start', '""', `"${file}"`]]
    : process.platform === 'darwin'
      ? ['open', [file]]
      : ['xdg-open', [file]];

const child = spawn(command, args, { stdio: 'ignore', detached: true });
child.on('error', () => {
  console.error(`Could not open a browser. The file is at ${file}`);
  process.exit(1);
});
child.unref();
console.log(`Opening ${file}`);
