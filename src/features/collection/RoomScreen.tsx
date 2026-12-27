import { Stack, useLocalSearchParams } from 'expo-router';

import { selectShowroom } from '@/application/showroomView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';

import { RoomDetails } from './RoomDetails';

export function RoomScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const rooms = selectShowroom(useGameSnapshot(), getContent());
  const room = rooms.find((each) => each.category.id === categoryId);
  return (
    <Screen tone="profile">
      <Stack.Screen options={{ title: room?.category.room ?? 'Showroom' }} />
      {room === undefined ? (
        <EmptyState title="No such room" message="Go back to the Collection." />
      ) : (
        <RoomDetails room={room} />
      )}
    </Screen>
  );
}
