import React from 'react';
import { View, Text } from 'react-native';

import styles from './styles';

type BadgeTone = 'wait' | 'busy' | 'muted';

interface BadgeProps {
  tone: BadgeTone;
  label: string;
}

const Badge = ({ tone, label }: BadgeProps) => (
  <View style={[styles.base, styles[tone]]}>
    <Text style={[styles.label, styles[`${tone}Label`]]}>{label}</Text>
  </View>
);

export default Badge;
