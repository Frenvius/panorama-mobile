import type { GestureResponderEvent } from 'react-native';
import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import Markdown from '~/components/Chat/Markdown';
import CopyFeedback from '~/components/commons/CopyFeedback';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { useCopyText } from '~/usecase/hooks/useCopyText';

import styles from './styles';

const DOUBLE_TAP_MS = 300;

interface ChatMessageProps {
  text: string;
  fromUser: boolean;
  files?: SentFile[];
}

const ChatMessage = ({ text, fromUser, files }: ChatMessageProps) => {
  const { prefs } = usePrefs();
  const [selecting, setSelecting] = React.useState(false);
  const { copied, copy } = useCopyText();
  const lastTapAt = React.useRef(0);
  const showActions = () => Alert.alert('Message', undefined, [
    { text: 'Copy message', onPress: () => void copy(text) },
    { text: 'Open full text', onPress: () => setSelecting(true) },
    { text: 'Cancel', style: 'cancel' }
  ]);

  const handleTouchEnd = (event: GestureResponderEvent) => {
    const now = event.nativeEvent.timestamp;
    if (now - lastTapAt.current < DOUBLE_TAP_MS) {
      lastTapAt.current = 0;
      showActions();
      return;
    }
    lastTapAt.current = now;
  };

  return (
    <View>
      <View onTouchEnd={handleTouchEnd} accessible accessibilityLabel="Message actions" onAccessibilityTap={showActions}>
        {fromUser ? (
          <View style={styles.user}>
            <Text selectable style={[styles.prose, styles.userProse, { fontSize: prefs.chatFontSize, lineHeight: prefs.chatFontSize * 20 / 15 }]}>{text}</Text>
          </View>
        ) : <Markdown text={text} files={files} />}
      </View>
      <CopyFeedback visible={copied} />
      <Modal visible={selecting} animationType="slide" onRequestClose={() => setSelecting(false)}>
        <View style={styles.modal}>
          <Pressable onPress={() => setSelecting(false)} accessibilityRole="button"><Text style={styles.close}>Done</Text></Pressable>
          <ScrollView><Text selectable style={[styles.prose, { fontSize: prefs.chatFontSize, lineHeight: prefs.chatFontSize * 22 / 15 }]}>{text}</Text></ScrollView>
        </View>
      </Modal>
    </View>
  );
};

export default React.memo(ChatMessage);
