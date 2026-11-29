import type { TileKind } from '~/domain/interfaces/tile.interface';
import type { TermView } from '~/domain/interfaces/frame.interface';
import type { ToolbarAction } from '~/components/Terminal/TileToolbar';

import React from 'react';
import { View, Text } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import KeyBar from '~/components/Terminal/KeyBar';
import IconButton from '~/components/commons/IconButton';
import TileToolbar from '~/components/Terminal/TileToolbar';
import AgentChat from '~/components/Chat/AgentChat';
import Composer from '~/components/Terminal/Composer';
import StatusDot from '~/components/commons/StatusDot';
import UsageSheet from '~/components/Chat/UsageSheet';
import ContextRing from '~/components/Chat/ContextRing';
import TerminalView from '~/components/Terminal/TerminalView';
import { useAgentChat } from '~/usecase/hooks/useAgentChat';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { useAgentUsage } from '~/usecase/hooks/useAgentUsage';
import { useAttachments } from '~/usecase/hooks/useAttachments';
import { AGENT_KEYS, isChatAgent } from '~/usecase/util/constants';
import { useKeyboardInset } from '~/usecase/hooks/useKeyboardInset';
import { useForegroundTile } from '~/usecase/hooks/useForegroundTile';

import styles from './styles';

type TerminalParams = { host: string; tile: string; title: string; agent: string; kind?: TileKind };

const TerminalPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardInset = useKeyboardInset();
  const { host, tile, title, agent, kind = 'terminal' } = useLocalSearchParams<TerminalParams>();
  const { client, status } = useHostClient(host);
  const chatAvailable = isChatAgent(agent);
  const interactive = kind === 'terminal';
  const [showChat, setShowChat] = React.useState(chatAvailable);
  const [view, setView] = React.useState<TermView>(agent ? 'grid' : 'text');
  const [error, setError] = React.useState<string | null>(null);
  const [toolbarOpen, setToolbarOpen] = React.useState(false);
  const [usageOpen, setUsageOpen] = React.useState(false);
  const { images, files, error: attachError, addImage, addFile, removeImage, removeFile, clear: clearAttachments, upload } = useAttachments(client, tile);
  const chat = useAgentChat(chatAvailable ? client : null, tile);
  const usage = useAgentUsage(chatAvailable ? client : null, status, tile);
  useForegroundTile(tile);

  const sendKey = React.useCallback(
    (seq: string) => {
      client?.request('term.input', { tileId: tile, data: seq }).catch((e: unknown) => setError(String(e)));
    },
    [client, tile]
  );

  const submit = React.useCallback(
    async (text: string): Promise<boolean> => {
      if (!client) return false;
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
    [client, tile, agent, upload, clearAttachments]
  );

  const interrupt = () => sendKey(AGENT_KEYS.interrupt);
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

  const actions: ToolbarAction[] = [
    chatAvailable && { icon: showChat ? 'terminal' : 'message-square', label: showChat ? 'Terminal' : 'Chat', onPress: toggleView },
    !agent && { icon: view === 'text' ? 'grid' : 'align-left', label: view === 'text' ? 'Grid' : 'Text', onPress: toggleLayout },
    interactive && { icon: 'play', label: 'Run', onPress: openRun },
    interactive && { icon: 'git-branch', label: 'Git', onPress: openGit },
    interactive && { icon: 'folder', label: 'Files', onPress: openFiles }
  ].filter((action): action is ToolbarAction => Boolean(action));

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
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
        <AgentChat chat={chat} agent={agent} onOpenTerminal={openTerminal} />
      ) : (
        <TerminalView client={client} tileId={tile} view={view} />
      )}
      {(error ?? attachError) && <Text style={pageStyles.error}>{error ?? attachError}</Text>}
      {interactive && <KeyBar onKey={sendKey} />}
      <UsageSheet
        visible={usageOpen}
        context={chat.context}
        windows={usage.data}
        error={usage.error}
        loading={usage.loading}
        onClose={closeUsage}
        onRefresh={usage.refresh}
      />
      {interactive && (
        <Composer
          onSubmit={submit}
          onStop={chat.busy ? interrupt : undefined}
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
