import React from 'react';
import { Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface CollapseAllButtonProps {
  allCollapsed: boolean;
  onPress: () => void;
}

const CollapseAllButton = ({ allCollapsed, onPress }: CollapseAllButtonProps) => (
  <Pressable
    hitSlop={8}
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.button, pressed && styles.pressed]}
  >
    <Feather name={allCollapsed ? 'chevrons-down' : 'chevrons-up'} size={13} color={COLORS.dim} />
    <Text style={styles.label}>{allCollapsed ? 'Expand all' : 'Collapse all'}</Text>
  </Pressable>
);

export default CollapseAllButton;
