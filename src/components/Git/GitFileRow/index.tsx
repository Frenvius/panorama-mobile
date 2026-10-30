import type { GitFile } from '~/domain/interfaces/git.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { splitPath, statusColor } from '~/usecase/converter/git.converter';

import styles from './styles';

interface GitFileRowProps {
  file: GitFile;
  onOpen: (file: GitFile) => void;
}

const GitFileRow = ({ file, onOpen }: GitFileRowProps) => {
  const { name, dir } = splitPath(file.path);

  return (
    <Pressable onPress={() => onOpen(file)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Text style={[styles.status, { color: statusColor(file.status) }]}>{file.status}</Text>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        {dir.length > 0 && (
          <Text style={styles.dir} numberOfLines={1} ellipsizeMode="head">
            {dir}
          </Text>
        )}
      </View>
    </Pressable>
  );
};

export default React.memo(GitFileRow);
