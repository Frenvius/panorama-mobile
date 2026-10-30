export type AgentStatus = 'busy' | 'idle' | 'waiting';

export type ChatItem =
  | { id: string; kind: 'user'; text: string }
  | { id: string; kind: 'assistant'; text: string }
  | { id: string; kind: 'tool'; toolUseId: string; name: string; summary: string; detail?: string }
  | { id: string; kind: 'toolResult'; toolUseId: string; isError: boolean; output?: string };

export type LivePhase = 'idle' | 'thinking' | 'text' | 'tool';

export interface LiveState {
  seq: number;
  text: string;
  tool?: string;
  turnId: string;
  phase: LivePhase;
}

export interface PermissionPrompt {
  tool: string;
  summary: string;
}

export interface ChatHistory {
  reset: boolean;
  offset: number;
  items: ChatItem[];
  sessionId: string;
  live?: LiveState | null;
  status: AgentStatus | null;
  prompt?: PermissionPrompt | null;
}

export type ToolState = 'running' | 'ok' | 'error';

export interface ToolEntry {
  id: string;
  kind: 'tool';
  name: string;
  detail: string;
  output: string;
  summary: string;
  state: ToolState;
}

export type ChatEntry = { id: string; kind: 'user' | 'assistant'; text: string } | ToolEntry;
