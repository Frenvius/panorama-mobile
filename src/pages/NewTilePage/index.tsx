import type { ConversationAgent } from '~/domain/interfaces/conversation.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator } from 'react-native';

import pageStyles from '~/styles/page.styles';
import { COLORS } from '~/usecase/util/constants';
import { useTiles } from '~/usecase/hooks/useTiles';
import FolderRow from '~/components/Tiles/FolderRow';
import KindOption from '~/components/Tiles/KindOption';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useOpenTile } from '~/usecase/hooks/useOpenTile';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useConversations } from '~/usecase/hooks/useConversations';
import ConversationSheet from '~/components/Chat/ConversationSheet';
import { tileFolders, folderLabel, matchFolders, terminalParams } from '~/usecase/converter/tile.converter';

import styles from './styles';

type NewTileParams = { host: string };

const KINDS = [
  { label: 'Shell', icon: 'terminal', agent: null },
  { label: 'Claude', icon: 'message-square', agent: 'claude' },
  { label: 'Codex', icon: 'code', agent: 'codex' }
] as const;

const CHAT_KINDS = [
  { label: 'Claude', icon: 'message-square', agent: 'claude' },
  { label: 'Codex', icon: 'code', agent: 'codex' }
] as const;

const NewTilePage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { host } = useLocalSearchParams<NewTileParams>();
  const { client, status } = useHostClient(host);
  const caps = useCaps(host);
  const { tiles } = useTiles(client, status);
  const { open, openChat, opening, error } = useOpenTile(client);
  const folders = React.useMemo(() => tileFolders(tiles), [tiles]);
  const chatSupported = caps.has('chat.open');
  const [chatMode, setChatMode] = React.useState(true);
  const [folder, setFolder] = React.useState('');
  const [query, setQuery] = React.useState('');
  const [chatAgent, setChatAgent] = React.useState<ConversationAgent>('claude');
  const [terminalAgent, setTerminalAgent] = React.useState<ConversationAgent | null>(null);
  const [conversationsOpen, setConversationsOpen] = React.useState(false);
  const isChat = chatSupported && chatMode;
  const cwd = (folder || folders[0] || '').trim();
  const agent = isChat ? chatAgent : terminalAgent;
  const canContinue = Boolean(agent && cwd);
  const conversations = useConversations(client, cwd && agent ? { cwd, agent } : null);
  const visibleFolders = React.useMemo(() => matchFolders(folders, query), [folders, query]);
  const kindLabel = KINDS.find((kind) => kind.agent === terminalAgent)?.label ?? 'Shell';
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
    const tile = await open(cwd, terminalAgent, resume);
    if (!tile) return;
    router.replace({ pathname: '/terminal', params: { ...terminalParams(host, tile), agent: terminalAgent ?? tile.agent ?? '' } });
  };

  const openChatTile = async (resume?: string) => {
    const tile = await openChat(cwd, chatAgent, resume);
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

  const pickConversation = (id: string) => {
    void (isChat ? openChatTile(id) : openTerminalTile(id));
  };

  const showChatMode = () => setChatMode(true);

  const showTerminalMode = () => setChatMode(false);

  const selectKind = (agent: ConversationAgent | null) => {
    if (isChat) setChatAgent(agent ?? 'claude');
    else setTerminalAgent(agent);
  };

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen options={{ title: isChat ? 'New chat' : 'New terminal' }} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.kinds} accessibilityRole="radiogroup">
          {(isChat ? CHAT_KINDS : KINDS).map((kind) => (
            <KindOption
              key={kind.label}
              icon={kind.icon}
              label={kind.label}
              selected={agent === kind.agent}
              onPress={() => selectKind(kind.agent)}
            />
          ))}
        </View>
        <View style={styles.section}>
          <Text style={styles.label}>Folder</Text>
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
              <Pressable hitSlop={8} onPress={() => typeFolder('')} accessibilityLabel="Clear folder">
                <Feather name="x" size={16} color={COLORS.dim} />
              </Pressable>
            )}
          </View>
        </View>
        <View style={styles.section} accessibilityRole="radiogroup">
          {folders.length > 0 && <Text style={styles.label}>Recent</Text>}
          {visibleFolders.map((path) => (
            <FolderRow key={path} path={path} selected={path === cwd} onSelect={pickFolder} />
          ))}
          {folders.length > 0 && visibleFolders.length === 0 && (
            <Text style={styles.empty}>No recent folder matches. Open uses the path as typed.</Text>
          )}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {error && <Text style={styles.error}>{error}</Text>}
        <Pressable
          onPress={submit}
          disabled={opening || !cwd}
          style={[pageStyles.button, styles.submit, (opening || !cwd) && styles.disabled]}
        >
          {opening ? (
            <ActivityIndicator color={COLORS.window} />
          ) : (
            <Text style={pageStyles.buttonLabel} numberOfLines={1}>{primaryLabel}</Text>
          )}
        </Pressable>
        {canContinue && (
          <Pressable
            disabled={opening}
            accessibilityRole="button"
            onPress={openConversations}
            accessibilityLabel="Continue a conversation"
            style={[styles.secondary, opening && styles.disabled]}
          >
            <Text style={styles.secondaryLabel} numberOfLines={1}>
              Continue a conversation
            </Text>
          </Pressable>
        )}
        {chatSupported && (
          <Pressable hitSlop={8} onPress={isChat ? showTerminalMode : showChatMode} accessibilityRole="button" style={styles.toggle}>
            <Text style={styles.toggleLabel}>{isChat ? 'Open a terminal instead' : 'Open a chat instead'}</Text>
          </Pressable>
        )}
      </View>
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
