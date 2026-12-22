export interface PushOpen {
  id: string;
  action: string;
  data: Record<string, unknown>;
}

export interface PushTarget {
  id: string;
  agent: string;
  title: string;
  tileId: string;
  hostKey: string;
}

export interface PushTile {
  id: string;
  tileId: string;
  hostKey: string;
}

export interface PushPrompt {
  tileId: string;
  hostKey: string;
  promptId: string;
}

export interface PushPrefs {
  onlyWhenAway: boolean;
  sound: boolean;
  mutedTiles: string[];
}
