import type { MarkedToken } from 'marked';

import React from 'react';
import { View, Text } from 'react-native';

import MarkdownInline from '~/components/Chat/Markdown/MarkdownInline';
import MarkdownFileImage from '~/components/Chat/Markdown/MarkdownFileImage';
import { splitLinkedImages } from '~/usecase/util/markdownTarget';
import { useLinkedFiles } from '~/usecase/context/LinkedFilesContext';

import styles from './styles';

interface MarkdownParagraphProps {
  tokens: MarkedToken[];
  scale: number;
}

const MarkdownParagraph = ({ tokens, scale }: MarkdownParagraphProps) => {
  const files = useLinkedFiles();
  const segments = React.useMemo(() => splitLinkedImages(tokens, files), [tokens, files]);
  const textStyle = [styles.prose, { fontSize: 15 * scale, lineHeight: 22 * scale }];

  if (segments.length === 1 && segments[0].kind === 'inline') {
    return (
      <Text selectable style={textStyle}>
        <MarkdownInline tokens={segments[0].tokens} />
      </Text>
    );
  }

  return (
    <View style={styles.media}>
      {segments.map((segment, i) =>
        segment.kind === 'image' ? (
          <MarkdownFileImage key={i} file={segment.file} />
        ) : (
          <Text key={i} selectable style={textStyle}>
            <MarkdownInline tokens={segment.tokens} />
          </Text>
        )
      )}
    </View>
  );
};

export default MarkdownParagraph;
