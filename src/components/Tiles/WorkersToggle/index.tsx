import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface WorkersToggleProps {
  expanded: boolean;
  runningCount: number;
  showFinished: boolean;
  onToggleExpand: () => void;
  onToggleShowFinished: () => void;
}

const WorkersToggle = ({ expanded, runningCount, showFinished, onToggleExpand, onToggleShowFinished }: WorkersToggleProps) => {
  const countLabel = runningCount === 1 ? '1 running' : `${runningCount} running`;
  const toggleFinishedLabel = showFinished ? 'Hide finished' : 'Show finished';

  return (
    <View style={styles.container}>
      <Pressable onPress={onToggleExpand} style={styles.row}>
        <Text style={styles.title}>Workers</Text>
        <Text style={styles.count}>{countLabel}</Text>
        <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.dim} />
      </Pressable>
      {expanded && (
        <Pressable onPress={onToggleShowFinished} style={styles.showFinishedRow}>
          <Text style={[styles.showFinishedText, showFinished && styles.showFinishedActive]}>{toggleFinishedLabel}</Text>
        </Pressable>
      )}
    </View>
  );
};

export default WorkersToggle;
