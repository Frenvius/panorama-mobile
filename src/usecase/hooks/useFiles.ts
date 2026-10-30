import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { FileContent, FileListing } from '~/domain/interfaces/file.interface';
import type { ConnectionStatus } from '~/domain/enums/connection.enum';

import { useHostRequest } from '~/usecase/hooks/useHostRequest';

export const useFileList = (client: PanoramaClient | null, status: ConnectionStatus, tileId: string, path: string) =>
  useHostRequest<FileListing>(client, status, 'fs.list', { tileId, path });

export const useFileContent = (client: PanoramaClient | null, status: ConnectionStatus, tileId: string, path: string) =>
  useHostRequest<FileContent>(client, status, 'fs.read', { tileId, path });
