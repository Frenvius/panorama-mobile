import React from 'react';
import { Pressable, Text } from 'react-native';

import styles from './styles';

interface ChipProps {
  label: string;
  selected?: boolean;
  leading?: React.ReactNode;
  onPress?: () => void;
}

const Chip = ({ label, selected = false, leading, onPress }: ChipProps) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={[styles.base, selected && styles.selected]}
  >
    {leading}
    <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
  </Pressable>
);

export default Chip;
