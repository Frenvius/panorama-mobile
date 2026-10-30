import type { PickedImage } from '~/domain/interfaces/attachment.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Image, Pressable, ScrollView } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface AttachmentStripProps {
  images: PickedImage[];
  onRemove: (uri: string) => void;
}

const AttachmentStrip = ({ images, onRemove }: AttachmentStripProps) => (
  <ScrollView horizontal contentContainerStyle={styles.strip} keyboardShouldPersistTaps="handled">
    {images.map((image) => (
      <View key={image.uri} style={styles.item}>
        <Image source={{ uri: image.uri }} style={styles.thumb} />
        <Pressable
          hitSlop={8}
          style={styles.remove}
          accessibilityRole="button"
          accessibilityLabel="Remove photo"
          onPress={() => onRemove(image.uri)}
        >
          <Feather name="x" size={14} color={COLORS.strong} />
        </Pressable>
      </View>
    ))}
  </ScrollView>
);

export default AttachmentStrip;
