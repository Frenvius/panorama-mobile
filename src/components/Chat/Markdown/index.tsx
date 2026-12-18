import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View } from 'react-native';

import MarkdownBlock from '~/components/Chat/Markdown/MarkdownBlock';
import { parseMarkdown } from '~/usecase/converter/markdown.converter';
import { toLinkedFiles } from '~/usecase/util/markdownTarget';
import { LinkedFilesProvider } from '~/usecase/context/LinkedFilesContext';

import styles from './styles';

interface MarkdownProps {
  text: string;
  files?: SentFile[];
}

const Markdown = ({ text, files }: MarkdownProps) => {
  const tokens = React.useMemo(() => parseMarkdown(text), [text]);
  const linked = React.useMemo(() => toLinkedFiles(files), [files]);

  return (
    <LinkedFilesProvider files={linked}>
      <View style={styles.markdown}>
        {tokens.map((token, i) => (
          <MarkdownBlock key={i} token={token} />
        ))}
      </View>
    </LinkedFilesProvider>
  );
};

export default React.memo(Markdown);
