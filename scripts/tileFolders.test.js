import { expect, test } from 'bun:test';
import { sameFolder, tileFolders } from '../src/usecase/converter/tile.converter';

const tile = (cwd, kind, lastActivity, extra = {}) => ({ tileId: cwd + kind, cwd, kind, lastActivity, worker: null, ...extra });

test('folders come from chat and terminal tiles, most recently used first', () => {
  const folders = tileFolders([
    tile('D:\\old', 'terminal', null),
    tile('D:\\diario', 'chat', 300),
    tile('D:/work/app', 'terminal', 100),
    tile('D:\\Work\\App\\', 'chat', 500),
    tile('D:/worktree', 'terminal', 900, { worker: { runId: 'r' } }),
    tile('D:/note', 'canvas', 999)
  ]);
  expect(folders).toEqual(['D:/Work/App', 'D:/diario', 'D:/old']);
});

test('sameFolder ignores slashes, case and trailing separators', () => {
  expect(sameFolder('D:\\Work\\App\\', 'd:/work/app')).toBe(true);
  expect(sameFolder('D:/a', null)).toBe(false);
});
