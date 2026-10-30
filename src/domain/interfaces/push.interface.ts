export interface PushOpen {
  id: string;
  data: Record<string, unknown>;
}

export interface PushTarget {
  id: string;
  agent: string;
  title: string;
  tileId: string;
  hostKey: string;
}
