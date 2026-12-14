import type { QueuedMessage } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text } from 'react-native';

import styles from './styles';

interface QueuedMessagesProps {
  queue: QueuedMessage[];
}

const QueuedMessages = ({ queue }: QueuedMessagesProps) => (
  <View style={styles.queue}>
    <Text style={styles.label}>{queue.length === 1 ? 'Queued for after this turn' : `${queue.length} messages queued for after this turn`}</Text>
    {queue.map((item) => (
      <View key={item.id} style={styles.bubble}>
        <Text style={styles.text} numberOfLines={4}>
          {item.text}
        </Text>
      </View>
    ))}
  </View>
);

export default QueuedMessages;
