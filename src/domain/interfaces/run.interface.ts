export type RunKind = 'run' | 'build';

export type RunState = 'none' | 'running' | 'exited';

export interface RunCommand {
  cmd: string;
  kind: RunKind;
}

export interface RunStatus {
  cmd?: string;
  state: RunState;
  ready?: boolean;
  lastLine?: string;
  sessionId?: string;
  phase?: string | null;
  exitCode?: number | null;
  stoppedByUser?: boolean;
}

export interface RunOverview {
  cwd: string;
  run: RunStatus;
  build: RunStatus;
  commands: RunCommand[];
}
