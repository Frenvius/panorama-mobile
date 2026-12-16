import type { TileAccount } from '~/domain/interfaces/account.interface';
import type { ChatContext } from '~/domain/interfaces/chat.interface';
import type { UsageWindow } from '~/domain/interfaces/usage.interface';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import React from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, Modal, PanResponder, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScalePress from '~/components/commons/ScalePress';
import AgentLogo from '~/components/commons/AgentLogo';
import { COLORS, agentLabel } from '~/usecase/util/constants';
import { formatReset, formatTokens, contextPercent } from '~/usecase/converter/usage.converter';
import { useTileAccounts } from '~/usecase/hooks/useTileAccounts';

import styles from './styles';

interface UsageSheetProps {
  visible: boolean;
  context: ChatContext | null;
  windows: UsageWindow[] | null;
  error: string | null;
  loading: boolean;
  agent: string | null;
  hostId: string;
  tileId: string;
  account: TileAccount | null;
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

const SWATCH_COLORS = ['#d97757', '#3a7fdd', '#3fb950', '#d29922', '#b080d4', '#5b9cff'];
const swatchColor = (id: string): string => SWATCH_COLORS[id.charCodeAt(0) % SWATCH_COLORS.length];

const isWarn = (used: number) => used >= 90;

const UsageBar = ({ used, small }: { used: number; small?: boolean }) => (
  <View style={small ? styles.barTrackSmall : styles.barTrack}>
    <View style={[small ? styles.barFillSmall : styles.barFill, isWarn(used) && styles.barFillWarn, { width: `${used}%` }]} />
  </View>
);

const ContextCard = ({ context }: { context: ChatContext | null }) => {
  const used = contextPercent(context);
  if (used === null) return null;
  const sub =
    context && typeof context.tokens === 'number' && typeof context.window === 'number'
      ? `${formatTokens(context.tokens)} of ${formatTokens(context.window)} tokens`
      : null;
  return (
    <View style={styles.contextCard}>
      <View style={styles.contextCardRow}>
        <Text style={styles.cardLabel}>Context window</Text>
        <Text style={[styles.cardPercent, isWarn(used) && styles.cardPercentWarn]}>{`${Math.round(used)}%`}</Text>
      </View>
      <UsageBar used={used} />
      {sub ? <Text style={styles.cardSub}>{sub}</Text> : null}
    </View>
  );
};

const UsageSheet = ({ visible, context, windows, error, loading, agent, hostId, tileId, account, onClose, onRefresh }: UsageSheetProps) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = React.useState(visible);
  const progress = React.useRef(new Animated.Value(0)).current;
  const height = React.useRef(new Animated.Value(HALF)).current;
  const heightAt = React.useRef(HALF);
  const atTop = React.useRef(true);
  const contentHeight = React.useRef(0);
  const viewportHeight = React.useRef(0);
  const [expanded, setExpanded] = React.useState(false);
  const [optimisticId, setOptimisticId] = React.useState<string | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState('');
  const submitFiredRef = React.useRef(false);
  const { accounts, loading: acLoading, error: acError, hasCap, hasRenameCap, load: loadAccounts, switchAccount, renameAccount } = useTileAccounts(hostId, agent);

  React.useEffect(() => {
    if (!visible) return;
    setMounted(true);
    height.setValue(HALF);
    heightAt.current = HALF;
    setExpanded(false);
    Animated.spring(progress, { toValue: 1, speed: 16, bounciness: 4, useNativeDriver: false }).start();
    if (hasCap) void loadAccounts();
  }, [visible, progress, height, hasCap, loadAccounts]);

  const snapTo = (target: number) => {
    heightAt.current = target;
    setExpanded(target === FULL);
    Animated.spring(height, { toValue: target, speed: 16, bounciness: 2, useNativeDriver: false }).start();
  };

  const dismiss = () => {
    Animated.timing(progress, { toValue: 0, duration: EXIT_MS, useNativeDriver: false }).start(() => {
      setMounted(false);
      onClose();
    });
  };

