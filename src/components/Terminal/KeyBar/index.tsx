import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, Pressable, ScrollView } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

import { KEYS } from './constants';
import styles from './styles';

interface KeyBarProps {
  onKey: (seq: string) => void;
  modifiers: Record<'ctrl' | 'alt' | 'shift', number>;
  onModifier: (key: 'ctrl' | 'alt' | 'shift') => void;
  onKeyboard: () => void;
  onPaste: () => void;
}

const KeyBar = ({ onKey, modifiers, onModifier, onKeyboard, onPaste }: KeyBarProps) => (
  <ScrollView horizontal style={styles.scroller} keyboardShouldPersistTaps="always" contentContainerStyle={styles.bar}>
    {(['ctrl', 'alt', 'shift'] as const).map((modifier) => {
      const on = modifiers[modifier] > 0;
      const locked = modifiers[modifier] === 2;
      const label = modifier === 'ctrl' ? 'Ctrl' : modifier === 'alt' ? 'Alt' : 'Shift';
      return (
        <Pressable
          key={modifier}
          onPress={() => onModifier(modifier)}
          accessibilityRole="button"
          accessibilityLabel={modifier}
          accessibilityState={{ selected: on }}
          style={[styles.key, on && styles.active]}
        >
          <Text style={on ? styles.activeLabel : styles.label}>{locked ? `${label} ·` : label}</Text>
        </Pressable>
      );
    })}
    <Pressable onPress={onKeyboard} accessibilityRole="button" accessibilityLabel="Toggle keyboard" style={styles.key}>
      <Feather name="edit-3" size={14} color={COLORS.text} />
    </Pressable>
    <Pressable onPress={onPaste} accessibilityRole="button" accessibilityLabel="Paste" style={styles.key}>
      <Text style={styles.label}>Paste</Text>
    </Pressable>
    {KEYS.map((key) => (
      <Pressable key={key.label} onPress={() => onKey(key.seq)} style={({ pressed }) => [styles.key, pressed && styles.pressed]}>
        <Text style={styles.label}>{key.label}</Text>
      </Pressable>
    ))}
  </ScrollView>
);

export default React.memo(KeyBar);
