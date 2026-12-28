import type { DraftLink } from '~/usecase/hooks/useDraft';
import type { ImageSource, PickedFile, PickedImage } from '~/domain/interfaces/attachment.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, Animated, TextInput } from 'react-native';

import ScalePress from '~/components/commons/ScalePress';
import AttachSheet from '~/components/Terminal/AttachSheet';
import AttachmentStrip from '~/components/Terminal/AttachmentStrip';
import { useDraft } from '~/usecase/hooks/useDraft';
import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

export interface ComposerAttachments {
  files: PickedFile[];
  images: PickedImage[];
  model: string | null;
  effort: string | null;
  uploadProgress: number | null;
  onAddFile: () => void;
  onChangeModel?: () => void;
  onRemoveFile: (uri: string) => void;
  onRemoveImage: (uri: string) => void;
  onAddImage: (source: ImageSource) => void;
}

interface ComposerProps {
  placeholder: string;
  draftKey?: string;
  draftLink?: DraftLink | null;
  onStop?: () => void;
  inputRef?: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
  onModifiedInput?: (text: string) => boolean;
  attachments?: ComposerAttachments;
  onSubmit: (text: string) => Promise<boolean>;
}

const FADE_MS = 160;

const useTween = (target: number) => {
  const value = React.useRef(new Animated.Value(target)).current;
  React.useEffect(() => {
    Animated.timing(value, { toValue: target, duration: FADE_MS, useNativeDriver: true }).start();
  }, [value, target]);
  return value;
};

const Composer = ({ placeholder, draftKey, draftLink, attachments, onStop, onSubmit, inputRef, onModifiedInput }: ComposerProps) => {
  const [text, setText] = useDraft(draftKey, draftLink);
  const [sending, setSending] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const isTerminal = !attachments;
  const attachmentCount = (attachments?.images.length ?? 0) + (attachments?.files.length ?? 0);
  const canSend = text.trim().length > 0 || attachmentCount > 0;
  const showStop = Boolean(onStop) && !canSend;
  const uploadProgress = attachments?.uploadProgress ?? null;
  const uploading = uploadProgress !== null;
  const sendDisabled = !canSend || sending || uploading;
  const uploadPercent = Math.round((uploadProgress ?? 0) * 100);

  const stopProgress = useTween(showStop ? 1 : 0);
  const sendOpacity = useTween(sendDisabled ? 0.4 : 1);
  const stopScale = stopProgress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const sendScale = stopProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] });
  const sendVisibility = Animated.multiply(sendOpacity, Animated.subtract(1, stopProgress));

  const submit = () => {
    if (sendDisabled) return;
    setSending(true);
    void onSubmit(text).then((sent) => {
      if (sent) setText('');
      setSending(false);
    });
  };

  const openSheet = () => setSheetOpen(true);
  const closeSheet = () => setSheetOpen(false);
  const addFile = () => attachments?.onAddFile();
  const addFromCamera = () => attachments?.onAddImage('camera');
  const addFromLibrary = () => attachments?.onAddImage('library');
  const changeText = (value: string) => {
    if (!onModifiedInput) return setText(value);
    let start = 0;
    while (start < text.length && start < value.length && text[start] === value[start]) start++;
    let end = 0;
    while (end < text.length - start && end < value.length - start && text[text.length - 1 - end] === value[value.length - 1 - end]) end++;
    const inserted = value.slice(start, value.length - end);
    const first = Array.from(inserted)[0];
    if (first && onModifiedInput(first)) setText(value.slice(0, start) + inserted.slice(first.length) + value.slice(value.length - end));
    else setText(value);
  };

  return (
    <View style={styles.wrapper}>
      {uploading && (
        <View style={styles.upload}>
          <Text style={styles.uploadLabel}>Uploading {uploadPercent}%</Text>
          <View style={styles.uploadTrack}>
            <View style={[styles.uploadFill, { width: `${uploadPercent}%` }]} />
          </View>
        </View>
      )}
      {attachments && attachmentCount > 0 && (
        <AttachmentStrip
          files={attachments.files}
          images={attachments.images}
          onRemoveFile={attachments.onRemoveFile}
          onRemoveImage={attachments.onRemoveImage}
        />
      )}
      <View style={styles.row}>
        {attachments ? (
          <ScalePress label="Add context" onPress={openSheet} style={[styles.circle, styles.circleAdd]}>
            <Feather name="plus" size={18} color={COLORS.text} />
          </ScalePress>
        ) : (
          <Text style={styles.prefix}>$</Text>
        )}
        <TextInput
          ref={inputRef}
          multiline
          value={text}
          style={[styles.input, isTerminal && styles.inputMono]}
          autoCorrect={false}
          autoCapitalize="none"
          onChangeText={changeText}
          placeholderTextColor={COLORS.dim}
          placeholder={onStop ? 'Add to queue' : placeholder}
        />
        <View style={styles.primary}>
          <Animated.View
            pointerEvents={showStop ? 'none' : 'auto'}
            style={[styles.layer, { opacity: sendVisibility, transform: [{ scale: sendScale }] }]}
          >
            <ScalePress label="Send" onPress={submit} disabled={sendDisabled} style={[styles.circle, styles.send]}>
              <Feather name="arrow-up" size={18} color={COLORS.window} />
            </ScalePress>
          </Animated.View>
          <Animated.View
            pointerEvents={showStop ? 'auto' : 'none'}
            style={[styles.layer, { opacity: stopProgress, transform: [{ scale: stopScale }] }]}
          >
            <ScalePress label="Stop" onPress={onStop} style={[styles.circle, styles.stop]}>
              <Feather name="square" size={14} color={COLORS.error} />
            </ScalePress>
          </Animated.View>
        </View>
      </View>
      {attachments && (
        <AttachSheet
          visible={sheetOpen}
          onClose={closeSheet}
          onFiles={addFile}
          model={attachments.model}
          effort={attachments.effort}
          onCamera={addFromCamera}
          onPhotos={addFromLibrary}
          onChangeModel={attachments.onChangeModel}
        />
      )}
    </View>
  );
};

export default Composer;
