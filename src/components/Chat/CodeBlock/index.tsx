import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface CodeBlockProps {
  code: string;
  lang?: string;
}

const COLLAPSE_AFTER = 12;
const PREVIEW_LINES = 4;

const CodeBlock = ({ code, lang }: CodeBlockProps) => {
  const lineCount = code.split('\n').length;
  const [open, setOpen] = React.useState(lineCount <= COLLAPSE_AFTER);

  const toggle = () => setOpen((current) => !current);

  return (
    <View style={styles.block}>
      <Pressable onPress={toggle} hitSlop={8} style={styles.header}>
        <Text style={styles.lang}>{lang || 'code'}</Text>
        <Text style={styles.meta}>{lineCount === 1 ? '1 line' : `${lineCount} lines`}</Text>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.dim} />
      </Pressable>
      <Text selectable style={styles.code} numberOfLines={open ? undefined : PREVIEW_LINES}>
        {code}
      </Text>
    </View>
  );
};

export default React.memo(CodeBlock);
