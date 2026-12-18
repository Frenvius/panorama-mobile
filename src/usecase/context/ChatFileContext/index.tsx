import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';

type FileOpener = (file: SentFile) => Promise<void>;

interface ChatFileProviderProps {
  opener: FileOpener | null;
  children: React.ReactNode;
}

const ChatFileContext = React.createContext<FileOpener | null>(null);

export const ChatFileProvider = ({ opener, children }: ChatFileProviderProps) => (
  <ChatFileContext.Provider value={opener}>{children}</ChatFileContext.Provider>
);

export const useChatFileOpener = (): FileOpener | null => React.useContext(ChatFileContext);
