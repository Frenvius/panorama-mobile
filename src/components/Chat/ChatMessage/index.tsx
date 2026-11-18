import React from 'react';
import { View, Text } from 'react-native';

import Markdown from '~/components/Chat/Markdown';

import styles from './styles';

interface ChatMessageProps {
  text: string;
  fromUser: boolean;
}

const ChatMessage = ({ text, fromUser }: ChatMessageProps) => {
  if (!fromUser) return <Markdown text={text} />;

  return (
    <View style={styles.user}>
      <Text selectable style={styles.prose}>
        {text}
      </Text>
    </View>
  );
};

export default React.memo(ChatMessage);
