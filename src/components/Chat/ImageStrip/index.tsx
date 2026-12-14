import React from 'react';
import { ScrollView } from 'react-native';

import ChatImage from '~/components/Chat/ChatImage';

import styles, { THUMB_SIZE } from './styles';

interface ImageStripProps {
  refs: string[];
  fromUser: boolean;
}

const ImageStrip = ({ refs, fromUser }: ImageStripProps) => (
  <ScrollView
    horizontal
    style={styles.raised}
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={[styles.strip, fromUser && styles.fromUser]}
  >
    {refs.map((ref) => (
      <ChatImage key={ref} imageRef={ref} fromUser={fromUser} squareSize={THUMB_SIZE} />
    ))}
  </ScrollView>
);

export default ImageStrip;
