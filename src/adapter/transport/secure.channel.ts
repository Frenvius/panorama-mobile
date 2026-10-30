import type { DeviceIdentity } from '~/domain/interfaces/host.interface';

import nacl from 'tweetnacl';
import * as ExpoCrypto from 'expo-crypto';

import { concatBytes } from '~/adapter/codec/byte.codec';

const DIR_CLIENT = 0;
const DIR_SERVER = 1;
const NONCE_LEN = 24;

nacl.setPRNG((target: Uint8Array, n: number) => {
  target.set(new Uint8Array(ExpoCrypto.getRandomBytes(n)));
});

const nonceFor = (dir: number, counter: number): Uint8Array => {
  const nonce = new Uint8Array(NONCE_LEN);
  nonce[0] = dir;
  let rest = counter;
  for (let i = 1; i < 9; i++) {
    nonce[i] = rest % 256;
    rest = Math.floor(rest / 256);
  }
  return nonce;
};

export const randomNonce = (): Uint8Array => nacl.randomBytes(NONCE_LEN);

export const createIdentity = (): DeviceIdentity => {
  const pair = nacl.box.keyPair();
  return { publicKey: new Uint8Array(pair.publicKey), secretKey: new Uint8Array(pair.secretKey) };
};

export const identityFromSecret = (secretKey: Uint8Array): DeviceIdentity => {
  const pair = nacl.box.keyPair.fromSecretKey(new Uint8Array(secretKey));
  return { publicKey: new Uint8Array(pair.publicKey), secretKey: new Uint8Array(pair.secretKey) };
};

export const deriveSessionKey = (
  identity: DeviceIdentity,
  serverKey: Uint8Array,
  nonces: { client: Uint8Array; server: Uint8Array }
): Uint8Array => {
  const shared = nacl.scalarMult(identity.secretKey, serverKey);
  return nacl.hash(concatBytes(shared, identity.publicKey, serverKey, nonces.client, nonces.server)).slice(0, 32);
};

export class SecureChannel {
  private sent = 0;
  private received = 0;

  constructor(private readonly key: Uint8Array) {}

  seal(plain: Uint8Array): Uint8Array {
    const sealed = nacl.secretbox(plain, nonceFor(DIR_CLIENT, this.sent), this.key);
    this.sent += 1;
    return sealed;
  }

  open(sealed: Uint8Array): Uint8Array | null {
    const plain = nacl.secretbox.open(sealed, nonceFor(DIR_SERVER, this.received), this.key);
    if (!plain) return null;
    this.received += 1;
    return plain;
  }
}
