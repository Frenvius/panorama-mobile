import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ImageSource, PickedFile, PickedImage } from '~/domain/interfaces/attachment.interface';

import React from 'react';
import { File as FSFile, FileMode } from 'expo-file-system';

import { pickFile } from '~/adapter/media/file.picker';
import { pickImages } from '~/adapter/media/image.picker';
import { toBase64 } from '~/adapter/codec/byte.codec';

const MAX_IMAGES = 4;
const MAX_FILES = 4;
const CHUNK_SIZE = 512 * 1024;

const uploadFileChunked = async (client: PanoramaClient, tileId: string, file: PickedFile): Promise<string> => {
  const f = new FSFile(file.uri);
  const handle = f.open(FileMode.ReadOnly);
  try {
    const totalSize = handle.size ?? 0;
    const chunkCount = Math.max(1, Math.ceil(totalSize / CHUNK_SIZE));
    let path = '';
    for (let i = 0; i < chunkCount; i++) {
      const isLast = i === chunkCount - 1;
      const bytes = await handle.readBytes(CHUNK_SIZE);
      const data = toBase64(bytes);
      if (i === 0) {
        const params: Record<string, unknown> = { tileId, data, mime: file.mime, name: file.name };
        if (!isLast) params.more = true;
        const result = await client.request<{ path: string }>('agent.attach', params);
        path = result.path;
      } else {
        const params: Record<string, unknown> = { tileId, data, path };
        if (!isLast) params.more = true;
        await client.request('agent.attach', params);
      }
    }
    return path;
  } finally {
    handle.close();
  }
};

export const useAttachments = (client: PanoramaClient | null, tileId: string) => {
  const [images, setImages] = React.useState<PickedImage[]>([]);
  const [files, setFiles] = React.useState<PickedFile[]>([]);
  const [error, setError] = React.useState<string | null>(null);

  const addImage = React.useCallback(async (source: ImageSource) => {
    try {
      const picked = await pickImages(source, MAX_IMAGES);
      if (picked.length > 0) setImages((current) => [...current, ...picked].slice(-MAX_IMAGES));
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  const addFile = React.useCallback(async () => {
    try {
      const file = await pickFile();
      if (file) setFiles((current) => [...current, file].slice(-MAX_FILES));
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  const removeImage = React.useCallback((uri: string) => setImages((current) => current.filter((i) => i.uri !== uri)), []);

  const removeFile = React.useCallback((uri: string) => setFiles((current) => current.filter((f) => f.uri !== uri)), []);

  const clear = React.useCallback(() => {
    setImages([]);
    setFiles([]);
  }, []);

  const upload = React.useCallback(async (): Promise<{ images: string[]; files: string[] }> => {
    if (!client) throw new Error('Not connected');
    const imagePaths: string[] = [];
    for (const image of images) {
      const saved = await client.request<{ path: string }>('agent.attach', {
        tileId,
        data: image.base64,
        mime: image.mime
      });
      imagePaths.push(saved.path);
    }
    const filePaths: string[] = [];
    for (const file of files) {
      const path = await uploadFileChunked(client, tileId, file);
      filePaths.push(path);
    }
    return { images: imagePaths, files: filePaths };
  }, [client, tileId, images, files]);

  return { images, files, error, addImage, addFile, removeImage, removeFile, clear, upload };
};
