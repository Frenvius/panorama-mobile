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

const entryId = (item: ChatItem): string => item.id.split(':')[0];

const rewoundIndex = (items: ChatItem[], next: ChatItem): number => {
  if (next.kind !== 'user' || !next.parent) return -1;
  return items.findIndex((p) => p.kind === 'user' && p.parent === next.parent && entryId(p) !== entryId(next));
};

export const appendChatItems = (prev: ChatItem[], incoming: ChatItem[]): ChatItem[] => {
  const out = [...prev];
  for (const item of incoming) {
    const fork = rewoundIndex(out, item);
    if (fork !== -1) out.length = fork;
    out.push(item);
  }
  return out;
};

const imageRun = (items: ChatItem[], start: number): string[] => {
  const refs: string[] = [];
  for (let i = start; i < items.length; i++) {
    const item = items[i];
    if (item.kind !== 'image') break;
    refs.push(item.ref);
  }
  return refs;
};

export const toChatEntries = (items: ChatItem[]): ChatEntry[] => {
  const results = new Map<string, Extract<ChatItem, { kind: 'toolResult' }>>();
  items.forEach((item) => {
    if (item.kind === 'toolResult') results.set(item.toolUseId, item);
  });

  return items.flatMap((item, index): ChatEntry[] => {
    if (item.kind === 'toolResult') return [];
    if (item.kind === 'image') return items[index - 1]?.kind === 'image' ? [] : [{ id: item.id, kind: 'image', refs: imageRun(items, index) }];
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
        output: result?.output ?? '',
        files: item.files ?? [],
        images: result?.images ?? []
      }
    ];
  });
};
