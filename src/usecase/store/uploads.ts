const progressByDraft = new Map<string, number>();
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export const getUploadProgress = (draftKey: string): number | null => progressByDraft.get(draftKey) ?? null;

export const setUploadProgress = (draftKey: string, progress: number) => {
  progressByDraft.set(draftKey, progress);
  notify();
};

export const endUpload = (draftKey: string) => {
  progressByDraft.delete(draftKey);
  notify();
};

export const subscribeUploads = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
