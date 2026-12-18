import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import ChatImage from '~/components/Chat/ChatImage';
import ImageViewer from '~/components/Chat/ImageViewer';
import { useOpenSentFile } from '~/usecase/hooks/useOpenSentFile';
import { useChatImageLoader } from '~/usecase/context/ChatImageContext';

import styles, { PREVIEW_SIZE } from './styles';

interface SentFileRowProps {
  file: SentFile;
  scale: number;
}

const SentFileRow = ({ file, scale }: SentFileRowProps) => {
  const loadImage = useChatImageLoader();
  const { open, busy, failed, viewerUri, closeViewer } = useOpenSentFile(file);

  const showPreview = file.image && loadImage !== null;

  return (
    <View style={styles.row}>
      <Pressable
        onPress={open}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={`Open ${file.name}`}
        style={[styles.chip, failed && styles.chipError]}
      >
        <Feather name={file.image ? 'image' : 'file-text'} size={16 * scale} color={failed ? COLORS.error : COLORS.dim} />
        <Text style={[styles.name, { fontSize: 13 * scale }]} numberOfLines={1} ellipsizeMode="middle">
          {file.name}
        </Text>
        {busy ? <ActivityIndicator size="small" color={COLORS.dim} /> : null}
        {!busy && failed ? <Text style={[styles.failed, { fontSize: 11 * scale }]}>Failed</Text> : null}
        {!busy && !failed ? <Feather name="chevron-right" size={16 * scale} color={COLORS.dim} /> : null}
      </Pressable>
      {showPreview ? (
        <View style={styles.preview}>
          <ChatImage imageRef={file.ref} fromUser={false} squareSize={PREVIEW_SIZE} />
        </View>
      ) : null}
      {viewerUri ? <ImageViewer uri={viewerUri} visible onClose={closeViewer} /> : null}
    </View>
  );
};

export default SentFileRow;
