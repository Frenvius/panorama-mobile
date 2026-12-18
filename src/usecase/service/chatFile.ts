import type { SentFile } from '~/domain/interfaces/chat.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import { shareFile } from '~/adapter/share/share.adapter';
import { readChatChunks } from '~/usecase/service/chatImage';
import { chatFileExists, openChatFileWriter } from '~/adapter/storage/chatFile.storage';

interface DownloadedFile {
  uri: string;
  mime: string;
}

const downloads = new Map<string, DownloadedFile>();

const download = async (client: PanoramaClient, tileId: string, file: SentFile): Promise<DownloadedFile> => {
  const key = `${tileId}|${file.ref}`;
  const hit = downloads.get(key);
  if (hit && chatFileExists(hit.uri)) return hit;

  const writer = openChatFileWriter(file.name);
  try {
    const mime = await readChatChunks(client, tileId, file.ref, writer.write);
    await writer.finish();
    const saved = { uri: writer.uri, mime };
    downloads.set(key, saved);
    return saved;
  } catch (error) {
    writer.abort();
    throw error;
  }
};

export const openChatFile = async (client: PanoramaClient, tileId: string, file: SentFile): Promise<void> => {
  const { uri, mime } = await download(client, tileId, file);
  await shareFile(uri, mime, file.name);
};
