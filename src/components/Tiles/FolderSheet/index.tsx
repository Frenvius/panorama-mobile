import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import FolderRow from '~/components/Tiles/FolderRow';
import BottomSheet from '~/components/commons/BottomSheet';
import { matchFolders } from '~/usecase/converter/tile.converter';
import { useDirCompletions } from '~/usecase/hooks/useDirCompletions';

import styles from './styles';

interface FolderSheetProps {
  visible: boolean;
  canComplete: boolean;
  folders: string[];
  value: string | null;
  onClose: () => void;
  onChange: (folder: string) => void;
  client: PanoramaClient | null;
}

const trimTrailingSeparator = (path: string): string => (/^[A-Za-z]:[\\/]$|^\/$/.test(path) ? path : path.replace(/[\\/]+$/, ''));

const FolderSheet = ({ visible, client, canComplete, folders, value, onClose, onChange }: FolderSheetProps) => {
  const [query, setQuery] = React.useState('');
  const typedPath = trimTrailingSeparator(query.trim());
  const completions = useDirCompletions(client, canComplete && visible, query.trim());
  const separator = query.includes('\\') ? '\\' : '/';
  const visibleFolders = React.useMemo(() => matchFolders(folders, query), [folders, query]);
  const canUseTyped = typedPath.length > 0 && !folders.includes(typedPath);

  const close = () => {
    setQuery('');
    onClose();
  };

  const choose = (folder: string) => {
    onChange(folder);
    close();
  };

  const chooseTypedPath = () => {
    if (canUseTyped) choose(typedPath);
  };

  const clearQuery = () => setQuery('');
  const drillInto = (dir: string) => setQuery(`${dir}${separator}`);

  return (
    <BottomSheet visible={visible} title="Run in" onClose={close}>
      <View style={styles.search}>
        <Feather name="search" size={16} color={COLORS.dim} />
        <TextInput
          value={query}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="go"
          style={styles.input}
          onChangeText={setQuery}
          onSubmitEditing={chooseTypedPath}
          placeholderTextColor={COLORS.dim}
          placeholder="Search or type a path"
          accessibilityLabel="Folder path"
        />
        {query.length > 0 && (
          <Pressable hitSlop={8} onPress={clearQuery} accessibilityLabel="Clear folder">
            <Feather name="x" size={16} color={COLORS.dim} />
          </Pressable>
        )}
      </View>
      <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
        {canUseTyped && (
          <Pressable
            onPress={chooseTypedPath}
            accessibilityRole="button"
            style={({ pressed }) => [styles.typedRow, pressed && styles.pressed]}
          >
            <Feather name="corner-down-right" size={20} color={COLORS.accent} />
            <View style={styles.typedText}>
              <Text style={styles.typedTitle}>Use this path</Text>
              <Text style={styles.typedPath} numberOfLines={1} ellipsizeMode="head">
                {typedPath}
              </Text>
            </View>
          </Pressable>
        )}
        {completions.map((dir) => (
          <FolderRow key={`dir:${dir}`} path={dir} selected={false} onSelect={drillInto} />
        ))}
        {visibleFolders.map((folder, index) => (
          <FolderRow
            key={folder}
            path={folder}
            selected={folder === value}
            last={index === visibleFolders.length - 1}
            onSelect={choose}
          />
        ))}
      </ScrollView>
    </BottomSheet>
  );
};

export default FolderSheet;
