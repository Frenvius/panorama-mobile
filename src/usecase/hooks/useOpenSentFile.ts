import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';

import { useChatFileOpener } from '~/usecase/context/ChatFileContext';
import { useChatImageLoader } from '~/usecase/context/ChatImageContext';

export const useOpenSentFile = (file: SentFile) => {
  const openFile = useChatFileOpener();
  const loadImage = useChatImageLoader();
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [viewerUri, setViewerUri] = React.useState<string | null>(null);

  const closeViewer = React.useCallback(() => setViewerUri(null), []);

  const open = React.useCallback(async () => {
    setBusy(true);
    setFailed(false);
    try {
      if (file.image && loadImage) setViewerUri(await loadImage(file.ref));
      else if (openFile) await openFile(file);
    } catch (error) {
      console.warn('Could not open sent file', error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }, [file, loadImage, openFile]);

  return { open, busy, failed, viewerUri, closeViewer };
};
