import React from 'react';
import { Text, Pressable } from 'react-native';

import styles from './styles';

interface ExitedToggleProps {
  count: number;
  shown: boolean;
  onPress: () => void;
}

const ExitedToggle = ({ count, shown, onPress }: ExitedToggleProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    style={({ pressed }) => [styles.button, pressed && styles.pressed]}
  >
    <Text style={styles.label}>{shown ? `Hide ${count} exited` : `Show ${count} exited`}</Text>
  </Pressable>
);

export default ExitedToggle;
