import type { Prefs } from '~/domain/interfaces/prefs.interface';

import React from 'react';

import { clampFontSize } from '~/usecase/util/prefs';
import { readPrefs, writePrefs } from '~/adapter/storage/prefs.storage';

export { clampFontSize } from '~/usecase/util/prefs';

export const DEFAULT_PREFS: Prefs = { terminalFontSize: 14, chatFontSize: 15, quickCommands: [] };

const loadPrefs = (): Prefs => {
  const stored = readPrefs();
  return {
    ...DEFAULT_PREFS,
    ...stored,
    quickCommands: Array.isArray(stored.quickCommands) ? stored.quickCommands : [],
    terminalFontSize: typeof stored.terminalFontSize === 'number' && Number.isFinite(stored.terminalFontSize) ? clampFontSize(stored.terminalFontSize) : DEFAULT_PREFS.terminalFontSize,
    chatFontSize: typeof stored.chatFontSize === 'number' && Number.isFinite(stored.chatFontSize) ? clampFontSize(stored.chatFontSize) : DEFAULT_PREFS.chatFontSize
  };
};

const PrefsContext = React.createContext<{ prefs: Prefs; setPrefs: (changes: Partial<Prefs>, persist?: boolean) => void } | null>(null);

export const PrefsProvider = ({ children }: { children: React.ReactNode }) => {
  const [prefs, updatePrefs] = React.useState(loadPrefs);
  const current = React.useRef(prefs);
  const setPrefs = React.useCallback((changes: Partial<Prefs>, persist = true) => {
    current.current = { ...current.current, ...changes };
    updatePrefs(current.current);
    if (persist) writePrefs(current.current);
  }, []);
  const value = React.useMemo(() => ({ prefs, setPrefs }), [prefs, setPrefs]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
};

export const usePrefs = () => {
  const context = React.useContext(PrefsContext);
  if (!context) throw new Error('usePrefs must be used inside PrefsProvider');
  return context;
};
