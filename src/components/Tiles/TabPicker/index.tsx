import type { TileTabOption } from '~/usecase/converter/tile.converter';

import React from 'react';
import { Text, Pressable, ScrollView } from 'react-native';

import styles from './styles';

interface TabPickerProps {
  tabs: TileTabOption[];
  value: string | null;
  onChange: (key: string | null) => void;
}

interface TabChipProps {
  label: string;
  count?: number;
  selected: boolean;
  onPress: () => void;
}

const TabChip = ({ label, count, selected, onPress }: TabChipProps) => (
  <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipSelected]}>
    <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
      {label}
    </Text>
    {count != null && <Text style={[styles.count, selected && styles.countSelected]}>{count}</Text>}
  </Pressable>
);

const TabPicker = ({ tabs, value, onChange }: TabPickerProps) => {
  if (tabs.length < 2) return null;

  return (
    <ScrollView
      horizontal
      style={styles.scroll}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <TabChip label="All" selected={value === null} onPress={() => onChange(null)} />
      {tabs.map((tab) => (
        <TabChip
          key={tab.key}
          label={tab.label}
          count={tab.count}
          selected={value === tab.key}
          onPress={() => onChange(tab.key)}
        />
      ))}
    </ScrollView>
  );
};

export default TabPicker;
