import type { ChatContext } from '~/domain/interfaces/chat.interface';
import type { UsageWindow } from '~/domain/interfaces/usage.interface';

import React from 'react';
import { ActivityIndicator, Animated, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScalePress from '~/components/commons/ScalePress';
import { COLORS } from '~/usecase/util/constants';
import { formatReset, formatTokens, contextPercent } from '~/usecase/converter/usage.converter';

import styles from './styles';

interface UsageSheetProps {
  visible: boolean;
  context: ChatContext | null;
  windows: UsageWindow[] | null;
  error: string | null;
  loading: boolean;
  onClose: () => void;
  onRefresh: () => void;
}

const HIDDEN_OFFSET = 400;
const EXIT_MS = 180;

const isWarn = (used: number) => used >= 90;

const UsageBar = ({ used }: { used: number }) => (
  <View style={styles.barTrack}>
    <View style={[isWarn(used) ? styles.barFillWarn : styles.barFill, { width: `${used}%` }]} />
  </View>
);

const UsageCard = ({ label, used, sub }: { label: string; used: number; sub?: string | null }) => (
  <View style={styles.card}>
    <View style={styles.cardRow}>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={isWarn(used) ? styles.cardPercentWarn : styles.cardPercent}>{`${Math.round(used)}% used`}</Text>
    </View>
    <UsageBar used={used} />
    {sub ? <Text style={styles.cardSub}>{sub}</Text> : null}
  </View>
);

const UsageSheet = ({ visible, context, windows, error, loading, onClose, onRefresh }: UsageSheetProps) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = React.useState(visible);
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!visible) return;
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

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [HIDDEN_OFFSET, 0] });

  const contextUsed = contextPercent(context);

  const contextSub =
    context && typeof context.tokens === 'number' && typeof context.window === 'number'
      ? `${formatTokens(context.tokens)} of ${formatTokens(context.window)} tokens`
      : null;

  const sessionWindow = windows?.find((w) => w.key === 'session') ?? null;
  const otherWindows = windows?.filter((w) => w.key !== 'session') ?? [];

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
            <Text style={styles.title}>Usage</Text>
            <ScalePress label="Refresh" onPress={onRefresh} style={styles.headerButton} disabled={loading}>
              <Feather name="rotate-cw" size={18} color={loading ? COLORS.faint : COLORS.text} />
            </ScalePress>
          </View>
          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {loading && !windows && !context && (
              <ActivityIndicator style={styles.spinner} color={COLORS.accent} />
            )}
            {error === 'signed-out' && (
              <Text style={styles.errorText}>Sign in to Claude on the desktop to see plan usage.</Text>
            )}
            {error && error !== 'signed-out' && (
              <Text style={styles.errorText}>{error}</Text>
            )}
            {contextUsed !== null && (
              <>
                <Text style={styles.sectionLabel}>Context</Text>
                <UsageCard label="Context window" used={contextUsed} sub={contextSub} />
              </>
            )}
            {sessionWindow && (
              <>
                <Text style={styles.sectionLabel}>Plan usage</Text>
                <UsageCard
                  label={sessionWindow.label}
                  used={sessionWindow.used}
                  sub={formatReset(sessionWindow.resetsAt)}
                />
              </>
            )}
            {otherWindows.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>Weekly limits</Text>
                {otherWindows.map((w) => (
                  <UsageCard
                    key={w.key}
                    label={w.label}
                    used={w.used}
                    sub={formatReset(w.resetsAt)}
                  />
                ))}
              </>
            )}
            <View style={{ height: 8 }} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default UsageSheet;
