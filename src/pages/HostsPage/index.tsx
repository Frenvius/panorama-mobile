import type { PairedHost } from '~/domain/interfaces/host.interface';

import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { View, Text, Alert, FlatList, Pressable, Modal, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import HostRow from '~/components/Hosts/HostRow';
import IconButton from '~/components/commons/IconButton';
import { useHosts } from '~/usecase/context/HostsContext';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { usePushRouting } from '~/usecase/hooks/usePushRouting';

import styles from './styles';

const HostsPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { hosts, removeHost, renameHost } = useHosts();
  const [selected, setSelected] = React.useState<PairedHost | null>(null);
  const { status } = useHostClient(selected?.id ?? '');
  const caps = useCaps(selected?.id ?? '');
  const [renaming, setRenaming] = React.useState(false);
  const [name, setName] = React.useState('');
  usePushRouting();

  const openPair = () => router.push('/pair');

  const openHost = (host: PairedHost) => router.push({ pathname: '/host/[id]', params: { id: host.id } });

  const confirmRemove = (host: PairedHost) => {
    Alert.alert('Forget host', `Remove ${host.displayName || host.name} from this phone? Pair again to reconnect.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeHost(host.id) }
    ]);
  };

  const openMenu = (host: PairedHost) => {
    setSelected(host);
    setRenaming(false);
    setName(host.displayName || host.name);
  };

  const closeMenu = () => setSelected(null);
  const saveName = () => {
    if (selected) renameHost(selected.id, name);
    closeMenu();
  };
  const openLog = () => {
    if (selected) router.push({ pathname: '/connection-log', params: { id: selected.id } });
    closeMenu();
  };
  const openNotifications = () => {
    if (selected) router.push({ pathname: '/notifications', params: { id: selected.id } });
    closeMenu();
  };
  const forget = () => {
    if (selected) confirmRemove(selected);
    closeMenu();
  };

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
      <IconButton icon="settings" label="Settings" onPress={() => router.push('/settings')} />
      <Pressable hitSlop={8} onPress={openPair} accessibilityRole="button">
        <Text style={pageStyles.headerAction}>Pair</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: 'Panorama', headerRight: renderHeaderRight }} />
      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={closeMenu}>
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={pageStyles.heading}>{renaming ? 'Rename computer' : selected?.displayName || selected?.name}</Text>
            {renaming ? (
              <>
                <TextInput accessibilityLabel="Computer name" style={styles.input} value={name} onChangeText={setName} autoFocus onSubmitEditing={saveName} />
                <Pressable onPress={saveName}><Text style={pageStyles.headerAction}>Save</Text></Pressable>
              </>
            ) : (
              <>
                <Pressable onPress={() => setRenaming(true)}><Text style={pageStyles.headerAction}>Rename</Text></Pressable>
                {status === ConnectionStatus.Ready && caps.has('push.prefs') && <Pressable onPress={openNotifications}><Text style={pageStyles.headerAction}>Notifications</Text></Pressable>}
                <Pressable onPress={openLog}><Text style={pageStyles.headerAction}>Connection log</Text></Pressable>
                <Pressable onPress={forget}><Text style={styles.destructive}>Forget</Text></Pressable>
              </>
            )}
            <Pressable onPress={closeMenu}><Text style={pageStyles.headerAction}>Cancel</Text></Pressable>
          </View>
        </View>
      </Modal>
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
          renderItem={({ item }) => <HostRow host={item} onOpen={openHost} onRemove={openMenu} />}
        />
      )}
    </View>
  );
};

export default HostsPage;
