import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { tileMeta, tileLabel, tileDotColor, snippetLines } from '~/usecase/converter/tile.converter';

import styles from './styles';

interface TileRowProps {
  tile: RemoteTile;
  onOpen: (tile: RemoteTile) => void;
}

const TileRow = ({ tile, onOpen }: TileRowProps) => {
  const meta = tileMeta(tile);
  const snippet = tile.snippet ? snippetLines(tile.snippet) : null;

  return (
    <Pressable onPress={() => onOpen(tile)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.dot, { backgroundColor: tileDotColor(tile) }]} />
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={1}>
          {tileLabel(tile)}
        </Text>
        {meta.length > 0 && (
          <Text style={styles.meta} numberOfLines={1}>
            {meta}
          </Text>
        )}
        {tile.cwd && (
          <Text style={styles.cwd} numberOfLines={1} ellipsizeMode="head">
            {tile.cwd}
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
      </View>
    </Pressable>
  );
};

export default TileRow;
