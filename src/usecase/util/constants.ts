export const COLORS = {
  ok: '#3fb950',
  text: '#c7d0e0',
  dim: '#8a93a8',
  faint: '#3a4252',
  warn: '#d29922',
  error: '#ff6b6b',
  accent: '#5b9cff',
  border: '#1e2430',
  line: '#1e2430',
  window: '#0b0e14',
  surface: '#10141c',
  strong: '#eef2f8',
  raised: '#161b25',
  bubble: '#1e2a40',
  waitText: '#e0b04a',
  waitBg: '#2b2312',
  busyText: '#8ab8ff',
  busyBg: '#142036',
  ghostBorder: '#2a3140',
  addBg: '#12261a',
  delBg: '#2a1416',
  warnBorder: '#3a3018',
  accentBorder: '#1f3354'
} as const;

export const FONTS = {
  ui: 'Inter_400Regular',
  uiMedium: 'Inter_500Medium',
  uiSemibold: 'Inter_600SemiBold',
  title: 'SpaceGrotesk_500Medium',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium'
} as const;

export const MONO_FONT = FONTS.mono;

export const MAX_TERMINAL_FONT = 14;

export const AGENT_KEYS = {
  allow: '\r',
  deny: '\x1b',
  interrupt: '\x1b'
} as const;

export const CHAT_AGENTS = ['claude', 'codex'] as const;

export const isChatAgent = (agent?: string | null): boolean =>
  Boolean(agent && (agent === 'custom' || (CHAT_AGENTS as readonly string[]).includes(agent)));

export const agentLabel = (agent?: string | null): string => {
  if (agent === 'codex') return 'Codex';
  if (agent === 'claude') return 'Claude';
  if (agent === 'custom') return 'Custom';
  return agent ? agent.charAt(0).toUpperCase() + agent.slice(1) : 'Agent';
};
