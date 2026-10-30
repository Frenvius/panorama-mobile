import React from 'react';
import { Text, Pressable, ScrollView } from 'react-native';

import { KEYS } from './constants';
import styles from './styles';

interface KeyBarProps {
  onKey: (seq: string) => void;
}

const KeyBar = ({ onKey }: KeyBarProps) => (
  <ScrollView horizontal style={styles.scroller} keyboardShouldPersistTaps="always" contentContainerStyle={styles.bar}>
    {KEYS.map((key) => (
      <Pressable key={key.label} onPress={() => onKey(key.seq)} style={({ pressed }) => [styles.key, pressed && styles.pressed]}>
        <Text style={styles.label}>{key.label}</Text>
      </Pressable>
    ))}
  </ScrollView>
);

export default React.memo(KeyBar);
