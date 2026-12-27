import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { slumpStarting } from '@/domain/downturns';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

import { selectDownturn } from './downturnView';
import { selectHomeAttention } from './homeAttention';
import { selectReturnSummary } from './returnSummaryView';
import { fakeClock, startTestGameFrom, withoutIncidents, type TestGame } from './testGame';

const content = withoutIncidents(getContent());
const { downturns } = content;
const DAY_MS = content.economy.businessRules.dayMs;
const LEFT_AT_MS = 1_800_000_000_000;

const fresh = freshGameState({
  saveId: 'downturn',
  economyVersion: CURRENT_ECONOMY_VERSION,
  wallMs: LEFT_AT_MS,
});
const [slump] = Array.from({ length: 432 }, (_, day) => day).flatMap(
  (day) => slumpStarting(day, { seed: fresh.market.seed, rules: downturns! }) ?? [],
) as [{ startDay: number; endsDay: number }];
const length = slump.endsDay - slump.startDay;

const eve = (change: Partial<GameState> = {}): GameState => ({
  ...fresh,
  cashCents: dollars('10,000'),
  businesses: [ownedBusiness('vending')],
  clock: { simulationMs: (slump.startDay - 1) * DAY_MS, lastWallCheckpointMs: LEFT_AT_MS },
  ...change,
});

const stateOf = ({ game }: TestGame) => game.getSnapshot().state;
const downturnOf = ({ game }: TestGame) => selectDownturn(game.getSnapshot(), content);

async function passDays(session: TestGame, count: number): Promise<void> {
  if (count === 0) return;
  session.clock.advance(DAY_MS);
  await session.game.checkpoint();
  await passDays(session, count - 1);
}

const answer = (session: TestGame, given: 'cut_costs' | 'invest') =>
  session.game.dispatch({
    id: session.game.createCommandId(),
    command: { type: 'AnswerDownturn', answer: given },
  });

describe('a downturn in the running game (BUS25)', () => {
  it('shows on Earn with its time left and three answers, one of them free', async () => {
    const session = await startTestGameFrom(eve(), { content });
    expect(downturnOf(session)).toEqual({ status: 'calm' });
    await passDays(session, 1);
    expect(downturnOf(session)).toMatchObject({
      status: 'slump',
      profitPercent: -25,
      endsInMs: length * DAY_MS,
      options: [
        { answer: 'ride_out', costCents: 0n, profitPercent: -25, recoveryDays: 0 },
        { answer: 'cut_costs', costCents: 0n, profitPercent: -10, recoveryDays: length },
        { answer: 'invest', profitPercent: -25, recoveryPercent: 25, recoveryDays: 18 },
      ],
    });
    expect(selectHomeAttention(session.game.getSnapshot(), content)[0]).toMatchObject({
      title: 'Answer the downturn',
      kind: 'downturn',
    });
  });

  it('keeps an answer through a relaunch and stops asking', async () => {
    const session = await startTestGameFrom(eve(), { content });
    await passDays(session, 1);
    expect(await answer(session, 'cut_costs')).toMatchObject({ ok: true });
    const back = await session.restart();
    expect(downturnOf(back)).toMatchObject({ status: 'slump', answer: 'cut_costs', options: [] });
    expect(stateOf(back).businesses[0]?.climateBps).toBe(9000);
    const asked = selectHomeAttention(back.game.getSnapshot(), content);
    expect(asked.map((item) => item.kind)).not.toContain('downturn');
  });

  it('earns the same whether the app is open or closed, and tells the player on return', async () => {
    const open = await startTestGameFrom(eve(), { content });
    await passDays(open, length + 2);
    const left = await startTestGameFrom(eve(), { content });
    const back = await left.restart({ awayMs: (length + 2) * DAY_MS });
    expect(stateOf(back).cashCents).toBe(stateOf(open).cashCents);
    expect(stateOf(back).businesses).toEqual(stateOf(open).businesses);
    expect(selectReturnSummary(stateOf(back), content)?.stories).toEqual([
      expect.objectContaining({ title: 'A downturn came and went' }),
    ]);
  });

  it('leaves time already owed under economy 2 untouched', async () => {
    const clock = fakeClock(LEFT_AT_MS + 3 * DAY_MS);
    const back = await startTestGameFrom(eve({ economyVersion: 2 }), { content, clock });
    expect(stateOf(back)).toMatchObject({
      economyVersion: CURRENT_ECONOMY_VERSION,
      downturn: { status: 'calm' },
      clock: { simulationMs: (slump.startDay + 2) * DAY_MS },
    });
    expect(stateOf(back).businesses[0]?.climateBps).toBe(10_000);
  });
});
