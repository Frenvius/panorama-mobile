import type { PushOpen } from '~/domain/interfaces/push.interface';
import type { Notification, NotificationResponse } from 'expo-notifications';

import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'agent';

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

const toPushOpen = (response: NotificationResponse | null): PushOpen | null =>
  response ? { id: response.notification.request.identifier, data: response.notification.request.content.data ?? {} } : null;

export const lastPushOpen = (): PushOpen | null => toPushOpen(Notifications.getLastNotificationResponse());

export const clearPushOpen = () => Notifications.clearLastNotificationResponse();

export const onPushOpen = (listener: (open: PushOpen) => void): (() => void) => {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const open = toPushOpen(response);
    if (open) listener(open);
  });
  return () => sub.remove();
};
