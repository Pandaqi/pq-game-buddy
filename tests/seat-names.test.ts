/**
 * The start sheet's player list: one named seat per player, edited before the game
 * starts so the session never has to ask.
 */

import { describe, expect, test } from 'bun:test';
import { startLanguage } from '../src/core/i18n.svelte';
import SeatNames from '../src/core/ui/SeatNames.svelte';
import { svelteClient } from './helpers/svelte-client';

async function mountRoster(names: string[], min = 1, max = 20) {
  const { mount, unmount, tick } = await svelteClient();
  const changes: string[][] = [];
  const target = document.createElement('div');
  document.body.appendChild(target);
  const app = mount(SeatNames as never, {
    target,
    props: { names, min, max, onchange: (next: string[]) => changes.push(next) },
  });
  await tick();
  return {
    target,
    changes,
    tick,
    done: () => {
      unmount(app);
      target.remove();
    },
  };
}

describe('the player-name list', () => {
  test('shows a seat per player and reports a typed name', async () => {
    await startLanguage('en');
    const roster = await mountRoster(['Ada', '', 'Bo'], 1, 4);
    const inputs = [...roster.target.querySelectorAll('input')] as HTMLInputElement[];
    expect(inputs.map((input) => input.value)).toEqual(['Ada', '', 'Bo']);
    expect(inputs[1].placeholder).toBe('Player 2');

    inputs[1].value = 'Cy';
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    await roster.tick();
    expect(roster.changes[0]).toEqual(['Ada', 'Cy', 'Bo']);

    roster.done();
  });

  test('adds a seat up to the maximum and never removes below the minimum', async () => {
    const roster = await mountRoster(['Ada', 'Bo'], 2, 3);
    const add = [...roster.target.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Add player',
    );
    add?.click();
    await roster.tick();
    expect(roster.changes[0]).toEqual(['Ada', 'Bo', '']);

    const remove = roster.target.querySelector('button.remove') as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    remove.click();
    await roster.tick();
    expect(roster.changes.length).toBe(1);

    roster.done();
  });
});
