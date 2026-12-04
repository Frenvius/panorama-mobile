import type { PanoramaClient } from '~/adapter/transport/panorama.client';

interface ChatImageReply {
  mime: string;
  data: string;
  offset: number;
  total: number;
}

const CACHE_LIMIT = 40;
const cache = new Map<string, Promise<string>>();

export const fetchChatImage = (client: PanoramaClient, tileId: string, ref: string): Promise<string> => {
  const key = `${tileId}|${ref}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const promise = (async () => {
    let accumulated = '';
    let offset = 0;
    let total = 1;
    let mime = 'image/png';
    while (offset < total) {
      const reply = await client.request<ChatImageReply>('chat.image', { tileId, ref, offset });
      mime = reply.mime;
      total = reply.total;
      if (!reply.data && offset < total) throw new Error('image chunk was empty');
      accumulated += reply.data;
      offset += reply.data.length;
    }
    return `data:${mime};base64,${accumulated}`;
  })();

  promise.catch(() => cache.delete(key));
  cache.set(key, promise);
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value!);
  return promise;
};
