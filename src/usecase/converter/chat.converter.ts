import type { ChatItem, ChatEntry, LiveState, AgentPrompt, ChatHistory } from '~/domain/interfaces/chat.interface';

export const toAgentPrompt = (raw: ChatHistory['prompt']): AgentPrompt | null => {
  if (!raw) return null;
  if (raw.kind) return raw as AgentPrompt;
  return { id: '', kind: 'tool', tool: raw.tool ?? 'a tool', summary: 'summary' in raw ? (raw.summary ?? '') : '', always: null };
};

export const visibleLive = (live: LiveState | null, entries: ChatEntry[]): LiveState | null => {
  if (!live || live.phase === 'idle') return null;
  const last = entries[entries.length - 1];
  const recorded = live.phase === 'text' && last?.kind === 'assistant' && last.text === live.text.trim();
  return recorded ? null : live;
};

export type TextBlock = { code: boolean; text: string };

const FENCE = /```[^\n]*\n?([\s\S]*?)(?:```|$)/g;

export const splitCodeBlocks = (text: string): TextBlock[] => {
  const blocks: TextBlock[] = [];
  let last = 0;
  for (const match of text.matchAll(FENCE)) {
    const prose = text.slice(last, match.index).trim();
    if (prose) blocks.push({ code: false, text: prose });
    blocks.push({ code: true, text: match[1].replace(/\n$/, '') });
    last = match.index + match[0].length;
  }
  const rest = text.slice(last).trim();
  if (rest) blocks.push({ code: false, text: rest });
  return blocks;
};

export const toChatEntries = (items: ChatItem[]): ChatEntry[] => {
  const results = new Map<string, Extract<ChatItem, { kind: 'toolResult' }>>();
  items.forEach((item) => {
    if (item.kind === 'toolResult') results.set(item.toolUseId, item);
  });

  return items.flatMap((item): ChatEntry[] => {
    if (item.kind === 'toolResult') return [];
    if (item.kind !== 'tool') return [item];
    const result = results.get(item.toolUseId);
    const state = !result ? 'running' : result.isError ? 'error' : 'ok';
    return [
      {
        state,
        id: item.id,
        kind: 'tool',
        name: item.name,
        summary: item.summary,
        detail: item.detail ?? '',
        output: result?.output ?? ''
      }
    ];
  });
};
