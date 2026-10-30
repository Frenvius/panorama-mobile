import nacl from 'tweetnacl';

import { relayEndpoint } from '~/adapter/transport/relay.endpoint';

import { open, local, request, startPairing, type Json } from './session';

const check = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` - ${detail}` : ''}`);
  if (!ok) process.exitCode = 1;
};

const waitForRelay = async (wanted: string): Promise<Json> => {
  for (let i = 0; i < 40; i++) {
    const state = await local('state');
    if (state.relay === wanted) return state;
    await new Promise((r) => setTimeout(r, 500));
  }
  return local('state');
};

const refused = async (endpoint: string, serverKey: string, keys: nacl.BoxKeyPair) => {
  try {
    const conn = await open(endpoint, serverKey, keys, { t: 'auth' });
    conn.ws.close();
    return conn.welcome?.t !== 'welcome';
  } catch {
    return true;
  }
};

const main = async () => {
  const before = await local('state');
  const { offer, address } = await startPairing();
  const keys = nacl.box.keyPair();
  const paired = await open(address, offer.serverKey, keys, { t: 'pair', code: offer.code, name: 'relay-probe' });
  paired.ws.close();
  check('pairing over LAN', paired.welcome?.t === 'welcome');

  const online = await waitForRelay('online');
  check('brain registers with the relay', online.relay === 'online', `remote=${online.remote}`);

  const endpoint = relayEndpoint(offer.serverKey);
  const conn = await open(endpoint, offer.serverKey, keys, { t: 'auth' });
  check('paired key authenticates through the relay', conn.welcome?.t === 'welcome', JSON.stringify(conn.welcome));
  const tiles = await request(conn, 1, 'tiles.list');
  check('tiles.list through the relay', tiles.ok === true, `${tiles.r?.length} tiles`);
  conn.ws.close();

  check('stranger is denied through the relay', await refused(endpoint, offer.serverKey, nacl.box.keyPair()));

  await local('remote?on=0', 'POST');
  const off = await waitForRelay('off');
  check('remote off disconnects the relay', off.relay === 'off');
  check('relay refuses while remote is off', await refused(endpoint, offer.serverKey, keys));

  await local(`remote?on=${before.remote === false ? 0 : 1}`, 'POST');
  await local(`revoke?id=${paired.welcome?.deviceId}`, 'POST');
  if (!before.enabled) await local('enable?on=0', 'POST');
};

await main();
process.exit();
