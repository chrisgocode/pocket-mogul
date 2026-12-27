import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { SPECIALIZATION_PATHS } from '@/domain/business/specializationRules';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars, moneyCents } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

import { encodeSave } from './saveFormat';
import { selectSpecialization } from './specializationView';
import { currentState, startTestGameFrom, withoutIncidents } from './testGame';

const content = withoutIncidents(getContent());
const { specializations, downturns } = content;
const BPS = 100;

const owner = (stage: number): GameState => ({
  ...freshGameState({ saveId: 'paths', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
  businesses: [ownedBusiness('vending', { stage, treasuryCents: dollars('5,000') })],
});

describe('paths in a game (BUS26)', () => {
  it('beats having no path over a whole cycle, and none is far ahead of the others', () => {
    const [shortest, longest] = downturns!.lengthDays;
    const slumpShare = (shortest + longest) / 2 / downturns!.cycleDays;
    const averages = SPECIALIZATION_PATHS.map((path) => {
      const { normalPercent, slumpPercent } = specializations!.paths[path];
      return normalPercent * (1 - slumpShare) + slumpPercent * slumpShare;
    });
    expect(Math.min(...averages)).toBeGreaterThan(downturns!.slumpPercent * slumpShare);
    expect(Math.max(...averages) - Math.min(...averages)).toBeLessThan(1);
  });

  it('is chosen by command, shown in the view and kept in the save', async () => {
    const { game } = await startTestGameFrom(owner(3), { content });
    const outcome = await game.dispatch({
      id: game.createCommandId(),
      command: {
        type: 'ChooseSpecialization',
        businessId: 'vending',
        path: 'steady',
        costCents: moneyCents(0),
      },
    });
    expect(outcome.ok).toBe(true);
    const { state } = game.getSnapshot();
    const restored = currentState(encodeSave(state)).businesses[0];
    expect(restored).toMatchObject({
      specialization: 'steady',
      climateBps: 10_000 + specializations!.paths.steady.normalPercent * BPS,
    });
    const view = selectSpecialization(game.getSnapshot(), { businessId: 'vending', content });
    expect(view).toMatchObject({ status: 'open', current: 'steady', costCents: dollars('600') });
  });

  it('is locked before Regional', async () => {
    const { game } = await startTestGameFrom(owner(2), { content });
    expect(selectSpecialization(game.getSnapshot(), { businessId: 'vending', content })).toEqual({
      status: 'locked',
      fromStage: 3,
    });
  });
});
