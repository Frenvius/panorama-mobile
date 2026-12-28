import type { SentFile, RewindRestore, TakenBackPrompt } from '~/domain/interfaces/chat.interface';
import type { TileKind } from '~/domain/interfaces/tile.interface';
import type { TermView } from '~/domain/interfaces/frame.interface';

import React from 'react';
import { View, Text, TextInput, Keyboard, Alert, ScrollView } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import pageStyles from '~/styles/page.styles';
import AppHeader from '~/components/commons/AppHeader';
import Chip from '~/components/commons/Chip';
import KeyBar from '~/components/Terminal/KeyBar';
import { useCaps } from '~/usecase/hooks/useCaps';
import { useKeyboardInset } from '~/usecase/hooks/useKeyboardInset';
import { openChatFile } from '~/usecase/service/chatFile';
import { fetchChatImage } from '~/usecase/service/chatImage';
import { ChatFileProvider } from '~/usecase/context/ChatFileContext';
import { ChatImageProvider } from '~/usecase/context/ChatImageContext';
import AccountChip from '~/components/Chat/AccountChip';
import Composer from '~/components/Terminal/Composer';
import StatusDot from '~/components/commons/StatusDot';
import ModelSheet from '~/components/Chat/ModelSheet';
import UsageSheet from '~/components/Chat/UsageSheet';
import ContextRing from '~/components/Chat/ContextRing';
import TerminalView from '~/components/Terminal/TerminalView';
import QuickCommands from '~/components/Terminal/QuickCommands';
import ConversationSheet from '~/components/Chat/ConversationSheet';
import BackgroundSheet from '~/components/Terminal/BackgroundSheet';
import AgentChat from '~/components/Chat/AgentChat';
import type { QuickCommand } from '~/domain/interfaces/prefs.interface';
import { useTiles } from '~/usecase/hooks/useTiles';
import { backgroundSummary, tileBackgroundWork } from '~/usecase/converter/tile.converter';
import { useMarkTileRead } from '~/usecase/hooks/useTileState';
import { commandInput } from '~/usecase/converter/quickCommand.converter';
import { useAgentChat } from '~/usecase/hooks/useAgentChat';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useAgentUsage } from '~/usecase/hooks/useAgentUsage';
import { useAttachments } from '~/usecase/hooks/useAttachments';
import { useConversations } from '~/usecase/hooks/useConversations';
import { AGENT_KEYS, COLORS, isChatAgent } from '~/usecase/util/constants';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { patchDraft } from '~/usecase/store/drafts';
import { consumePendingPrompt } from '~/usecase/store/pendingPrompts';
import { useForegroundTile } from '~/usecase/hooks/useForegroundTile';
import { readText } from '~/adapter/clipboard';
import { encodeTerminalKey } from '~/usecase/util/encodeTerminalKey';

import styles from './styles';

const REWIND_TIMEOUT_MS = 60000;

type TerminalParams = { host: string; tile: string; title: string; agent: string; kind?: TileKind; prompt?: string };

const baseName = (path: string | null | undefined): string | null =>
  path ? (path.split(/[\\/]/).filter(Boolean).pop() ?? null) : null;

const TerminalPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardInset = useKeyboardInset();
  const [composerVersion, setComposerVersion] = React.useState(0);
  const { host, tile, title, agent: openedAgent, kind = 'terminal', prompt: initialPrompt } = useLocalSearchParams<TerminalParams>();
  const draftKey = `${host}:${tile}`;
  const { client, status } = useHostClient(host);
  const { tiles } = useTiles(client, status);
  const currentTile = tiles.find((item) => item.tileId === tile);
  const tileKind = currentTile?.kind ?? kind;
  const isChatTile = tileKind === 'chat';
  const agent = (isChatTile && currentTile?.agent) || openedAgent;
  const chatAvailable = isChatTile || isChatAgent(agent);
  const interactive = tileKind === 'terminal';
  const hasWorkspace = interactive || isChatTile;
  const [chatPicked, setShowChat] = React.useState(chatAvailable);
  const showChat = isChatTile || chatPicked;
  const [view, setView] = React.useState<TermView>(agent ? 'grid' : 'text');
  const [error, setError] = React.useState<string | null>(null);
  const [usageOpen, setUsageOpen] = React.useState(false);
  const [modelOpen, setModelOpen] = React.useState(false);
  const [commandsOpen, setCommandsOpen] = React.useState(false);
  const [conversationsOpen, setConversationsOpen] = React.useState(false);
  const [backgroundOpen, setBackgroundOpen] = React.useState(false);
  const background = currentTile?.alive ? tileBackgroundWork(currentTile) : [];
  const backgroundLabel = backgroundSummary(background);
  const inputRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const [modifiers, setModifiers] = React.useState({ ctrl: 0, alt: 0, shift: 0 });
  const modifierRef = React.useRef(modifiers);
  useMarkTileRead(host, tile, tiles);
  const agentIsClaude = (agent || currentTile?.agent) === 'claude';
  const { images, files, error: attachError, uploadProgress, addImage, addFile, removeImage, removeFile, clear: clearAttachments, restore: restoreAttachments, upload, keepSent, takeBackSent } = useAttachments(client, tile, draftKey);
  const chat = useAgentChat(chatAvailable ? client : null, tile);
  const usage = useAgentUsage(chatAvailable ? client : null, status, tile);
  const conversations = useConversations(agentIsClaude ? client : null, agentIsClaude ? { tileId: tile } : null);
  useForegroundTile(tile);
  const { has: hasCap } = useCaps(host);
  const hasChatImage = hasCap('chat.image');
  const sharesDraft = isChatTile && hasCap('chat.setDraft');
  const draftLink = React.useMemo(() => (sharesDraft && client ? { client, tileId: tile } : null), [sharesDraft, client, tile]);
  const canChangeModel = hasCap('agent.select') && (isChatTile || agentIsClaude);
  const chatImageLoader = React.useMemo<((ref: string) => Promise<string>) | null>(() => {
    if (!hasChatImage || !client) return null;
    return (ref: string) => fetchChatImage(client, tile, ref);
  }, [hasChatImage, client, tile]);
  const chatFileOpener = React.useMemo<((file: SentFile) => Promise<void>) | null>(() => {
    if (!hasChatImage || !client) return null;
    return (file: SentFile) => openChatFile(client, tile, file);
  }, [hasChatImage, client, tile]);

  const promptSent = React.useRef(false);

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
      if (agentIsClaude && text.trim() === '/resume') {
        openConversations();
        return true;
      }
      try {
        if (agent) {
          const { images: imagePaths, files: filePaths } = await upload();
          await client.request('agent.send', { tileId: tile, text, images: imagePaths, files: filePaths });
          keepSent(text);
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
    [client, tile, agent, agentIsClaude, upload, keepSent, openConversations]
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

  React.useEffect(() => {
    if (promptSent.current || !chatAvailable || !client || status !== ConnectionStatus.Ready) return;
    if (!chat.loaded || chat.status !== 'idle') return;
    const attachments = consumePendingPrompt(tile);
    if (!initialPrompt && !attachments) return;
    promptSent.current = true;
    router.setParams({ prompt: undefined });
    const deliver = async () => {
      try {
        const paths = attachments ? await upload(attachments) : undefined;
        await client.request('agent.send', { tileId: tile, text: initialPrompt ?? '', ...paths });
        if (attachments) clearAttachments(attachments);
        setError(null);
      } catch (e) {
        if (attachments) restoreAttachments(attachments);
        if (initialPrompt) {
          patchDraft(draftKey, { text: initialPrompt });
          setComposerVersion((current) => current + 1);
        }
        setError(String(e));
      }
    };
    void deliver();
  }, [initialPrompt, chatAvailable, client, status, chat.loaded, chat.status, tile, draftKey, router, upload, clearAttachments, restoreAttachments]);

  const interrupt = () => sendKey(AGENT_KEYS.interrupt);
  const restoreTakenBack = React.useCallback((taken: TakenBackPrompt) => {
    const text = takeBackSent(taken.text) ?? taken.text;
    patchDraft(draftKey, { text });
    setComposerVersion((current) => current + 1);
  }, [draftKey, takeBackSent]);

  const agentStop = React.useCallback(async () => {
    if (!client) return;
    try {
      const reply = await client.request<{ takenBack?: TakenBackPrompt | null }>('agent.stop', { tileId: tile, takeBack: true });
      if (reply.takenBack) restoreTakenBack(reply.takenBack);
    } catch (e) {
      setError(String(e));
    }
  }, [client, tile, restoreTakenBack]);

  const rewind = async (messageId: string, restore: RewindRestore) => {
    if (!client) return;
    const isLatest = chat.entries.findLast((entry) => entry.kind === 'user')?.id === messageId;
    try {
      const prompt = await client.request<TakenBackPrompt>('agent.rewind', { tileId: tile, itemId: messageId, restore }, REWIND_TIMEOUT_MS);
      setError(null);
      if (restore === 'files') return;
      if (isLatest) {
        restoreTakenBack(prompt);
        return;
      }
      patchDraft(draftKey, { text: prompt.text });
      setComposerVersion((current) => current + 1);
    } catch (e) {
      setError(String(e));
    }
  };

  const toggleView = () => setShowChat((current) => !current);
  const openTerminal = () => setShowChat(false);
  const toggleLayout = () => setView((current) => (current === 'text' ? 'grid' : 'text'));
  const openRun = () => router.push({ pathname: '/run', params: { host, tile, title } });
  const openGit = () => router.push({ pathname: '/git', params: { host, tile, title } });
  const openFiles = () => router.push({ pathname: '/files', params: { host, tile, title } });

  const openModel = () => setModelOpen(true);
  const closeModel = () => setModelOpen(false);

  const openUsage = () => {
    usage.refresh();
    setUsageOpen(true);
  };
  const closeUsage = () => setUsageOpen(false);
  const closeConversations = () => setConversationsOpen(false);
  const openBackground = () => setBackgroundOpen(true);
  const closeBackground = () => setBackgroundOpen(false);
  const pickConversation = (id: string) => { void sendPrompt(`/resume ${id}`); };
  const runCommand = (command: QuickCommand) => {
    setCommandsOpen(false);
    if (command.kind === 'prompt' && agent) void sendPrompt(command.text);
    else sendKey(commandInput(command));
  };

  const tileAgent = agent || currentTile?.agent || null;
  const tileAccount = currentTile?.account ?? null;
  const tileCwd = currentTile?.cwd ?? null;
  const tileBranch = currentTile?.branch ?? null;

  const headerSubtitle = React.useMemo(() => {
    const folder = baseName(tileCwd);
    const parts: string[] = [];
    if (isChatTile) {
      if (tileAgent) parts.push(tileAgent);
    } else {
      parts.push('shell');
    }
    if (folder) parts.push(folder);
    if (tileBranch) parts.push(tileBranch);
    return parts.join(' · ') || null;
  }, [isChatTile, tileAgent, tileCwd, tileBranch]);

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
      {chatAvailable && chat.context ? (
        <ContextRing context={chat.context} onPress={openUsage} />
      ) : (
        <StatusDot status={status} />
      )}
    </View>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: Math.max(insets.bottom, keyboardInset) }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title={title || 'Terminal'} subtitle={headerSubtitle ?? undefined} right={renderHeaderRight()} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipStrip}
        style={styles.chipStripScroll}
      >
        {backgroundLabel && (
          <Chip
            label={backgroundLabel}
            leading={<Feather name="cpu" size={14} color={COLORS.accent} />}
            onPress={openBackground}
          />
        )}
        {tileAgent && (
          <AccountChip agent={tileAgent ?? ''} account={tileAccount} onPress={openUsage} />
        )}
        {!isChatTile && chatAvailable && (
          <Chip
            label={showChat ? 'Terminal' : 'Chat'}
            leading={<Feather name={showChat ? 'terminal' : 'message-square'} size={14} color={COLORS.text} />}
            onPress={toggleView}
          />
        )}
        {interactive && (
          <Chip
            label="Commands"
            leading={<Feather name="zap" size={14} color={COLORS.text} />}
            onPress={() => setCommandsOpen(true)}
          />
        )}
        {hasWorkspace && (
          <Chip
            label="Run"
            leading={<Feather name="play" size={14} color={COLORS.text} />}
            onPress={openRun}
          />
        )}
        {hasWorkspace && (
          <Chip
            label="Git"
            leading={<Feather name="git-branch" size={14} color={COLORS.text} />}
            onPress={openGit}
          />
        )}
        {hasWorkspace && (
          <Chip
            label="Files"
            leading={<Feather name="folder" size={14} color={COLORS.text} />}
            onPress={openFiles}
          />
        )}
        {agentIsClaude && (
          <Chip
            label="History"
            leading={<Feather name="clock" size={14} color={COLORS.text} />}
            onPress={openConversations}
          />
        )}
        {!isChatTile && !agent && (
          <Chip
            label={view === 'text' ? 'Grid' : 'Text'}
            leading={<Feather name={view === 'text' ? 'grid' : 'align-left'} size={14} color={COLORS.text} />}
            onPress={toggleLayout}
          />
        )}
      </ScrollView>
      {showChat ? (
        <ChatFileProvider opener={chatFileOpener}>
          <ChatImageProvider loader={chatImageLoader}>
            <AgentChat
              chat={chat}
              agent={agent}
              onRewind={isChatTile && hasCap('agent.rewind') ? rewind : undefined}
              onOpenTerminal={isChatTile ? undefined : openTerminal}
            />
          </ChatImageProvider>
        </ChatFileProvider>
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
        agent={tileAgent}
        hostId={host}
        tileId={tile}
        account={tileAccount}
        onClose={closeUsage}
        onRefresh={usage.refresh}
      />
      <ModelSheet client={client} tileId={tile} visible={modelOpen} onClose={closeModel} />
      <BackgroundSheet visible={backgroundOpen} items={background} onClose={closeBackground} />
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
          key={`${draftKey}:${composerVersion}`}
          inputRef={inputRef}
          draftKey={draftKey}
          draftLink={draftLink}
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
                  uploadProgress,
                  onChangeModel: canChangeModel ? openModel : undefined,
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
