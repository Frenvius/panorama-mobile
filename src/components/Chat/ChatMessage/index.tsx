import React from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import Markdown from '~/components/Chat/Markdown';
import CopyFeedback from '~/components/commons/CopyFeedback';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { useCopyText } from '~/usecase/hooks/useCopyText';

import styles from './styles';

interface ChatMessageProps {
  text: string;
  fromUser: boolean;
}

const ChatMessage = ({ text, fromUser }: ChatMessageProps) => {
  const { prefs } = usePrefs();
  const [selecting, setSelecting] = React.useState(false);
  const { copied, copy } = useCopyText();
  const showActions = () => Alert.alert('Message', undefined, [
    { text: 'Copy message', onPress: () => void copy(text) },
    { text: 'Select text', onPress: () => setSelecting(true) },
    { text: 'Cancel', style: 'cancel' }
  ]);

  return (
    <View>
      <Pressable onLongPress={showActions} accessibilityLabel="Message actions" accessibilityRole="button" onAccessibilityTap={showActions}>
        {fromUser ? <View style={styles.user}><Text selectable style={[styles.prose, { fontSize: prefs.chatFontSize, lineHeight: prefs.chatFontSize * 22 / 15 }]}>{text}</Text></View> : <Markdown text={text} />}
      </Pressable>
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
