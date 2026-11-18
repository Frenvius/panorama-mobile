import React from 'react';
import { View } from 'react-native';

import MarkdownBlock from '~/components/Chat/Markdown/MarkdownBlock';
import { parseMarkdown } from '~/usecase/converter/markdown.converter';

import styles from './styles';

interface MarkdownProps {
  text: string;
}

const Markdown = ({ text }: MarkdownProps) => {
  const tokens = React.useMemo(() => parseMarkdown(text), [text]);

  return (
    <View style={styles.markdown}>
      {tokens.map((token, i) => (
        <MarkdownBlock key={i} token={token} />
      ))}
    </View>
  );
};

export default React.memo(Markdown);
