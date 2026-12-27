import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';

import type { NotificationPort, ScheduledNotification } from '@/application/ports';

const CHANNEL_ID = 'price-alerts';
const MS_PER_SECOND = 1000;

async function openChannel(): Promise<void> {
  await setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Price alerts',
    importance: AndroidImportance.DEFAULT,
  });
}

async function schedule({ title, body, inMs }: ScheduledNotification): Promise<void> {
  await scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, Math.ceil(inMs / MS_PER_SECOND)),
      channelId: CHANNEL_ID,
    },
  });
}

export function expoNotifications(): NotificationPort {
  return {
    async requestPermission() {
      await openChannel();
      const { granted } = await requestPermissionsAsync({
        ios: { allowAlert: true, allowSound: true, allowBadge: false },
      });
      return granted ? 'granted' : 'denied';
    },
    async replaceScheduled(upcoming) {
      await cancelAllScheduledNotificationsAsync();
      await Promise.all(upcoming.map(schedule));
    },
  };
}
