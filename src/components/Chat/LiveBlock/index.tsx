import type { LiveState } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

import ChatMessage from '~/components/Chat/ChatMessage';
import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface LiveBlockProps {
  live: LiveState;
}

const THINKING_TAIL = 600;

const LiveBlock = ({ live }: LiveBlockProps) => {
  if (live.phase === 'text') return <ChatMessage text={live.text} fromUser={false} />;

  const label = live.phase === 'tool' ? `Preparing ${live.tool ?? 'tool'}` : 'Thinking';
  const thought = live.phase === 'thinking' ? live.text.slice(-THINKING_TAIL).trim() : '';

  return (
    <View style={styles.block}>
      <View style={styles.header}>
        <ActivityIndicator size="small" color={COLORS.dim} />
        <Text style={styles.label}>{label}</Text>
      </View>
      {thought.length > 0 && <Text style={styles.thought}>{thought}</Text>}
    </View>
  );
};

export default LiveBlock;
