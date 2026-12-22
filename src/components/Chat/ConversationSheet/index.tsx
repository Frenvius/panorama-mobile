import type { ConversationEntry } from '~/domain/interfaces/conversation.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, View, Pressable, ScrollView, ActivityIndicator } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import BottomSheet from '~/components/commons/BottomSheet';
import ScalePress from '~/components/commons/ScalePress';
import TileSearch from '~/components/Tiles/TileSearch';
import { relativeTimeAgo, matchConversations } from '~/usecase/converter/conversation.converter';

import styles from './styles';

interface ConversationSheetProps {
  visible: boolean;
  loading: boolean;
  onClose: () => void;
  error: string | null;
  onRefresh?: () => void;
  onPick: (id: string) => void;
  entries: ConversationEntry[];
}

const ConversationSheet = ({
  error,
  onPick,
  entries,
  loading,
  onClose,
  visible,
  onRefresh
}: ConversationSheetProps) => {
  const [now, setNow] = React.useState(() => Date.now());
  const [query, setQuery] = React.useState('');
  const shown = React.useMemo(() => matchConversations(entries, query), [entries, query]);

  React.useEffect(() => {
    if (!visible) return;
    setNow(Date.now());
    setQuery('');
  }, [visible]);

  const pick = (id: string) => {
    onPick(id);
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <ScalePress label="Close" onPress={onClose} style={styles.headerButton}>
          <Feather name="x" size={20} color={COLORS.text} />
        </ScalePress>
        <Text style={styles.title}>Conversations</Text>
        {onRefresh ? (
          <ScalePress label="Refresh conversations" onPress={onRefresh} style={styles.headerButton} disabled={loading}>
            <Feather name="rotate-cw" size={18} color={loading ? COLORS.faint : COLORS.text} />
          </ScalePress>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>
      {loading && entries.length === 0 ? (
        <ActivityIndicator style={styles.spinner} color={COLORS.accent} accessibilityLabel="Loading conversations" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : entries.length === 0 ? (
        <Text style={styles.emptyText}>No past conversations in this folder</Text>
      ) : (
        <ScrollView
          style={styles.list}
          stickyHeaderIndices={[0]}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.search}>
            <TileSearch query={query} onQueryChange={setQuery} />
          </View>
          {shown.length === 0 && <Text style={styles.emptyText}>No conversations match "{query.trim()}"</Text>}
          {shown.map((entry) => {
            const label = entry.title.trim() || 'Untitled conversation';
            const time = relativeTimeAgo(entry.updatedAt, now);
            const handlePick = () => pick(entry.id);
            return (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                onPress={handlePick}
                accessibilityLabel={time ? `${label}, ${time}` : label}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <Text style={styles.rowTitle} numberOfLines={1} ellipsizeMode="tail">
                  {label}
                </Text>
                {time.length > 0 && <Text style={styles.rowTime}>{time}</Text>}
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </BottomSheet>
  );
};

export default ConversationSheet;
