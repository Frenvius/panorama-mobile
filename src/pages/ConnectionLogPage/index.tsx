import type { ConnectionEvent } from '~/adapter/transport/panorama.client';

import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { FlatList, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppHeader from '~/components/commons/AppHeader';
import Card from '~/components/commons/Card';
import CircleButton from '~/components/commons/CircleButton';
import SheetSurface from '~/components/commons/SheetSurface';
import { COLORS } from '~/usecase/util/constants';
import { useHosts } from '~/usecase/context/HostsContext';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

import styles from './styles';

const statusInfo = (status: ConnectionStatus, events: ConnectionEvent[]): { label: string; color: string } => {
  const endpoint = events[0]?.endpoint ?? '';
  if (status === ConnectionStatus.Ready) {
    return { label: endpoint === 'relay' ? 'Via relay' : 'Connected on LAN', color: COLORS.ok };
  }
  if (status === ConnectionStatus.Connecting) return { label: 'Connecting', color: COLORS.warn };
  if (status === ConnectionStatus.Denied) return { label: 'Denied', color: COLORS.error };
  return { label: 'Offline', color: COLORS.dim };
};

const eventDotColor = (message: string): string => {
  const m = message.toLowerCase();
  if (m.includes('connected') || m.includes('resumed') || m.includes('ok') || m.includes('pinned')) return COLORS.ok;
  if (m.includes('error') || m.includes('failed') || m.includes('timed out') || m.includes('denied')) return COLORS.error;
  if (m.includes('reconnecting') || m.includes('network') || m.includes('changed') || m.includes('relay closed')) return COLORS.warn;
  return COLORS.dim;
};

const ConnectionLogPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hosts } = useHosts();
  const { client, status } = useHostClient(id);
  const [events, setEvents] = React.useState<ConnectionEvent[]>([]);
  const host = hosts.find((item) => item.id === id);
  const hostName = host?.displayName || host?.name || '';
  const info = statusInfo(status, events);

  React.useEffect(() => {
    if (!client) return;
    const update = () => setEvents(client.getEvents().reverse());
    const unsubscribe = client.onEvent(update);
    update();
    return unsubscribe;
  }, [client]);

  const shareReport = () => {
    const lines = events.map((event) => `${new Date(event.time).toISOString()} | ${event.endpoint} | ${event.message}`);
    void Share.share({ message: [`Connection log: ${host?.displayName || host?.name || 'Computer'}`, ...lines].join('\n') });
  };

  const shareButton = <CircleButton icon="share" label="Copy report" onPress={shareReport} />;

  const renderItem = ({ item }: { item: ConnectionEvent }) => (
    <View style={styles.timelineEntry}>
      <View style={styles.dotCol}>
        <View style={[styles.dot, { backgroundColor: eventDotColor(item.message) }]} />
      </View>
      <View style={styles.entryContent}>
        <Text style={styles.entryMessage}>{item.message}</Text>
        <Text style={styles.entryMeta}>
          {new Date(item.time).toLocaleTimeString()} · {item.endpoint}
        </Text>
      </View>
    </View>
  );

  const listHeader = (
    <Card style={styles.statusCard}>
      <View style={[styles.dot, { backgroundColor: info.color }]} />
      <Text style={styles.statusText}>{info.label}</Text>
    </Card>
  );

  const listEmpty = events.length === 0
    ? <Text style={styles.emptyText}>No connection events yet.</Text>
    : undefined;

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Connection log" subtitle={hostName} right={shareButton} />
      <SheetSurface>
        <FlatList
          data={events}
          keyExtractor={(_, index) => String(index)}
          contentContainerStyle={styles.content}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          renderItem={renderItem}
        />
      </SheetSurface>
    </View>
  );
};

export default ConnectionLogPage;
