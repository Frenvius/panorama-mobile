import type { View } from 'react-native';
import type { SentMessage } from '~/domain/interfaces/chat.interface';
import type { VerticalFrame } from '~/usecase/util/menuPlacement';

import React from 'react';

export interface OpenMessageMenu {
  message: SentMessage;
  frame: VerticalFrame;
  container: VerticalFrame;
}

export const useMessageMenu = () => {
  const containerRef = React.useRef<React.ComponentRef<typeof View>>(null);
  const [menu, setMenu] = React.useState<OpenMessageMenu | null>(null);

  const openMenu = React.useCallback((message: SentMessage, frame: VerticalFrame) => {
    containerRef.current?.measureInWindow((_x, top, _width, height) => setMenu({ message, frame, container: { top, height } }));
  }, []);

  const closeMenu = React.useCallback(() => setMenu(null), []);

  return { menu, openMenu, closeMenu, containerRef };
};
