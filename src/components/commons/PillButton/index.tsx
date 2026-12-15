import type { StyleProp, ViewStyle } from 'react-native';

import React from 'react';
import { Pressable, Text, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

type Variant = 'primary' | 'white' | 'ghost' | 'danger';

interface PillButtonProps {
  label: string;
  style?: StyleProp<ViewStyle>;
  variant?: Variant;
  icon?: React.ComponentProps<typeof Feather>['name'];
  loading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}

const LABEL_STYLE: Record<Variant, object> = {
  primary: styles.primaryLabel,
  white: styles.whiteLabel,
  ghost: styles.ghostLabel,
  danger: styles.dangerLabel
};

const ICON_COLOR: Record<Variant, string> = {
  primary: COLORS.window,
  white: COLORS.window,
  ghost: COLORS.strong,
  danger: COLORS.error
};

const PillButton = ({ label, style, variant = 'ghost', icon, loading = false, disabled = false, onPress }: PillButtonProps) => (
  <Pressable
    accessibilityRole="button"
    disabled={disabled || loading}
    onPress={onPress}
    style={[styles.base, styles[variant], disabled && styles.disabled, style]}
  >
    {loading
      ? <ActivityIndicator size="small" color={ICON_COLOR[variant]} />
      : icon
        ? <Feather name={icon} size={18} color={ICON_COLOR[variant]} />
        : null}
    <Text style={LABEL_STYLE[variant]}>{label}</Text>
  </Pressable>
);

export default PillButton;
