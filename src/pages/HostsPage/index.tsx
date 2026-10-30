import type { PairedHost } from '~/domain/interfaces/host.interface';

import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { View, Text, Alert, FlatList, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import HostRow from '~/components/Hosts/HostRow';
import { useHosts } from '~/usecase/context/HostsContext';
import { usePushRouting } from '~/usecase/hooks/usePushRouting';

const HostsPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { hosts, removeHost } = useHosts();
  usePushRouting();

  const openPair = () => router.push('/pair');

  const openHost = (host: PairedHost) => router.push({ pathname: '/host/[id]', params: { id: host.id } });

  const confirmRemove = (host: PairedHost) => {
    Alert.alert('Forget host', `Remove ${host.name} from this phone? Pair again to reconnect.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeHost(host.id) }
    ]);
  };

  const renderHeaderRight = () => (
    <Pressable hitSlop={8} onPress={openPair}>
      <Text style={pageStyles.headerAction}>Pair</Text>
    </Pressable>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: 'Panorama', headerRight: renderHeaderRight }} />
      {hosts.length === 0 ? (
        <View style={pageStyles.centered}>
          <Text style={pageStyles.heading}>No computers paired</Text>
          <Text style={pageStyles.body}>
            On your computer open Panorama, go to Settings, Mobile, and show the pairing code. Then scan it here.
          </Text>
          <Pressable style={pageStyles.button} onPress={openPair}>
            <Text style={pageStyles.buttonLabel}>Pair a computer</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={hosts}
          keyExtractor={(host) => host.id}
          contentContainerStyle={pageStyles.list}
          renderItem={({ item }) => <HostRow host={item} onOpen={openHost} onRemove={confirmRemove} />}
        />
      )}
    </View>
  );
};

export default HostsPage;
