import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ChatOpenParams, ChatOpenResult } from '~/domain/interfaces/chat.interface';
import type { GitCommit, GitPaths, GitPush, GitStatus } from '~/domain/interfaces/git.interface';
import type { FileImage, FileSearch, DirCompletions } from '~/domain/interfaces/file.interface';
import type { PushPrefs } from '~/domain/interfaces/push.interface';

export const wave2Service = {
  stage: (client: PanoramaClient, tileId: string, selection: GitPaths) =>
    client.request<GitStatus>('git.stage', { tileId, ...selection }),
  unstage: (client: PanoramaClient, tileId: string, selection: GitPaths) =>
    client.request<GitStatus>('git.unstage', { tileId, ...selection }),
  commit: (client: PanoramaClient, tileId: string, message: string) =>
    client.request<GitCommit>('git.commit', { tileId, message }),
  push: (client: PanoramaClient, tileId: string) =>
    client.request<GitPush>('git.push', { tileId }, 65000),
  renameTile: (client: PanoramaClient, tileId: string, title: string) =>
    client.request<Record<string, never>>('tile.rename', { tileId, title }),
  closeTile: (client: PanoramaClient, tileId: string) =>
    client.request<Record<string, never>>('tile.close', { tileId }),
  searchFiles: (client: PanoramaClient, tileId: string, query: string, limit?: number) =>
    client.request<FileSearch>('fs.search', { tileId, query, limit }),
  completeDirs: (client: PanoramaClient, prefix: string) =>
    client.request<DirCompletions>('fs.dirs', { prefix }),
  image: (client: PanoramaClient, tileId: string, path: string) =>
    client.request<FileImage>('fs.image', { tileId, path }),
  pushPrefs: (client: PanoramaClient) => client.request<PushPrefs>('push.prefs'),
  setPushPrefs: (client: PanoramaClient, prefs: Partial<Pick<PushPrefs, 'onlyWhenAway' | 'sound'>>) =>
    client.request<PushPrefs>('push.setPrefs', { ...prefs }),
  mute: (client: PanoramaClient, tileId: string, muted: boolean) =>
    client.request<PushPrefs>('push.mute', { tileId, muted }),
  openChat: (client: PanoramaClient, params: ChatOpenParams) =>
    client.request<ChatOpenResult>('chat.open', params)
};
