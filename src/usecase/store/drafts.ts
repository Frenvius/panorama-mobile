import type { StoredDraft } from '~/adapter/storage/drafts.storage';

import { readDrafts, writeDrafts } from '~/adapter/storage/drafts.storage';

const SAVE_DELAY_MS = 300;
const EMPTY_DRAFT: StoredDraft = { text: '', files: [], images: [] };

let drafts: Record<string, StoredDraft> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

const loadDrafts = () => {
  drafts ??= readDrafts();
  return drafts;
};

const isEmpty = (draft: StoredDraft) => !draft.text && draft.files.length === 0 && draft.images.length === 0;

export const getDraft = (key: string): StoredDraft => loadDrafts()[key] ?? EMPTY_DRAFT;

export const patchDraft = (key: string, patch: Partial<StoredDraft>) => {
  const current = loadDrafts();
  const next = { ...getDraft(key), ...patch };
  if (isEmpty(next)) delete current[key];
  else current[key] = next;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => writeDrafts(current), SAVE_DELAY_MS);
};
