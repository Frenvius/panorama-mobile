import React from 'react';
import { View, Text } from 'react-native';

import styles from './styles';

interface ChatNoticeProps {
  text: string;
}

const ChatNotice = ({ text }: ChatNoticeProps) => (
  <View style={styles.row} accessibilityRole="text">
    <View style={styles.rule} />
    <Text style={styles.label}>{text}</Text>
    <View style={styles.rule} />
  </View>
);

export default ChatNotice;
