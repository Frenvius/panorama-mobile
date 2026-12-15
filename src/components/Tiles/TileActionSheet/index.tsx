import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, View, Pressable, TextInput } from 'react-native';

import BottomSheet from '~/components/commons/BottomSheet';
import { COLORS } from '~/usecase/util/constants';
import { tileLabel, tileSubtitle, tileDotColor } from '~/usecase/converter/tile.converter';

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

const TileActionSheet = ({
  tile,
  pinned,
  unread,
  onClose,
  onTogglePin,
  onToggleRead,
  canRename,
  canClose,
  canMute,
  muted,
  onRename,
  onCloseTile,
  onMute
}: TileActionSheetProps) => {
  const [renaming, setRenaming] = React.useState(false);
  const [confirmingClose, setConfirmingClose] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [activeTile, setActiveTile] = React.useState<RemoteTile | null>(tile);

  React.useEffect(() => {
    if (!tile) return;
    setActiveTile(tile);
    setRenaming(false);
    setConfirmingClose(false);
    setTitle(tile.title ?? '');
  }, [tile]);

  const handleTogglePin = () => {
    if (!activeTile) return;
    onTogglePin(activeTile);
    onClose();
  };

  const handleToggleRead = () => {
    if (!activeTile) return;
    onToggleRead(activeTile);
    onClose();
  };

  const saveTitle = () => {
    if (!activeTile) return;
    onRename(activeTile, title);
    onClose();
  };

  const startRename = () => setRenaming(true);
  const cancelRename = () => setRenaming(false);
  const askClose = () => setConfirmingClose(true);
  const cancelClose = () => setConfirmingClose(false);

  const closeTile = () => {
    if (!activeTile) return;
    onCloseTile(activeTile);
    onClose();
  };

  const toggleMute = () => {
    if (!activeTile || muted === null) return;
    onMute(activeTile, !muted);
    onClose();
  };

  const ringColor = activeTile ? tileDotColor(activeTile) : COLORS.faint;
  const subtitle = activeTile ? tileSubtitle(activeTile) : '';

  return (
    <BottomSheet visible={Boolean(activeTile)} onClose={onClose}>
      <View style={styles.tileHeader}>
        <View style={[styles.ring, { borderColor: ringColor }]} />
        <View style={styles.tileInfo}>
          <Text style={styles.tileTitle} numberOfLines={1}>
            {activeTile ? tileLabel(activeTile) : ''}
          </Text>
          {subtitle.length > 0 && (
            <Text style={styles.tileSubtitle} numberOfLines={1}>{subtitle}</Text>
          )}
        </View>
      </View>

      {renaming ? (
        <>
          <TextInput
            accessibilityLabel="Tile title"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            maxLength={120}
            autoFocus
            onSubmitEditing={saveTitle}
            placeholderTextColor={COLORS.dim}
            placeholder="Tile title"
          />
          <View style={styles.closeCardActions}>
            <Pressable onPress={cancelRename} style={styles.cancelBtn}>
              <Text style={styles.cancelLabel}>Cancel</Text>
            </Pressable>
            <Pressable onPress={saveTitle} style={styles.closeBtn}>
              <Text style={styles.closeLabel}>Save</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View style={styles.grid}>
            <Pressable onPress={handleTogglePin} style={styles.gridButton} accessibilityRole="button" accessibilityLabel={pinned ? 'Unpin' : 'Pin'}>
              <Feather name="bookmark" size={22} color={pinned ? COLORS.accent : COLORS.strong} />
              <Text style={styles.gridLabel}>{pinned ? 'Unpin' : 'Pin'}</Text>
            </Pressable>
            <Pressable onPress={handleToggleRead} style={styles.gridButton} accessibilityRole="button" accessibilityLabel={unread ? 'Mark read' : 'Mark unread'}>
              <Feather name={unread ? 'check-circle' : 'circle'} size={22} color={unread ? COLORS.accent : COLORS.strong} />
              <Text style={styles.gridLabel}>{unread ? 'Mark read' : 'Mark unread'}</Text>
            </Pressable>
            {canRename && (
              <Pressable onPress={startRename} style={styles.gridButton} accessibilityRole="button" accessibilityLabel="Rename">
                <Feather name="edit-2" size={22} color={COLORS.strong} />
                <Text style={styles.gridLabel}>Rename</Text>
              </Pressable>
            )}
            {canMute && muted !== null && (
              <Pressable onPress={toggleMute} style={styles.gridButton} accessibilityRole="button" accessibilityLabel={muted ? 'Unmute' : 'Mute'}>
                <Feather name={muted ? 'bell' : 'bell-off'} size={22} color={COLORS.strong} />
                <Text style={styles.gridLabel}>{muted ? 'Unmute' : 'Mute'}</Text>
              </Pressable>
            )}
          </View>

          {canClose && (
            <View style={styles.closeCard}>
              <View style={styles.closeCardHeader}>
                <Feather name="x" size={22} color={COLORS.error} />
                <Text style={styles.closeCardTitle}>Close this tile?</Text>
              </View>
              {activeTile?.kind === 'terminal' && (
                <Text style={styles.closeCardBody}>This ends the terminal session.</Text>
              )}
              {confirmingClose ? (
                <View style={styles.closeCardActions}>
                  <Pressable onPress={cancelClose} style={styles.cancelBtn}>
                    <Text style={styles.cancelLabel}>Cancel</Text>
                  </Pressable>
                  <Pressable onPress={closeTile} style={styles.closeBtn}>
                    <Text style={styles.closeLabel}>Close tile</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.closeCardActions}>
                  <Pressable onPress={onClose} style={styles.cancelBtn}>
                    <Text style={styles.cancelLabel}>Cancel</Text>
                  </Pressable>
                  <Pressable onPress={askClose} style={styles.closeBtn}>
                    <Text style={styles.closeLabel}>Close tile</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
        </>
      )}
    </BottomSheet>
  );
};

export default TileActionSheet;
