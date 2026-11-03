import type { AgentStatus } from '~/domain/interfaces/chat.interface';

export type TileKind = 'run' | 'build' | 'terminal';

export type TileSnippet = { role: 'user' | 'agent'; text: string } | { cmd: string; text: string };

export interface RemoteTile {
  kind: TileKind;
  alive: boolean;
  tileId: string;
  cwd: string | null;
  title: string | null;
  agent: string | null;
  model: string | null;
  branch: string | null;
  status?: AgentStatus | null;
  snippet?: TileSnippet | null;
  lastActivity?: number | null;
}
