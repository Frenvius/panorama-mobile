import type { FileImage } from '~/domain/interfaces/file.interface';

import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, FlatList, RefreshControl, ScrollView, Alert, Image, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import AppHeader from '~/components/commons/AppHeader';
import CircleButton from '~/components/commons/CircleButton';
import CopyFeedback from '~/components/commons/CopyFeedback';
import FindBar from '~/components/commons/FindBar';
import Segmented from '~/components/commons/Segmented';
import SheetSurface from '~/components/commons/SheetSurface';
import SourceLine from '~/components/Files/SourceLine';
import Markdown from '~/components/Chat/Markdown';
import { useCaps } from '~/usecase/hooks/useCaps';
import { wave2Service } from '~/usecase/service/wave2';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { useCopyText } from '~/usecase/hooks/useCopyText';
import { COLORS } from '~/usecase/util/constants';
import { useFind } from '~/usecase/hooks/useFind';
import { useTiles } from '~/usecase/hooks/useTiles';
import { useMarkTileRead } from '~/usecase/hooks/useTileState';
import { useFileContent } from '~/usecase/hooks/useFiles';
import { useHostClient } from '~/usecase/hooks/useHostClient';
import { fileLines, formatSize } from '~/usecase/converter/file.converter';

import styles from './styles';

type FileParams = { host: string; tile: string; path: string };

const GUTTER_CHAR_WIDTH = 8;

const VIEW_OPTIONS = [
  { value: 'preview', label: 'Preview' },
  { value: 'source', label: 'Source' }
];

const FilePage = () => {
  const { copied, copy } = useCopyText();
  const insets = useSafeAreaInsets();
  const { host, tile, path } = useLocalSearchParams<FileParams>();
  const { client, status } = useHostClient(host);
  const { has } = useCaps(host);
  const imageMode = has('fs.image') && /\.(png|jpe?g|gif|webp|bmp)$/i.test(path);
  const { width } = useWindowDimensions();
  const [image, setImage] = React.useState<FileImage | null>(null);
  const [imageError, setImageError] = React.useState<string | null>(null);
  const [aspect, setAspect] = React.useState(1);
  const { tiles } = useTiles(client, status);
  useMarkTileRead(host, tile, tiles);
  const { data: file, error, loading, refresh } = useFileContent(imageMode ? null : client, status, tile, path);
  const lines = React.useMemo(() => (file?.text === undefined ? [] : fileLines(file.text)), [file]);
  const find = useFind(lines);
  const markdown = /\.(md|markdown)$/i.test(path) && !file?.binary;
  const [viewMode, setViewMode] = React.useState<'preview' | 'source'>('preview');
  const preview = markdown && viewMode === 'preview';
  const gutter = String(lines.length).length * GUTTER_CHAR_WIDTH;

  React.useEffect(() => { setViewMode('preview'); }, [path]);

  React.useEffect(() => {
    let active = true;
    setImage(null);
    setImageError(null);
    setAspect(1);
    if (!imageMode || !client || status !== ConnectionStatus.Ready) return;
    wave2Service
      .image(client, tile, path)
      .then((result) => { if (active) setImage(result); })
      .catch((e: unknown) => { if (active) setImageError(String(e)); });
    return () => { active = false; };
  }, [imageMode, client, status, tile, path]);

  const showActions = () =>
    Alert.alert('Copy file', undefined, [
      ...(!imageMode && file?.text !== undefined
        ? [{ text: 'Copy contents', onPress: () => void copy(file.text!) }]
        : []),
      { text: 'Copy relative path', onPress: () => void copy(path) },
      { text: 'Cancel', style: 'cancel' as const }
    ]);

  const openFind = () => {
    setViewMode('source');
    find.setOpen(true);
  };

  const handleViewMode = (val: string) => {
    if (val === 'preview') {
      find.setOpen(false);
      setViewMode('preview');
    } else {
      setViewMode('source');
    }
  };

  const handleCloseFind = () => find.setOpen(false);

  const fileName = path.split('/').pop() ?? 'File';
  const fileDir = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : undefined;

  const noteText = file
    ? file.binary
      ? `Binary file · ${formatSize(file.size)}`
      : `${lines.length} lines · ${formatSize(file.size)}`
    : undefined;

  const renderHeader = () =>
    noteText ? <Text style={styles.note}>{noteText}</Text> : null;

  const renderFooter = () =>
    file?.truncated ? (
      <Text style={styles.note}>File too large, showing the beginning only.</Text>
    ) : null;

  const refreshControl = (
    <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />
  );

  const handleImageLoad = (event: { nativeEvent: { source: { width: number; height: number } } }) => {
    setAspect(event.nativeEvent.source.width / event.nativeEvent.source.height || 1);
  };

  const handleImageError = () => setImageError('Could not display image.');

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader
        title={fileName}
        subtitle={fileDir}
        right={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {!imageMode && (
              <CircleButton icon="search" label="Find in file" onPress={openFind} />
            )}
            <CircleButton icon="copy" label="Copy file" onPress={showActions} />
          </View>
        }
      />
      <CopyFeedback visible={copied} />
      {(imageMode ? imageError : error) && (
        <Text style={pageStyles.error}>{imageMode ? imageError : error}</Text>
      )}
      <SheetSurface>
        {markdown && (
          <View style={styles.controls}>
            <View style={styles.segmentedWrap}>
              <Segmented
                options={VIEW_OPTIONS}
                value={viewMode}
                onChange={handleViewMode}
              />
            </View>
          </View>
        )}
        {find.open && !preview && (
          <FindBar
            query={find.query}
            current={find.current}
            total={find.matches.length}
            onChange={find.changeQuery}
            onMove={find.move}
            onClose={handleCloseFind}
          />
        )}
        {imageMode ? (
          <ScrollView contentContainerStyle={styles.content}>
            {image && (
              <>
                <Text style={styles.note}>{formatSize(image.size)}</Text>
                <Image
                  accessibilityLabel={fileName}
                  source={{ uri: `data:${image.mime};base64,${image.data}` }}
                  style={{ width, aspectRatio: aspect }}
                  resizeMode="contain"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
              </>
            )}
          </ScrollView>
        ) : preview ? (
          <ScrollView contentContainerStyle={styles.preview} refreshControl={refreshControl}>
            {renderHeader()}
            <Markdown text={file?.text ?? ''} />
            {renderFooter()}
          </ScrollView>
        ) : (
          <FlatList
            ref={find.list}
            data={lines}
            extraData={find.open ? find.byLine : null}
            initialNumToRender={60}
            keyExtractor={(_, index) => String(index)}
            renderItem={({ item, index }) => (
              <SourceLine
                number={index + 1}
                text={item}
                gutter={gutter}
                matches={find.open ? find.byLine.get(index) : undefined}
              />
            )}
            onScrollToIndexFailed={find.scrollFailed}
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            contentContainerStyle={styles.content}
            refreshControl={refreshControl}
          />
        )}
      </SheetSurface>
    </View>
  );
};

export default FilePage;
