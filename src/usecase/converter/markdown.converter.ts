import type { MarkedToken } from 'marked';

import { lexer } from 'marked';

export const parseMarkdown = (text: string) => lexer(text) as MarkedToken[];

export const asMarkedTokens = (tokens: unknown[] | undefined) => (tokens ?? []) as MarkedToken[];
