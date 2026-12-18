import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Text } from 'react-native';

import ImageViewer from '~/components/Chat/ImageViewer';
import { useOpenSentFile } from '~/usecase/hooks/useOpenSentFile';

import styles from './styles';

interface MarkdownFileLinkProps {
  file: SentFile;
  children: React.ReactNode;
}

const MarkdownFileLink = ({ file, children }: MarkdownFileLinkProps) => {
  const { open, busy, failed, viewerUri, closeViewer } = useOpenSentFile(file);

  const press = () => {
    if (!busy) void open();
  };

  return (
    <Text style={[styles.link, failed && styles.failed]} onPress={press} accessibilityRole="link">
      {children}
      {busy ? ' ...' : null}
      {!busy && failed ? ' (failed)' : null}
      {viewerUri ? <ImageViewer uri={viewerUri} visible onClose={closeViewer} /> : null}
    </Text>
  );
};

export default MarkdownFileLink;
