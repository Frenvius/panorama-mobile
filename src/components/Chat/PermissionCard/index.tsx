import type { PermissionPrompt } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { AGENT_KEYS } from '~/usecase/util/constants';

import styles from './styles';

interface PermissionCardProps {
  prompt: PermissionPrompt;
  onKey: (seq: string) => void;
  onOpenTerminal: () => void;
}

const PermissionCard = ({ prompt, onKey, onOpenTerminal }: PermissionCardProps) => {
  const [answered, setAnswered] = React.useState(false);

  const answer = (seq: string) => {
    setAnswered(true);
    onKey(seq);
  };

  const allow = () => answer(AGENT_KEYS.allow);
  const deny = () => answer(AGENT_KEYS.deny);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Claude wants to use {prompt.tool}</Text>
      {prompt.summary.length > 0 && (
        <Text selectable style={styles.summary}>
          {prompt.summary}
        </Text>
      )}
      <View style={styles.actions}>
        <Pressable onPress={allow} disabled={answered} style={[styles.button, styles.allow, answered && styles.disabled]}>
          <Text style={styles.allowLabel}>Allow</Text>
        </Pressable>
        <Pressable onPress={deny} disabled={answered} style={[styles.button, answered && styles.disabled]}>
          <Text style={styles.label}>Deny</Text>
        </Pressable>
        <Pressable onPress={onOpenTerminal} style={styles.button}>
          <Text style={styles.label}>Terminal</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default PermissionCard;
