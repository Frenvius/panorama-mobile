import type { GestureResponderEvent } from 'react-native';

import React from 'react';

const LONG_PRESS_MS = 400;
const MOVE_SLOP = 10;

// Raw touch events: a Pressable would claim the gesture that starts the native text selection.
export const useLongPress = (onLongPress?: () => void) => {
  const start = React.useRef({ x: 0, y: 0 });
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  React.useEffect(() => cancel, []);

  const begin = (event: GestureResponderEvent) => {
    cancel();
    if (!onLongPress || event.nativeEvent.touches.length > 1) return;
    start.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
    timer.current = setTimeout(onLongPress, LONG_PRESS_MS);
  };

  const track = (event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent;
    if (Math.hypot(pageX - start.current.x, pageY - start.current.y) > MOVE_SLOP) cancel();
  };

  return { begin, track, cancel };
};
