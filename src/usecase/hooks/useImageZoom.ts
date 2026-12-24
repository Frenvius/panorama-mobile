import type { GestureResponderEvent, ImageLoadEvent, LayoutChangeEvent } from 'react-native';
import type { Size, TouchSpread, ZoomTransform } from '~/usecase/util/imageZoom';

import React from 'react';
import { Animated, PanResponder, useWindowDimensions } from 'react-native';

import { IDENTITY, toggleZoom, applyTouches, containedSize, toTouchSpread, clampToViewport } from '~/usecase/util/imageZoom';

const DOUBLE_TAP_MS = 300;
const TAP_SLOP = 8;
const ZOOM_ANIMATION_MS = 200;

interface GestureAnchor {
  spread: TouchSpread;
  transform: ZoomTransform;
}

export const useImageZoom = () => {
  const { width, height } = useWindowDimensions();
  const [animated] = React.useState(() => ({
    x: new Animated.Value(0),
    y: new Animated.Value(0),
    scale: new Animated.Value(1)
  }));
  const viewport = React.useRef<Size>({ width, height });
  const imageSize = React.useRef<Size | null>(null);
  const transform = React.useRef<ZoomTransform>(IDENTITY);
  const anchor = React.useRef<GestureAnchor | null>(null);
  const isTap = React.useRef(false);
  const lastTapAt = React.useRef(0);

  const [panHandlers] = React.useState(() => {
    const bounded = (next: ZoomTransform) => clampToViewport(next, containedSize(imageSize.current, viewport.current), viewport.current);

    const readSpread = (event: GestureResponderEvent) => toTouchSpread(Array.from(event.nativeEvent.touches), viewport.current);

    const moveTo = (next: ZoomTransform) => {
      transform.current = bounded(next);
      animated.x.setValue(transform.current.x);
      animated.y.setValue(transform.current.y);
      animated.scale.setValue(transform.current.scale);
    };

    const animateTo = (next: ZoomTransform) => {
      transform.current = bounded(next);
      const toValue = (value: number) => ({ toValue: value, duration: ZOOM_ANIMATION_MS, useNativeDriver: true });
      Animated.parallel([
        Animated.timing(animated.x, toValue(transform.current.x)),
        Animated.timing(animated.y, toValue(transform.current.y)),
        Animated.timing(animated.scale, toValue(transform.current.scale))
      ]).start();
    };

    const startGesture = (event: GestureResponderEvent) => {
      const spread = readSpread(event);
      isTap.current = spread.count === 1;
      anchor.current = { spread, transform: transform.current };
    };

    const trackGesture = (event: GestureResponderEvent) => {
      const spread = readSpread(event);
      const from = anchor.current;
      if (!from || from.spread.count !== spread.count) {
        isTap.current = false;
        anchor.current = { spread, transform: transform.current };
        return;
      }
      const travelled = Math.hypot(spread.focal.x - from.spread.focal.x, spread.focal.y - from.spread.focal.y);
      if (isTap.current && travelled <= TAP_SLOP) return;
      isTap.current = false;
      moveTo(applyTouches(from.transform, from.spread, spread));
    };

    const endGesture = () => {
      const focal = anchor.current?.spread.focal;
      anchor.current = null;
      if (!isTap.current || !focal) {
        lastTapAt.current = 0;
        return;
      }
      const now = Date.now();
      if (now - lastTapAt.current >= DOUBLE_TAP_MS) {
        lastTapAt.current = now;
        return;
      }
      lastTapAt.current = 0;
      animateTo(toggleZoom(transform.current, focal));
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: startGesture,
      onPanResponderMove: trackGesture,
      onPanResponderRelease: endGesture
    }).panHandlers;
  });

  const resetZoom = () => {
    transform.current = IDENTITY;
    animated.x.setValue(0);
    animated.y.setValue(0);
    animated.scale.setValue(1);
  };

  const onLayout = (event: LayoutChangeEvent) => {
    const { layout } = event.nativeEvent;
    const changed = layout.width !== viewport.current.width || layout.height !== viewport.current.height;
    viewport.current = { width: layout.width, height: layout.height };
    if (changed) resetZoom();
  };

  const onLoad = (event: ImageLoadEvent) => {
    const { source } = event.nativeEvent;
    imageSize.current = { width: source.width, height: source.height };
  };

  const imageTransform = [{ translateX: animated.x }, { translateY: animated.y }, { scale: animated.scale }];

  return { panHandlers, imageTransform, onLayout, onLoad };
};
