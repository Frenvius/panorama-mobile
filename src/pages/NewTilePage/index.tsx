import type { ConversationAgent } from '~/domain/interfaces/conversation.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';

import AppHeader from '~/components/commons/AppHeader';
import ListGroup from '~/components/commons/ListGroup';
import PillButton from '~/components/commons/PillButton';
import SectionLabel from '~/components/commons/SectionLabel';
import SheetSurface from '~/components/commons/SheetSurface';
import { COLORS } from '~/usecase/util/constants';
import { useTiles } from '~/usecase/hooks/useTiles';
import FolderRow from '~/components/Tiles/FolderRow';
import Chip from '~/components/commons/Chip';
import Segmented from '~/components/commons/Segmented';
import KindOption from '~/components/Tiles/KindOption';
import ProjectAccountsSheet from '~/components/Tiles/ProjectAccountsSheet';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useOpenTile } from '~/usecase/hooks/useOpenTile';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useChatTargets } from '~/usecase/hooks/useChatTargets';
import { useConversations } from '~/usecase/hooks/useConversations';
import { useDirCompletions } from '~/usecase/hooks/useDirCompletions';
import { useHosts } from '~/usecase/context/HostsContext';
import ConversationSheet from '~/components/Chat/ConversationSheet';
import {
  sameFolder,
  tileFolders,
  folderLabel,
  matchFolders,
  pathSeparator,
  listTileSpaces,
  terminalParams,
  trimTrailingSeparator
} from '~/usecase/converter/tile.converter';

import styles from './styles';

type NewTileParams = { host: string };

type KindDef = { label: string; model?: string; agent: ConversationAgent | null };

const KINDS: KindDef[] = [
  { label: 'Claude', agent: 'claude' },
  { label: 'Codex', agent: 'codex' },
  { label: 'Shell', agent: null }
];

const kindKey = (kind: KindDef) => kind.model ?? kind.agent ?? 'shell';

const RECENT_LIMIT = 6;

const MODES = [
  { value: 'chat', label: 'Chat' },
  { value: 'terminal', label: 'Terminal' }
];

