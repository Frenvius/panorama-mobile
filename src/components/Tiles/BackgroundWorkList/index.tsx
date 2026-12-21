import type { BackgroundItem } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';
import { relativeTime } from '~/usecase/converter/tile.converter';

import styles from './styles';

interface BackgroundWorkListProps {
  items: BackgroundItem[];
  limit?: number;
  variant: 'compact' | 'full';
}

const KIND_ICON = { agent: 'cpu', shell: 'terminal' } as const;

const BackgroundWorkList = ({ items, limit, variant }: BackgroundWorkListProps) => {
  const full = variant === 'full';
  const now = Date.now();
  const shown = limit ? items.slice(0, limit) : items;
  const hidden = items.length - shown.length;

  return (
    <View style={full ? styles.listDetailed : styles.list}>
      {shown.map((item) => {
        const age = relativeTime(item.startedAt, now);
        return (
          <View key={item.key} style={styles.item}>
            <Feather name={KIND_ICON[item.kind]} size={full ? 14 : 11} color={COLORS.accent} style={styles.icon} />
            <View style={styles.body}>
              <Text style={full ? styles.labelDetailed : styles.label} numberOfLines={full ? 2 : 1}>
                {item.label}
              </Text>
              {full && item.detail ? (
                <Text style={styles.detail} numberOfLines={2}>
                  {item.detail}
                </Text>
              ) : null}
            </View>
            {age ? <Text style={styles.age}>{age}</Text> : null}
          </View>
        );
      })}
      {hidden > 0 && <Text style={styles.more}>{`+${hidden} more`}</Text>}
    </View>
  );
};

export default BackgroundWorkList;
