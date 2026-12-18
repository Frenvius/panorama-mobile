import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text } from 'react-native';

import SentFileRow from '~/components/Chat/SentFiles/SentFileRow';

import styles from './styles';

interface SentFilesProps {
  files: SentFile[];
  summary: string;
  scale: number;
}

const COUNT_SUMMARY = /^\d+ files?$/;

const SentFiles = ({ files, summary, scale }: SentFilesProps) => {
  const isCaption = summary.length > 0 && !COUNT_SUMMARY.test(summary) && !files.some((file) => file.name === summary);

  return (
    <View style={styles.files}>
      {isCaption ? <Text style={[styles.caption, { fontSize: 14 * scale, lineHeight: 20 * scale }]}>{summary}</Text> : null}
      {files.map((file) => (
        <SentFileRow key={file.ref} file={file} scale={scale} />
      ))}
    </View>
  );
};

export default SentFiles;
