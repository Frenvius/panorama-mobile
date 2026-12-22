/// <reference types="node" />
import { request, pairDevice, type Connection, type Json } from './session';

const results: [string, boolean][] = [];
const check = (name: string, ok: boolean) => {
  results.push([name, ok]);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
};

let nextId = 1;
const call = (conn: Connection, m: string, p: Json = {}) => request(conn, nextId++, m, p);

const main = async () => {
  const device = await pairDevice('accounts-probe');
  const conn = await device.connect();
  const timer = setTimeout(() => conn.ws.close(), 20000);
  try {
    const listRes = await call(conn, 'accounts.list');
    check('accounts.list ok', listRes.ok === true);
    const accounts = (listRes.r?.accounts ?? []) as Json[];
    const claudeSystem = accounts.find((a) => a.agent === 'claude' && a.system === true);
    check('accounts.list has claude system row', Boolean(claudeSystem));

    const tilesRes = await call(conn, 'tiles.list');
    check('tiles.list ok', tilesRes.ok === true);
    const tiles = (tilesRes.r ?? []) as Json[];
    const agentTiles = tiles.filter((t) => t.agent);
    const tileWithAccount = agentTiles.find((t) => 'account' in t);
    check(
      `agent tiles carry account field (${agentTiles.length} agent tiles)`,
      agentTiles.length === 0 || tileWithAccount !== undefined
    );

    const claudeTile = tiles.find((t) => t.agent === 'claude' && t.alive);
    if (claudeTile && process.env.PROBE_SWITCH === '1') {
      const currentId = (claudeTile.account as Json | null)?.id ?? (claudeSystem?.id as string | undefined);
      if (currentId) {
        const switchRes = await call(conn, 'accounts.switch', {
          tileId: claudeTile.tileId,
          agent: 'claude',
          id: currentId
        });
        check(`accounts.switch no-op returns ok (${JSON.stringify(switchRes.r)})`, switchRes.ok === true);
      } else {
        console.log('SKIP accounts.switch no-op: no account id available');
      }
    } else {
      console.log('SKIP accounts.switch no-op: restarts a live claude tile, set PROBE_SWITCH=1 to run');
    }

    const badAgent = await call(conn, 'accounts.switch', {
      tileId: 'fake-tile',
      agent: 'nope',
      id: 'x'
    });
    check(`accounts.switch bad agent returns error (${badAgent.err})`, badAgent.ok === false);

    const probePath = 'Z:/panorama-accounts-probe';
    const projectIds = async (path: string, key: 'own' | 'inherited') =>
      ((await call(conn, 'accounts.project', { path })).r?.[key] ?? {}) as Json;
    try {
      const setRes = await call(conn, 'accounts.setProject', { path: probePath, agent: 'claude', id: 'system' });
      check('accounts.setProject ok', setRes.ok === true);
      check('accounts.project returns the saved account', (await projectIds(probePath, 'own')).claude === 'system');
      check('subfolders inherit the project account', (await projectIds(`${probePath}/sub`, 'inherited')).claude === 'system');
      const unknown = await call(conn, 'accounts.setProject', { path: probePath, agent: 'claude', id: 'missing0' });
      check(`accounts.setProject unknown account returns error (${unknown.err})`, unknown.ok === false);
    } finally {
      await call(conn, 'accounts.setProject', { path: probePath, agent: 'claude', id: null });
    }
    check('clearing the project account restores the default', (await projectIds(probePath, 'own')).claude === undefined);

    let renameRestored = false;
    if (claudeSystem) {
      const originalLabel = claudeSystem.label as string;
      try {
        const renameRes = await call(conn, 'accounts.rename', { agent: 'claude', id: 'system', label: 'probe-nick' });
        check('accounts.rename set nickname ok', renameRes.ok === true);

        const listAfter = await call(conn, 'accounts.list');
        const updatedRow = ((listAfter.r?.accounts ?? []) as Json[]).find(
          (a) => a.agent === 'claude' && a.system === true
        );
        check('accounts.list reflects nickname', (updatedRow?.label as string | undefined) === 'probe-nick');

        const restoreRes = await call(conn, 'accounts.rename', { agent: 'claude', id: 'system', label: '' });
        check('accounts.rename clear nickname ok', restoreRes.ok === true);
        renameRestored = true;

        const listRestored = await call(conn, 'accounts.list');
        const restoredRow = ((listRestored.r?.accounts ?? []) as Json[]).find(
          (a) => a.agent === 'claude' && a.system === true
        );
        const restoredLabel = restoredRow?.label as string | undefined;
        check(
          `accounts.list label restored to email/System (got: ${restoredLabel})`,
          restoredLabel !== 'probe-nick' && restoredLabel === originalLabel
        );
      } finally {
        if (!renameRestored) {
          await call(conn, 'accounts.rename', { agent: 'claude', id: 'system', label: '' }).catch(() => {});
        }
      }
    } else {
      console.log('SKIP accounts.rename: no claude system row');
    }
  } finally {
    clearTimeout(timer);
    await device.revoke();
    conn.ws.close();
  }
  const failed = results.filter(([, ok]) => !ok).length;
  console.log(`${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
