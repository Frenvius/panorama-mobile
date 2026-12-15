import type { RemoteTile } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppHeader from '~/components/commons/AppHeader';
import SectionLabel from '~/components/commons/SectionLabel';
import { COLORS, FONTS, agentLabel } from '~/usecase/util/constants';
import { useAllTiles } from '~/usecase/context/AllTilesContext';
import { useAgentChat } from '~/usecase/hooks/useAgentChat';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useHosts } from '~/usecase/context/HostsContext';
import { terminalParams, tileLabel } from '~/usecase/converter/tile.converter';
import { isChatAgent } from '~/usecase/util/constants';

import styles from './styles';

const AGENT_COLORS: Record<string, string> = {
  claude: '#d97757',
  codex: COLORS.strong
};

interface PermissionInlineProps {
  hostId: string;
  tile: RemoteTile;
  onOpen: () => void;
}

const PermissionInline = ({ hostId, tile, onOpen }: PermissionInlineProps) => {
  const { client } = useHostClient(hostId);
  const { prompt, answer } = useAgentChat(isChatAgent(tile.agent) ? client : null, tile.tileId);

  const handleDeny = () => {
    if (!prompt) return;
    void answer(prompt, { action: 'deny' });
  };

  const handleAllow = () => {
    if (!prompt) return;
    void answer(prompt, { action: 'allow' });
  };

  const handleAlways = () => {
    if (!prompt) return;
    void answer(prompt, { action: 'always' });
  };

  if (!prompt || prompt.kind !== 'tool') {
    return (
      <Pressable style={styles.openBtn} onPress={onOpen} accessibilityRole="button">
        <Text style={styles.openLabel}>Open</Text>
      </Pressable>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      {prompt.summary.length > 0 && (
        <Text style={styles.commandBlock}>{prompt.summary}</Text>
      )}
      <View style={styles.actions}>
        <Pressable style={styles.denyBtn} onPress={handleDeny} accessibilityRole="button">
          <Text style={styles.denyLabel}>Deny</Text>
        </Pressable>
        <Pressable style={styles.allowBtn} onPress={handleAllow} accessibilityRole="button">
          <Text style={styles.allowLabel}>Allow</Text>
        </Pressable>
      </View>
      {prompt.always && (
        <Pressable onPress={handleAlways} accessibilityRole="button" style={{ paddingVertical: 4 }}>
          <Text style={{ color: COLORS.dim, fontSize: 12, textAlign: 'center' }}>Always allow</Text>
        </Pressable>
      )}
    </View>
  );
};

interface WaitingCardProps {
  hostId: string;
  tile: RemoteTile;
  hostName: string;
  onOpen: () => void;
}

const WaitingCard = ({ hostId, tile, hostName, onOpen }: WaitingCardProps) => {
  const agentColor = AGENT_COLORS[tile.agent ?? ''] ?? COLORS.faint;
  const chatCapable = isChatAgent(tile.agent);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.agentSwatch, { backgroundColor: agentColor }]} />
        <View style={styles.cardMeta}>
          <Text style={styles.cardTitle}>
            {agentLabel(tile.agent)}
            <Text style={{ fontWeight: '400', color: COLORS.dim }}> - {tileLabel(tile)}</Text>
          </Text>
          <Text style={[styles.cardSubtitle, styles.waitSubtitle]}>Waiting for permission</Text>
        </View>
      </View>
      {chatCapable
        ? <PermissionInline hostId={hostId} tile={tile} onOpen={onOpen} />
        : (
          <Pressable style={styles.openBtn} onPress={onOpen} accessibilityRole="button">
            <Text style={styles.openLabel}>Open</Text>
          </Pressable>
        )}
    </View>
  );
};

interface DoneCardProps {
  tile: RemoteTile;
  hostName: string;
  onOpen: () => void;
}

