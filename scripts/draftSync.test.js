import { expect, test } from 'bun:test';
import { createDraftSync } from '../src/usecase/util/draftSync';

const wait = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

test('a draft from the computer shows up, but never over unsaved typing', async () => {
  let shown = '';
  const saves = [];
  let stored = { text: 'from desktop', at: 10 };
  const sync = createDraftSync(
    {
      apply: (text) => { shown = text; },
      onChange: () => {},
      load: async () => stored,
      save: async (text) => {
        saves.push(text);
        stored = { text, at: Date.now() };
        return { at: stored.at };
      }
    },
    { text: '', at: 0 }
  );
  sync.pull();
  await wait();
  expect(shown).toBe('from desktop');
  sync.edit('from desktop, edited');
  sync.receive({ text: 'late', at: Date.now() + 1000 });
  expect(shown).toBe('from desktop');
  await wait(350);
  expect(saves).toEqual(['from desktop, edited']);
});
