import { Platform } from 'react-native';

export const COLORS = {
  ok: '#3fb950',
  text: '#c7d0e0',
  dim: '#6b7489',
  faint: '#3a4252',
  warn: '#d29922',
  error: '#ff6b6b',
  accent: '#5b9cff',
  border: '#1e2430',
  window: '#0b0e14',
  surface: '#10141c',
  strong: '#eef2f8',
  raised: '#161b25',
  addBg: '#12261a',
  delBg: '#2a1416'
} as const;

export const MONO_FONT = Platform.select({ ios: 'Menlo', default: 'monospace' });

export const MAX_TERMINAL_FONT = 14;

export const AGENT_KEYS = {
  allow: '\r',
  deny: '\x1b',
  interrupt: '\x1b'
} as const;

export const CHAT_AGENTS = ['claude', 'codex'] as const;

export const isChatAgent = (agent?: string | null): boolean =>
  Boolean(agent && (CHAT_AGENTS as readonly string[]).includes(agent));

export const agentLabel = (agent?: string | null): string => {
  if (agent === 'codex') return 'Codex';
  if (agent === 'claude') return 'Claude';
  return agent ? agent.charAt(0).toUpperCase() + agent.slice(1) : 'Agent';
};
