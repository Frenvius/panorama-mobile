import type { ConversationEntry } from '~/domain/interfaces/conversation.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, View, Modal, Animated, Pressable, ScrollView, ActivityIndicator } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import ScalePress from '~/components/commons/ScalePress';
import { relativeTimeAgo } from '~/usecase/converter/conversation.converter';

import styles from './styles';

interface ConversationSheetProps {
  visible: boolean;
  loading: boolean;
  onClose: () => void;
  error: string | null;
  onRefresh?: () => void;
  onPick: (id: string) => void;
  entries: ConversationEntry[];
}

const HIDDEN_OFFSET = 400;
const EXIT_MS = 180;

const ConversationSheet = ({
  error,
  onPick,
  entries,
  loading,
  onClose,
  visible,
  onRefresh
}: ConversationSheetProps) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = React.useState(visible);
  const [now, setNow] = React.useState(() => Date.now());
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!visible) return;
    setNow(Date.now());
    setMounted(true);
    Animated.spring(progress, { toValue: 1, speed: 16, bounciness: 4, useNativeDriver: true }).start();
  }, [visible, progress]);

  const dismiss = (after?: () => void) => {
    Animated.timing(progress, { toValue: 0, duration: EXIT_MS, useNativeDriver: true }).start(() => {
      setMounted(false);
      onClose();
      after?.();
    });
  };

  const close = () => dismiss();
  const pick = (id: string) => dismiss(() => onPick(id));
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [HIDDEN_OFFSET, 0] });

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable style={styles.fill} onPress={close} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + 16, transform: [{ translateY }] }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <ScalePress label="Close" onPress={close} style={styles.headerButton}>
              <Feather name="x" size={20} color={COLORS.text} />
            </ScalePress>
            <Text style={styles.title}>Conversations</Text>
            {onRefresh ? (
              <ScalePress label="Refresh conversations" onPress={onRefresh} style={styles.headerButton} disabled={loading}>
                <Feather name="rotate-cw" size={18} color={loading ? COLORS.faint : COLORS.text} />
              </ScalePress>
            ) : (
              <View style={styles.headerSpacer} />
            )}
          </View>
          {loading && entries.length === 0 ? (
            <ActivityIndicator style={styles.spinner} color={COLORS.accent} accessibilityLabel="Loading conversations" />
          ) : error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : entries.length === 0 ? (
            <Text style={styles.emptyText}>No past conversations in this folder</Text>
          ) : (
            <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
              {entries.map((entry) => {
                const label = entry.title.trim() || 'Untitled conversation';
                const time = relativeTimeAgo(entry.updatedAt, now);
                return (
                  <Pressable
                    key={entry.id}
                    accessibilityRole="button"
                    onPress={() => pick(entry.id)}
                    accessibilityLabel={time ? `${label}, ${time}` : label}
                    style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                  >
                    <Text style={styles.rowTitle} numberOfLines={1} ellipsizeMode="tail">
                      {label}
                    </Text>
                    {time.length > 0 && <Text style={styles.rowTime}>{time}</Text>}
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

export default ConversationSheet;
