import type { ListRenderItem } from 'react-native';
import type { ChatEntry } from '~/domain/interfaces/chat.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';

import pageStyles from '~/styles/page.styles';
import ToolLine from '~/components/Chat/ToolLine';
import LiveBlock from '~/components/Chat/LiveBlock';
import ChatMessage from '~/components/Chat/ChatMessage';
import PermissionCard from '~/components/Chat/PermissionCard';
import { useAgentChat } from '~/usecase/hooks/useAgentChat';
import { COLORS, AGENT_KEYS } from '~/usecase/util/constants';

import styles from './styles';

interface AgentChatProps {
  tileId: string;
  client: PanoramaClient | null;
  onKey: (seq: string) => void;
  onOpenTerminal: () => void;
}

const renderEntry: ListRenderItem<ChatEntry> = ({ item }) =>
  item.kind === 'tool' ? <ToolLine tool={item} /> : <ChatMessage text={item.text} fromUser={item.kind === 'user'} />;

const entryKey = (entry: ChatEntry) => entry.id;

const AgentChat = ({ client, tileId, onKey, onOpenTerminal }: AgentChatProps) => {
  const { entries, live, status, prompt, error, loaded } = useAgentChat(client, tileId);
  const newestFirst = React.useMemo(() => [...entries].reverse(), [entries]);

  if (!loaded) {
    return (
      <View style={pageStyles.centered}>
        {error ? <Text style={pageStyles.body}>{error}</Text> : <ActivityIndicator color={COLORS.accent} />}
      </View>
    );
  }

  const interrupt = () => onKey(AGENT_KEYS.interrupt);

  const renderActivity = () => {
    if (live) return <LiveBlock live={live} />;
    return (
      <View style={styles.working}>
        <ActivityIndicator size="small" color={COLORS.dim} />
        <Text style={styles.workingLabel}>Working</Text>
      </View>
    );
  };

  const renderStatus = () => {
    if (status === 'waiting' && prompt) {
      return (
        <PermissionCard
          key={`${prompt.tool}:${prompt.summary}`}
          prompt={prompt}
          onKey={onKey}
          onOpenTerminal={onOpenTerminal}
        />
      );
    }
    if (status === 'waiting') {
      return (
        <Pressable onPress={onOpenTerminal} style={styles.waiting}>
          <Text style={styles.waitingLabel}>Claude is waiting for you. Open the terminal to answer.</Text>
        </Pressable>
      );
    }
    if (status !== 'busy' && !live) return undefined;
    return (
      <View style={styles.activity}>
        {renderActivity()}
        <Pressable onPress={interrupt} hitSlop={8} style={styles.stop}>
          <Text style={styles.stopLabel}>Stop</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.chat}>
      <FlatList
        inverted
        data={newestFirst}
        keyExtractor={entryKey}
        renderItem={renderEntry}
        ListHeaderComponent={renderStatus()}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
      />
      {error && <Text style={pageStyles.error}>{error}</Text>}
    </View>
  );
};

export default AgentChat;
