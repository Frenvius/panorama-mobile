import type { PairedHost } from '~/domain/interfaces/host.interface';

import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { View, Text, Alert, FlatList, Pressable, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import SheetSurface from '~/components/commons/SheetSurface';
import CircleButton from '~/components/commons/CircleButton';
import BottomSheet from '~/components/commons/BottomSheet';
import ListGroup, { ListRow, ListRowLabel } from '~/components/commons/ListGroup';
import HostRow from '~/components/Hosts/HostRow';
import { COLORS, FONTS } from '~/usecase/util/constants';
import { useHosts } from '~/usecase/context/HostsContext';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';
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
  const { setActiveHost } = useActiveHost();

  const openPair = () => router.push('/pair');
  const openSettings = () => router.push('/settings');

  const openHost = (host: PairedHost) => {
    setActiveHost(host.id);
    router.navigate('/(tabs)/tiles');
  };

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

  const startRename = () => setRenaming(true);
  const cancelRename = () => setRenaming(false);

  const renderHostItem = ({ item }: { item: PairedHost }) => (
    <HostRow host={item} onOpen={openHost} onLongPress={openMenu} />
  );

  const notifVisible = selected ? status === ConnectionStatus.Ready && caps.has('push.prefs') : false;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.top}>
        <Text style={styles.bigTitle}>Computers</Text>
        <CircleButton icon="settings" label="Settings" onPress={openSettings} />
      </View>

      <SheetSurface>
        {hosts.length === 0 ? (
          <View style={styles.emptyCenter}>
            <Text style={styles.emptyTitle}>No computers paired</Text>
            <Text style={styles.emptyBody}>
              On your computer open Panorama, go to Settings, Mobile, and show the pairing code. Then scan it here.
            </Text>
            <Pressable style={styles.emptyPairBtn} onPress={openPair} accessibilityRole="button">
              <Text style={styles.emptyPairLabel}>Pair a computer</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={hosts}
            keyExtractor={(host) => host.id}
            contentContainerStyle={styles.listContent}
            renderItem={renderHostItem}
            ListFooterComponent={
              <View style={{ gap: 12, marginTop: 4 }}>
                <Pressable style={styles.pairButton} onPress={openPair} accessibilityRole="button">
                  <Feather name="plus" size={20} color={COLORS.text} />
                  <Text style={styles.pairLabel}>Pair a computer</Text>
                </Pressable>
                <Text style={styles.hint}>Long-press a computer to rename, mute or forget it.</Text>
              </View>
            }
          />
        )}
      </SheetSurface>

      <BottomSheet visible={selected !== null} onClose={closeMenu}>
        {renaming ? (
          <>
            <TextInput
              accessibilityLabel="Computer name"
              style={styles.sheetNameInput}
              value={name}
              onChangeText={setName}
              autoFocus
              onSubmitEditing={saveName}
              placeholderTextColor={COLORS.dim}
              placeholder="Computer name"
            />
            <ListGroup>
              <ListRow onPress={saveName} last>
                <ListRowLabel>Save</ListRowLabel>
              </ListRow>
            </ListGroup>
            <ListGroup>
              <ListRow onPress={cancelRename} last>
                <ListRowLabel>Cancel</ListRowLabel>
              </ListRow>
            </ListGroup>
          </>
        ) : (
          <>
            <ListGroup>
              <ListRow onPress={startRename} last={!notifVisible}>
                <ListRowLabel>Rename</ListRowLabel>
              </ListRow>
              {notifVisible && (
                <ListRow onPress={openNotifications} last>
                  <ListRowLabel>Notifications</ListRowLabel>
                </ListRow>
              )}
            </ListGroup>
            <ListGroup>
              <ListRow onPress={openLog} last>
                <ListRowLabel>Connection log</ListRowLabel>
              </ListRow>
            </ListGroup>
            <ListGroup>
              <ListRow onPress={forget} last>
                <Text style={styles.sheetDestructive}>Forget</Text>
              </ListRow>
            </ListGroup>
          </>
        )}
      </BottomSheet>
    </View>
  );
};

export default HostsPage;
