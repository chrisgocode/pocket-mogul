import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom, withoutIncidents, type TestGame } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { NO_REMINDERS } from '@/domain/reminders';
import { ownedBusiness } from '@/domain/testRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const DAY_MS = 86_400_000;
const content = withoutIncidents(getContent());

const left = {
  ...freshGameState({
    saveId: 'lapsed',
    economyVersion: CURRENT_ECONOMY_VERSION,
    wallMs: 1_800_000_000_000,
  }),
  peakNetWorthCents: dollars('1,000,000'),
  businesses: [ownedBusiness('vending')],
};

async function returnAfter(days: number, permission: 'granted' | 'denied'): Promise<TestGame> {
  const notifications = {
    requestPermission: () => Promise.resolve(permission),
    replaceScheduled: () => Promise.resolve(),
  };
  const session = await startTestGameFrom(left, { content, notifications });
  const back = await session.restart({ awayMs: days * DAY_MS });
  mockGame = Promise.resolve({ status: 'ready', game: back.game });
  await renderRouter('src/app', { initialUrl: '/home' });
  return back;
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

const settle = ({ game }: TestGame) => act(() => game.checkpoint());

describe('coming back after a break (UX07)', () => {
  it('follows the return summary with a gift that pays and starts the boost', async () => {
    const session = await returnAfter(7, 'granted');
    expect(screen.queryByRole('header', { name: 'Your welcome-back gift' })).not.toBeOnTheScreen();
    await press('Continue');
    expect(await screen.findByRole('header', { name: 'Your welcome-back gift' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Gift of $200,000.00')).toBeOnTheScreen();
    expect(screen.getByText('You were away 7 days')).toBeOnTheScreen();
    expect(screen.getByLabelText('Businesses, 1')).toBeOnTheScreen();
    await press('Claim and start boost');
    await settle(session);
    expect(screen.queryByRole('header', { name: 'Your welcome-back gift' })).not.toBeOnTheScreen();
    expect(session.game.getSnapshot().state.cashCents).toBe(dollars('202,400'));
    await press('Open Boost, boost running');
    expect(screen.getByText('Welcome-back boost · +50% business profit')).toBeOnTheScreen();
    expect(screen.getByText('48h left')).toBeOnTheScreen();
  });

  it('shows no gift after a shorter break', async () => {
    await returnAfter(2, 'granted');
    await press('Continue');
    expect(screen.queryByRole('header', { name: 'Your welcome-back gift' })).not.toBeOnTheScreen();
  });
});

describe('the reminder question on the return summary (UX09)', () => {
  it('turns every reminder on and does not ask again', async () => {
    const session = await returnAfter(1, 'granted');
    await press('Turn on reminders');
    await settle(session);
    expect(screen.queryByText('Know when your earnings are full?')).not.toBeOnTheScreen();
    expect(session.game.getSnapshot().state.reminders.switches).toEqual({
      earnings: 'on',
      lots: 'on',
      calendar: 'on',
      comeback: 'on',
    });
  });

  it('says so when the phone blocks notifications, and takes no for an answer', async () => {
    const session = await returnAfter(1, 'denied');
    await press('Turn on reminders');
    expect(await screen.findByText(/^Your phone is blocking notifications/)).toBeOnTheScreen();
    await press('Not now');
    await settle(session);
    expect(screen.queryByText('Know when your earnings are full?')).not.toBeOnTheScreen();
    expect(session.game.getSnapshot().state.reminders.switches).toEqual(NO_REMINDERS.switches);
  });
});

describe('reminder switches in Settings (UX09)', () => {
  it('has one switch for each reminder', async () => {
    const session = await startTestGameFrom(left, {
      content,
      notifications: {
        requestPermission: () => Promise.resolve('granted'),
        replaceScheduled: () => Promise.resolve(),
      },
    });
    mockGame = Promise.resolve({ status: 'ready', game: session.game });
    await renderRouter('src/app', { initialUrl: '/settings' });
    await fireEvent(screen.getByRole('switch', { name: 'Rare lots' }), 'valueChange', true);
    await settle(session);
    expect(screen.getByRole('switch', { name: 'Rare lots' })).toHaveProp('value', true);
    expect(screen.getByRole('switch', { name: 'Earnings are full' })).toHaveProp('value', false);
    await fireEvent(screen.getByRole('switch', { name: 'Rare lots' }), 'valueChange', false);
    await settle(session);
    expect(screen.getByRole('switch', { name: 'Rare lots' })).toHaveProp('value', false);
  });
});
