import React from 'react';

import { setForegroundTile } from '~/adapter/push/push.notifications';

export const useForegroundTile = (tileId: string) => {
  React.useEffect(() => {
    setForegroundTile(tileId);
    return () => setForegroundTile(null);
  }, [tileId]);
};
