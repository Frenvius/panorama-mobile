import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import {
  tileMeta,
  tileLabel,
  tileDotColor,
  snippetLines,
  tileActivity,
  tileLocation,
  tileStatusBadge
} from '~/usecase/converter/tile.converter';

import styles from './styles';

interface TileRowProps {
  tile: RemoteTile;
  onOpen: (tile: RemoteTile) => void;
}

const TileRow = ({ tile, onOpen }: TileRowProps) => {
  const meta = tileMeta(tile);
  const badge = tileStatusBadge(tile);
  const activity = tileActivity(tile);
  const location = tileLocation(tile);
  const snippet = tile.snippet ? snippetLines(tile.snippet) : null;

  return (
    <Pressable onPress={() => onOpen(tile)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: tileDotColor(tile) }]} />
        <Text style={styles.title} numberOfLines={1}>
          {tileLabel(tile)}
        </Text>
        {badge && (
          <Text style={[styles.badge, { color: badge.color, borderColor: badge.color }]} numberOfLines={1}>
            {badge.label}
          </Text>
        )}
      </View>
      {meta.length > 0 && (
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      )}
      {activity && (
        <Text style={styles.activity} numberOfLines={1}>
          {activity}
        </Text>
      )}
      {location && (
        <Text style={styles.location} numberOfLines={1} ellipsizeMode="head">
          {location}
        </Text>
      )}
      {snippet && (
        <View style={styles.snippet}>
          {snippet.head && (
            <Text style={styles.command} numberOfLines={1}>
              {snippet.head}
            </Text>
          )}
          {snippet.body.length > 0 && (
            <Text style={styles.snippetText} numberOfLines={2}>
              {snippet.body}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
};

export default TileRow;
