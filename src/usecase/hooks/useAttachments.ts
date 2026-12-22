import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ImageSource, PickedFile, PickedImage, PickedAttachments } from '~/domain/interfaces/attachment.interface';

import React from 'react';
import { File as FSFile, FileMode } from 'expo-file-system';

import { pickFile } from '~/adapter/media/file.picker';
import { pickImages } from '~/adapter/media/image.picker';
import { toBase64 } from '~/adapter/codec/byte.codec';
import { getDraft, patchDraft } from '~/usecase/store/drafts';
import { endUpload, getUploadProgress, setUploadProgress, subscribeUploads } from '~/usecase/store/uploads';
import { keepAttachment, dropAttachment, readImageBase64, attachmentExists } from '~/adapter/storage/drafts.storage';

interface SentMessage {
  text: string;
  attachments: PickedAttachments;
}

const MAX_IMAGES = 4;
const MAX_FILES = 4;
const CHUNK_SIZE = 512 * 1024;

const uploadFileChunked = async (
  client: PanoramaClient,
  tileId: string,
  file: PickedFile,
  onChunk: (byteCount: number) => void
): Promise<string> => {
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
      onChunk(bytes.length);
    }
    return path;
  } finally {
    handle.close();
  }
};

const restoreImages = (draftKey: string): PickedImage[] =>
  getDraft(draftKey).images.flatMap((image) => {
    try {
      return attachmentExists(image.uri) ? [{ ...image, base64: readImageBase64(image.uri) }] : [];
    } catch (error) {
      console.warn('Could not restore draft image', error);
      return [];
    }
  });

const restoreFiles = (draftKey: string): PickedFile[] =>
  getDraft(draftKey).files.filter((file) => attachmentExists(file.uri));

export const useAttachments = (client: PanoramaClient | null, tileId: string, draftKey: string) => {
  const [images, setImages] = React.useState<PickedImage[]>(() => restoreImages(draftKey));
  const [files, setFiles] = React.useState<PickedFile[]>(() => restoreFiles(draftKey));
  const [error, setError] = React.useState<string | null>(null);
  const sentRef = React.useRef<SentMessage | null>(null);
  const readProgress = React.useCallback(() => getUploadProgress(draftKey), [draftKey]);
  const uploadProgress = React.useSyncExternalStore(subscribeUploads, readProgress, readProgress);

  const addImage = React.useCallback(async (source: ImageSource) => {
    try {
      const picked = await pickImages(source, MAX_IMAGES);
      const kept = await Promise.all(picked.map(async (image) => ({ ...image, uri: await keepAttachment(image.uri) })));
      if (kept.length > 0) setImages((current) => [...current, ...kept].slice(-MAX_IMAGES));
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  const addFile = React.useCallback(async () => {
    try {
      const file = await pickFile();
      if (file) {
        const kept = { ...file, uri: await keepAttachment(file.uri) };
        setFiles((current) => [...current, kept].slice(-MAX_FILES));
      }
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }, []);

  React.useEffect(() => {
    patchDraft(draftKey, { files, images: images.map(({ uri, mime }) => ({ uri, mime })) });
  }, [draftKey, images, files]);

  const removeImage = React.useCallback((uri: string) => {
    dropAttachment(uri);
    setImages((current) => current.filter((i) => i.uri !== uri));
  }, []);

  const removeFile = React.useCallback((uri: string) => {
    dropAttachment(uri);
    setFiles((current) => current.filter((f) => f.uri !== uri));
  }, []);

  const detach = React.useCallback((): PickedAttachments => {
    patchDraft(draftKey, { files: [], images: [] });
    setImages([]);
    setFiles([]);
    return { images, files };
  }, [draftKey, images, files]);

  const restore = React.useCallback((attachments: PickedAttachments) => {
    setImages((current) => [...attachments.images, ...current]);
    setFiles((current) => [...attachments.files, ...current]);
  }, []);

  const dropSent = React.useCallback(() => {
    const sent = sentRef.current;
    sentRef.current = null;
    if (sent) [...sent.attachments.images, ...sent.attachments.files].forEach((attachment) => dropAttachment(attachment.uri));
  }, []);

  const keepSent = React.useCallback((text: string) => {
    dropSent();
    sentRef.current = { text, attachments: detach() };
  }, [dropSent, detach]);

  const takeBackSent = React.useCallback((takenText: string): string | null => {
    const sent = sentRef.current;
    if (!sent || !takenText.startsWith(sent.text)) return null;
    sentRef.current = null;
    restore(sent.attachments);
    return sent.text;
  }, [restore]);

  React.useEffect(() => dropSent, [dropSent]);

  const clear = React.useCallback((attachments?: PickedAttachments) => {
    const picked = attachments ?? { images, files };
    [...picked.images, ...picked.files].forEach((attachment) => dropAttachment(attachment.uri));
    if (!attachments) detach();
  }, [images, files, detach]);

  const upload = React.useCallback(async (attachments?: PickedAttachments): Promise<{ images: string[]; files: string[] }> => {
    if (!client) throw new Error('Not connected');
    if (getUploadProgress(draftKey) !== null) throw new Error('Upload already in progress');
    const picked = attachments ?? { images, files };
    const totalBytes = picked.files.reduce((sum, file) => sum + file.size, 0);
    let sentBytes = 0;
    const trackChunk = (byteCount: number) => {
      sentBytes += byteCount;
      if (totalBytes > 0) setUploadProgress(draftKey, Math.min(sentBytes / totalBytes, 1));
    };
    setUploadProgress(draftKey, 0);
    try {
      const imagePaths: string[] = [];
      for (const image of picked.images) {
        const saved = await client.request<{ path: string }>('agent.attach', {
          tileId,
          data: image.base64,
          mime: image.mime
        });
        imagePaths.push(saved.path);
      }
      const filePaths: string[] = [];
      for (const file of picked.files) {
        const path = await uploadFileChunked(client, tileId, file, trackChunk);
        filePaths.push(path);
      }
      return { images: imagePaths, files: filePaths };
    } finally {
      endUpload(draftKey);
    }
  }, [client, tileId, draftKey, images, files]);

  return { images, files, error, uploadProgress, addImage, addFile, removeImage, removeFile, clear, detach, restore, upload, keepSent, takeBackSent };
};