  const settle = (dy: number, vy: number) => {
    const end = heightAt.current - dy;
    if (end < HALF - DISMISS_DRAG || (vy > DISMISS_VELOCITY && heightAt.current === HALF)) { dismiss(); return; }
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

  const onContentSizeChange = (_: number, h: number) => { contentHeight.current = h; };
  const onScrollLayout = (event: LayoutChangeEvent) => { viewportHeight.current = event.nativeEvent.layout.height; };
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => { atTop.current = event.nativeEvent.contentOffset.y <= 0; };

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [HALF, 0] });

  const currentId = optimisticId ?? account?.id ?? null;
  const isAgy = agent === 'antigravity';
  const sessionWindow = windows?.find((w) => w.key === 'session') ?? null;
  const otherWindows = windows?.filter((w) => w.key !== 'session') ?? [];

  const pickAccount = (id: string) => {
    if (editingId) return;
    setOptimisticId(id);
    dismiss();
    switchAccount(tileId, agent ?? '', id)
      .then((result) => { if (!result.restarted) Alert.alert('Account switched', 'Saved. Applies when the desktop app restarts the tile.'); })
      .catch((e: unknown) => { setOptimisticId(null); Alert.alert('Switch failed', String(e)); });
  };

  const startEdit = (id: string, label: string) => {
    submitFiredRef.current = false;
    setEditingId(id);
    setEditValue(label);
  };

  const cancelEdit = () => { setEditingId(null); setEditValue(''); };

  const commitEdit = (id: string) => {
    submitFiredRef.current = true;
    const label = editValue.trim();
    setEditingId(null);
    setEditValue('');
    renameAccount(agent ?? '', id, label).catch((e: unknown) => Alert.alert('Rename failed', String(e)));
  };

  const handleEditBlur = (id: string) => {
    if (!submitFiredRef.current) cancelEdit();
    submitFiredRef.current = false;
    void id;
  };

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={dismiss} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable style={styles.fill} onPress={dismiss} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View
          style={[styles.sheet, { height, paddingBottom: insets.bottom + 16, transform: [{ translateY }] }]}
          {...panResponder.panHandlers}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <AgentLogo agent={agent} size={20} />
              <Text style={styles.title}>{agentLabel(agent)}</Text>
            </View>
            <View style={styles.headerRight}>
              <ScalePress label="Refresh" onPress={onRefresh} style={styles.headerButton} disabled={loading}>
                <Feather name="rotate-cw" size={18} color={loading ? COLORS.faint : COLORS.text} />
              </ScalePress>
              <ScalePress label="Close" onPress={dismiss} style={styles.headerButton}>
                <Feather name="x" size={20} color={COLORS.text} />
              </ScalePress>
            </View>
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
            {loading && !windows && !context && <ActivityIndicator style={styles.spinner} color={COLORS.accent} />}
            {error === 'signed-out' && <Text style={styles.errorText}>Sign in to Claude on the desktop to see plan usage.</Text>}
            {error && error !== 'signed-out' && <Text style={styles.errorText}>{error}</Text>}

            <ContextCard context={context} />

            {(sessionWindow || otherWindows.length > 0) && (
              <Text style={styles.sectionLabel}>Plan usage</Text>
            )}
            {sessionWindow && (
              <View style={styles.listGroup}>
                <View style={styles.listRow}>
                  <View style={styles.listRowContent}>
                    <View style={styles.listRowTop}>
                      <Text style={styles.listRowLabel}>{sessionWindow.label}</Text>
                      <Text style={[styles.listRowPercent, isWarn(sessionWindow.used) && styles.listRowPercentWarn]}>
                        {`${Math.round(sessionWindow.used)}%`}
                      </Text>
                    </View>
                    <UsageBar used={sessionWindow.used} small />
                    <Text style={styles.listRowSub}>{formatReset(sessionWindow.resetsAt)}</Text>
                  </View>
                </View>
                {otherWindows.map((w, i) => (
                  <View key={w.key} style={[styles.listRow, i === otherWindows.length - 1 && styles.listRowLast]}>
                    <View style={styles.listRowContent}>
                      <View style={styles.listRowTop}>
                        <Text style={styles.listRowLabel}>{w.label}</Text>
                        <Text style={[styles.listRowPercent, isWarn(w.used) && styles.listRowPercentWarn]}>
                          {`${Math.round(w.used)}%`}
                        </Text>
                      </View>
                      <UsageBar used={w.used} small />
                      <Text style={styles.listRowSub}>{formatReset(w.resetsAt)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {hasCap && (
              <>
                <Text style={styles.sectionLabel}>Account</Text>
                {isAgy && <Text style={styles.agentNote}>Switches Antigravity on the whole PC; open agy tiles restart.</Text>}
                {acError && <Text style={styles.errorText}>{acError}</Text>}
                {acLoading && accounts.length === 0 ? (
                  <ActivityIndicator style={styles.spinner} color={COLORS.accent} />
                ) : (
                  <View style={styles.listGroup}>
                    {accounts.map((a, i) => {
                      const checked = a.id === currentId;
                      const isEditing = editingId === a.id;
                      const showEmail = Boolean(a.email && a.email !== a.label);
                      const handlePress = () => pickAccount(a.id);
                      const handlePencil = () => startEdit(a.id, a.label);
                      const handleSubmit = () => commitEdit(a.id);
                      const handleBlur = () => handleEditBlur(a.id);
                      return (
                        <Pressable
                          key={a.id}
                          accessibilityRole="button"
                          accessibilityLabel={checked ? `${a.label}, selected` : a.label}
                          onPress={handlePress}
                          style={({ pressed }) => [
                            styles.listRow,
                            i === accounts.length - 1 && styles.listRowLast,
                            pressed && !isEditing && styles.listRowPressed
                          ]}
                        >
                          <View style={[styles.accountSwatch, { backgroundColor: swatchColor(a.id) }]} />
                          <View style={styles.accountInfo}>
                            {isEditing ? (
                              <TextInput
                                style={styles.renameInput}
                                value={editValue}
                                onChangeText={setEditValue}
                                placeholder={a.email ?? 'Nickname'}
                                placeholderTextColor={COLORS.dim}
                                maxLength={40}
                                returnKeyType="done"
                                autoFocus
                                onSubmitEditing={handleSubmit}
                                onBlur={handleBlur}
                              />
                            ) : (
                              <>
                                <Text style={styles.accountLabel}>{a.label}</Text>
                                {showEmail ? <Text style={styles.accountEmail}>{a.email}</Text> : null}
                              </>
                            )}
                          </View>
                          <View style={styles.accountRight}>
                            {checked && !isEditing ? <Feather name="check" size={16} color={COLORS.accent} /> : null}
                            {hasRenameCap && !isEditing ? (
                              <Pressable
                                onPress={handlePencil}
                                accessibilityRole="button"
                                accessibilityLabel={`Rename ${a.label}`}
                                style={styles.pencilButton}
                              >
                                <Feather name="edit-2" size={14} color={COLORS.dim} />
                              </Pressable>
                            ) : null}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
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
