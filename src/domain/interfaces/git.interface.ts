export type DiffLineKind = 'add' | 'del' | 'hunk' | 'meta' | 'context';

export interface GitFile {
  path: string;
  status: string;
}

export interface GitDiff {
  path: string;
  diff: string;
  truncated: boolean;
}

export interface GitStatus {
  root: string;
  total: number;
  ahead: number;
  branch: string;
  behind: number;
  files: GitFile[];
  upstream: string | null;
}
