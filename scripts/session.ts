import nacl from 'tweetnacl';

import { offerFromUri } from '~/usecase/util/pairingUtils';
import { utf8Decode, utf8Encode, fromBase64, toBase64, concatBytes } from '~/adapter/codec/byte.codec';

export const HTTP = process.env.PANORAMA_HTTP ?? 'http://127.0.0.1:9877';
const LOCAL_HOST = process.env.PANORAMA_MOBILE_HOST;

export type Json = Record<string, any>;
export type Message = { json?: Json; frame?: Uint8Array; tile?: string };
export type Connection = Awaited<ReturnType<typeof open>>;

const nonceFor = (dir: number, counter: number) => {
  const n = new Uint8Array(24);
  n[0] = dir;
  n[1] = counter & 0xff;
  n[2] = (counter >>> 8) & 0xff;
  return n;
};

export const local = async (path: string, method = 'GET'): Promise<Json> =>
  (await fetch(`${HTTP}/mobile/${path}`, { method })).json();

export const open = async (address: string, serverKey: string, keys: nacl.BoxKeyPair, intro: Json) => {
  const ws = new WebSocket(address.includes('://') ? address : `ws://${address}`);
  ws.binaryType = 'arraybuffer';
  const inbox: unknown[] = [];
  const waiters: ((v: unknown) => void)[] = [];
  ws.onmessage = (e) => (waiters.length ? waiters.shift()!(e.data) : inbox.push(e.data));
  ws.onclose = () => waiters.splice(0).forEach((w) => w(null));
  const next = () => (inbox.length ? Promise.resolve(inbox.shift()) : new Promise((r) => waiters.push(r)));
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  const cn = nacl.randomBytes(24);
  ws.send(JSON.stringify({ t: 'hello', v: 1, pk: toBase64(keys.publicKey), n: toBase64(cn) }));
  const hello = JSON.parse((await next()) as string);
  if (hello.pk !== serverKey) throw new Error('server key mismatch');
  const spk = fromBase64(serverKey);
  const key = nacl
    .hash(concatBytes(nacl.scalarMult(keys.secretKey, spk), keys.publicKey, spk, cn, fromBase64(hello.n)))
    .slice(0, 32);
  let sent = 0;
  let received = 0;
  const send = (v: Json) =>
    ws.send(nacl.secretbox(concatBytes(Uint8Array.of(0), utf8Encode(JSON.stringify(v))), nonceFor(0, sent++), key));
  const recv = async (): Promise<Message | null> => {
    const raw = await next();
    if (!(raw instanceof ArrayBuffer)) return null;
    const plain = nacl.secretbox.open(new Uint8Array(raw), nonceFor(1, received++), key);
    if (!plain) throw new Error('decrypt failed');
    if (plain[0] === 0) return { json: JSON.parse(utf8Decode(plain.subarray(1))) };
    const idLen = plain[1] | (plain[2] << 8);
    return { tile: utf8Decode(plain.subarray(3, 3 + idLen)), frame: plain.subarray(3 + idLen) };
  };
  send(intro);
  const welcome = (await recv())?.json;
  return { ws, send, recv, welcome };
};

export const request = async (conn: Connection, id: number, m: string, p: Json = {}) => {
  conn.send({ t: 'req', id, m, p });
  for (;;) {
    const msg = await conn.recv();
    if (!msg) throw new Error('closed');
    if (msg.json?.t === 'res' && msg.json.id === id) return msg.json;
  }
};

export const openPty = async (tileId: string, cwd: string, size = { cols: 110, rows: 30 }) => {
  const query = new URLSearchParams({ tileId, cwd, cols: String(size.cols), rows: String(size.rows) });
  const ws = new WebSocket(`${HTTP.replace('http', 'ws')}/pty?${query}`);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  return Object.assign((data: string) => ws.send(JSON.stringify({ t: 'in', d: data })), { close: () => ws.close() });
};

export const startPairing = async () => {
  const pairing = await local('pair', 'POST');
  const offer = offerFromUri(pairing.uri);
  if (!offer) throw new Error(`bad pairing uri ${pairing.uri}`);
  const address = LOCAL_HOST ?? `127.0.0.1:${offer.addresses[0].split(':')[1]}`;
  return { pairing, offer, address };
};

export const pairDevice = async (name: string) => {
  const { offer, address } = await startPairing();
  const keys = nacl.box.keyPair();
  const paired = await open(address, offer.serverKey, keys, { t: 'pair', code: offer.code, name });
  paired.ws.close();
  if (paired.welcome?.t !== 'welcome') throw new Error('pairing failed');
  const connect = () => open(address, offer.serverKey, keys, { t: 'auth' });
  const revoke = () => local(`revoke?id=${paired.welcome?.deviceId}`, 'POST');
  return { connect, revoke };
};
