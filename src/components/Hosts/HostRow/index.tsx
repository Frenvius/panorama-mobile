import type { PairedHost } from '~/domain/interfaces/host.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import StatusDot from '~/components/commons/StatusDot';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { hostSummary } from '~/usecase/converter/tile.converter';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

import styles from './styles';

interface HostRowProps {
  host: PairedHost;
  onOpen: (host: PairedHost) => void;
  onRemove: (host: PairedHost) => void;
}

const HostRow = ({ host, onOpen, onRemove }: HostRowProps) => {
  const { client, status } = useHostClient(host.id);
  const { tiles } = useTiles(client, status);
  const ready = status === ConnectionStatus.Ready;
  const route = ready && client?.isRelayed() ? 'Via relay' : host.addresses[0];

  return (
    <Pressable
      onPress={() => onOpen(host)}
      onLongPress={() => onRemove(host)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={styles.name}>{host.displayName || host.name}</Text>
        <Text style={styles.summary}>{ready ? hostSummary(tiles) : 'Offline'}</Text>
        <Text style={styles.address}>{route}</Text>
      </View>
      <StatusDot status={status} />
    </Pressable>
  );
};

export default HostRow;
