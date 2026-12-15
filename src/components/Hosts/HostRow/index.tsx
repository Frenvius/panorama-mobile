import type { PairedHost } from '~/domain/interfaces/host.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS, FONTS } from '~/usecase/util/constants';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useAllTiles } from '~/usecase/context/AllTilesContext';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

import styles from './styles';

interface HostRowProps {
  host: PairedHost;
  onOpen: (host: PairedHost) => void;
  onLongPress: (host: PairedHost) => void;
}

const HostRow = ({ host, onOpen, onLongPress }: HostRowProps) => {
  const { client } = useHostClient(host.id);
  const { byHost } = useAllTiles();
  const data = byHost[host.id];
  const status = data?.status ?? ConnectionStatus.Idle;
  const tiles = data?.tiles ?? [];

  const isReady = status === ConnectionStatus.Ready;
  const isConnecting = status === ConnectionStatus.Connecting;
  const isOffline = status === ConnectionStatus.Offline || status === ConnectionStatus.Idle;

  const dotColor = isReady ? COLORS.ok : isConnecting ? COLORS.warn : COLORS.error;
  const isRelayed = isReady && client?.isRelayed();
  const address = isRelayed ? 'Via relay' : (host.addresses[0] ?? '');

  const tileCount = tiles.length;
  const waitingCount = tiles.filter((t) => t.status === 'waiting').length;
  const workingCount = tiles.filter((t) => t.status === 'busy').length;

  const handlePress = () => !isOffline && onOpen(host);
  const handleLongPress = () => onLongPress(host);

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      style={({ pressed }) => [styles.card, isOffline && styles.dimmed, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${host.displayName || host.name}, ${isReady ? 'connected' : isConnecting ? 'connecting' : 'offline'}`}
    >
      <View style={styles.row}>
        <View style={[styles.icon, isOffline && styles.iconDim]}>
          <Feather name="monitor" size={20} color={isOffline ? COLORS.dim : COLORS.strong} />
        </View>
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{host.displayName || host.name}</Text>
            <View style={[styles.dot, { backgroundColor: dotColor }]} />
          </View>
          <Text style={styles.address} numberOfLines={1}>
            {isReady ? address : isConnecting ? `${address} · ${tiles.length} tiles` : 'Offline'}
          </Text>
        </View>
        {isReady ? (
          <View style={[styles.chip, styles.chipConnected]}>
            <Text style={styles.chipConnectedLabel}>Connected</Text>
          </View>
        ) : isConnecting ? (
          <Text style={styles.connectingLabel}>Connecting</Text>
        ) : (
          <Feather name="chevron-right" size={16} color={COLORS.dim} />
        )}
      </View>
      {isReady && (
        <View style={styles.stats}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{tileCount}</Text>
            <Text style={styles.statLabel}>tiles</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, waitingCount > 0 && styles.statWarn]}>{waitingCount}</Text>
            <Text style={styles.statLabel}>waiting</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statNum, workingCount > 0 && styles.statBusy]}>{workingCount}</Text>
            <Text style={styles.statLabel}>working</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
};

export default HostRow;
