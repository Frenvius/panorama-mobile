import React from 'react';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Chip from '~/components/commons/Chip';
import pageStyles from '~/styles/page.styles';
import { COLORS } from '~/usecase/util/constants';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useOpenTile } from '~/usecase/hooks/useOpenTile';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { tileFolders, terminalParams } from '~/usecase/converter/tile.converter';

import styles from './styles';

type NewTileParams = { host: string };

const KINDS = [
  { label: 'Shell', agent: null },
  { label: 'Claude', agent: 'claude' }
] as const;

const NewTilePage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { host } = useLocalSearchParams<NewTileParams>();
  const { client, status } = useHostClient(host);
  const { tiles } = useTiles(client, status);
  const { open, opening, error } = useOpenTile(client);
  const folders = React.useMemo(() => tileFolders(tiles), [tiles]);
  const [folder, setFolder] = React.useState('');
  const [agent, setAgent] = React.useState<string | null>(null);
  const cwd = folder || folders[0] || '';

  const submit = async () => {
    const tile = await open(cwd.trim(), agent);
    if (!tile) return;
    router.replace({ pathname: '/terminal', params: { ...terminalParams(host, tile), agent: agent ?? tile.agent ?? '' } });
  };

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: 'New terminal' }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Start</Text>
        <View style={styles.chips}>
          {KINDS.map((kind) => (
            <Chip key={kind.label} label={kind.label} selected={agent === kind.agent} onPress={() => setAgent(kind.agent)} />
          ))}
        </View>
        <Text style={styles.label}>Folder</Text>
        <TextInput
          value={cwd}
          onChangeText={setFolder}
          placeholder="Folder on the computer"
          placeholderTextColor={COLORS.dim}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        <View style={styles.chips}>
          {folders.map((path) => (
            <Chip key={path} label={path} selected={path === cwd} onPress={() => setFolder(path)} />
          ))}
        </View>
        {error && <Text style={pageStyles.error}>{error}</Text>}
        <Pressable style={[pageStyles.button, styles.submit]} disabled={opening || !cwd.trim()} onPress={submit}>
          {opening ? <ActivityIndicator color={COLORS.window} /> : <Text style={pageStyles.buttonLabel}>Open</Text>}
        </Pressable>
      </ScrollView>
    </View>
  );
};

export default NewTilePage;
