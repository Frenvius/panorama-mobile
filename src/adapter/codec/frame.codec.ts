import type { GridFrame } from '~/domain/interfaces/frame.interface';

import { utf8Decode } from '~/adapter/codec/byte.codec';

const HEADER_LEN = 17;

export const decodeFrame = (bytes: Uint8Array): GridFrame | null => {
  if (bytes.length < HEADER_LEN || bytes[0] !== 1) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const cursor = view.getUint32(5, true);
  const textLen = view.getUint32(13, true);
  const text = utf8Decode(bytes.subarray(HEADER_LEN, HEADER_LEN + textLen));
  const attrBytes = bytes.slice(HEADER_LEN + textLen);
  return {
    rows: view.getUint16(1, true),
    cols: view.getUint16(3, true),
    cursorRow: cursor >>> 16,
    cursorCol: cursor & 0xffff,
    cursorHidden: bytes[9] === 1,
    cells: text.split('\n').map((line) => Array.from(line)),
    attrs: new Uint32Array(attrBytes.buffer, 0, attrBytes.byteLength >>> 2)
  };
};
