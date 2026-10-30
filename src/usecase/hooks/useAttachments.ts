import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ImageSource, PickedImage } from '~/domain/interfaces/attachment.interface';

import React from 'react';

import { pickImage } from '~/adapter/media/image.picker';

const MAX_IMAGES = 4;

export const useAttachments = (client: PanoramaClient | null, tileId: string) => {
  const [images, setImages] = React.useState<PickedImage[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const add = React.useCallback(async (source: ImageSource) => {
    try {
      const image = await pickImage(source);
      if (image) setImages((current) => [...current, image].slice(-MAX_IMAGES));
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  const remove = React.useCallback((uri: string) => setImages((current) => current.filter((i) => i.uri !== uri)), []);

  const clear = React.useCallback(() => setImages([]), []);

  const upload = React.useCallback(async (): Promise<string[]> => {
    if (!client) throw new Error('Not connected');
    const paths: string[] = [];
    for (const image of images) {
      const saved = await client.request<{ path: string }>('agent.attach', {
        tileId,
        data: image.base64,
        mime: image.mime
      });
      paths.push(saved.path);
    }
    return paths;
  }, [client, tileId, images]);

  return { images, error, add, remove, clear, upload };
};
