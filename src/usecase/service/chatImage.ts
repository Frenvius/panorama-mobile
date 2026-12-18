import type { PanoramaClient } from '~/adapter/transport/panorama.client';

interface ChatImageReply {
  mime: string;
  data: string;
  offset: number;
  total: number;
}

const CACHE_LIMIT = 40;
const cache = new Map<string, Promise<string>>();

export const readChatChunks = async (
  client: PanoramaClient,
  tileId: string,
  ref: string,
  onChunk: (data: string) => void | Promise<void>
): Promise<string> => {
  let offset = 0;
  let total = 1;
  let mime = 'application/octet-stream';
  while (offset < total) {
    const reply = await client.request<ChatImageReply>('chat.image', { tileId, ref, offset });
    mime = reply.mime;
    total = reply.total;
    if (!reply.data && offset < total) throw new Error('chunk was empty');
    await onChunk(reply.data);
    offset += reply.data.length;
  }
  return mime;
};

export const fetchChatImage = (client: PanoramaClient, tileId: string, ref: string): Promise<string> => {
  const key = `${tileId}|${ref}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const promise = (async () => {
    let accumulated = '';
    const mime = await readChatChunks(client, tileId, ref, (data) => {
      accumulated += data;
    });
    return `data:${mime};base64,${accumulated}`;
  })();

  promise.catch(() => cache.delete(key));
  cache.set(key, promise);
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value!);
  return promise;
};
