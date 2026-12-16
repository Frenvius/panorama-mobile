export interface FileEntry {
  name: string;
  dir: boolean;
  size: number | null;
}

export interface FileListing {
  path: string;
  total: number;
  entries: FileEntry[];
}

export interface FileContent {
  path: string;
  size: number;
  binary: boolean;
  text?: string;
  truncated?: boolean;
}

export interface FileSearch {
  results: { path: string; dir: boolean }[];
  truncated: boolean;
}

export interface FileImage {
  path: string;
  mime: string;
  size: number;
  data: string;
}

export interface DirCompletions {
  dirs: string[];
}
