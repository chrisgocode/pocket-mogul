import type { CollectionSetsView, CollectionSetView } from '@/application/collectionSetsView';
import type { AuctionLot, CollectionView, OwnedPiece } from '@/application/collectionView';
import type { Rarity } from '@/domain/collection/rules';
import { formatMoneyExact, type MoneyCents } from '@/domain/money';
import { formatCashChange } from '@/features/game/priceFormat';

export const RARITY_NAMES: Readonly<Record<Rarity, string>> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
};

const dayCount = (days: number) => (days === 1 ? '1 day' : `${days} days`);

export function pieceKind(described: AuctionLot | OwnedPiece): string {
  return `${described.categoryName} · ${RARITY_NAMES[described.piece.rarity]}`;
}

export function lotKind(lot: AuctionLot): string {
  return lot.access === 'pass' ? `${pieceKind(lot)} · Collector's pass` : pieceKind(lot);
}

export function auctionNote(view: CollectionView): string {
  return `New lots in ${dayCount(view.daysUntilNewLots)} · ${view.lots.length} lots every ${dayCount(view.lotDays)}`;
}

export function lotActionLabel(
  lot: AuctionLot,
  money: (value: MoneyCents) => string = formatMoneyExact,
): string {
  if (lot.status === 'owned') return 'In your collection';
  if (lot.affordable) return `Buy · ${money(lot.priceCents)}`;
  return `Need ${money(lot.shortfallCents)} more`;
}

export function heldNote(owned: OwnedPiece): string {
  if (owned.paidCents === 0n) return `A login calendar gift · held ${dayCount(owned.daysHeld)}`;
  const held = owned.daysHeld === 0 ? 'Bought today' : `Held ${dayCount(owned.daysHeld)}`;
  return `${held} · ${formatCashChange(owned.gainCents)} since you bought it`;
}

export function showroomNote(view: CollectionView): string {
  return view.pieces.length === 0
    ? 'Nothing yet. Buy a lot from the auction house: every piece counts in your net worth.'
    : 'Open a room to see, show or sell its pieces.';
}

export function perkLabel(perk: CollectionSetView['perk']): string {
  return perk.kind === 'tap' ? `+${perk.percent}% tap income` : `Sales pay +${perk.percent}%`;
}

export function setNote(set: CollectionSetView): string {
  if (set.status === 'complete') return 'Perk active while you hold all five';
  const pieces = set.missing.join(', ');
  if (set.status === 'calendar') return `From the login calendar: ${pieces}`;
  return set.status === 'locked' ? `Locked · Collector's pass: ${pieces}` : `Missing: ${pieces}`;
}

export function setsNote(sets: CollectionSetsView): string {
  const finished = `${sets.completedCount} of ${sets.setCount} finished`;
  const perks = [
    sets.tapBonusPercent > 0 && `+${sets.tapBonusPercent}% tap income`,
    sets.resaleBonusPercent > 0 && `sales pay +${sets.resaleBonusPercent}%`,
  ].filter((perk) => perk !== false);
  return [finished, ...perks, 'selling a piece ends its set perk'].join(' · ');
}
