import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text, Pressable, Vibration } from 'react-native';
import { Feather } from '@expo/vector-icons';

import AgentLogo from '~/components/commons/AgentLogo';
import BackgroundWorkList from '~/components/Tiles/BackgroundWorkList';
import { COLORS, FONTS, isChatAgent } from '~/usecase/util/constants';
import {
  tileIcon,
  tileLabel,
  tileDotColor,
  snippetLines,
  relativeTime,
  tileActivity,
  tileRowSubtitle,
  tileStatusBadge,
  tileBackgroundWork
} from '~/usecase/converter/tile.converter';

import styles from './styles';

const baseName = (path: string | null | undefined): string | null =>
  path?.split(/[\\/]/).filter(Boolean).pop() ?? null;

const LONG_PRESS_BUZZ_MS = 20;
const BACKGROUND_PREVIEW = 3;

const BADGE_BG: Record<string, string> = {
  [COLORS.warn]: COLORS.waitBg,
  [COLORS.accent]: COLORS.busyBg,
  [COLORS.faint]: COLORS.line,
  [COLORS.dim]: COLORS.line
};

const BADGE_TEXT: Record<string, string> = {
  [COLORS.warn]: COLORS.waitText,
  [COLORS.accent]: COLORS.busyText,
  [COLORS.faint]: COLORS.dim,
  [COLORS.dim]: COLORS.dim
};

interface TileRowProps {
  tile: RemoteTile;
  unread?: boolean;
  contextLabel?: string | null;
  cardPosition?: 'first' | 'middle' | 'last' | 'alone';
  onOpen: (tile: RemoteTile) => void;
  onLongPress?: (tile: RemoteTile) => void;
}

const TileRow = ({ tile, unread, onOpen, onLongPress, contextLabel, cardPosition }: TileRowProps) => {
  const isCanvas = tile.kind === 'canvas';
  const canPress = !isCanvas || Boolean(tile.filePath);
  const badge = tileStatusBadge(tile);
  const subtitle = tileRowSubtitle(tile);
  const snippet = tile.snippet ? snippetLines(tile.snippet) : null;
  const preview = snippet ? [snippet.head, snippet.body].filter(Boolean).join('  ') : null;
  const detail = tileActivity(tile) ?? preview;
  const age = relativeTime(tile.lastActivity, Date.now());
  const driftedLabel = tile.group?.drifted ? baseName(tile.cwd) : null;
  const background = tile.alive ? tileBackgroundWork(tile) : [];

  const cardStyle = cardPosition === 'first' ? styles.rowCardFirst
    : cardPosition === 'middle' ? styles.rowCardMiddle
    : cardPosition === 'last' ? styles.rowCardLast
    : cardPosition === 'alone' ? styles.rowCardAlone
    : undefined;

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
        cardStyle,
        !canPress && styles.rowDimmed,
        pressed && (canPress || Boolean(onLongPress)) && styles.pressed
      ]}
    >
      {isCanvas ? (
        <Feather name={tileIcon(tile) as any} size={13} color={COLORS.dim} style={styles.canvasIcon} />
      ) : (
        <View style={styles.ringSlot}>
          <View style={[styles.ring, { borderColor: tileDotColor(tile) }]} />
        </View>
      )}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              !tile.alive && !isCanvas && styles.exited,
              badge?.color === COLORS.faint && styles.titleDim
            ]}
            numberOfLines={1}
          >
            {tileLabel(tile)}
          </Text>
          {tile.group?.outside && (
            <Feather name="alert-triangle" size={12} color={COLORS.warn} />
          )}
          {badge && (
            <View style={[styles.badge, { backgroundColor: BADGE_BG[badge.color] ?? COLORS.line }]}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: BADGE_TEXT[badge.color] ?? COLORS.dim, fontFamily: FONTS.uiSemibold }}>
                {badge.label}
              </Text>
            </View>
          )}
          {age ? <Text style={styles.age}>{age}</Text> : null}
          {unread && <View style={styles.unreadDot} />}
        </View>
        {subtitle.length > 0 && (
          <View style={styles.subtitleRow}>
            {!isCanvas && <Feather name={tileIcon(tile) as any} size={12} color={COLORS.dim} />}
            {isChatAgent(tile.agent) && <AgentLogo agent={tile.agent} size={12} />}
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
            {driftedLabel && <Text style={styles.driftedChip}>{driftedLabel}</Text>}
          </View>
        )}
        {!isCanvas && detail ? (
          <Text style={styles.detail} numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
        {background.length > 0 && <BackgroundWorkList items={background} limit={BACKGROUND_PREVIEW} variant="compact" />}
        {contextLabel ? (
          <Text style={styles.context} numberOfLines={1}>
            {contextLabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

export default TileRow;
