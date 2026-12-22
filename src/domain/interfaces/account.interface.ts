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

export type AccountAgent = 'claude' | 'codex' | 'antigravity';

export type ProjectAccountIds = Partial<Record<AccountAgent, string>>;

export interface ProjectAccounts {
  path: string;
  own: ProjectAccountIds;
  inherited: ProjectAccountIds;
}

export interface TileAccount {
  id: string;
  label: string;
}
