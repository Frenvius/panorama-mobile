import type { FileEntry } from '~/domain/interfaces/file.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import { formatSize } from '~/usecase/converter/file.converter';

import styles from './styles';

interface FileEntryRowProps {
  entry: FileEntry;
  onOpen: (entry: FileEntry) => void;
  onActions: (entry: FileEntry) => void;
}

const FileEntryRow = ({ entry, onOpen, onActions }: FileEntryRowProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityActions={[{ name: 'longpress', label: 'File actions' }]}
    onAccessibilityAction={() => onActions(entry)}
    onLongPress={() => onActions(entry)}
    onPress={() => onOpen(entry)}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <Feather
      name={entry.dir ? 'folder' : 'file-text'}
      size={20}
      color={entry.dir ? COLORS.busyText : COLORS.dim}
    />
    <Text style={styles.name} numberOfLines={1}>
      {entry.name}
    </Text>
    {entry.size !== null && !entry.dir && (
      <Text style={styles.meta}>{formatSize(entry.size)}</Text>
    )}
    {entry.dir && (
      <Feather name="chevron-right" size={16} color={COLORS.dim} />
    )}
  </Pressable>
);

export default React.memo(FileEntryRow);
