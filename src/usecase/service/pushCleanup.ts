import { hostIdFromKey } from '~/usecase/util/pairingUtils';
import { toPushTile } from '~/usecase/converter/push.converter';
import { dismissPush, listPresentedPushes } from '~/adapter/push/push.notifications';

export const dismissClosedTilePushes = async (hostId: string, openTileIds: ReadonlySet<string>): Promise<void> => {
  const presented = await listPresentedPushes();
  const stale = presented.flatMap(({ id, data }) => {
    const push = toPushTile(id, data);
    return push && hostIdFromKey(push.hostKey) === hostId && !openTileIds.has(push.tileId) ? [push.id] : [];
  });
  await Promise.all(stale.map(dismissPush));
};
