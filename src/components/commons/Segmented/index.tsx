import React from 'react';
import { View, Text, Pressable } from 'react-native';

import styles from './styles';

interface SegmentedOption {
  value: string;
  label: string;
}

interface SegmentedProps {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
}

const Segmented = ({ options, value, onChange }: SegmentedProps) => (
  <View style={styles.container}>
    {options.map((opt) => {
      const active = opt.value === value;
      const handlePress = () => onChange(opt.value);
      return (
        <Pressable
          key={opt.value}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          onPress={handlePress}
          style={[styles.option, active && styles.optionActive]}
        >
          <Text style={[styles.label, active && styles.labelActive]}>{opt.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

export default Segmented;
