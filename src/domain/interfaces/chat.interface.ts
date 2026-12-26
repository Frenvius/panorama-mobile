import type { ConversationAgent } from '~/domain/interfaces/conversation.interface';

export type AgentStatus = 'busy' | 'idle' | 'waiting';

export type ChatTarget = {
  model?: string;
  agent: ConversationAgent;
};

export type ChatOpenParams = ChatTarget & {
  cwd: string;
  resume?: string;
  spaceId?: string;
};

export interface ChatEndpoint {
  id: string;
  label: string;
}

export interface ChatOpenResult {
  sessionId: string;
  tileId: string;
}

export interface SentFile {
  target?: string;
  ref: string;
  name: string;
  image: boolean;
}

export type ChatItem =
  | { id: string; kind: 'user'; text: string; parent?: string | null }
  | { id: string; kind: 'assistant'; text: string; files?: SentFile[] }
  | { id: string; kind: 'notice'; text: string }
  | { id: string; kind: 'image'; ref: string }
  | { id: string; kind: 'tool'; toolUseId: string; name: string; summary: string; detail?: string; files?: SentFile[] }
  | { id: string; kind: 'toolResult'; toolUseId: string; isError: boolean; output?: string; images?: string[] };

export type LivePhase = 'idle' | 'thinking' | 'text' | 'tool';

export interface LiveState {
  seq: number;
  text: string;
  tool?: string;
  turnId: string;
  phase: LivePhase;
}

export interface ToolPrompt {
  id: string;
  kind: 'tool';
  tool: string;
  summary: string;
  always: string | null;
}

export interface QuestionOption {
  label: string;
  description?: string;
}

export interface PromptQuestion {
  header?: string;
  question: string;
  multiSelect: boolean;
  options: QuestionOption[];
}

export interface QuestionPrompt {
  id: string;
  tool: string;
  kind: 'question';
  questions: PromptQuestion[];
}

export interface PlanPrompt {
  id: string;
  plan: string;
  tool: string;
  kind: 'plan';
}

export type AgentPrompt = ToolPrompt | QuestionPrompt | PlanPrompt;

export type PlanMode = 'auto' | 'acceptEdits' | 'default';

export type PromptAnswer =
  | { action: 'allow' | 'always' | 'deny' }
  | { answers: Record<string, string> }
  | { action: 'approve'; mode: PlanMode }
  | { action: 'revise'; feedback: string };

export interface ChatContext {
  tokens?: number;
  percent?: number;
  window?: number;
}

export interface QueuedMessage {
  id: string;
  text: string;
}

export interface ChatHistory {
  reset: boolean;
  offset: number;
  items: ChatItem[];
  sessionId: string;
  queue?: QueuedMessage[];
  live?: LiveState | null;
  model?: string | null;
  effort?: string | null;
  context?: ChatContext | null;
  status: AgentStatus | null;
  hook?: string | null;
  compacting?: boolean;
  prompt?: Partial<AgentPrompt> | null;
}

export interface TakenBackPrompt {
  text: string;
  images: number;
}

export type RewindRestore = 'files' | 'conversation' | 'both';

export interface SentMessage {
  id: string;
  text: string;
}

export type ToolState = 'running' | 'ok' | 'error';

export interface ToolEntry {
  id: string;
  kind: 'tool';
  name: string;
  detail: string;
  files: SentFile[];
  images: string[];
  output: string;
  summary: string;
  state: ToolState;
}

export type ImageEntry = { id: string; kind: 'image'; refs: string[] };

export type ChatEntry = { id: string; kind: 'user' | 'assistant' | 'notice'; text: string; files?: SentFile[] } | ToolEntry | ImageEntry;

export type ToolGroupEntry = { id: string; kind: 'toolGroup'; tools: ToolEntry[] };

export type ChatRow = ChatEntry | ToolGroupEntry;
