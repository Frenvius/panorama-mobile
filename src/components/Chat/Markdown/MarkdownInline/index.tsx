import type { MarkedToken } from 'marked';

import React from 'react';
import { Text, Linking } from 'react-native';

import { asMarkedTokens } from '~/usecase/converter/markdown.converter';

import styles from './styles';

interface MarkdownInlineProps {
  tokens: MarkedToken[];
}

const openLink = (href: string) => () => void Linking.openURL(href);

const renderToken = (token: MarkedToken, key: number): React.ReactNode => {
  switch (token.type) {
    case 'text':
      return token.tokens ? <MarkdownInline key={key} tokens={asMarkedTokens(token.tokens)} /> : token.text;
    case 'escape':
      return token.text;
    case 'br':
      return '\n';
    case 'checkbox':
      return token.checked ? '[x] ' : '[ ] ';
    case 'codespan':
      return (
        <Text key={key} style={styles.codespan}>
          {token.text}
        </Text>
      );
    case 'strong':
      return (
        <Text key={key} style={styles.strong}>
          <MarkdownInline tokens={asMarkedTokens(token.tokens)} />
        </Text>
      );
    case 'em':
      return (
        <Text key={key} style={styles.em}>
          <MarkdownInline tokens={asMarkedTokens(token.tokens)} />
        </Text>
      );
    case 'del':
      return (
        <Text key={key} style={styles.del}>
          <MarkdownInline tokens={asMarkedTokens(token.tokens)} />
        </Text>
      );
    case 'link':
      return (
        <Text key={key} style={styles.link} onPress={openLink(token.href)}>
          <MarkdownInline tokens={asMarkedTokens(token.tokens)} />
        </Text>
      );
    case 'image':
      return token.text;
    default:
      return token.raw;
  }
};

const MarkdownInline = ({ tokens }: MarkdownInlineProps) => <>{tokens.map(renderToken)}</>;

export default MarkdownInline;
