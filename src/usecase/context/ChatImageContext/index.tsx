import React from 'react';

type ImageLoader = (ref: string) => Promise<string>;

interface ChatImageProviderProps {
  loader: ImageLoader | null;
  children: React.ReactNode;
}

const ChatImageContext = React.createContext<ImageLoader | null>(null);

export const ChatImageProvider = ({ loader, children }: ChatImageProviderProps) => (
  <ChatImageContext.Provider value={loader}>{children}</ChatImageContext.Provider>
);

export const useChatImageLoader = (): ImageLoader | null => React.useContext(ChatImageContext);
