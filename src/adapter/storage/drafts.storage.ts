import type { PickedFile } from '~/domain/interfaces/attachment.interface';

import { File, Paths, Directory } from 'expo-file-system';

export interface StoredImage {
  uri: string;
  mime: string;
}

export interface StoredDraft {
  at?: number;
  text: string;
  files: PickedFile[];
  images: StoredImage[];
}

const file = new File(Paths.document, 'drafts.json');
const attachmentDir = new Directory(Paths.document, 'drafts');

let copyCount = 0;

const toDraft = (value: unknown): StoredDraft | null => {
  if (typeof value === 'string') return { text: value, files: [], images: [] };
  if (!value || typeof value !== 'object') return null;
  const draft = value as Partial<StoredDraft>;
  return {
    at: typeof draft.at === 'number' ? draft.at : undefined,
    text: typeof draft.text === 'string' ? draft.text : '',
    files: Array.isArray(draft.files) ? draft.files : [],
    images: Array.isArray(draft.images) ? draft.images : []
  };
};

export const readDrafts = (): Record<string, StoredDraft> => {
  try {
    const stored: unknown = file.exists ? JSON.parse(file.textSync()) : {};
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
    const drafts: Record<string, StoredDraft> = {};
    for (const [key, value] of Object.entries(stored)) {
      const draft = toDraft(value);
      if (draft) drafts[key] = draft;
    }
    return drafts;
  } catch (error) {
    console.warn('Could not read drafts', error);
    return {};
  }
};

export const writeDrafts = (drafts: Record<string, StoredDraft>) => {
  try {
    file.writeSync(JSON.stringify(drafts));
  } catch (error) {
    console.warn('Could not save drafts', error);
  }
};

export const keepAttachment = async (uri: string): Promise<string> => {
  try {
    if (!attachmentDir.exists) attachmentDir.create({ intermediates: true });
    const source = new File(uri);
    const copy = new File(attachmentDir, `${Date.now()}-${copyCount++}-${source.name}`);
    await source.copy(copy);
    return copy.uri;
  } catch (error) {
    console.warn('Could not keep attachment', error);
    return uri;
  }
};

export const dropAttachment = (uri: string) => {
  if (!uri.startsWith(attachmentDir.uri)) return;
  try {
    const copy = new File(uri);
    if (copy.exists) copy.delete();
  } catch (error) {
    console.warn('Could not drop attachment', error);
  }
};

export const attachmentExists = (uri: string): boolean => new File(uri).exists;

export const readImageBase64 = (uri: string): string => new File(uri).base64Sync();
