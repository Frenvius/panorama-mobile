import type { RunStatus } from '~/domain/interfaces/run.interface';

export const isRunning = (status: RunStatus): boolean => status.state === 'running';

export const runSummary = (status: RunStatus): string => {
  if (status.state === 'none') return 'Not running';
  if (status.state === 'running') {
    if (status.phase === 'stopping' || status.phase === 'killing') return `Stopping ${status.cmd}`;
    return status.ready === false ? `Starting ${status.cmd}` : `Running ${status.cmd}`;
  }
  if (status.stoppedByUser) return `Stopped ${status.cmd}`;
  return `${status.cmd} exited with code ${status.exitCode ?? '?'}`;
};

export const runFailed = (status: RunStatus): boolean =>
  status.state === 'exited' && !status.stoppedByUser && (status.exitCode ?? 0) !== 0;
