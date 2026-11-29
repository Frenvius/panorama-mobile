import type { QuickCommand } from '~/domain/interfaces/prefs.interface';

export const appliesToTile = (command: QuickCommand, projectPath?: string, cwd?: string) =>
  command.scope === 'global' || command.scope === projectPath || command.scope === cwd;

export const commandInput = (command: QuickCommand) => command.text + (command.appendEnter ? '\r' : '');
