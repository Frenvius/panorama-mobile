import type { FileImage } from '~/domain/interfaces/file.interface';

import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { View, Text, FlatList, RefreshControl, ScrollView, Pressable, Alert, Image, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pageStyles from '~/styles/page.styles';
import IconButton from '~/components/commons/IconButton';
import CopyFeedback from '~/components/commons/CopyFeedback';
import { useCaps } from '~/usecase/hooks/useCaps';
import { wave2Service } from '~/usecase/service/wave2';
import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { useCopyText } from '~/usecase/hooks/useCopyText';
import SourceLine from '~/components/Files/SourceLine';
import Markdown from '~/components/Chat/Markdown';
import FindBar from '~/components/commons/FindBar';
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
  const [source, setSource] = React.useState(false);
  const preview = markdown && !source;
  const gutter = String(lines.length).length * GUTTER_CHAR_WIDTH;

  React.useEffect(() => { setSource(false); }, [path]);

  React.useEffect(() => {
    let active = true;
    setImage(null);
    setImageError(null);
    setAspect(1);
    if (!imageMode || !client || status !== ConnectionStatus.Ready) return;
    wave2Service.image(client, tile, path)
      .then((result) => { if (active) setImage(result); })
      .catch((e: unknown) => { if (active) setImageError(String(e)); });
    return () => { active = false; };
  }, [imageMode, client, status, tile, path]);

  const showActions = () => Alert.alert('Copy file', undefined, [
    ...(!imageMode && file?.text !== undefined ? [{ text: 'Copy contents', onPress: () => void copy(file.text!) }] : []),
    { text: 'Copy relative path', onPress: () => void copy(path) },
    { text: 'Cancel', style: 'cancel' as const }
  ]);

  const openFind = () => {
    setSource(true);
    find.setOpen(true);
  };
  const openPreview = () => {
    find.setOpen(false);
    setSource(false);
  };
  const renderHeader = () => file && (
    <Text style={styles.note}>
      {file.binary ? `Binary file, ${formatSize(file.size)}` : `${lines.length} lines, ${formatSize(file.size)}`}
    </Text>
  );
  const renderFooter = () => file?.truncated && <Text style={styles.note}>File too large, showing the beginning only.</Text>;
  const refreshControl = <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.accent} />;

  const renderHeaderRight = () => (
    <View style={styles.headerRight}>
      {!imageMode && <IconButton icon="search" label="Find in file" onPress={openFind} />}
      <IconButton icon="copy" label="Copy file" onPress={showActions} />
    </View>
  );

  return (
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: path.split('/').pop(), headerRight: renderHeaderRight }} />
      <CopyFeedback visible={copied} />
      {(imageMode ? imageError : error) && <Text style={pageStyles.error}>{imageMode ? imageError : error}</Text>}
      {markdown && <View style={styles.toggle}>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: preview }} onPress={openPreview}><Text style={preview ? styles.active : styles.option}>Preview</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: !preview }} onPress={() => setSource(true)}><Text style={!preview ? styles.active : styles.option}>Source</Text></Pressable>
      </View>}
      {find.open && !preview && <FindBar query={find.query} current={find.current} total={find.matches.length} onChange={find.changeQuery} onMove={find.move} onClose={() => find.setOpen(false)} />}
      {imageMode ? <ScrollView contentContainerStyle={styles.content}>
        {image && <><Text style={styles.note}>{formatSize(image.size)}</Text><Image accessibilityLabel={path.split('/').pop()} source={{ uri: `data:${image.mime};base64,${image.data}` }} style={{ width, aspectRatio: aspect }} resizeMode="contain" onLoad={(event) => setAspect(event.nativeEvent.source.width / event.nativeEvent.source.height || 1)} onError={() => setImageError('Could not display image.')} /></>}
      </ScrollView> : preview ? <ScrollView contentContainerStyle={styles.content} refreshControl={refreshControl}>
        {renderHeader()}
        <View style={styles.preview}><Markdown text={file?.text ?? ''} /></View>
        {renderFooter()}
      </ScrollView> : <FlatList
        ref={find.list}
        data={lines}
        extraData={find.open ? find.byLine : null}
        initialNumToRender={60}
        keyExtractor={(_, index) => String(index)}
        renderItem={({ item, index }) => <SourceLine number={index + 1} text={item} gutter={gutter} matches={find.open ? find.byLine.get(index) : undefined} />}
        onScrollToIndexFailed={find.scrollFailed}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.content}
        refreshControl={refreshControl}
      />}
    </View>
  );
};

export default FilePage;
