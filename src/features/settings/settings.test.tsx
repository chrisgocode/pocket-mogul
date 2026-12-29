import { CURRENT_ECONOMY_VERSION } from '@/content';
import { impactAsync } from 'expo-haptics';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Linking } from 'react-native';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom, type TestGame } from '@/application/testGame';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}));

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const saved = {
  ...freshGameState({
    saveId: 'settings',
    economyVersion: CURRENT_ECONOMY_VERSION,
    wallMs: 1_800_000_000_000,
  }),
  cashCents: dollars('1,234.56'),
};

let session: TestGame;

beforeEach(async () => {
  session = await startTestGameFrom(saved);
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  jest.mocked(impactAsync).mockClear();
});

async function settle(): Promise<void> {
  await act(async () => {
    await session.game.flushTaps();
  });
}

describe('Settings', () => {
  it('turns haptics off for tapping and keeps the choice after a restart', async () => {
    await renderRouter('src/app', { initialUrl: '/settings' });
    await fireEvent(screen.getByRole('switch', { name: 'Haptics' }), 'valueChange', false);
    await settle();
    expect(screen.getByRole('switch', { name: 'Haptics' })).toHaveProp('value', false);

    const restarted = await session.restart();
    expect(restarted.game.getSnapshot().state.settings.haptics).toBe('off');
  });

  it('stops tap haptics when haptics are off', async () => {
    await session.game.dispatch({
      id: 'haptics-off',
      command: { type: 'UpdateSettings', change: { haptics: 'off' } },
    });
    await renderRouter('src/app', { initialUrl: '/home' });
    await fireEvent.press(screen.getByRole('button', { name: /^Tap card/ }));
    expect(impactAsync).not.toHaveBeenCalled();
  });

  it('saves sound and reduced motion choices', async () => {
    await renderRouter('src/app', { initialUrl: '/settings' });
    await fireEvent(screen.getByRole('switch', { name: 'Sound' }), 'valueChange', false);
    await fireEvent.press(screen.getByRole('radio', { name: 'Reduced motion: On' }));
    await settle();
    expect(session.game.getSnapshot().state.settings).toMatchObject({
      sound: 'off',
      reducedMotion: 'on',
    });
    expect(screen.getByRole('radio', { name: 'Reduced motion: On' })).toBeSelected();
  });

  it('switches summaries between compact and full numbers', async () => {
    await renderRouter('src/app', { initialUrl: '/home' });
    expect(screen.getByLabelText('Cash $1.23K')).toBeOnTheScreen();
    await act(async () => {
      await session.game.dispatch({
        id: 'full-numbers',
        command: { type: 'UpdateSettings', change: { numberFormatting: 'full' } },
      });
    });
    expect(screen.getByLabelText('Cash $1,234.56')).toBeOnTheScreen();
  });
});

function mockSharing() {
  const listeners = new Set<() => void>();
  const kept: { status: 'on' | 'off' } = { status: 'on' };
  return {
    getSnapshot: () => kept.status,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    choose: (choice: 'on' | 'off') => {
      kept.status = choice;
      for (const listener of listeners) listener();
      return Promise.resolve();
    },
  };
}

const toggle = () => screen.getByRole('switch', { name: 'Share usage data' });

describe('sharing usage data', () => {
  it('can be turned off', async () => {
    const usageSharing = mockSharing();
    session = await startTestGameFrom(saved, { usageSharing });
    mockGame = Promise.resolve({ status: 'ready', game: session.game });
    await renderRouter('src/app', { initialUrl: '/settings' });
    expect(toggle()).toHaveProp('value', true);
    await fireEvent(toggle(), 'valueChange', false);
    expect(toggle()).toHaveProp('value', false);
    expect(usageSharing.getSnapshot()).toBe('off');
  });

  it('is not offered in a build that sends nothing', async () => {
    await renderRouter('src/app', { initialUrl: '/settings' });
    expect(screen.queryByRole('switch', { name: 'Share usage data' })).toBeNull();
  });
});

describe('rating the game', () => {
  it('opens the App Store review page from Settings', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await renderRouter('src/app', { initialUrl: '/settings' });
    await fireEvent.press(screen.getByRole('button', { name: 'Rate Pocket Fortune' }));
    expect(openURL).toHaveBeenCalledWith(
      'https://apps.apple.com/app/id6832775876?action=write-review',
    );
  });
});

it('has no dev menu unless a TestFlight build swaps one in', async () => {
  await renderRouter('src/app', { initialUrl: '/settings' });
  expect(screen.getByText('About')).toBeOnTheScreen();
  expect(screen.queryByText('Developer')).not.toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Open dev menu' })).not.toBeOnTheScreen();
});
