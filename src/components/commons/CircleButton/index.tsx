import React from 'react';
import { Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface CircleButtonProps {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  size?: number;
  variant?: 'default' | 'white' | 'transparent';
  badgeColor?: string;
  onPress?: () => void;
}

const CircleButton = ({ icon, label, size = 44, variant = 'default', badgeColor, onPress }: CircleButtonProps) => {
  const radius = size / 2;
  const iconColor = variant === 'white' ? COLORS.window : COLORS.text;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.base, styles[variant], { width: size, height: size, borderRadius: radius }]}
    >
      <Feather name={icon} size={22} color={iconColor} />
      {badgeColor && (
        <Pressable
          pointerEvents="none"
          style={[styles.badge, { backgroundColor: badgeColor, borderColor: COLORS.raised }]}
        />
      )}
    </Pressable>
  );
};

export default CircleButton;
