import type { Content } from './schema';

const calendarPieces = ({ collection }: Content) =>
  collection.sets.filter((set) => set.access === 'calendar').flatMap((set) => set.pieceIds);

export function returningFits(content: Content): string[] {
  const { comeback, loginCalendar } = content;
  const given = loginCalendar.days.flatMap((day) => (day.kind === 'piece' ? [day.pieceId] : []));
  const kept = calendarPieces(content);
  const days = comeback.tiers.map((tier) => tier.awayDays);
  return [
    days.some((day, index) => index > 0 && day <= days[index - 1]!) &&
      'Comeback tiers must rise in days away',
    new Set(given).size !== given.length && 'The login calendar gives a piece twice',
    given.some((pieceId) => !kept.includes(pieceId)) &&
      'The login calendar gives a piece that is not kept for it',
    given.length > 0 &&
      kept.some((pieceId) => !given.includes(pieceId)) &&
      'A login calendar piece is never given',
  ].filter((issue) => issue !== false);
}
