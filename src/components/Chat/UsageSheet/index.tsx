import type { ChatContext } from '~/domain/interfaces/chat.interface';
import type { UsageWindow } from '~/domain/interfaces/usage.interface';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import React from 'react';
import { ActivityIndicator, Animated, Dimensions, Modal, PanResponder, Pressable, ScrollView, Text, View } from 'react-native';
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

const SCREEN_HEIGHT = Dimensions.get('window').height;
const FULL = SCREEN_HEIGHT * 0.92;
const HALF = SCREEN_HEIGHT * 0.5;
const EXIT_MS = 180;
const DISMISS_DRAG = 80;
const GRAB_ZONE = 120;
const DISMISS_VELOCITY = 0.8;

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
  const height = React.useRef(new Animated.Value(HALF)).current;
  const heightAt = React.useRef(HALF);
  const atTop = React.useRef(true);
  const contentHeight = React.useRef(0);
  const viewportHeight = React.useRef(0);
  const [expanded, setExpanded] = React.useState(false);

  const snapTo = (target: number) => {
    heightAt.current = target;
    setExpanded(target === FULL);
    Animated.spring(height, { toValue: target, speed: 16, bounciness: 2, useNativeDriver: false }).start();
  };

  React.useEffect(() => {
    if (!visible) return;
    setMounted(true);
    height.setValue(HALF);
    heightAt.current = HALF;
    setExpanded(false);
    Animated.spring(progress, { toValue: 1, speed: 16, bounciness: 4, useNativeDriver: false }).start();
  }, [visible, progress, height]);

  const dismiss = () => {
    Animated.timing(progress, { toValue: 0, duration: EXIT_MS, useNativeDriver: false }).start(() => {
      setMounted(false);
      onClose();
    });
  };

  const close = () => dismiss();

  const settle = (dy: number, vy: number) => {
    const end = heightAt.current - dy;
    if (end < HALF - DISMISS_DRAG || (vy > DISMISS_VELOCITY && heightAt.current === HALF)) {
      dismiss();
      return;
    }
    if (vy < -DISMISS_VELOCITY) return snapTo(FULL);
    if (vy > DISMISS_VELOCITY) return snapTo(HALF);
    snapTo(end > (HALF + FULL) / 2 ? FULL : HALF);
  };

  const settleRef = React.useRef(settle);
  settleRef.current = settle;

  const panResponder = React.useMemo(() => {
    const wantsDrag = (dx: number, dy: number) => {
      if (Math.abs(dy) < 6 || Math.abs(dy) < Math.abs(dx)) return false;
      if (heightAt.current !== FULL) return true;
      return atTop.current && dy > 0;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: (e) => {
        if (heightAt.current !== FULL || contentHeight.current <= viewportHeight.current) return true;
        return e.nativeEvent.pageY < SCREEN_HEIGHT - FULL + GRAB_ZONE;
      },
      onMoveShouldSetPanResponderCapture: (_, g) => wantsDrag(g.dx, g.dy),
      onMoveShouldSetPanResponder: (_, g) => wantsDrag(g.dx, g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => height.setValue(Math.min(FULL, Math.max(0, heightAt.current - g.dy))),
      onPanResponderRelease: (_, g) => settleRef.current(g.dy, g.vy),
      onPanResponderTerminate: (_, g) => settleRef.current(g.dy, g.vy)
    });
  }, [height]);

  const onContentSizeChange = (_: number, h: number) => {
    contentHeight.current = h;
  };

  const onScrollLayout = (event: LayoutChangeEvent) => {
    viewportHeight.current = event.nativeEvent.layout.height;
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    atTop.current = event.nativeEvent.contentOffset.y <= 0;
  };

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [HALF, 0] });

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
        <Animated.View
          style={[styles.sheet, { height, paddingBottom: insets.bottom + 16, transform: [{ translateY }] }]}
          {...panResponder.panHandlers}
        >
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
          <ScrollView
            style={styles.scroll}
            scrollEnabled={expanded}
            onScroll={onScroll}
            onLayout={onScrollLayout}
            onContentSizeChange={onContentSizeChange}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
          >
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
