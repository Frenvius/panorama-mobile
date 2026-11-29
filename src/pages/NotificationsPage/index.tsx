import type { PushPrefs } from '~/domain/interfaces/push.interface';

import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, Switch, Pressable, ScrollView } from 'react-native';

import pageStyles from '~/styles/page.styles';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { wave2Service } from '~/usecase/service/wave2';
import { tileLabel } from '~/usecase/converter/tile.converter';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

import styles from './styles';

const NotificationsPage = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { client, status } = useHostClient(id);
  const caps = useCaps(id);
  const { tiles } = useTiles(client, status);
  const [prefs, setPrefs] = React.useState<PushPrefs | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const available = status === ConnectionStatus.Ready && caps.has('push.prefs');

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
    <View style={pageStyles.screen}>
      <Stack.Screen options={{ title: 'Notifications' }} />
      {!available && <Text style={pageStyles.banner}>Notification settings are unavailable.</Text>}
      {error && <Text style={pageStyles.error}>{error}</Text>}
      {available && prefs && <ScrollView contentContainerStyle={pageStyles.list}>
        {caps.has('push.setPrefs') && <><View style={styles.row}>
          <Text style={styles.label}>Only when away from the computer</Text>
          <Switch accessibilityLabel="Only when away from the computer" value={prefs.onlyWhenAway} onValueChange={setAway} disabled={busy} />
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Sound</Text>
          <Switch accessibilityLabel="Sound" value={prefs.sound} onValueChange={setSound} disabled={busy} />
        </View></>}
        <Text style={pageStyles.heading}>Muted tiles</Text>
        {prefs.mutedTiles.length === 0 && <Text style={styles.label}>No muted tiles.</Text>}
        {prefs.mutedTiles.map((tileId) => {
          const tile = tiles.find((item) => item.tileId === tileId);
          return <View style={styles.row} key={tileId}>
            <Text style={styles.label}>{tile ? tileLabel(tile) : tileId}</Text>
            {caps.has('push.mute') && <Pressable accessibilityRole="button" accessibilityLabel={`Unmute ${tile ? tileLabel(tile) : tileId}`} disabled={busy} onPress={() => unmute(tileId)}>
              <Text style={pageStyles.headerAction}>Unmute</Text>
            </Pressable>}
          </View>;
        })}
      </ScrollView>}
    </View>
  );
};

export default NotificationsPage;
