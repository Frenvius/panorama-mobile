import { expect, test } from 'bun:test';
import { createTileStateStore } from '../src/usecase/store/tileState';

test('failed reads prevent writes and a later load preserves stored data', async () => {
  let attempts = 0;
  const writes = [];
  const store = createTileStateStore(async () => {
    if (++attempts === 1) throw new Error('unavailable');
    return { pinned: ['saved'], lastSeen: { saved: 42 } };
  }, async (_, state) => { writes.push(state); });
  const warn = console.warn;
  console.warn = () => {};
  try { await store.load('host'); } finally { console.warn = warn; }
  store.commit('host', () => ({ pinned: [], lastSeen: {} }));
  expect(store.snapshot('host')).toBeNull();
  expect(writes).toEqual([]);
  await store.load('host');
  expect(store.snapshot('host')).toEqual({ pinned: ['saved'], lastSeen: { saved: 42 } });
});

test('writes for each host are serialized in commit order', async () => {
  const writes = [];
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const store = createTileStateStore(async () => ({ pinned: [], lastSeen: {} }), async (_, state) => {
    if (state.pinned.length === 1) await gate;
    writes.push(state.pinned);
  });
  await store.load('host');
  store.commit('host', (state) => ({ ...state, pinned: ['a'] }));
  store.commit('host', (state) => ({ ...state, pinned: ['a', 'b'] }));
  await Promise.resolve();
  expect(writes).toEqual([]);
  release();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(writes).toEqual([['a'], ['a', 'b']]);
});
