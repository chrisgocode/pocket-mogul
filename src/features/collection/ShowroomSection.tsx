import type { ShowroomRoom } from '@/application/showroomView';
import { Section } from '@/ui/Section';
import { TileGrid } from '@/ui/TileGrid';

import { RoomTile } from './RoomTile';

export function ShowroomSection({ rooms, note }: { rooms: readonly ShowroomRoom[]; note: string }) {
  return (
    <Section title="Showroom" note={note}>
      <TileGrid>
        {rooms.map((room) => (
          <RoomTile key={room.category.id} room={room} />
        ))}
      </TileGrid>
    </Section>
  );
}
