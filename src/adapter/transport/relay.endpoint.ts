import nacl from 'tweetnacl';

import { utf8Encode, fromBase64, concatBytes } from '~/adapter/codec/byte.codec';

const RELAY_URL = 'wss://relay.usepanorama.dev';
const ROOM_TAG = 'panorama-relay/v1/room';

const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export const relayRoom = (serverKey: string): string =>
  toHex(nacl.hash(concatBytes(utf8Encode(ROOM_TAG), fromBase64(serverKey))).subarray(0, 16));

export const relayEndpoint = (serverKey: string): string => `${RELAY_URL}/v1/connect/${relayRoom(serverKey)}`;

export const lanEndpoint = (address: string): string => `ws://${address}`;
