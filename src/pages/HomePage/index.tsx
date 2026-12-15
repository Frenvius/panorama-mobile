import React from 'react';
import { View, Text, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Rect, Path } from 'react-native-svg';

import CircleButton from '~/components/commons/CircleButton';
import SheetSurface from '~/components/commons/SheetSurface';
import HostSwitcher from '~/components/Hosts/HostSwitcher';
import Composer from '~/components/Terminal/Composer';
import { COLORS, CHAT_AGENTS, agentLabel } from '~/usecase/util/constants';
import { useHosts } from '~/usecase/context/HostsContext';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useOpenTile } from '~/usecase/hooks/useOpenTile';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';
import { useAttachments } from '~/usecase/hooks/useAttachments';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { useAllTiles } from '~/usecase/context/AllTilesContext';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { setPendingPrompt } from '~/usecase/store/pendingPrompts';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { terminalParams, tileFolders } from '~/usecase/converter/tile.converter';

import styles from './styles';

const AGENT_COLORS: Record<string, string> = {
  claude: '#d97757',
  codex: COLORS.strong
};

const PanoramaMark = () => (
  <Svg width={56} height={56} viewBox="0 0 56 56">
    <Rect x={4} y={4} width={22} height={22} rx={6} fill={COLORS.accent} />
    <Rect x={30} y={4} width={22} height={22} rx={6} fill="none" stroke={COLORS.faint} strokeWidth={2} />
    <Rect x={4} y={30} width={22} height={22} rx={6} fill="none" stroke={COLORS.faint} strokeWidth={2} />
    <Rect x={30} y={30} width={22} height={22} rx={6} fill="none" stroke={COLORS.faint} strokeWidth={2} />
    <Path d="M10 15l4 -3 -4 -3" stroke={COLORS.window} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const baseName = (path: string): string => path.split(/[\\/]/).filter(Boolean).pop() ?? path;

interface HomeComposerProps {
  hostId: string;
}

const HomeComposer = ({ hostId }: HomeComposerProps) => {
  const router = useRouter();
  const { prefs } = usePrefs();
  const { client, status } = useHostClient(hostId);
  const { tiles } = useTiles(client, status);
  const caps = useCaps(hostId);
  const { open, openChat, error } = useOpenTile(client);
  const draftKey = `home:${hostId}`;
  const attachments = useAttachments(client, '', draftKey);
  const folders = React.useMemo(() => tileFolders(tiles), [tiles]);
  const agentIndex = React.useRef(0);
  const [agentKey, setAgentKey] = React.useState<(typeof CHAT_AGENTS)[number]>(CHAT_AGENTS[0]);

  const currentFolder = (() => {
    if (prefs.lastFolder && (folders.includes(prefs.lastFolder) || folders.length === 0)) return prefs.lastFolder;
    return folders[0] ?? null;
  })();

  const cycleAgent = () => {
    agentIndex.current = (agentIndex.current + 1) % CHAT_AGENTS.length;
    setAgentKey(CHAT_AGENTS[agentIndex.current]);
  };

  const send = async (text: string): Promise<boolean> => {
    if (!currentFolder || status !== ConnectionStatus.Ready) return false;
    const prompt = text.trim();
    if (!prompt && attachments.images.length === 0 && attachments.files.length === 0) return false;
    const tile = caps.has('chat.open')
      ? await openChat(currentFolder, agentKey)
      : await open(currentFolder, agentKey);
    if (!tile) return false;
    setPendingPrompt(tile.tileId, attachments.detach());
    router.push({ pathname: '/terminal', params: { ...terminalParams(hostId, tile), prompt } });
    return true;
  };

  if (!currentFolder) return null;

  return (
    <View style={styles.composer}>
      <View style={styles.chipRow}>
        <Pressable onPress={cycleAgent} style={[styles.chip, styles.agentChip]} accessibilityRole="button" accessibilityLabel={`Agent, ${agentLabel(agentKey)}`}>
          <View style={[styles.agentSwatch, { backgroundColor: AGENT_COLORS[agentKey] ?? COLORS.faint }]} />
          <Text style={styles.agentLabel}>{agentLabel(agentKey)}</Text>
          <Feather name="chevron-down" size={12} color={COLORS.dim} />
        </Pressable>
        <View style={[styles.chip, styles.folderChip]}>
          <Feather name="folder" size={14} color={COLORS.dim} />
          <Text style={styles.folderLabel} numberOfLines={1} ellipsizeMode="tail">{baseName(currentFolder)}</Text>
        </View>
      </View>
      {(error ?? attachments.error) && <Text style={styles.error}>{error ?? attachments.error}</Text>}
      <Composer
        draftKey={draftKey}
        placeholder={`Ask ${agentLabel(agentKey)} in ${baseName(currentFolder)}`}
        onSubmit={send}
        attachments={{
          files: attachments.files,
          images: attachments.images,
          model: null,
          effort: null,
          onAddFile: attachments.addFile,
          onAddImage: attachments.addImage,
          onRemoveFile: attachments.removeFile,
          onRemoveImage: attachments.removeImage
        }}
      />
    </View>
  );
};

const HomePage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { hosts } = useHosts();
  const { host, hostId } = useActiveHost();
  const { byHost, hasUnread } = useAllTiles();
  const [hostSheetOpen, setHostSheetOpen] = React.useState(false);

  const hostData = hostId ? byHost[hostId] : null;
  const connected = hostData?.status === ConnectionStatus.Ready;
  const tileCount = hostData?.tiles.length ?? 0;

  const hasWaiting = React.useMemo(
    () => Object.values(byHost).some((d) => d.tiles.some((t) => t.status === 'waiting')),
    [byHost]
  );

  const hasBellDot = hasWaiting || hasUnread;
  const hostName = (host?.displayName || host?.name) ?? '';

  const openSettings = () => router.push('/settings');
  const openReview = () => router.push('/review');
  const openPair = () => router.push('/pair');
  const openHostSheet = () => setHostSheetOpen(true);
  const closeHostSheet = () => setHostSheetOpen(false);

  if (hosts.length === 0) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <CircleButton icon="menu" label="Open menu" size={48} onPress={openSettings} />
          <View style={{ width: 48 }} />
          <View style={{ width: 48 }} />
        </View>
        <SheetSurface borderRadius={32}>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.emptyCenter}>
            <PanoramaMark />
            <Text style={styles.emptyTitle}>Pair your computer</Text>
            <Pressable onPress={openPair} style={styles.pairButton}>
              <Text style={styles.pairLabel}>Pair a computer</Text>
            </Pressable>
          </ScrollView>
        </SheetSurface>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={[styles.screen, { paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.topBar}>
        <CircleButton icon="menu" label="Open menu" size={48} onPress={openSettings} />
        <Pressable style={styles.hostChip} onPress={openHostSheet} accessibilityRole="button" accessibilityLabel={`Switch host, ${hostName} ${connected ? 'connected' : 'offline'}`}>
          <View style={[styles.statusDot, { backgroundColor: connected ? COLORS.ok : COLORS.faint }]} />
          <Text style={styles.hostChipText} numberOfLines={1}>{hostName}</Text>
          <Feather name="chevron-down" size={14} color={COLORS.dim} />
        </Pressable>
        <CircleButton
          icon="bell"
          label={`Review${hasBellDot ? ', agents need you' : ''}`}
          size={48}
          badgeColor={hasBellDot ? COLORS.warn : undefined}
          onPress={openReview}
        />
      </View>

      <SheetSurface borderRadius={32}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps="handled">
          <View style={styles.center}>
            <PanoramaMark />
            <View style={styles.textGroup}>
              <Text style={styles.title}>What are we shipping today?</Text>
              <Text style={styles.subtitle}>{tileCount} {tileCount === 1 ? 'tile' : 'tiles'} live on {hostName}</Text>
            </View>
          </View>
          {hostId && <HomeComposer key={hostId} hostId={hostId} />}
        </ScrollView>
      </SheetSurface>

      <HostSwitcher visible={hostSheetOpen} onClose={closeHostSheet} />
    </KeyboardAvoidingView>
  );
};

export default HomePage;
