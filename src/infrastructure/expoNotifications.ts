import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';

import type {
  NotificationChannel,
  NotificationPort,
  ScheduledNotification,
} from '@/application/ports';

const CHANNEL_NAMES: Readonly<Record<NotificationChannel, string>> = {
  'price-alerts': 'Price alerts',
  reminders: 'Reminders',
};
const MS_PER_SECOND = 1000;

async function openChannels(): Promise<void> {
  await Promise.all(
    Object.entries(CHANNEL_NAMES).map(([channelId, name]) =>
      setNotificationChannelAsync(channelId, { name, importance: AndroidImportance.DEFAULT }),
    ),
  );
}

async function schedule({ channel, title, body, inMs }: ScheduledNotification): Promise<void> {
  await scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, Math.ceil(inMs / MS_PER_SECOND)),
      channelId: channel,
    },
  });
}

export function expoNotifications(): NotificationPort {
  return {
    async requestPermission() {
      await openChannels();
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
