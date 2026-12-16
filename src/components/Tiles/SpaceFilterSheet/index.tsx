import type { TileSpaceOption } from '~/usecase/converter/tile.converter';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import BottomSheet from '~/components/commons/BottomSheet';

import styles from './styles';

interface SpaceFilterSheetProps {
  visible: boolean;
  value: string | null;
  onClose: () => void;
  spaces: TileSpaceOption[];
  onChange: (key: string | null) => void;
}

interface SpaceOptionProps {
  label: string;
  count: number;
  selected: boolean;
  onPress: () => void;
}

const SpaceOption = ({ label, count, selected, onPress }: SpaceOptionProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="radio"
    accessibilityState={{ selected }}
    style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.pressed]}
  >
    <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
      {label}
    </Text>
    <Text style={styles.count}>{count}</Text>
    <Feather name="check" size={18} color={selected ? COLORS.accent : 'transparent'} />
  </Pressable>
);

const SpaceFilterSheet = ({ visible, value, spaces, onClose, onChange }: SpaceFilterSheetProps) => {
  const total = spaces.reduce((sum, space) => sum + space.count, 0);

  const choose = (key: string | null) => {
    onChange(key);
    onClose();
  };

  return (
    <BottomSheet visible={visible} title="Space" onClose={onClose}>
      <SpaceOption label="All" count={total} selected={value === null} onPress={() => choose(null)} />
      {spaces.map((space) => (
        <SpaceOption
          key={space.key}
          label={space.label}
          count={space.count}
          selected={value === space.key}
          onPress={() => choose(space.key)}
        />
      ))}
    </BottomSheet>
  );
};

export default SpaceFilterSheet;
