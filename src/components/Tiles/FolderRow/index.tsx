import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import { folderLabel } from '~/usecase/converter/tile.converter';

import styles from './styles';

interface FolderRowProps {
  path: string;
  selected: boolean;
  onSelect: (path: string) => void;
}

const FolderRow = ({ path, selected, onSelect }: FolderRowProps) => {
  const { name, parent } = folderLabel(path);

  return (
    <Pressable
      onPress={() => onSelect(path)}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.row, selected && styles.selected, pressed && styles.pressed]}
    >
      <Feather name="folder" size={16} color={selected ? COLORS.accent : COLORS.dim} />
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        {parent && (
          <Text style={styles.parent} numberOfLines={1} ellipsizeMode="head">
            {parent}
          </Text>
        )}
      </View>
      {selected && <Feather name="check" size={16} color={COLORS.accent} />}
    </Pressable>
  );
};

export default FolderRow;
