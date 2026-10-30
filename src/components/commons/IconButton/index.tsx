import React from 'react';
import { Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

export type IconName = React.ComponentProps<typeof Feather>['name'];

interface IconButtonProps {
  icon: IconName;
  label: string;
  active?: boolean;
  onPress: () => void;
}

const IconButton = ({ icon, label, active, onPress }: IconButtonProps) => (
  <Pressable
    hitSlop={8}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={({ pressed }) => [styles.button, active && styles.active, pressed && styles.pressed]}
  >
    <Feather name={icon} size={20} color={active ? COLORS.strong : COLORS.accent} />
  </Pressable>
);

export default IconButton;
