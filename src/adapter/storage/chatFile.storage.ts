import { File, Paths, FileMode, Directory } from 'expo-file-system';

import { fromBase64 } from '~/adapter/codec/byte.codec';

const dir = new Directory(Paths.cache, 'chat-files');

let count = 0;

export interface ChatFileWriter {
  uri: string;
  write: (base64: string) => Promise<void>;
  finish: () => Promise<void>;
  abort: () => void;
}

const safeName = (name: string) => name.replace(/[\\/:*?"<>|]/g, '_') || 'file';

export const openChatFileWriter = (name: string): ChatFileWriter => {
  if (!dir.exists) dir.create({ intermediates: true });
  const target = new File(dir, `${Date.now()}-${count++}-${safeName(name)}`);
  target.create({ overwrite: true });
  const handle = target.open(FileMode.Truncate);
  let carry = '';

  const write = async (base64: string) => {
    const pending = carry + base64;
    const usable = pending.length - (pending.length % 4);
    carry = pending.slice(usable);
    if (usable > 0) await handle.writeBytes(fromBase64(pending.slice(0, usable)));
  };

  const finish = async () => {
    if (carry) await handle.writeBytes(fromBase64(carry));
    carry = '';
    handle.close();
  };

  const abort = () => {
    handle.close();
    if (target.exists) target.delete();
  };

  return { uri: target.uri, write, finish, abort };
};

export const chatFileExists = (uri: string): boolean => new File(uri).exists;
