import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, Pressable } from 'react-native';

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

interface TileRowProps {
  tile: RemoteTile;
  onOpen: (tile: RemoteTile) => void;
}

const TileRow = ({ tile, onOpen }: TileRowProps) => {
  const badge = tileStatusBadge(tile);
  const subtitle = tileSubtitle(tile);
  const snippet = tile.snippet ? snippetLines(tile.snippet) : null;
  const preview = snippet ? [snippet.head, snippet.body].filter(Boolean).join('  ') : null;
  const detail = tileActivity(tile) ?? preview;
  const age = relativeTime(tile.lastActivity, Date.now());

  return (
    <Pressable onPress={() => onOpen(tile)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.header}>
        <View style={[styles.ring, { borderColor: tileDotColor(tile) }]} />
        <Text style={[styles.title, !tile.alive && styles.exited]} numberOfLines={1}>
          {tileLabel(tile)}
        </Text>
        {badge && (
          <Text style={[styles.status, { color: badge.color }]} numberOfLines={1}>
            {badge.label}
          </Text>
        )}
        {age && <Text style={styles.age}>{age}</Text>}
      </View>
      {subtitle.length > 0 && (
        <View style={styles.subtitleRow}>
          <Feather name={tileIcon(tile)} size={12} color={COLORS.dim} />
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      )}
      {detail && (
        <Text style={styles.detail} numberOfLines={1}>
          {detail}
        </Text>
      )}
    </Pressable>
  );
};

export default TileRow;
