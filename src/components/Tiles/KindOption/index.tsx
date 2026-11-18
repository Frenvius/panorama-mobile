import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface KindOptionProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon: React.ComponentProps<typeof Feather>['name'];
}

const KindOption = ({ label, icon, selected, onPress }: KindOptionProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="radio"
    accessibilityState={{ selected }}
    style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.pressed]}
  >
    <Feather name={icon} size={14} color={selected ? COLORS.accent : COLORS.dim} />
    <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
  </Pressable>
);

export default KindOption;
