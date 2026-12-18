import type { MarkedToken } from 'marked';
import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { Text, Linking } from 'react-native';

import MarkdownFileLink from '~/components/Chat/Markdown/MarkdownFileLink';
import MarkdownFileImage from '~/components/Chat/Markdown/MarkdownFileImage';
import { findLinkedFile } from '~/usecase/util/markdownTarget';
import { useLinkedFiles } from '~/usecase/context/LinkedFilesContext';
import { asMarkedTokens } from '~/usecase/converter/markdown.converter';

import styles from './styles';

interface MarkdownInlineProps {
  tokens: MarkedToken[];
}

const openLink = (href: string) => () => void Linking.openURL(href);

const renderToken = (fontSize: number, files: Map<string, SentFile>) => (token: MarkedToken, key: number): React.ReactNode => {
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
        <Text key={key} style={[styles.codespan, { fontSize: 13 * fontSize / 15 }]}>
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
    case 'link': {
      const linked = findLinkedFile(files, token.href);
      if (linked) {
        return (
          <MarkdownFileLink key={key} file={linked}>
            <MarkdownInline tokens={asMarkedTokens(token.tokens)} />
          </MarkdownFileLink>
        );
      }
      return (
        <Text key={key} style={styles.link} onPress={openLink(token.href)}>
          <MarkdownInline tokens={asMarkedTokens(token.tokens)} />
        </Text>
      );
    }
    case 'image': {
      const linked = findLinkedFile(files, token.href);
      return linked?.image ? <MarkdownFileImage key={key} file={linked} /> : token.text;
    }
    default:
      return token.raw;
  }
};

const MarkdownInline = ({ tokens }: MarkdownInlineProps) => {
  const { prefs } = usePrefs();
  const files = useLinkedFiles();
  return <>{tokens.map(renderToken(prefs.chatFontSize, files))}</>;
};

export default MarkdownInline;