const NewTilePage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { host } = useLocalSearchParams<NewTileParams>();
  const { hosts } = useHosts();
  const { client, status } = useHostClient(host);
  const caps = useCaps(host);
  const { tiles } = useTiles(client, status);
  const { open, openChat, opening, error } = useOpenTile(client);
  const chatKinds = useChatTargets(client, status);
  const folders = React.useMemo(() => tileFolders(tiles), [tiles]);
  const spaces = React.useMemo(() => listTileSpaces(tiles), [tiles]);
  const [spaceId, setSpaceId] = React.useState<string | null>(null);
  const chatSupported = caps.has('chat.open');
  const [chatMode, setChatMode] = React.useState(true);
  const [folder, setFolder] = React.useState('');
  const [query, setQuery] = React.useState('');
  const [chatKind, setChatKind] = React.useState<KindDef>(KINDS[0]);
  const [terminalAgent, setTerminalAgent] = React.useState<ConversationAgent | null>(null);
  const [conversationsOpen, setConversationsOpen] = React.useState(false);
  const [accountsOpen, setAccountsOpen] = React.useState(false);
  const [showAllFolders, setShowAllFolders] = React.useState(false);
  const isChat = chatSupported && chatMode;
  const cwd = trimTrailingSeparator((folder || folders[0] || '').trim());
  const agent = isChat ? chatKind.agent : terminalAgent;
  const canSetAccounts = Boolean(cwd) && caps.has('accounts.setProject');
  const canContinue = Boolean(agent && cwd);
  const conversations = useConversations(client, cwd && agent ? { cwd, agent } : null);
  const searching = query.trim().length > 0;
  const matchedFolders = React.useMemo(() => matchFolders(folders, query), [folders, query]);
  const visibleFolders = searching || showAllFolders ? matchedFolders : matchedFolders.slice(0, RECENT_LIMIT);
  const hiddenFolderCount = matchedFolders.length - visibleFolders.length;
  const completions = useDirCompletions(client, caps.has('fs.dirs'), query.trim());
  const kindLabel = KINDS.find((kind) => kind.agent === terminalAgent)?.label ?? 'Shell';
  const hostObj = hosts.find((h) => h.id === host);
  const hostName = hostObj?.displayName || hostObj?.name || '';
  const primaryLabel = cwd
    ? isChat
      ? `Open chat in ${folderLabel(cwd).name}`
      : `Open ${kindLabel} in ${folderLabel(cwd).name}`
    : 'Choose a folder';

  const typeFolder = (text: string) => {
    setFolder(text);
    setQuery(text);
  };

  const pickFolder = (path: string) => {
    setFolder(path);
    setQuery('');
  };

  const openTerminalTile = async (resume?: string) => {
    const tile = await open(cwd, terminalAgent, resume, spaceId);
    if (!tile) return;
    router.replace({ pathname: '/terminal', params: { ...terminalParams(host, tile), agent: terminalAgent ?? tile.agent ?? '' } });
  };

  const openChatTile = async (resume?: string) => {
    const tile = await openChat(cwd, { agent: chatKind.agent ?? 'claude', model: chatKind.model }, resume, spaceId);
    if (!tile) return;
    router.replace({ pathname: '/terminal', params: terminalParams(host, tile) });
  };

  const submit = () => {
    void (isChat ? openChatTile() : openTerminalTile());
  };

  const openConversations = () => {
    conversations.load();
    setConversationsOpen(true);
  };

  const closeConversations = () => setConversationsOpen(false);

  const openAccounts = () => setAccountsOpen(true);

  const closeAccounts = () => setAccountsOpen(false);

  const pickConversation = (id: string) => {
    void (isChat ? openChatTile(id) : openTerminalTile(id));
  };

  const changeMode = (mode: string) => setChatMode(mode === 'chat');

  const revealAllFolders = () => setShowAllFolders(true);

  const selectKind = (kind: KindDef) => {
    if (isChat) setChatKind(kind);
    else setTerminalAgent(kind.agent);
  };

  const clearFolder = () => typeFolder('');

  const drillInto = (dir: string) => typeFolder(`${dir}${pathSeparator(folder)}`);

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="New tile" subtitle={hostName} />
      <SheetSurface>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {chatSupported && <Segmented options={MODES} value={isChat ? 'chat' : 'terminal'} onChange={changeMode} />}
          <SectionLabel label="Agent" />
          <View style={styles.kinds} accessibilityRole="radiogroup">
            {(isChat ? chatKinds : KINDS).map((kind) => (
              <KindOption
                key={kindKey(kind)}
                label={kind.label}
                agent={kind.agent}
                selected={isChat ? kindKey(chatKind) === kindKey(kind) : agent === kind.agent}
                onPress={() => selectKind(kind)}
              />
            ))}
          </View>
          {spaces.length > 1 && (
            <>
              <SectionLabel label="Space" />
              <View style={styles.spaces}>
                <Chip label="Current" selected={spaceId === null} onPress={() => setSpaceId(null)} />
                {spaces.map((space) => (
                  <Chip key={space.key} label={space.label} selected={spaceId === space.key} onPress={() => setSpaceId(space.key)} />
                ))}
              </View>
            </>
          )}
          <SectionLabel label="Folder" />
          <View style={styles.search}>
            <Feather name="search" size={16} color={COLORS.dim} />
            <TextInput
              value={folder}
              autoCorrect={false}
              autoCapitalize="none"
              style={styles.input}
              onChangeText={typeFolder}
              placeholderTextColor={COLORS.dim}
              placeholder={cwd || 'Search or type a path'}
            />
            {folder.length > 0 && (
              <Pressable hitSlop={8} onPress={clearFolder} accessibilityLabel="Clear folder">
                <Feather name="x" size={16} color={COLORS.dim} />
              </Pressable>
            )}
          </View>
          {completions.length > 0 && <SectionLabel label="Subfolders" />}
          {completions.length > 0 && (
            <ListGroup>
              {completions.map((dir, idx) => (
                <FolderRow key={dir} path={dir} selected={false} last={idx === completions.length - 1} onSelect={drillInto} />
              ))}
            </ListGroup>
          )}
          {visibleFolders.length > 0 && <SectionLabel label={searching ? 'Matching folders' : 'Recent folders'} />}
          {visibleFolders.length > 0 && (
            <ListGroup>
              {visibleFolders.map((path, idx) => (
                <FolderRow
                  key={path}
                  path={path}
                  selected={sameFolder(path, cwd)}
                  last={idx === visibleFolders.length - 1}
                  onSelect={pickFolder}
                />
              ))}
            </ListGroup>
          )}
          {hiddenFolderCount > 0 && (
            <Pressable hitSlop={8} onPress={revealAllFolders} accessibilityRole="button" style={styles.more}>
              <Text style={styles.moreLabel}>{`Show all ${matchedFolders.length} folders`}</Text>
            </Pressable>
          )}
          {searching && visibleFolders.length === 0 && completions.length === 0 && (
            <Text style={styles.empty}>No matching folders. Open uses the path as typed.</Text>
          )}
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          {error && <Text style={styles.error}>{error}</Text>}
          <PillButton
            variant={cwd ? 'white' : 'ghost'}
            label={primaryLabel}
            loading={opening}
            disabled={opening || !cwd}
            onPress={submit}
          />
          {canContinue && (
            <PillButton
              variant="ghost"
              label="Continue a conversation"
              disabled={opening}
              onPress={openConversations}
            />
          )}
          {canSetAccounts && (
            <PillButton
              variant="ghost"
              label="Default accounts"
              disabled={opening}
              onPress={openAccounts}
            />
          )}
        </View>
      </SheetSurface>
      <ProjectAccountsSheet
        path={cwd}
        client={client}
        status={status}
        visible={accountsOpen}
        onClose={closeAccounts}
        folderName={folderLabel(cwd).name}
      />
      <ConversationSheet
        visible={conversationsOpen}
        loading={conversations.loading}
        error={conversations.error}
        entries={conversations.entries}
        onClose={closeConversations}
        onPick={pickConversation}
        onRefresh={conversations.refresh}
      />
    </View>
  );
};

export default NewTilePage;
