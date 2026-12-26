import type { GestureResponderEvent } from 'react-native';
import type { VerticalFrame } from '~/usecase/util/menuPlacement';
import type { SentFile, SentMessage } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import Markdown from '~/components/Chat/Markdown';
import CopyFeedback from '~/components/commons/CopyFeedback';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { useCopyText } from '~/usecase/hooks/useCopyText';
import { useLongPress } from '~/usecase/hooks/useLongPress';

import styles from './styles';

const DOUBLE_TAP_MS = 300;
const MENU_ACTIONS = [{ name: 'longpress', label: 'Open message menu' }];

interface ChatMessageProps {
  id?: string;
  text: string;
  fromUser: boolean;
  files?: SentFile[];
  onOpenMenu?: (message: SentMessage, frame: VerticalFrame) => void;
}

const ChatMessage = ({ id, text, fromUser, files, onOpenMenu }: ChatMessageProps) => {
  const { prefs } = usePrefs();
  const [selecting, setSelecting] = React.useState(false);
  const { copied, copy } = useCopyText();
  const lastTapAt = React.useRef(0);
  const bubbleRef = React.useRef<React.ComponentRef<typeof View>>(null);
  const hasMenu = Boolean(fromUser && id && onOpenMenu);

  const openMenu = () => {
    if (!id || !onOpenMenu) return;
    bubbleRef.current?.measureInWindow((_x, top, _width, height) => onOpenMenu({ id, text }, { top, height }));
  };

  const longPress = useLongPress(hasMenu ? openMenu : undefined);

  const showActions = () => Alert.alert('Message', undefined, [
    { text: 'Copy message', onPress: () => void copy(text) },
    { text: 'Open full text', onPress: () => setSelecting(true) },
    { text: 'Cancel', style: 'cancel' }
  ]);

  const handleTouchEnd = (event: GestureResponderEvent) => {
    longPress.cancel();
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
      <View
        accessible
        onTouchEnd={handleTouchEnd}
        onTouchMove={longPress.track}
        onTouchStart={longPress.begin}
        onTouchCancel={longPress.cancel}
        onAccessibilityTap={showActions}
        onAccessibilityAction={openMenu}
        accessibilityLabel="Message actions"
        accessibilityActions={hasMenu ? MENU_ACTIONS : undefined}
      >
        {fromUser ? (
          <View ref={bubbleRef} collapsable={false} style={styles.user}>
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
