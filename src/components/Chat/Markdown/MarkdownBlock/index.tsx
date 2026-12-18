import type { Tokens, MarkedToken } from 'marked';

import React from 'react';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { View, Text } from 'react-native';

import CodeBlock from '~/components/Chat/CodeBlock';
import MarkdownTable from '~/components/Chat/Markdown/MarkdownTable';
import MarkdownInline from '~/components/Chat/Markdown/MarkdownInline';
import MarkdownParagraph from '~/components/Chat/Markdown/MarkdownParagraph';
import { asMarkedTokens } from '~/usecase/converter/markdown.converter';

import styles from './styles';

interface MarkdownBlockProps {
  token: MarkedToken;
}

const HEADING_STYLES = [styles.h1, styles.h2, styles.h3];

const listMarker = (list: Tokens.List, index: number) => (list.ordered ? `${(Number(list.start) || 1) + index}.` : '•');

const renderBlocks = (tokens: unknown[] | undefined) =>
  asMarkedTokens(tokens).map((child, i) => <MarkdownBlock key={i} token={child} />);

const MarkdownBlock = ({ token }: MarkdownBlockProps) => {
  const { prefs } = usePrefs();
  const scale = prefs.chatFontSize / 15;
  switch (token.type) {
    case 'space':
      return null;
    case 'code':
      return <CodeBlock code={token.text} lang={token.lang} />;
    case 'table':
      return <MarkdownTable table={token} />;
    case 'hr':
      return <View style={styles.hr} />;
    case 'paragraph':
    case 'text':
      return token.tokens ? (
        <MarkdownParagraph tokens={asMarkedTokens(token.tokens)} scale={scale} />
      ) : (
        <Text selectable style={[styles.prose, { fontSize: 15 * scale, lineHeight: 22 * scale }]}>
          {token.text}
        </Text>
      );
    case 'heading':
      return (
        <Text selectable style={[styles.prose, styles.heading, HEADING_STYLES[token.depth - 1], { fontSize: (token.depth === 1 ? 20 : token.depth === 2 ? 18 : token.depth === 3 ? 16 : 15) * scale, lineHeight: (token.depth === 1 ? 28 : token.depth === 2 ? 26 : token.depth === 3 ? 24 : 22) * scale }]}>
          <MarkdownInline tokens={asMarkedTokens(token.tokens)} />
        </Text>
      );
    case 'blockquote':
      return <View style={styles.quote}>{renderBlocks(token.tokens)}</View>;
    case 'list':
      return (
        <View style={styles.list}>
          {token.items.map((item, i) => (
            <View key={i} style={styles.item}>
              <Text style={[styles.prose, styles.marker, { fontSize: 15 * scale, lineHeight: 22 * scale }]}>{listMarker(token, i)}</Text>
              <View style={styles.itemBody}>{renderBlocks(item.tokens)}</View>
            </View>
          ))}
        </View>
      );
    default:
      return (
        <Text selectable style={[styles.prose, { fontSize: 15 * scale, lineHeight: 22 * scale }]}>
          {token.raw.trim()}
        </Text>
      );
  }
};

export default MarkdownBlock;
