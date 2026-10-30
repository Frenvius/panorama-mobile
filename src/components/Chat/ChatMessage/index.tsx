import React from 'react';
import { View, Text } from 'react-native';

import { splitCodeBlocks } from '~/usecase/converter/chat.converter';

import styles from './styles';

interface ChatMessageProps {
  text: string;
  fromUser: boolean;
}

const ChatMessage = ({ text, fromUser }: ChatMessageProps) => {
  const blocks = React.useMemo(() => splitCodeBlocks(text), [text]);

  return (
    <View style={[styles.message, fromUser ? styles.user : styles.assistant]}>
      {blocks.map((block, i) =>
        block.code ? (
          <Text key={i} selectable style={styles.code}>
            {block.text}
          </Text>
        ) : (
          <Text key={i} selectable style={styles.prose}>
            {block.text}
          </Text>
        )
      )}
    </View>
  );
};

export default React.memo(ChatMessage);
