export interface ModelOption {
  id: string;
  label: string;
  efforts?: string[];
  section?: 'main' | 'more';
  defaultEffort?: string | null;
}

export interface ModelProvider {
  label: string;
  provider: string;
  models: ModelOption[];
}

export interface ModelOptions {
  provider: string;
  model: string | null;
  effort: string | null;
  providers: ModelProvider[];
}

export type ModelSelection = { provider: string; model: string } | { effort: string };
