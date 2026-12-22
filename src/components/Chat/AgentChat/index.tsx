import type { ListRenderItem, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import type { AgentChatState } from '~/usecase/hooks/useAgentChat';
import type { ChatRow, PromptAnswer } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';

import pageStyles from '~/styles/page.styles';
import ToolLine from '~/components/Chat/ToolLine';
import ToolGroup from '~/components/Chat/ToolGroup';
import LiveBlock from '~/components/Chat/LiveBlock';
import LatestPill from '~/components/Chat/LatestPill';
import PromptCard from '~/components/Chat/PromptCard';
import ImageStrip from '~/components/Chat/ImageStrip';
import ChatNotice from '~/components/Chat/ChatNotice';
import ChatMessage from '~/components/Chat/ChatMessage';
import QueuedMessages from '~/components/Chat/QueuedMessages';
import { COLORS, agentLabel } from '~/usecase/util/constants';
import { useChatFeedback } from '~/usecase/hooks/useChatFeedback';
import { groupToolRuns } from '~/usecase/converter/toolGroup.converter';

import styles from './styles';

interface AgentChatProps {
  chat: AgentChatState;
  agent?: string | null;
  onOpenTerminal?: () => void;
}

const renderEntry: ListRenderItem<ChatRow> = ({ item }) => {
  if (item.kind === 'toolGroup') return <ToolGroup group={item} />;
  if (item.kind === 'tool') return <ToolLine tool={item} />;
  if (item.kind === 'notice') return <ChatNotice text={item.text} />;
  if (item.kind === 'image') return <ImageStrip refs={item.refs} fromUser />;
  return <ChatMessage text={item.text} fromUser={item.kind === 'user'} files={item.files} />;
};

const entryKey = (entry: ChatRow) => entry.id;

const PIN_THRESHOLD = 24;
const KEEP_READING_POSITION = { minIndexForVisible: 0, autoscrollToTopThreshold: PIN_THRESHOLD };

const AgentChat = ({ chat, agent, onOpenTerminal }: AgentChatProps) => {
  const { entries, live, status, prompt, error, loaded, busy, compacting, hook, answer, queue } = chat;
  const listRef = React.useRef<FlatList<ChatRow>>(null);
  const [following, setFollowing] = React.useState(true);
  const newestFirst = React.useMemo(() => groupToolRuns(entries).reverse(), [entries]);
  const unseen = useChatFeedback({ lastEntryId: entries.at(-1)?.id, busy, status, following });

  const trackPin = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setFollowing(e.nativeEvent.contentOffset.y <= PIN_THRESHOLD);
  };

  const jumpToLatest = () => {
    setFollowing(true);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  if (!loaded) {
    return (
      <View style={pageStyles.centered}>
        {error ? <Text style={pageStyles.body}>{error}</Text> : <ActivityIndicator color={COLORS.accent} />}
      </View>
    );
  }

  const answerPrompt = (value: PromptAnswer) => (prompt ? answer(prompt, value) : Promise.resolve());

  const activityLabel = compacting ? 'Compacting conversation' : hook ? `Running ${hook} hook` : 'Working';

  const renderActivity = () => {
    if (!busy) return undefined;
    if (live && !compacting && !hook) return <LiveBlock live={live} />;
    return (
      <View style={styles.working}>
        <ActivityIndicator size="small" color={COLORS.dim} />
        <Text style={styles.workingLabel}>{activityLabel}</Text>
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
        inverted
        ref={listRef}
        data={newestFirst}
        keyExtractor={entryKey}
        renderItem={renderEntry}
        onScrollEndDrag={trackPin}
        onMomentumScrollEnd={trackPin}
        ListHeaderComponent={renderFooter()}
        scrollsChildToFocus={false}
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
