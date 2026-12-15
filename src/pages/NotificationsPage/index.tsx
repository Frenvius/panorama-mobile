import type { PushPrefs } from '~/domain/interfaces/push.interface';

import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, Switch, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppHeader from '~/components/commons/AppHeader';
import Card from '~/components/commons/Card';
import Chip from '~/components/commons/Chip';
import ListGroup, { ListRow } from '~/components/commons/ListGroup';
import SectionLabel from '~/components/commons/SectionLabel';
import SheetSurface from '~/components/commons/SheetSurface';
import { COLORS } from '~/usecase/util/constants';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useHosts } from '~/usecase/context/HostsContext';
import { wave2Service } from '~/usecase/service/wave2';
import { tileLabel, folderLabel } from '~/usecase/converter/tile.converter';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

import styles from './styles';

const NotificationsPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hosts } = useHosts();
  const { client, status } = useHostClient(id);
  const caps = useCaps(id);
  const { tiles } = useTiles(client, status);
  const [prefs, setPrefs] = React.useState<PushPrefs | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const available = status === ConnectionStatus.Ready && caps.has('push.prefs');
  const host = hosts.find((h) => h.id === id);
  const hostName = host?.displayName || host?.name || '';

  React.useEffect(() => {
    let active = true;
    setPrefs(null);
    if (client && available) {
      void wave2Service.pushPrefs(client).then((result) => {
        if (active) { setPrefs(result); setError(null); }
      }).catch((reason) => { if (active) setError(String(reason)); });
    }
    return () => { active = false; };
  }, [client, available]);

  const update = async (request: () => Promise<PushPrefs>) => {
    setBusy(true);
    try {
      setPrefs(await request());
      setError(null);
    } catch (reason) {
      setError(String(reason));
    } finally {
      setBusy(false);
    }
  };

  const setAway = (value: boolean) => {
    if (client) void update(() => wave2Service.setPushPrefs(client, { onlyWhenAway: value }));
  };
  const setSound = (value: boolean) => {
    if (client) void update(() => wave2Service.setPushPrefs(client, { sound: value }));
  };
  const unmute = (tileId: string) => {
    if (client) void update(() => wave2Service.mute(client, tileId, false));
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Notifications" subtitle={hostName} />
      <SheetSurface>
        <ScrollView contentContainerStyle={styles.content}>
          {!available && (
            <Card>
              <View style={styles.unavailableCard}>
                <Text style={styles.unavailableText}>Notification settings are unavailable.</Text>
              </View>
            </Card>
          )}
          {error && <Text style={styles.errorText}>{error}</Text>}
          {available && prefs && (
            <>
              {caps.has('push.setPrefs') && (
                <>
                  <SectionLabel label="Alerts" />
                  <ListGroup>
                    <ListRow>
                      <View style={styles.alertText}>
                        <Text style={styles.alertTitle}>Only when away</Text>
                        <Text style={styles.alertDescription}>Skip pushes while you are at the computer</Text>
                      </View>
                      <Switch
                        value={prefs.onlyWhenAway}
                        onValueChange={setAway}
                        disabled={busy}
                        accessibilityLabel="Only when away"
                        trackColor={{ false: COLORS.ghostBorder, true: COLORS.accent }}
                        thumbColor={COLORS.strong}
                      />
                    </ListRow>
                    <ListRow last>
                      <View style={styles.alertText}>
                        <Text style={styles.alertTitle}>Sound</Text>
                        <Text style={styles.alertDescription}>Play a sound with each push</Text>
                      </View>
                      <Switch
                        value={prefs.sound}
                        onValueChange={setSound}
                        disabled={busy}
                        accessibilityLabel="Sound"
                        trackColor={{ false: COLORS.ghostBorder, true: COLORS.accent }}
                        thumbColor={COLORS.strong}
                      />
                    </ListRow>
                  </ListGroup>
                </>
              )}
              <SectionLabel label={`Muted tiles · ${prefs.mutedTiles.length}`} />
              {prefs.mutedTiles.length === 0 ? (
                <ListGroup>
                  <ListRow last>
                    <Text style={styles.emptyText}>No muted tiles.</Text>
                  </ListRow>
                </ListGroup>
              ) : (
                <ListGroup>
                  {prefs.mutedTiles.map((tileId, idx) => {
                    const tile = tiles.find((item) => item.tileId === tileId);
                    const label = tile ? tileLabel(tile) : tileId;
                    const sub = tile
                      ? tile.cwd
                        ? `${folderLabel(tile.cwd).name} · ${tile.kind}`
                        : tile.kind
                      : '';
                    const handleUnmute = () => unmute(tileId);
                    return (
                      <ListRow key={tileId} last={idx === prefs.mutedTiles.length - 1}>
                        <View style={styles.tileText}>
                          <Text style={styles.tileName} numberOfLines={1}>{label}</Text>
                          {sub ? <Text style={styles.tileSub} numberOfLines={1}>{sub}</Text> : null}
                        </View>
                        {caps.has('push.mute') && (
                          <Chip label="Unmute" onPress={handleUnmute} />
                        )}
                      </ListRow>
                    );
                  })}
                </ListGroup>
              )}
            </>
          )}
        </ScrollView>
      </SheetSurface>
    </View>
  );
};

export default NotificationsPage;
