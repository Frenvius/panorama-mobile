export interface Account {
  id: string;
  label: string;
  email: string | null;
  system: boolean;
  agent: string;
  createdAt: number;
}

export interface AccountList {
  accounts: Account[];
  defaults: { claude: string; codex: string };
  liveAgy: string | null;
}

export interface TileAccount {
  id: string;
  label: string;
}
