import type { PickedFile, PickedImage } from '~/domain/interfaces/attachment.interface';

import React from 'react';
import { Text, View, Image, Pressable, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

const thumbUri = (image: PickedImage): string => `data:${image.mime};base64,${image.base64}`;

interface AttachmentStripProps {
  files: PickedFile[];
  images: PickedImage[];
  onRemoveFile: (uri: string) => void;
  onRemoveImage: (uri: string) => void;
}

const AttachmentStrip = ({ images, files, onRemoveImage, onRemoveFile }: AttachmentStripProps) => (
  <ScrollView horizontal style={styles.scroll} contentContainerStyle={styles.strip} keyboardShouldPersistTaps="handled">
    {images.map((image) => (
      <View key={image.uri} style={styles.item}>
        <Image source={{ uri: thumbUri(image) }} style={styles.thumb} />
        <Pressable
          hitSlop={8}
          style={styles.remove}
          accessibilityRole="button"
          accessibilityLabel="Remove photo"
          onPress={() => onRemoveImage(image.uri)}
        >
          <Feather name="x" size={14} color={COLORS.strong} />
        </Pressable>
      </View>
    ))}
    {files.map((file) => (
      <View key={file.uri} style={styles.fileChip}>
        <Feather name="file" size={14} color={COLORS.accent} />
        <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
        <Pressable
          hitSlop={8}
          style={styles.fileRemove}
          accessibilityRole="button"
          accessibilityLabel="Remove file"
          onPress={() => onRemoveFile(file.uri)}
        >
          <Feather name="x" size={12} color={COLORS.dim} />
        </Pressable>
      </View>
    ))}
  </ScrollView>
);

export default AttachmentStrip;
