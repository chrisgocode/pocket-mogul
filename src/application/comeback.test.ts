import { readFileSync } from 'node:fs';

import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import type { GameCommand } from '@/domain/commands';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

import { selectComeback, selectComebackBoost } from './comebackView';
import { encodeSave } from './saveFormat';
import { currentState, startTestGameFrom, withoutIncidents, type TestGame } from './testGame';

const content = withoutIncidents(getContent());
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const BUSINESS_DAY_MS = 600_000;
const baseline = readFileSync(new URL('fixtures/save-baseline.json', import.meta.url), 'utf8');

const left: GameState = {
  ...freshGameState({
    saveId: 'comeback',
    economyVersion: CURRENT_ECONOMY_VERSION,
    wallMs: 1_800_000_000_000,
  }),
  peakNetWorthCents: dollars('1,000,000'),
  businesses: [ownedBusiness('vending')],
};

const run = ({ game }: TestGame, command: GameCommand) =>
  game.dispatch({ id: game.createCommandId(), command });

const stateOf = ({ game }: TestGame) => game.getSnapshot().state;

async function backAfter(awayMs: number, state = left): Promise<TestGame> {
  const session = await startTestGameFrom(state, { content });
  return session.restart({ awayMs });
}

async function boosted(): Promise<TestGame> {
  const session = await backAfter(3 * DAY_MS);
  await run(session, { type: 'ClaimComeback' });
  return session;
}

describe('the welcome-back gift (UX07)', () => {
  it('waits only after three days away', async () => {
    expect(stateOf(await backAfter(3 * DAY_MS - 1)).comeback.gift).toEqual({ status: 'none' });
    expect(stateOf(await backAfter(3 * DAY_MS)).comeback.gift).toMatchObject({
      status: 'waiting',
    });
  });

  it.each([
    [3, '100,000'],
    [7, '200,000'],
    [14, '350,000'],
    [30, '500,000'],
    [90, '500,000'],
  ])('after %i days pays a share of peak net worth', async (days, cash) => {
    const session = await backAfter(days * DAY_MS);
    expect(selectComeback(stateOf(session), content)).toMatchObject({
      daysAway: days,
      cashCents: dollars(cash),
    });
  });

  it('pays once, and survives a restart until it is claimed', async () => {
    const session = await (await backAfter(7 * DAY_MS)).restart();
    const before = stateOf(session).cashCents;
    expect(await run(session, { type: 'ClaimComeback' })).toMatchObject({ ok: true });
    expect(stateOf(session).cashCents - before).toBe(dollars('200,000'));
    expect(await run(session, { type: 'ClaimComeback' })).toEqual({
      ok: false,
      error: 'COMEBACK_NOT_WAITING',
    });
  });

  it('reaches a player whose save is from an older economy', async () => {
    const session = await backAfter(30 * DAY_MS, { ...left, economyVersion: 2 });
    expect(stateOf(session).comeback.gift.status).toBe('waiting');
  });

  it('recaps what the player owns', async () => {
    const recap = selectComeback(stateOf(await backAfter(3 * DAY_MS)), content)?.recap;
    expect(recap?.map(({ label }) => label)).toEqual([
      'Net worth',
      'Rank',
      'Rich List',
      'Businesses',
    ]);
  });
});

describe('the welcome-back boost (UX07)', () => {
  it('raises business profit by half', async () => {
    const session = await boosted();
    expect(stateOf(session).businesses[0]?.climateBps).toBe(15_000);
    expect(selectComebackBoost(session.game.getSnapshot())).toEqual({
      status: 'active',
      percent: 50,
      leftLabel: '48h',
    });
  });

  it('counts real time, including the part of an absence that pays nothing', async () => {
    const back = await (await boosted()).restart({ awayMs: 24 * HOUR_MS });
    expect(selectComebackBoost(back.game.getSnapshot())).toMatchObject({ leftLabel: '24h' });
  });

  it('ends at the first business day after 48 hours', async () => {
    const back = await (await boosted()).restart({ awayMs: 48 * HOUR_MS });
    expect(selectComebackBoost(back.game.getSnapshot())).toEqual({ status: 'none' });
    back.clock.advance(BUSINESS_DAY_MS);
    await back.game.checkpoint();
    expect(stateOf(back).comeback.boost).toEqual({ status: 'none' });
    expect(stateOf(back).businesses[0]?.climateBps).toBe(10_000);
  });

  it('earns the same open or closed', async () => {
    const start = stateOf(await boosted());
    const open = await startTestGameFrom(start, { content });
    open.clock.advance(3 * BUSINESS_DAY_MS);
    await open.game.checkpoint();
    const closed = await startTestGameFrom(start, { content });
    const back = await closed.restart({ awayMs: 3 * BUSINESS_DAY_MS });
    expect(stateOf(back).cashCents).toBe(stateOf(open).cashCents);
  });

  it('loads from a save, with nothing waiting in an older one', async () => {
    const saved = stateOf(await boosted());
    expect(currentState(encodeSave(saved)).comeback).toEqual(saved.comeback);
    expect(currentState(baseline).comeback).toEqual({
      gift: { status: 'none' },
      boost: { status: 'none' },
    });
  });
});
