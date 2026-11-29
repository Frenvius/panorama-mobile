import React from 'react';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import CopyFeedback from '~/components/commons/CopyFeedback';
import { useCopyText } from '~/usecase/hooks/useCopyText';
import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface CodeBlockProps {
  code: string;
  lang?: string;
}

const COLLAPSE_AFTER = 12;
const PREVIEW_LINES = 4;

const CodeBlock = ({ code, lang }: CodeBlockProps) => {
  const { prefs } = usePrefs();
  const { copied, copy } = useCopyText();
  const lineCount = code.split('\n').length;
  const [open, setOpen] = React.useState(lineCount <= COLLAPSE_AFTER);

  const toggle = () => setOpen((current) => !current);

  return (
    <View style={styles.block}>
      <View style={styles.header}>
        <Pressable onPress={toggle} hitSlop={8} style={styles.toggle} accessibilityRole="button" accessibilityLabel="Toggle code block">
          <Text style={styles.lang}>{lang || 'code'}</Text>
          <Text style={styles.meta}>{lineCount === 1 ? '1 line' : `${lineCount} lines`}</Text>
          <Feather name={open ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.dim} />
        </Pressable>
        <Pressable onPress={() => void copy(code)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Copy code">
          <Feather name="copy" size={16} color={COLORS.accent} />
        </Pressable>
      </View>
      <CopyFeedback visible={copied} />
      <Text selectable style={[styles.code, { fontSize: 12 * prefs.chatFontSize / 15, lineHeight: 17 * prefs.chatFontSize / 15 }]} numberOfLines={open ? undefined : PREVIEW_LINES}>
        {code}
      </Text>
    </View>
  );
};

export default React.memo(CodeBlock);
