import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { GitDiff, GitStatus } from '~/domain/interfaces/git.interface';
import type { ConnectionStatus } from '~/domain/enums/connection.enum';

import { useHostRequest } from '~/usecase/hooks/useHostRequest';

export const useGitStatus = (client: PanoramaClient | null, status: ConnectionStatus, tileId: string) =>
  useHostRequest<GitStatus>(client, status, 'git.status', { tileId });

export const useGitDiff = (client: PanoramaClient | null, status: ConnectionStatus, tileId: string, path: string) =>
  useHostRequest<GitDiff>(client, status, 'git.diff', { tileId, path });
