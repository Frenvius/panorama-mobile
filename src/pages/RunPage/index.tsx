import type { RunKind } from '~/domain/interfaces/run.interface';

import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import AppHeader from '~/components/commons/AppHeader';
import SheetSurface from '~/components/commons/SheetSurface';
import RunSection from '~/components/Run/RunSection';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useRunOverview } from '~/usecase/hooks/useRunOverview';

import styles from './styles';

type RunParams = { host: string; tile: string; title: string };

const RUN_KINDS: RunKind[] = ['run', 'build'];

const RunPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { host, tile, title } = useLocalSearchParams<RunParams>();
  const { client, status } = useHostClient(host);
  const { overview, error, start, stop } = useRunOverview(client, status, tile);

  const openLogs = (kind: RunKind) => {
    const run = overview?.[kind];
    if (!run?.sessionId) return;
    router.push({
      pathname: '/terminal',
      params: { host, kind, agent: '', tile: run.sessionId, title: run.cmd ?? kind }
    });
  };

  const commandsFor = (kind: RunKind) =>
    overview?.commands.filter((c) => c.kind === kind).map((c) => c.cmd) ?? [];

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Run" subtitle={overview?.cwd ?? title} />
      {error && <Text style={pageStyles.error}>{error}</Text>}
      <SheetSurface>
        <ScrollView contentContainerStyle={styles.content}>
          {overview &&
            RUN_KINDS.map((kind) => (
              <RunSection
                key={kind}
                kind={kind}
                status={overview[kind]}
                commands={commandsFor(kind)}
                onStart={start}
                onStop={stop}
                onLogs={openLogs}
              />
            ))}
        </ScrollView>
      </SheetSurface>
    </View>
  );
};

export default RunPage;
