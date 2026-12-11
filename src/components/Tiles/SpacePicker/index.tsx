import type { TileSpaceOption } from '~/usecase/converter/tile.converter';

import React from 'react';
import { Text, Pressable, ScrollView } from 'react-native';

import styles from './styles';

interface SpacePickerProps {
  spaces: TileSpaceOption[];
  value: string | null;
  onChange: (key: string | null) => void;
}

interface SpaceChipProps {
  label: string;
  count?: number;
  selected: boolean;
  onPress: () => void;
}

const SpaceChip = ({ label, count, selected, onPress }: SpaceChipProps) => (
  <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
    <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
      {label}
    </Text>
    {count != null && <Text style={[styles.count, selected && styles.countSelected]}>{count}</Text>}
  </Pressable>
);

const SpacePicker = ({ spaces, value, onChange }: SpacePickerProps) => {
  if (spaces.length < 2) return null;

  return (
    <ScrollView
      horizontal
      style={styles.scroll}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <SpaceChip label="All" selected={value === null} onPress={() => onChange(null)} />
      {spaces.map((space) => (
        <SpaceChip
          key={space.key}
          label={space.label}
          count={space.count}
          selected={value === space.key}
          onPress={() => onChange(space.key)}
        />
      ))}
    </ScrollView>
  );
};

export default SpacePicker;
