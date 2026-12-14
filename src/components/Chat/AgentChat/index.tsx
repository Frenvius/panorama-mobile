import type { ListRenderItem, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import type { AgentChatState } from '~/usecase/hooks/useAgentChat';
import type { ChatEntry, PromptAnswer } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';

import pageStyles from '~/styles/page.styles';
import ToolLine from '~/components/Chat/ToolLine';
import LiveBlock from '~/components/Chat/LiveBlock';
import LatestPill from '~/components/Chat/LatestPill';
import PromptCard from '~/components/Chat/PromptCard';
import ImageStrip from '~/components/Chat/ImageStrip';
import ChatNotice from '~/components/Chat/ChatNotice';
import ChatMessage from '~/components/Chat/ChatMessage';
import QueuedMessages from '~/components/Chat/QueuedMessages';
import { COLORS, agentLabel } from '~/usecase/util/constants';
import { useChatFeedback } from '~/usecase/hooks/useChatFeedback';

import styles from './styles';

interface AgentChatProps {
  chat: AgentChatState;
  agent?: string | null;
  onOpenTerminal?: () => void;
}

const renderEntry: ListRenderItem<ChatEntry> = ({ item }) => {
  if (item.kind === 'tool') return <ToolLine tool={item} />;
  if (item.kind === 'notice') return <ChatNotice text={item.text} />;
  if (item.kind === 'image') return <ImageStrip refs={item.refs} fromUser />;
  return <ChatMessage text={item.text} fromUser={item.kind === 'user'} />;
};

const entryKey = (entry: ChatEntry) => entry.id;

const KEEP_READING_POSITION = { minIndexForVisible: 0 };
const PIN_THRESHOLD = 24;

const AgentChat = ({ chat, agent, onOpenTerminal }: AgentChatProps) => {
  const { entries, live, status, prompt, error, loaded, busy, compacting, answer, queue } = chat;
  const listRef = React.useRef<FlatList<ChatEntry>>(null);
  const pinnedToBottom = React.useRef(true);
  const [following, setFollowing] = React.useState(true);
  const unseen = useChatFeedback({ lastEntryId: entries.at(-1)?.id, busy, status, following });

  const followOutput = () => {
    if (!pinnedToBottom.current) return;
    requestAnimationFrame(() => listRef.current?.getNativeScrollRef()?.scrollToEnd({ animated: false }));
  };

  const setPinned = (pinned: boolean) => {
    pinnedToBottom.current = pinned;
    setFollowing(pinned);
  };

  const trackPin = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setPinned(contentOffset.y + layoutMeasurement.height >= contentSize.height - PIN_THRESHOLD);
  };

  const jumpToLatest = () => {
    setPinned(true);
    listRef.current?.getNativeScrollRef()?.scrollToEnd({ animated: true });
  };

  if (!loaded) {
    return (
      <View style={pageStyles.centered}>
        {error ? <Text style={pageStyles.body}>{error}</Text> : <ActivityIndicator color={COLORS.accent} />}
      </View>
    );
  }

  const answerPrompt = (value: PromptAnswer) => (prompt ? answer(prompt, value) : Promise.resolve());

  const renderActivity = () => {
    if (!busy) return undefined;
    if (live && !compacting) return <LiveBlock live={live} />;
    return (
      <View style={styles.working}>
        <ActivityIndicator size="small" color={COLORS.dim} />
        <Text style={styles.workingLabel}>{compacting ? 'Compacting conversation' : 'Working'}</Text>
      </View>
    );
  };

  const renderStatus = () => {
    if (status === 'waiting' && prompt) {
      return (
        <PromptCard
          key={prompt.id || (prompt.kind === 'tool' ? prompt.summary : prompt.tool)}
          prompt={prompt}
          agent={agent}
          onAnswer={answerPrompt}
          onOpenTerminal={onOpenTerminal}
        />
      );
    }
    if (status === 'waiting' && onOpenTerminal) {
      return (
        <Pressable onPress={onOpenTerminal} style={styles.waiting}>
          <Text style={styles.waitingLabel}>{agentLabel(agent)} is waiting for you. Open the terminal to answer.</Text>
        </Pressable>
      );
    }
    return renderActivity();
  };

  const renderFooter = () => (
    <View style={styles.footer}>
      {renderStatus()}
      {queue.length > 0 && <QueuedMessages queue={queue} />}
    </View>
  );

  return (
    <View style={styles.chat}>
      <FlatList
        ref={listRef}
        data={entries}
        keyExtractor={entryKey}
        renderItem={renderEntry}
        onLayout={followOutput}
        onScrollEndDrag={trackPin}
        onMomentumScrollEnd={trackPin}
        onContentSizeChange={followOutput}
        ListFooterComponent={renderFooter()}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        maintainVisibleContentPosition={KEEP_READING_POSITION}
      />
      {!following && (busy || unseen || status === 'waiting') && (
        <LatestPill agent={agent} busy={busy} waiting={status === 'waiting'} onPress={jumpToLatest} />
      )}
      {error && <Text style={pageStyles.error}>{error}</Text>}
    </View>
  );
};

export default AgentChat;
