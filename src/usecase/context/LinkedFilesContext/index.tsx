import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';

type LinkedFiles = Map<string, SentFile>;

interface LinkedFilesProviderProps {
  files: LinkedFiles;
  children: React.ReactNode;
}

const EMPTY: LinkedFiles = new Map();

const LinkedFilesContext = React.createContext<LinkedFiles>(EMPTY);

export const LinkedFilesProvider = ({ files, children }: LinkedFilesProviderProps) => (
  <LinkedFilesContext.Provider value={files}>{children}</LinkedFilesContext.Provider>
);

export const useLinkedFiles = (): LinkedFiles => React.useContext(LinkedFilesContext);
