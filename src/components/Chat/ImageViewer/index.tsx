import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Modal, Animated, Pressable, PanResponder } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import styles from './styles';

const CLOSE_COLOR = '#fff';
const DOUBLE_TAP_MS = 300;
const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;
const MOVE_THRESHOLD = 5;

interface ImageViewerProps {
  uri: string;
  visible: boolean;
  onClose: () => void;
}

const ImageViewer = ({ uri, visible, onClose }: ImageViewerProps) => {
  const insets = useSafeAreaInsets();
  const scale = React.useRef(new Animated.Value(1)).current;
  const translateX = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(0)).current;

  const scaleRef = React.useRef(1);
  const txRef = React.useRef(0);
  const tyRef = React.useRef(0);
  const initDistRef = React.useRef<number | null>(null);
  const initScaleRef = React.useRef(1);
  const isPinchingRef = React.useRef(false);
  const lastTapRef = React.useRef(0);

  React.useEffect(() => {
    if (visible) return;
    scale.setValue(1);
    translateX.setValue(0);
    translateY.setValue(0);
    scaleRef.current = 1;
    txRef.current = 0;
    tyRef.current = 0;
  }, [visible, scale, translateX, translateY]);

  const pinchDist = (touches: { pageX: number; pageY: number }[]) => {
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const springReset = (toScale: number) => {
    scaleRef.current = toScale;
    txRef.current = 0;
    tyRef.current = 0;
    Animated.parallel([
      Animated.spring(scale, { toValue: toScale, useNativeDriver: true }),
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true })
    ]).start();
  };

  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const touches = Array.from(evt.nativeEvent.touches);
        if (touches.length === 2) {
          isPinchingRef.current = true;
          initDistRef.current = pinchDist(touches);
          initScaleRef.current = scaleRef.current;
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = Array.from(evt.nativeEvent.touches);
        if (touches.length >= 2) {
          if (initDistRef.current === null) {
            isPinchingRef.current = true;
            initDistRef.current = pinchDist(touches);
            initScaleRef.current = scaleRef.current;
          } else {
            const d = pinchDist(touches);
            const next = Math.min(MAX_SCALE, Math.max(1, initScaleRef.current * (d / initDistRef.current)));
            scaleRef.current = next;
            scale.setValue(next);
            if (next <= 1) {
              txRef.current = 0;
              tyRef.current = 0;
              translateX.setValue(0);
              translateY.setValue(0);
            }
          }
        } else if (scaleRef.current > 1) {
          translateX.setValue(txRef.current + gestureState.dx);
          translateY.setValue(tyRef.current + gestureState.dy);
        }
      },
      onPanResponderRelease: (_evt, gestureState) => {
        initDistRef.current = null;
        if (isPinchingRef.current) {
          isPinchingRef.current = false;
          return;
        }
        const moved = Math.abs(gestureState.dx) > MOVE_THRESHOLD || Math.abs(gestureState.dy) > MOVE_THRESHOLD;
        if (!moved) {
          const now = Date.now();
          if (now - lastTapRef.current < DOUBLE_TAP_MS) {
            lastTapRef.current = 0;
            springReset(scaleRef.current > 1 ? 1 : DOUBLE_TAP_SCALE);
            return;
          }
          lastTapRef.current = now;
        }
        if (scaleRef.current > 1) {
          txRef.current += gestureState.dx;
          tyRef.current += gestureState.dy;
        }
      }
    })
  ).current;

  return (
    <Modal visible={visible} transparent={false} statusBarTranslucent animationType="fade" onRequestClose={onClose}>
      <View style={styles.container}>
        <Animated.Image
          source={{ uri }}
          resizeMode="contain"
          style={[styles.image, { transform: [{ translateX }, { translateY }, { scale }] }]}
          {...panResponder.panHandlers}
        />
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close image"
          style={[styles.closeButton, { top: 16 + insets.top }]}
        >
          <Feather name="x" size={20} color={CLOSE_COLOR} />
        </Pressable>
      </View>
    </Modal>
  );
};

export default ImageViewer;
