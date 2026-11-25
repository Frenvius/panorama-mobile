import type { TileGroupKind } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';
import { tileGroupIcon } from '~/usecase/converter/tile.converter';

import styles from './styles';

interface GroupSectionHeaderProps {
  title: string;
  tileCount: number;
  groupKind: TileGroupKind;
  statusLevel: 'alert' | 'busy' | null;
  workspaceName?: string;
}

const STATUS_COLOR: Record<'alert' | 'busy', string> = {
  alert: COLORS.warn,
  busy: COLORS.accent
};

const GroupSectionHeader = ({ title, tileCount, groupKind, statusLevel, workspaceName }: GroupSectionHeaderProps) => (
  <View style={styles.container}>
    {workspaceName && <Text style={styles.workspace}>{workspaceName}</Text>}
    <View style={styles.row}>
      <Feather name={tileGroupIcon(groupKind) as any} size={11} color={COLORS.dim} />
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.count}>{tileCount}</Text>
      {statusLevel && <View style={[styles.dot, { backgroundColor: STATUS_COLOR[statusLevel] }]} />}
    </View>
  </View>
);

export default GroupSectionHeader;
