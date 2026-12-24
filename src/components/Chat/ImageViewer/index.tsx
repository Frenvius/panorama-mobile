import type { GestureResponderEvent } from 'react-native';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Modal, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ZoomableImage from '~/components/Chat/ImageViewer/ZoomableImage';

import styles from './styles';

const CLOSE_COLOR = '#fff';

interface ImageViewerProps {
  uri: string;
  visible: boolean;
  onClose: () => void;
}

// Modal touches bubble through the React tree, where the chat message opens its menu on a double tap.
const keepTouchInViewer = (event: GestureResponderEvent) => event.stopPropagation();

const ImageViewer = ({ uri, visible, onClose }: ImageViewerProps) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent={false} statusBarTranslucent animationType="fade" onRequestClose={onClose}>
      <View style={styles.container} onTouchEnd={keepTouchInViewer}>
        <ZoomableImage uri={uri} />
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
