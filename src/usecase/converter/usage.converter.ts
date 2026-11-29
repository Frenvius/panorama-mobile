import type { ChatContext } from '~/domain/interfaces/chat.interface';
import type { UsageWindow } from '~/domain/interfaces/usage.interface';

type Json = Record<string, unknown>;

const clamp = (n: number) => Math.min(100, Math.max(0, n));

const toMs = (value: unknown): number | null => {
  if (typeof value === 'number') return value > 1e10 ? value : value * 1000;
  if (typeof value !== 'string') return null;
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? null : ms;
};

const claudeWindow = (key: string, label: string, raw: Json | null | undefined): UsageWindow | null =>
  typeof raw?.utilization === 'number'
    ? { key, label, used: clamp(raw.utilization as number), resetsAt: toMs(raw.resets_at) }
    : null;

export const usageConverter = (data: Json): UsageWindow[] => {
  const windows: (UsageWindow | null)[] = [
    claudeWindow('session', 'Current session', data.five_hour as Json | undefined),
    claudeWindow('weekly', 'All models', data.seven_day as Json | undefined)
  ];
  const limits = data.limits as Json[] | undefined;
  if (Array.isArray(limits)) {
    for (const limit of limits) {
      if (limit?.kind !== 'weekly_scoped') continue;
      const name = (limit?.scope as Json | undefined)?.model as Json | undefined;
      const label = typeof name?.display_name === 'string' ? name.display_name : 'Model';
      windows.push(claudeWindow(`weekly_${label}`, label, { utilization: limit.percent as number, resets_at: limit.resets_at }));
    }
  }
  return windows.filter((w): w is UsageWindow => w !== null);
};

export const contextPercent = (ctx: ChatContext | null): number | null => {
  if (!ctx) return null;
  if (typeof ctx.percent === 'number') return clamp(ctx.percent);
  if (typeof ctx.tokens !== 'number' || typeof ctx.window !== 'number' || ctx.window <= 0) return null;
  return clamp((ctx.tokens / ctx.window) * 100);
};

const compact = (n: number) => String(Number(n.toFixed(1)));

export const formatTokens = (n: number): string => {
  if (n >= 1_000_000) return `${compact(n / 1_000_000)}M`;
  if (n >= 1000) return `${compact(n / 1000)}k`;
  return String(n);
};

export const formatReset = (epochMs: number | null): string | null => {
  if (epochMs === null) return null;
  const d = new Date(epochMs);
  const now = new Date();
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  const time = `${hh}:${mm}`;
  const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  if (sameDay) return `Resets at ${time}`;
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  return `Resets ${weekday} ${time}`;
};
