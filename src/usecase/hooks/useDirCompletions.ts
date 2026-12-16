import type { PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

import { wave2Service } from '~/usecase/service/wave2';

const DEBOUNCE_MS = 150;

export const isPathLike = (text: string): boolean => /[\\/]/.test(text);

export const useDirCompletions = (client: PanoramaClient | null, enabled: boolean, prefix: string): string[] => {
  const [dirs, setDirs] = React.useState<string[]>([]);
  const active = enabled && client !== null && isPathLike(prefix);

  React.useEffect(() => {
    if (!active || !client) {
      setDirs([]);
      return;
    }
    let current = true;
    const timer = setTimeout(() => {
      wave2Service
        .completeDirs(client, prefix)
        .then((result) => { if (current) setDirs(result.dirs); })
        .catch(() => { if (current) setDirs([]); });
    }, DEBOUNCE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [active, client, prefix]);

  return dirs;
};
