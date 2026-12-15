import React from 'react';
import { Text, View, Pressable } from 'react-native';

import styles from './styles';

interface KindOptionProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  swatchColor: string;
  swatchText?: string;
}

const KindOption = ({ label, swatchColor, swatchText, selected, onPress }: KindOptionProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="radio"
    accessibilityState={{ selected }}
    style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.pressed]}
  >
    <View style={[styles.swatch, { backgroundColor: swatchColor }]}>
      {swatchText ? <Text style={styles.swatchText}>{swatchText}</Text> : null}
    </View>
    <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
  </Pressable>
);

export default KindOption;
