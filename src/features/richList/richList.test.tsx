import { CURRENT_ECONOMY_VERSION } from '@/content';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom, type TestGame } from '@/application/testGame';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

let session: TestGame;

const FRESH = freshGameState({
  saveId: 'rich-list-screen',
  economyVersion: CURRENT_ECONOMY_VERSION,
  wallMs: 0,
});

const UNRANKED: GameState['richList'] = {
  status: 'active',
  day: 0,
  fortunes: {},
  passed: 0,
  mostPassed: 0,
  news: { status: 'none' },
};

const RANKED: Pick<GameState, 'richList' | 'cashCents' | 'peakNetWorthCents'> = {
  cashCents: dollars('6,000'),
  peakNetWorthCents: dollars('6,000'),
  richList: { ...UNRANKED, passed: 2, mostPassed: 2 },
};

const start = async (initialUrl: string, overrides: Partial<GameState> = {}) => {
  session = await startTestGameFrom({ ...FRESH, ...overrides });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
};

const PASSED = 'Passed Francoise Bettencurl on the Rich List · now #19';

describe('Rich List (UX03d)', () => {
  it('shows the place on Profile and opens the list from there', async () => {
    await start('/portfolio', RANKED);
    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Rich List, number 19 of 21, $6.00K behind Chainpeng Zap, open the Rich List',
      }),
    );
    expect(await screen.findByText('#19 of 21')).toBeOnTheScreen();
    expect(screen.getByText('$6.00K behind Chainpeng Zap')).toBeOnTheScreen();
    expect(
      screen.getByLabelText(
        'Number 1, Elon Tusk, Tusk Orbital · Rockets and electric cars, $5.00B',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('Number 19, You, Peak net worth, $6.00K')).toBeOnTheScreen();
    expect(
      screen.getByLabelText(
        'Number 21, Thomas Peterfee, Peterfee Brokerage · Discount brokerage, $2.00K, Buy $400.00',
      ),
    ).toBeOnTheScreen();
  });

  it('is not on Profile before the player has started', async () => {
    await start('/portfolio');
    expect(screen.queryByText('Rich List')).toBeNull();
  });

  it('announces passing a mogul and clears when tapped', async () => {
    await start('/home', { ...RANKED, richList: UNRANKED });
    expect(screen.queryByText(PASSED)).toBeNull();
    await act(() => session.game.checkpoint());
    expect(await screen.findByText(PASSED)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: `${PASSED}. Dismiss` }));
    expect(screen.queryByText(PASSED)).toBeNull();
  });
});

describe('Rich List buyouts (UX03e)', () => {
  const FOR_SALE = /^Number 21, Thomas Peterfee, .* Buy/;

  it('buys a passed mogul’s company and shows it as a trophy', async () => {
    await start('/rich-list', RANKED);
    expect(screen.getByText('Pass a mogul and their company goes up for sale.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: FOR_SALE }));
    expect(screen.getByRole('header', { name: 'Buy Peterfee Brokerage' })).toBeOnTheScreen();
    expect(screen.getByText('Counts at the price you pay')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Confirm purchase/ }));
    expect(await screen.findByText(/^1 of 20 companies bought/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: FOR_SALE })).toBeNull();
    expect(screen.getByLabelText(/^Number 21, .* Yours · /)).toBeOnTheScreen();
  });

  it('offers no company the player has not passed', async () => {
    await start('/rich-list', RANKED);
    expect(screen.queryByRole('button', { name: /^Number 1, Elon Tusk/ })).toBeNull();
  });

  it('lists a bought company with the holdings on Profile', async () => {
    await start('/portfolio', {
      ...RANKED,
      acquisitions: [
        { mogulId: 'mogul_peterfee', priceCents: dollars('400'), boughtDay: 0, remainder: 0 },
      ],
    });
    await fireEvent.press(screen.getByRole('tab', { name: 'Holdings' }));
    expect(
      screen.getByLabelText('Peterfee Brokerage, Rich List trophy, $400.00, Kept for good'),
    ).toBeOnTheScreen();
  });
});
