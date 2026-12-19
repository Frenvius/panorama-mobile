import type { PickedFile } from '~/domain/interfaces/attachment.interface';

import { getDocumentAsync } from 'expo-document-picker';

const MAX_FILE_BYTES = 200 * 1024 * 1024;

export const pickFile = async (): Promise<PickedFile | null> => {
  const result = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (result.canceled || !result.assets.length) return null;
  const asset = result.assets[0];
  if (asset.size !== undefined && asset.size > MAX_FILE_BYTES) {
    throw new Error('File too large (max 200 MB)');
  }
  return {
    uri: asset.uri,
    name: asset.name,
    size: asset.size ?? 0,
    mime: asset.mimeType ?? 'application/octet-stream'
  };
};
