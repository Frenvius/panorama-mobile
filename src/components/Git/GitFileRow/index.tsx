import type { GitFile } from '~/domain/interfaces/git.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { splitPath, statusColor } from '~/usecase/converter/git.converter';

import styles from './styles';

interface GitFileRowProps {
  file: GitFile;
  action?: React.ReactNode;
  last?: boolean;
  onOpen: (file: GitFile) => void;
}

const GitFileRow = ({ file, action, last = false, onOpen }: GitFileRowProps) => {
  const { name, dir } = splitPath(file.path);
  const handleOpen = () => onOpen(file);

  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <Text style={[styles.status, { color: statusColor(file.status) }]}>{file.status}</Text>
      <Pressable accessibilityRole="button" onPress={handleOpen} style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        {dir.length > 0 && (
          <Text style={styles.dir} numberOfLines={1} ellipsizeMode="head">
            {dir}
          </Text>
        )}
      </Pressable>
      {action ?? null}
    </View>
  );
};

export default React.memo(GitFileRow);