const DoneCard = ({ tile, hostName, onOpen }: DoneCardProps) => {
  const agentColor = AGENT_COLORS[tile.agent ?? ''] ?? COLORS.faint;
  const snippet = tile.snippet && 'text' in tile.snippet ? tile.snippet.text : null;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.agentSwatch, { backgroundColor: agentColor }]} />
        <View style={styles.cardMeta}>
          <Text style={styles.cardTitle}>
            {agentLabel(tile.agent)}
            <Text style={{ fontWeight: '400', color: COLORS.dim }}> - {tileLabel(tile)}</Text>
          </Text>
          {snippet ? <Text style={[styles.cardSubtitle, { color: COLORS.dim }]} numberOfLines={2}>{snippet}</Text> : null}
        </View>
        <Pressable style={styles.openBtn} onPress={onOpen} accessibilityRole="button">
          <Text style={styles.openLabel}>Open</Text>
        </Pressable>
      </View>
    </View>
  );
};

const ReviewPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { byHost } = useAllTiles();
  const { hosts } = useHosts();

  const hostName = (hostId: string): string => {
    const h = hosts.find((h) => h.id === hostId);
    return h?.displayName || h?.name || 'Unknown';
  };

  const allTilesFlat = React.useMemo(() => {
    return Object.entries(byHost).flatMap(([hostId, data]) =>
      data.tiles.map((tile) => ({ hostId, tile }))
    );
  }, [byHost]);

  const waitingTiles = allTilesFlat.filter(({ tile }) => tile.status === 'waiting');
  const doneTiles = allTilesFlat.filter(({ tile }) => tile.status === 'idle' && tile.alive);
  const liveTiles = allTilesFlat.filter(({ tile }) => tile.status === 'busy' || (tile.alive && tile.kind === 'terminal'));

  const totalWaiting = waitingTiles.length;

  const openTile = (hostId: string, tile: RemoteTile) => {
    router.push({ pathname: '/terminal', params: terminalParams(hostId, tile) });
  };

  const { markAllReadAll } = useAllTiles();
  const markAllSeen = () => markAllReadAll();

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <AppHeader
        title="Review"
        subtitle={`${totalWaiting} waiting`}
        right={
          <Pressable onPress={markAllSeen} accessibilityRole="button" accessibilityLabel="Mark all as seen">
            <Feather name="check-square" size={22} color={COLORS.text} />
          </Pressable>
        }
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {waitingTiles.length > 0 && (
          <>
            <SectionLabel label={`Needs you - ${totalWaiting}`} />
            {waitingTiles.map(({ hostId, tile }) => {
              const handleOpen = () => openTile(hostId, tile);
              return (
                <WaitingCard
                  key={`${hostId}:${tile.tileId}`}
                  hostId={hostId}
                  tile={tile}
                  hostName={hostName(hostId)}
                  onOpen={handleOpen}
                />
              );
            })}
          </>
        )}

        {doneTiles.length > 0 && (
          <>
            <SectionLabel label="Done" />
            {doneTiles.map(({ hostId, tile }) => {
              const handleOpen = () => openTile(hostId, tile);
              return (
                <DoneCard
                  key={`${hostId}:${tile.tileId}`}
                  tile={tile}
                  hostName={hostName(hostId)}
                  onOpen={handleOpen}
                />
              );
            })}
          </>
        )}

        {liveTiles.length > 0 && (
          <>
            <SectionLabel label="Live tiles" />
            <View style={styles.liveGroup}>
              {liveTiles.map(({ hostId, tile }, index) => {
                const isLast = index === liveTiles.length - 1;
                const handlePress = () => openTile(hostId, tile);
                return (
                  <Pressable
                    key={`${hostId}:${tile.tileId}`}
                    style={[styles.liveRow, isLast && styles.liveRowLast]}
                    onPress={handlePress}
                    accessibilityRole="button"
                  >
                    <Feather name="terminal" size={18} color={COLORS.dim} />
                    <Text style={styles.liveLabel} numberOfLines={1}>{tileLabel(tile)}</Text>
                    <Text style={styles.liveStatus}>{hostName(hostId)} - {tile.status ?? 'running'}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {waitingTiles.length === 0 && doneTiles.length === 0 && liveTiles.length === 0 && (
          <Text style={styles.emptyText}>Nothing needs you right now.</Text>
        )}
      </ScrollView>
    </View>
  );
};

export default ReviewPage;
