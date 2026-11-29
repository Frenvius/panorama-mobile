import { test, expect } from 'bun:test';
import { wave2Service } from './index';

test('tile and notification calls follow the protocol', async () => {
  const calls = [];
  const client = { request: async (...args) => { calls.push(args); return {}; } };
  await wave2Service.renameTile(client, 'tile', 'Title');
  await wave2Service.closeTile(client, 'tile');
  await wave2Service.pushPrefs(client);
  await wave2Service.setPushPrefs(client, { sound: false });
  await wave2Service.mute(client, 'tile', true);
  expect(calls).toEqual([
    ['tile.rename', { tileId: 'tile', title: 'Title' }],
    ['tile.close', { tileId: 'tile' }],
    ['push.prefs'],
    ['push.setPrefs', { sound: false }],
    ['push.mute', { tileId: 'tile', muted: true }]
  ]);
});
