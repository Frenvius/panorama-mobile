import type { SortMode } from '~/usecase/converter/tile.converter';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface SortModeTabsProps {
  value: SortMode;
  attentionCount?: number;
  onChange: (mode: SortMode) => void;
}

const SortModeTabs = ({ value, attentionCount, onChange }: SortModeTabsProps) => {
  const handleProjects = () => onChange('projects');
  const handleRecent = () => onChange('recent');
  const handleAttention = () => onChange('attention');

  return (
    <View style={styles.container} accessibilityRole="tablist">
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: value === 'projects' }}
        onPress={handleProjects}
        style={[styles.tab, value === 'projects' && styles.tabSelected]}
      >
        <Text style={[styles.label, value === 'projects' && styles.labelSelected]}>Projects</Text>
      </Pressable>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: value === 'recent' }}
        onPress={handleRecent}
        style={[styles.tab, value === 'recent' && styles.tabSelected]}
      >
        <Text style={[styles.label, value === 'recent' && styles.labelSelected]}>Recent</Text>
      </Pressable>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: value === 'attention' }}
        onPress={handleAttention}
        style={[styles.tab, value === 'attention' && styles.tabSelected]}
      >
        <Text style={[styles.label, value === 'attention' && styles.labelSelected]}>
          {'Attention'}
          {attentionCount ? (
            <Text style={{ color: COLORS.warn }}>{` ${attentionCount}`}</Text>
          ) : null}
        </Text>
      </Pressable>
    </View>
  );
};

export default SortModeTabs;
