import { readFileSync } from 'node:fs';

import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { auctionLots } from '@/domain/collection/auction';
import type { GameCommand } from '@/domain/commands';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

import { collectionEconomy } from './economy';
import { selectLoginCalendar } from './loginCalendarView';
import { currentState, startTestGameFrom, type TestGame } from './testGame';

const content = getContent();
const DAY_MS = 86_400_000;
const baseline = readFileSync(new URL('fixtures/save-baseline.json', import.meta.url), 'utf8');

const fresh: GameState = {
  ...freshGameState({
    saveId: 'calendar',
    economyVersion: CURRENT_ECONOMY_VERSION,
    wallMs: 1_800_000_000_000,
  }),
  peakNetWorthCents: dollars('100,000'),
};

const claims = (count: number, change: Partial<GameState> = {}): GameState => ({
  ...fresh,
  loginCalendar: { claims: count, lastClaimDayKey: 'an earlier day' },
  ...change,
});

const run = ({ game }: TestGame, command: GameCommand) =>
  game.dispatch({ id: game.createCommandId(), command });
const claim = (session: TestGame) => run(session, { type: 'ClaimCalendarDay' });
const stateOf = ({ game }: TestGame) => game.getSnapshot().state;

describe('the login calendar (UX08)', () => {
  it('pays one reward a day', async () => {
    const session = await startTestGameFrom(fresh);
    expect(await claim(session)).toMatchObject({ ok: true, cashChangeCents: dollars('1,000') });
    expect(await claim(session)).toEqual({ ok: false, error: 'CALENDAR_DAY_CLAIMED' });
    session.clock.advance(DAY_MS);
    expect(await claim(session)).toMatchObject({ ok: true, cashChangeCents: dollars('1,500') });
  });

  it('waits through missed days and never resets', async () => {
    const session = await startTestGameFrom(claims(4));
    const back = await session.restart({ awayMs: 40 * DAY_MS });
    expect(selectLoginCalendar(stateOf(back), content)).toMatchObject({
      status: 'ready',
      day: 5,
    });
  });

  it('gives a piece that the auction house never offers', async () => {
    const session = await startTestGameFrom(claims(5));
    expect(await claim(session)).toMatchObject({ ok: true, cashChangeCents: 0n });
    expect(stateOf(session).collectibles).toMatchObject([
      { pieceId: 'engraved_desk_nameplate', paidCents: 0n },
    ]);
    const kept = content.collection.sets.find((set) => set.access === 'calendar')!.pieceIds;
    const offered = Array.from({ length: 600 }).flatMap((_unused, period) =>
      auctionLots({
        seed: 'calendar',
        day: period * content.collection.lotDays,
        economy: collectionEconomy(content),
        maxTier: 4,
        redraws: 0,
        pass: { held: [] },
      }).map((piece) => piece.id),
    );
    expect(offered.filter((pieceId) => kept.includes(pieceId))).toEqual([]);
  });

  it('starts again after day 30, with cash for a piece already held', async () => {
    const held = { pieceId: 'engraved_desk_nameplate', acquiredDay: 0, paidCents: dollars('0') };
    const session = await startTestGameFrom(claims(35, { collectibles: [held] }));
    expect(await claim(session)).toMatchObject({ ok: true, cashChangeCents: dollars('10,000') });
    expect(stateOf(session).collectibles).toHaveLength(1);
  });

  it('lets a gifted piece be sold once taxes have started', async () => {
    const session = await startTestGameFrom(
      claims(5, { businesses: [ownedBusiness('vending')], cashCents: dollars('100,000') }),
    );
    await session.game.checkpoint();
    expect(stateOf(session).tax.status).toBe('active');
    await claim(session);
    expect(
      await run(session, { type: 'SellCollectible', pieceId: 'engraved_desk_nameplate' }),
    ).toMatchObject({ ok: true });
  });

  it('starts unclaimed in an older save', () => {
    expect(currentState(baseline).loginCalendar).toEqual({ claims: 0, lastClaimDayKey: '' });
  });
});
