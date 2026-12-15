import type { TileKind } from '~/domain/interfaces/tile.interface';
import type { TermView } from '~/domain/interfaces/frame.interface';
import type { ToolbarAction } from '~/components/Terminal/TileToolbar';

import React from 'react';
import { View, Text, TextInput, Keyboard, Alert } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import KeyBar from '~/components/Terminal/KeyBar';
import { useCaps } from '~/usecase/hooks/useCaps';
import { fetchChatImage } from '~/usecase/service/chatImage';
import { ChatImageProvider } from '~/usecase/context/ChatImageContext';
import IconButton from '~/components/commons/IconButton';
import TileToolbar from '~/components/Terminal/TileToolbar';
import AgentChat from '~/components/Chat/AgentChat';
import AccountChip from '~/components/Chat/AccountChip';
import Composer from '~/components/Terminal/Composer';
import StatusDot from '~/components/commons/StatusDot';
import UsageSheet from '~/components/Chat/UsageSheet';
import ContextRing from '~/components/Chat/ContextRing';
import TerminalView from '~/components/Terminal/TerminalView';
import QuickCommands from '~/components/Terminal/QuickCommands';
import ConversationSheet from '~/components/Chat/ConversationSheet';
import type { QuickCommand } from '~/domain/interfaces/prefs.interface';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useMarkTileRead } from '~/usecase/hooks/useTileState';
import { commandInput } from '~/usecase/converter/quickCommand.converter';
import { useAgentChat } from '~/usecase/hooks/useAgentChat';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useAgentUsage } from '~/usecase/hooks/useAgentUsage';
import { useAttachments } from '~/usecase/hooks/useAttachments';
import { useConversations } from '~/usecase/hooks/useConversations';
import { AGENT_KEYS, isChatAgent } from '~/usecase/util/constants';
import { useKeyboardInset } from '~/usecase/hooks/useKeyboardInset';
import { useForegroundTile } from '~/usecase/hooks/useForegroundTile';
import { readText } from '~/adapter/clipboard';
import { encodeTerminalKey } from '~/usecase/util/encodeTerminalKey';

import styles from './styles';

type TerminalParams = { host: string; tile: string; title: string; agent: string; kind?: TileKind };

const TerminalPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardInset = useKeyboardInset();
  const { host, tile, title, agent, kind = 'terminal' } = useLocalSearchParams<TerminalParams>();
  const draftKey = `${host}:${tile}`;
  const { client, status } = useHostClient(host);
  const { tiles } = useTiles(client, status);
  const currentTile = tiles.find((item) => item.tileId === tile);
  const tileKind = currentTile?.kind ?? kind;
  const isChatTile = tileKind === 'chat';
  const chatAvailable = isChatTile || isChatAgent(agent);
  const interactive = tileKind === 'terminal';
  const hasWorkspace = interactive || isChatTile;
  const [chatPicked, setShowChat] = React.useState(chatAvailable);
  const showChat = isChatTile || chatPicked;
  const [view, setView] = React.useState<TermView>(agent ? 'grid' : 'text');
  const [error, setError] = React.useState<string | null>(null);
  const [toolbarOpen, setToolbarOpen] = React.useState(false);
  const [usageOpen, setUsageOpen] = React.useState(false);
  const [commandsOpen, setCommandsOpen] = React.useState(false);
  const [conversationsOpen, setConversationsOpen] = React.useState(false);
  const inputRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const [modifiers, setModifiers] = React.useState({ ctrl: 0, alt: 0, shift: 0 });
  const modifierRef = React.useRef(modifiers);
  useMarkTileRead(host, tile, tiles);
  const isClaude = !isChatTile && (agent || currentTile?.agent) === 'claude';
  const { images, files, error: attachError, addImage, addFile, removeImage, removeFile, clear: clearAttachments, upload } = useAttachments(client, tile, draftKey);
  const chat = useAgentChat(chatAvailable ? client : null, tile);
  const usage = useAgentUsage(chatAvailable ? client : null, status, tile);
  const conversations = useConversations(isClaude ? client : null, isClaude ? { tileId: tile } : null);
  useForegroundTile(tile);
  const { has: hasCap } = useCaps(host);
  const hasChatImage = hasCap('chat.image');
  const chatImageLoader = React.useMemo<((ref: string) => Promise<string>) | null>(() => {
    if (!hasChatImage || !client) return null;
    return (ref: string) => fetchChatImage(client, tile, ref);
  }, [hasChatImage, client, tile]);

  const openConversations = React.useCallback(() => {
    conversations.load();
    setConversationsOpen(true);
  }, [conversations.load]);

  const sendKey = React.useCallback(
    (seq: string) => {
      client?.request('term.input', { tileId: tile, data: seq }).catch((e: unknown) => setError(String(e)));
    },
    [client, tile]
  );

  const toggleModifier = (key: 'ctrl' | 'alt' | 'shift') => {
    const next = { ...modifierRef.current, [key]: (modifierRef.current[key] + 1) % 3 };
    modifierRef.current = next;
    setModifiers(next);
  };
  const sendModifiedKey = (key: string) => {
    const current = modifierRef.current;
    const active = Boolean(current.ctrl || current.alt || current.shift);
    sendKey(encodeTerminalKey(key, { ctrl: current.ctrl > 0, alt: current.alt > 0, shift: current.shift > 0 }));
    const next = { ctrl: current.ctrl === 1 ? 0 : current.ctrl, alt: current.alt === 1 ? 0 : current.alt, shift: current.shift === 1 ? 0 : current.shift };
    modifierRef.current = next;
    setModifiers(next);
    return active;
  };
  const sendModifiedInput = (key: string) => {
    if (!modifierRef.current.ctrl && !modifierRef.current.alt && !modifierRef.current.shift) return false;
    return sendModifiedKey(key);
  };
  const toggleKeyboard = () => {
    if (Keyboard.isVisible()) {
      inputRef.current?.blur();
      Keyboard.dismiss();
    } else inputRef.current?.focus();
  };
  const paste = () => {
    void readText().then((text) => {
      if (!text) return;
      const lines = text.split(/\r\n|\r|\n/).length;
      if (lines === 1) sendKey(text);
      else Alert.alert(`Paste ${lines} lines into the terminal?`, undefined, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Paste', onPress: () => sendKey(text) }
      ]);
    }).catch((e: unknown) => setError(String(e)));
  };

  const submit = React.useCallback(
    async (text: string): Promise<boolean> => {
      if (!client) return false;
      if (isClaude && text.trim() === '/resume') {
        openConversations();
        return true;
      }
      try {
        if (agent) {
          const { images: imagePaths, files: filePaths } = await upload();
          await client.request('agent.send', { tileId: tile, text, images: imagePaths, files: filePaths });
          clearAttachments();
        } else {
          await client.request('term.input', { tileId: tile, data: `${text}\r` });
        }
        setError(null);
        return true;
      } catch (e) {
        setError(String(e));
        return false;
      }
    },
    [client, tile, agent, isClaude, upload, clearAttachments, openConversations]
  );

  const sendPrompt = async (text: string) => {
    if (!client) return;
    try {
      await client.request('agent.send', { tileId: tile, text });
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  };

  const interrupt = () => sendKey(AGENT_KEYS.interrupt);
  const agentStop = React.useCallback(() => {
    client?.request('agent.stop', { tileId: tile }).catch((e: unknown) => setError(String(e)));
  }, [client, tile]);
  const toggleView = () => setShowChat((current) => !current);
  const openTerminal = () => setShowChat(false);
  const toggleLayout = () => setView((current) => (current === 'text' ? 'grid' : 'text'));
  const openRun = () => router.push({ pathname: '/run', params: { host, tile, title } });
  const openGit = () => router.push({ pathname: '/git', params: { host, tile, title } });
  const openFiles = () => router.push({ pathname: '/files', params: { host, tile, title } });

  const toggleToolbar = () => setToolbarOpen((current) => !current);
  const openUsage = () => {
    usage.refresh();
    setUsageOpen(true);
  };
  const closeUsage = () => setUsageOpen(false);
  const closeConversations = () => setConversationsOpen(false);
  const pickConversation = (id: string) => {
    void sendPrompt(`/resume ${id}`);
  };
  const runCommand = (command: QuickCommand) => {
    setCommandsOpen(false);
    if (command.kind === 'prompt' && agent) void sendPrompt(command.text);
    else sendKey(commandInput(command));
  };

  const actions: ToolbarAction[] = [
    !isChatTile && chatAvailable && { icon: showChat ? 'terminal' : 'message-square', label: showChat ? 'Terminal' : 'Chat', onPress: toggleView },
    isClaude && { icon: 'clock', label: 'Conversations', onPress: openConversations },
    !agent && { icon: view === 'text' ? 'grid' : 'align-left', label: view === 'text' ? 'Grid' : 'Text', onPress: toggleLayout },
    hasWorkspace && { icon: 'play', label: 'Run', onPress: openRun },
    hasWorkspace && { icon: 'git-branch', label: 'Git', onPress: openGit },
    hasWorkspace && { icon: 'folder', label: 'Files', onPress: openFiles },
    interactive && { icon: 'zap', label: 'Commands', onPress: () => setCommandsOpen(true) }
  ].filter((action): action is ToolbarAction => Boolean(action));

  const tileAgent = agent || currentTile?.agent || null;
  const tileAccount = currentTile?.account ?? null;

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
      {tileAgent ? (
        <AccountChip hostId={host} tileId={tile} agent={tileAgent} account={tileAccount} />
      ) : null}
      {chatAvailable && chat.context ? (
        <ContextRing context={chat.context} onPress={openUsage} />
      ) : (
        <StatusDot status={status} />
      )}
      {actions.length > 0 && (
        <IconButton
          icon={toolbarOpen ? 'chevron-up' : 'chevron-down'}
          label={toolbarOpen ? 'Hide tools' : 'Show tools'}
          active={toolbarOpen}
          onPress={toggleToolbar}
        />
      )}
    </View>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: Math.max(insets.bottom, keyboardInset) }]}>
      <Stack.Screen options={{ title: title || 'Terminal', headerRight: renderHeaderRight }} />
      {toolbarOpen && <TileToolbar actions={actions} />}
      {showChat ? (
        <ChatImageProvider loader={chatImageLoader}>
          <AgentChat chat={chat} agent={agent} onOpenTerminal={isChatTile ? undefined : openTerminal} />
        </ChatImageProvider>
      ) : (
        <TerminalView client={client} tileId={tile} view={view} />
      )}
      {(error ?? attachError) && <Text style={pageStyles.error}>{error ?? attachError}</Text>}
      {interactive && <KeyBar onKey={sendModifiedKey} modifiers={modifiers} onModifier={toggleModifier} onKeyboard={toggleKeyboard} onPaste={paste} />}
      <UsageSheet
        visible={usageOpen}
        context={chat.context}
        windows={usage.data}
        error={usage.error}
        loading={usage.loading}
        onClose={closeUsage}
        onRefresh={usage.refresh}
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
      <QuickCommands visible={commandsOpen} onClose={() => setCommandsOpen(false)} onRun={runCommand} projectPath={currentTile?.group?.path ?? currentTile?.cwd ?? undefined} cwd={currentTile?.cwd ?? undefined} />
      {(interactive || isChatTile) && (
        <Composer
          inputRef={inputRef}
          draftKey={draftKey}
          onModifiedInput={sendModifiedInput}
          onSubmit={submit}
          onStop={isChatTile ? (chat.busy && hasCap('agent.stop') ? agentStop : undefined) : (chat.busy ? interrupt : undefined)}
          placeholder={agent ? `Message ${agent}` : 'Type a command'}
          attachments={
            chatAvailable
              ? {
                  files,
                  images,
                  model: chat.model,
                  effort: chat.effort,
                  onAddFile: addFile,
                  onAddImage: addImage,
                  onRemoveFile: removeFile,
                  onRemoveImage: removeImage
                }
              : undefined
          }
        />
      )}
    </View>
  );
};

export default TerminalPage;
