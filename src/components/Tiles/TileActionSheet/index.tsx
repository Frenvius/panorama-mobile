import type { IconName } from '~/components/commons/IconButton';
import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, View, Modal, Animated, Pressable, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScalePress from '~/components/commons/ScalePress';
import { COLORS } from '~/usecase/util/constants';
import { tileLabel } from '~/usecase/converter/tile.converter';

import styles from './styles';

interface TileActionSheetProps {
  canRename: boolean;
  canClose: boolean;
  canMute: boolean;
  muted: boolean | null;
  onRename: (tile: RemoteTile, title: string) => void;
  onCloseTile: (tile: RemoteTile) => void;
  onMute: (tile: RemoteTile, muted: boolean) => void;
  pinned: boolean;
  unread: boolean;
  tile: RemoteTile | null;
  onClose: () => void;
  onTogglePin: (tile: RemoteTile) => void;
  onToggleRead: (tile: RemoteTile) => void;
}

const HIDDEN_OFFSET = 320;
const EXIT_MS = 180;

const TileActionSheet = ({ tile, pinned, unread, onClose, onTogglePin, onToggleRead, canRename, canClose, canMute, muted, onRename, onCloseTile, onMute }: TileActionSheetProps) => {
  const insets = useSafeAreaInsets();
  const [renaming, setRenaming] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [activeTile, setActiveTile] = React.useState<RemoteTile | null>(tile);
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!tile) return;
    setActiveTile(tile);
    setRenaming(false);
    setTitle(tile.title ?? '');
    Animated.spring(progress, { toValue: 1, speed: 16, bounciness: 4, useNativeDriver: true }).start();
  }, [tile, progress]);

  const dismiss = (after?: () => void) => {
    Animated.timing(progress, { toValue: 0, duration: EXIT_MS, useNativeDriver: true }).start(() => {
      setActiveTile(null);
      onClose();
      after?.();
    });
  };

  const close = () => dismiss();

  const handleTogglePin = () => {
    if (!activeTile) return;
    const target = activeTile;
    dismiss(() => onTogglePin(target));
  };

  const handleToggleRead = () => {
    if (!activeTile) return;
    const target = activeTile;
    dismiss(() => onToggleRead(target));
  };

  const saveTitle = () => {
    if (!activeTile) return;
    const target = activeTile;
    dismiss(() => onRename(target, title));
  };

  const confirmClose = () => {
    if (!activeTile) return;
    const target = activeTile;
    dismiss(() => Alert.alert('Close tile', target.kind === 'terminal' ? 'Close this tile? This ends the terminal session.' : 'Close this tile?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Close tile', style: 'destructive', onPress: () => onCloseTile(target) }
    ]));
  };

  const toggleMute = () => {
    if (!activeTile || muted === null) return;
    const target = activeTile;
    dismiss(() => onMute(target, !muted));
  };

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [HIDDEN_OFFSET, 0] });

  const actions: { icon: IconName; label: string; active: boolean; onPress: () => void }[] = [
    { icon: 'bookmark', label: pinned ? 'Unpin' : 'Pin', active: pinned, onPress: handleTogglePin },
    {
      icon: unread ? 'check-circle' : 'circle',
      label: unread ? 'Mark read' : 'Mark unread',
      active: unread,
      onPress: handleToggleRead
    }
  ];

  if (canRename) actions.push({ icon: 'edit-2', label: 'Rename', active: false, onPress: () => setRenaming(true) });
  if (canClose) actions.push({ icon: 'x-circle', label: 'Close tile', active: false, onPress: confirmClose });
  if (canMute && muted !== null) actions.push({ icon: muted ? 'bell' : 'bell-off', label: muted ? 'Unmute notifications' : 'Mute notifications', active: muted, onPress: toggleMute });

  return (
    <Modal visible={Boolean(activeTile)} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable style={styles.fill} onPress={close} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + 16, transform: [{ translateY }] }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <ScalePress label="Close" onPress={close} style={styles.closeButton}>
              <Feather name="x" size={20} color={COLORS.text} />
            </ScalePress>
            <Text style={styles.title} numberOfLines={1}>
              {activeTile ? tileLabel(activeTile) : ''}
            </Text>
            <View style={styles.closeSpacer} />
          </View>
          <View style={styles.actions}>
            {renaming && canRename ? <>
              <TextInput accessibilityLabel="Tile title" style={styles.input} value={title} onChangeText={setTitle} maxLength={120} autoFocus onSubmitEditing={saveTitle} />
              <Pressable accessibilityRole="button" onPress={saveTitle} style={styles.actionRow}><Text style={styles.actionLabel}>Save</Text></Pressable>
              <Pressable accessibilityRole="button" onPress={() => setRenaming(false)} style={styles.actionRow}><Text style={styles.actionLabel}>Cancel</Text></Pressable>
            </> : actions.map((action) => (
              <Pressable
                key={action.label}
                onPress={action.onPress}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                style={({ pressed }) => [styles.actionRow, pressed && styles.actionPressed]}
              >
                <Feather name={action.icon} size={18} color={action.active ? COLORS.accent : COLORS.text} />
                <Text style={styles.actionLabel}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default TileActionSheet;
