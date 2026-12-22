import type { PushOpen } from '~/domain/interfaces/push.interface';
import type { Notification, NotificationAction, NotificationResponse } from 'expo-notifications';

import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'agent';
const OPEN_ACTION = 'open';

const quietAction = (identifier: string, buttonTitle: string): NotificationAction => ({
  identifier,
  buttonTitle,
  options: { opensAppToForeground: false }
});

const PROMPT_CATEGORIES: Record<string, NotificationAction[]> = {
  permission: [quietAction('allow', 'Allow'), quietAction('deny', 'Deny')],
  'permission-always': [quietAction('allow', 'Allow'), quietAction('always', 'Always allow'), quietAction('deny', 'Deny')]
};

let foregroundTile: string | null = null;

export const setForegroundTile = (tileId: string | null) => {
  foregroundTile = tileId;
};

const showUnlessOpen = async (notification: Notification) => {
  const visible = notification.request.content.data?.tileId !== foregroundTile;
  return { shouldShowBanner: visible, shouldShowList: visible, shouldPlaySound: visible, shouldSetBadge: false };
};

export const configurePush = () => {
  Notifications.setNotificationHandler({ handleNotification: showUnlessOpen });
  for (const [category, actions] of Object.entries(PROMPT_CATEGORIES)) {
    Notifications.setNotificationCategoryAsync(category, actions).catch((e: Error) =>
      console.warn(`notification category ${category} failed: ${e.message}`)
    );
  }
  if (Platform.OS !== 'android') return;
  void Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Agent activity',
    importance: Notifications.AndroidImportance.HIGH
  });
};

export const loadPushToken = async (): Promise<string | null> => {
  const projectId = (Constants.expoConfig?.extra?.eas as { projectId?: string } | undefined)?.projectId;
  if (!projectId) throw new Error('no EAS projectId in app.json');
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return null;
  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  return token.data;
};

export const toPushOpen = (response: NotificationResponse | null): PushOpen | null =>
  response
    ? {
        id: response.notification.request.identifier,
        data: response.notification.request.content.data ?? {},
        action: response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER ? OPEN_ACTION : response.actionIdentifier
      }
    : null;

export const lastPushOpen = (): PushOpen | null => toPushOpen(Notifications.getLastNotificationResponse());

export const clearPushOpen = () => Notifications.clearLastNotificationResponse();

export const onPushOpen = (listener: (open: PushOpen) => void): (() => void) => {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const open = toPushOpen(response);
    if (open) listener(open);
  });
  return () => sub.remove();
};

export const dismissPush = (id: string) => Notifications.dismissNotificationAsync(id);

export const listPresentedPushes = async (): Promise<{ id: string; data: Record<string, unknown> }[]> =>
  (await Notifications.getPresentedNotificationsAsync()).map((notification) => ({
    id: notification.request.identifier,
    data: notification.request.content.data ?? {}
  }));

export const showNotice = (title: string, body: string) =>
  Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: { channelId: CHANNEL_ID } });
