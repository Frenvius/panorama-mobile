import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, Pressable, ActivityIndicator } from 'react-native';

import { COLORS, agentLabel } from '~/usecase/util/constants';

import styles from './styles';

interface LatestPillProps {
  agent?: string | null;
  busy: boolean;
  waiting: boolean;
  onPress: () => void;
}

const pillLabel = ({ agent, busy, waiting }: Omit<LatestPillProps, 'onPress'>) => {
  if (waiting) return `${agentLabel(agent)} needs you`;
  if (busy) return `${agentLabel(agent)} is working`;
  return 'New reply';
};

const LatestPill = ({ agent, busy, waiting, onPress }: LatestPillProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLiveRegion="polite"
    style={({ pressed }) => [styles.pill, waiting && styles.waiting, pressed && styles.pressed]}
  >
    {busy && !waiting ? <ActivityIndicator size="small" color={COLORS.accent} /> : <Feather name="arrow-down" size={16} color={waiting ? COLORS.warn : COLORS.accent} />}
    <Text style={[styles.label, waiting && styles.waitingLabel]}>{pillLabel({ agent, busy, waiting })}</Text>
  </Pressable>
);

export default LatestPill;
