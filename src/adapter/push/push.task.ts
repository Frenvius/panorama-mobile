import type { PushOpen } from '~/domain/interfaces/push.interface';

import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';

import { toPushOpen } from '~/adapter/push/push.notifications';

const ACTION_TASK = 'panorama-push-action';

export const registerPushActionTask = (handle: (open: PushOpen) => Promise<void>) => {
  TaskManager.defineTask<Notifications.NotificationTaskPayload>(ACTION_TASK, async ({ data }) => {
    if (!data || !('actionIdentifier' in data)) return;
    const open = toPushOpen(data);
    if (open) await handle(open);
  });
  Notifications.registerTaskAsync(ACTION_TASK).catch((e: Error) => console.warn(`push action task failed: ${e.message}`));
};
