export interface ModelOption {
  id: string;
  label: string;
  efforts?: string[];
  section?: 'main' | 'more';
  defaultEffort?: string | null;
}

export interface ModelOptions {
  models: ModelOption[];
  model: string | null;
  effort: string | null;
}

export type ModelSelection = { model: string } | { effort: string };
