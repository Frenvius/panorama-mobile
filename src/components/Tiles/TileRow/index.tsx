import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, Pressable, Vibration } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import {
  tileIcon,
  tileLabel,
  tileSubtitle,
  tileDotColor,
  snippetLines,
  relativeTime,
  tileActivity,
  tileStatusBadge
} from '~/usecase/converter/tile.converter';

import styles from './styles';

const baseName = (path: string | null | undefined): string | null =>
  path?.split(/[\\/]/).filter(Boolean).pop() ?? null;

const LONG_PRESS_BUZZ_MS = 20;

interface TileRowProps {
  tile: RemoteTile;
  unread?: boolean;
  contextLabel?: string | null;
  onOpen: (tile: RemoteTile) => void;
  onLongPress?: (tile: RemoteTile) => void;
}

const TileRow = ({ tile, unread, onOpen, onLongPress, contextLabel }: TileRowProps) => {
  const isCanvas = tile.kind === 'canvas';
  const canPress = !isCanvas || Boolean(tile.filePath);
  const badge = tileStatusBadge(tile);
  const subtitle = tileSubtitle(tile);
  const snippet = tile.snippet ? snippetLines(tile.snippet) : null;
  const preview = snippet ? [snippet.head, snippet.body].filter(Boolean).join('  ') : null;
  const detail = tileActivity(tile) ?? preview;
  const age = relativeTime(tile.lastActivity, Date.now());
  const driftedLabel = tile.group?.drifted ? baseName(tile.cwd) : null;

  const handlePress = () => onOpen(tile);
  const handleLongPress = () => {
    Vibration.vibrate(LONG_PRESS_BUZZ_MS);
    onLongPress?.(tile);
  };

  return (
    <Pressable
      onPress={canPress ? handlePress : undefined}
      onLongPress={onLongPress ? handleLongPress : undefined}
      style={({ pressed }) => [
        styles.row,
        !canPress && styles.rowDimmed,
        pressed && (canPress || Boolean(onLongPress)) && styles.pressed
      ]}
    >
      <View style={styles.header}>
        {isCanvas ? (
          <Feather name={tileIcon(tile) as any} size={13} color={COLORS.dim} style={styles.canvasIcon} />
        ) : (
          <View style={[styles.ring, { borderColor: tileDotColor(tile) }]} />
        )}
        <Text
          style={[styles.title, unread && styles.titleUnread, !tile.alive && !isCanvas && styles.exited]}
          numberOfLines={1}
        >
          {tileLabel(tile)}
        </Text>
        {tile.group?.outside && (
          <Feather name="alert-triangle" size={12} color={COLORS.warn} />
        )}
        {badge && (
          <Text style={[styles.status, { color: badge.color }]} numberOfLines={1}>
            {badge.label}
          </Text>
        )}
        {age && <Text style={styles.age}>{age}</Text>}
        {unread && <View style={styles.unreadDot} />}
      </View>
      {subtitle.length > 0 && (
        <View style={styles.subtitleRow}>
          {!isCanvas && <Feather name={tileIcon(tile) as any} size={12} color={COLORS.dim} />}
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
          {driftedLabel && <Text style={styles.driftedChip}>{driftedLabel}</Text>}
        </View>
      )}
      {!isCanvas && detail && (
        <Text style={styles.detail} numberOfLines={1}>
          {detail}
        </Text>
      )}
      {contextLabel && (
        <Text style={styles.context} numberOfLines={1}>
          {contextLabel}
        </Text>
      )}
    </Pressable>
  );
};

export default TileRow;
