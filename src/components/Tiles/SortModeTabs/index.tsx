import type { SortMode } from '~/usecase/converter/tile.converter';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import styles from './styles';

const MODES: { key: SortMode; label: string }[] = [
  { key: 'projects', label: 'Projects' },
  { key: 'recent', label: 'Recent' },
  { key: 'attention', label: 'Attention' }
];

interface SortModeTabsProps {
  value: SortMode;
  onChange: (mode: SortMode) => void;
}

const SortModeTabs = ({ value, onChange }: SortModeTabsProps) => (
  <View style={styles.container}>
    {MODES.map(({ key, label }) => (
      <Pressable key={key} onPress={() => onChange(key)} style={[styles.tab, value === key && styles.tabSelected]}>
        <Text style={[styles.label, value === key && styles.labelSelected]}>{label}</Text>
      </Pressable>
    ))}
  </View>
);

export default SortModeTabs;
