import type { AgentStatus } from '~/domain/interfaces/chat.interface';
import type { TileAccount } from '~/domain/interfaces/account.interface';

export type TileKind = 'run' | 'build' | 'terminal' | 'canvas';

export type TileType = 'term' | 'note' | 'code' | 'editor' | 'image' | 'graph' | 'browser' | 'orch' | null;

export type TileGroupKind = 'frame' | 'path' | 'loose';

export type TileSnippet = { role: 'user' | 'agent'; text: string } | { cmd: string; text: string };

export type WorkerStatus = 'running' | 'reported' | 'failed' | 'stopped' | 'stale';

export interface TileWorkspace {
  id: string;
  tab: string;
  name: string;
}

export interface TileWorker {
  runId: string;
  status: WorkerStatus;
  runTitle: string;
  taskTitle: string;
}

export interface TileGroup {
  key: string;
  kind: TileGroupKind;
  title: string;
  path: string | null;
  index: number;
  outside: boolean;
  drifted: boolean;
}

export interface RemoteTile {
  kind: TileKind;
  alive: boolean;
  tileId: string;
  cwd: string | null;
  title: string | null;
  agent: string | null;
  model: string | null;
  branch: string | null;
  dormant?: boolean | null;
  worker?: TileWorker | null;
  workspace?: TileWorkspace | null;
  status?: AgentStatus | null;
  snippet?: TileSnippet | null;
  lastActivity?: number | null;
  account?: TileAccount | null;
  type?: TileType;
  filePath?: string | null;
  group?: TileGroup | null;
  order?: number | null;
}
