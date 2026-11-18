import type { ImageSource, PickedImage } from '~/domain/interfaces/attachment.interface';

import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

import IconButton from '~/components/commons/IconButton';
import AttachmentStrip from '~/components/Terminal/AttachmentStrip';
import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

export interface ComposerAttachments {
  images: PickedImage[];
  onAdd: (source: ImageSource) => void;
  onRemove: (uri: string) => void;
}

interface ComposerProps {
  placeholder: string;
  onStop?: () => void;
  attachments?: ComposerAttachments;
  onSubmit: (text: string) => Promise<boolean>;
}

const Composer = ({ placeholder, attachments, onStop, onSubmit }: ComposerProps) => {
  const [text, setText] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const hasImages = (attachments?.images.length ?? 0) > 0;
  const showStop = onStop && !text.trim() && !hasImages;

  const submit = () => {
    if ((!text.trim() && !hasImages) || sending) return;
    setSending(true);
    void onSubmit(text).then((sent) => {
      if (sent) setText('');
      setSending(false);
    });
  };

  const addFromLibrary = () => attachments?.onAdd('library');
  const addFromCamera = () => attachments?.onAdd('camera');

  return (
    <View>
      {attachments && hasImages && <AttachmentStrip images={attachments.images} onRemove={attachments.onRemove} />}
      <View style={styles.composer}>
        {attachments && (
          <View style={styles.attach}>
            <IconButton icon="image" label="Attach photo" onPress={addFromLibrary} />
            <IconButton icon="camera" label="Take photo" onPress={addFromCamera} />
          </View>
        )}
        <TextInput
          multiline
          value={text}
          autoCorrect={false}
          style={styles.input}
          autoCapitalize="none"
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.dim}
        />
        {showStop ? (
          <Pressable onPress={onStop} style={styles.stop}>
            <Text style={styles.stopLabel}>Stop</Text>
          </Pressable>
        ) : (
          <Pressable onPress={submit} disabled={sending} style={[styles.send, sending && styles.disabled]}>
            <Text style={styles.sendLabel}>Send</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default Composer;
