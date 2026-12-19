import React from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AgentLogo from '~/components/commons/AgentLogo';
import PanoramaLogo from '~/components/commons/PanoramaLogo';
import CircleButton from '~/components/commons/CircleButton';
import SheetSurface from '~/components/commons/SheetSurface';
import HostSwitcher from '~/components/Hosts/HostSwitcher';
import Composer from '~/components/Terminal/Composer';
import FolderSheet from '~/components/Tiles/FolderSheet';
import { COLORS } from '~/usecase/util/constants';
import { useHosts } from '~/usecase/context/HostsContext';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useKeyboardInset } from '~/usecase/hooks/useKeyboardInset';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useOpenTile } from '~/usecase/hooks/useOpenTile';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';
import { useChatTargets } from '~/usecase/hooks/useChatTargets';
import { useAttachments } from '~/usecase/hooks/useAttachments';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { useAllTiles } from '~/usecase/context/AllTilesContext';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { setPendingPrompt } from '~/usecase/store/pendingPrompts';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { terminalParams, tileFolders } from '~/usecase/converter/tile.converter';

import styles from './styles';

const baseName = (path: string): string => path.split(/[\\/]/).filter(Boolean).pop() ?? path;

interface HomeComposerProps {
  hostId: string;
}

const HomeComposer = ({ hostId }: HomeComposerProps) => {
  const router = useRouter();
  const { prefs, setPrefs } = usePrefs();
  const { client, status } = useHostClient(hostId);
  const { tiles } = useTiles(client, status);
  const caps = useCaps(hostId);
  const { open, openChat, error } = useOpenTile(client);
  const draftKey = `home:${hostId}`;
  const attachments = useAttachments(client, '', draftKey);
  const folders = React.useMemo(() => tileFolders(tiles), [tiles]);
  const targets = useChatTargets(client, status);
  const [targetKey, setTargetKey] = React.useState('claude');
  const choices = caps.has('chat.open') ? targets : targets.filter((t) => t.agent !== 'custom');
  const target = choices.find((t) => t.key === targetKey) ?? choices[0];
  const [folderSheetOpen, setFolderSheetOpen] = React.useState(false);
  const [customFolder, setCustomFolder] = React.useState<string | null>(null);

  const currentFolder = (() => {
    if (prefs.lastFolder && prefs.lastFolder === customFolder) return customFolder;
    if (prefs.lastFolder && (folders.includes(prefs.lastFolder) || folders.length === 0)) return prefs.lastFolder;
    return folders[0] ?? null;
  })();

  const cycleAgent = () => {
    const index = choices.findIndex((t) => t.key === target.key);
    setTargetKey(choices[(index + 1) % choices.length].key);
  };

  const openFolderSheet = () => setFolderSheetOpen(true);
  const closeFolderSheet = () => setFolderSheetOpen(false);
  const chooseFolder = (folder: string) => {
    setCustomFolder(folders.includes(folder) ? null : folder);
    setPrefs({ lastFolder: folder });
  };

  const send = async (text: string): Promise<boolean> => {
    if (!currentFolder || status !== ConnectionStatus.Ready) return false;
    const prompt = text.trim();
    if (!prompt && attachments.images.length === 0 && attachments.files.length === 0) return false;
    const tile = caps.has('chat.open')
      ? await openChat(currentFolder, { agent: target.agent, model: target.model })
      : await open(currentFolder, target.agent);
    if (!tile) return false;
    setPendingPrompt(tile.tileId, attachments.detach());
    router.push({ pathname: '/terminal', params: { ...terminalParams(hostId, tile), prompt } });
    return true;
  };

  if (!currentFolder) return null;

  return (
    <View style={styles.composer}>
      <View style={styles.chipRow}>
        <Pressable onPress={cycleAgent} style={[styles.chip, styles.agentChip]} accessibilityRole="button" accessibilityLabel={`Agent, ${target.label}`}>
          <AgentLogo agent={target.agent} />
          <Text style={styles.agentLabel}>{target.label}</Text>
          <Feather name="chevron-down" size={12} color={COLORS.dim} />
        </Pressable>
        <Pressable
          onPress={openFolderSheet}
          style={[styles.chip, styles.folderChip]}
          accessibilityRole="button"
          accessibilityLabel={`Folder, ${baseName(currentFolder)}`}
        >
          <Feather name="folder" size={14} color={COLORS.dim} />
          <Text style={styles.folderLabel} numberOfLines={1} ellipsizeMode="tail">{baseName(currentFolder)}</Text>
          <Feather name="chevron-down" size={12} color={COLORS.dim} />
        </Pressable>
      </View>
      {(error ?? attachments.error) && <Text style={styles.error}>{error ?? attachments.error}</Text>}
      <Composer
        draftKey={draftKey}
        placeholder={`Ask ${target.label}`}
        onSubmit={send}
        attachments={{
          files: attachments.files,
          images: attachments.images,
          model: null,
          effort: null,
          uploadProgress: attachments.uploadProgress,
          onAddFile: attachments.addFile,
          onAddImage: attachments.addImage,
          onRemoveFile: attachments.removeFile,
          onRemoveImage: attachments.removeImage
        }}
      />
      <FolderSheet
        client={client}
        canComplete={caps.has('fs.dirs')}
        folders={folders}
        value={currentFolder}
        visible={folderSheetOpen}
        onClose={closeFolderSheet}
        onChange={chooseFolder}
      />
    </View>
  );
};

const HomePage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardInset = useKeyboardInset();
  const screenRef = React.useRef<React.ComponentRef<typeof View>>(null);
  const [spaceBelow, setSpaceBelow] = React.useState(0);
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

  const measureSpaceBelow = () => {
    screenRef.current?.measureInWindow((_x, y, _width, height) => {
      setSpaceBelow(Math.max(0, Dimensions.get('screen').height - (y + height)));
    });
  };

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
            <PanoramaLogo size={72} />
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
    <View
      ref={screenRef}
      onLayout={measureSpaceBelow}
      style={[styles.screen, { paddingTop: insets.top, paddingBottom: Math.max(0, keyboardInset - spaceBelow) }]}
    >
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
            <PanoramaLogo size={72} />
            <View style={styles.textGroup}>
              <Text style={styles.title}>What are we shipping today?</Text>
              <Text style={styles.subtitle}>{tileCount} {tileCount === 1 ? 'tile' : 'tiles'} live on {hostName}</Text>
            </View>
          </View>
          {hostId && <HomeComposer key={hostId} hostId={hostId} />}
        </ScrollView>
      </SheetSurface>

      <HostSwitcher visible={hostSheetOpen} onClose={closeHostSheet} />
    </View>
  );
};

export default HomePage;
