import React from 'react';
import { Text, View, Pressable } from 'react-native';

import AgentLogo from '~/components/commons/AgentLogo';

import styles from './styles';

interface KindOptionProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  agent: string | null;
}

const KindOption = ({ label, agent, selected, onPress }: KindOptionProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="radio"
    accessibilityState={{ selected }}
    style={({ pressed }) => [styles.option, selected && styles.selected, pressed && styles.pressed]}
  >
    {agent ? (
      <AgentLogo agent={agent} size={32} />
    ) : (
      <View style={styles.swatch}>
        <Text style={styles.swatchText}>$_</Text>
      </View>
    )}
    <Text style={[styles.label, selected && styles.selectedLabel]} numberOfLines={2}>{label}</Text>
  </Pressable>
);

export default KindOption;
