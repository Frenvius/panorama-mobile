export type ConversationAgent = 'claude' | 'codex';

export type ConversationHistoryParams =
  | { tileId: string }
  | { cwd: string; agent: ConversationAgent };

export interface ConversationEntry {
  id: string;
  title: string;
  updatedAt: number;
}
