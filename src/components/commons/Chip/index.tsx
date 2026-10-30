import React from 'react';
import { Text, Pressable } from 'react-native';

import styles from './styles';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

const Chip = ({ label, selected, onPress }: ChipProps) => (
  <Pressable onPress={onPress} style={[styles.chip, selected && styles.selected]}>
    <Text style={[styles.label, selected && styles.selectedLabel]} numberOfLines={1} ellipsizeMode="head">
      {label}
    </Text>
  </Pressable>
);

export default Chip;
