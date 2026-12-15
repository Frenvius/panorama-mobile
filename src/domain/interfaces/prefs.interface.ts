export interface QuickCommand {
  id: string;
  label: string;
  text: string;
  kind: 'command' | 'prompt';
  appendEnter: boolean;
  scope: string;
}

export interface Prefs {
  terminalFontSize: number;
  chatFontSize: number;
  quickCommands: QuickCommand[];
  activeHostId?: string;
  lastFolder?: string;
}
