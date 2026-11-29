import type { ConnectionEvent } from '~/adapter/transport/panorama.client';

import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { FlatList, Pressable, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import { useHosts } from '~/usecase/context/HostsContext';

import styles from './styles';

const ConnectionLogPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hosts, clientFor } = useHosts();
  const insets = useSafeAreaInsets();
  const host = hosts.find((item) => item.id === id);
  const client = clientFor(id);
  const [events, setEvents] = React.useState<ConnectionEvent[]>([]);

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

  const renderHeaderRight = () => (
    <Pressable hitSlop={8} onPress={shareReport}><Text style={pageStyles.headerAction}>Copy report</Text></Pressable>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: 'Connection log', headerRight: renderHeaderRight }} />
      <FlatList
        data={events}
        keyExtractor={(_, index) => String(index)}
        contentContainerStyle={pageStyles.list}
        ListEmptyComponent={<Text style={pageStyles.body}>No connection events yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.entry}>
            <Text style={styles.meta}>{new Date(item.time).toLocaleString()} - {item.endpoint}</Text>
            <Text style={styles.message}>{item.message}</Text>
          </View>
        )}
      />
    </View>
  );
};

export default ConnectionLogPage;
