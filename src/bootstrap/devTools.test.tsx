import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { reloadAppAsync } from 'expo';
import { getAppleStoreEnvironmentAsync } from 'expo-application';
import { renderRouter } from 'expo-router/testing-library';
import { Alert } from 'react-native';

import type { OpenedGame } from '@/application/game';
import { currentState, startTestGame, type TestGame } from '@/application/testGame';
import { dollars } from '@/domain/money';
import { DevMenuSection } from '@/features/devMenu/TestFlightDevMenuSection';
import { GameProvider } from '@/features/game/GameContext';
import { openSqlSaveStore } from '@/infrastructure/sqlSaveStore';

const mockUpdates: { channel: string | null } = { channel: 'preview' };
jest.mock('expo-updates', () => ({
  get channel() {
    return mockUpdates.channel;
  },
  updateId: null,
  runtimeVersion: 'runtime-1',
}));
jest.mock('expo-application', () => ({
  getAppleStoreEnvironmentAsync: jest.fn(),
  nativeApplicationVersion: '1.3.1',
  nativeBuildVersion: '42',
}));
jest.mock('expo', () => ({
  ...jest.requireActual<Record<string, unknown>>('expo'),
  reloadAppAsync: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/infrastructure/deviceClock', () => ({
  deviceClock: { schedule: (_delayMs: number, task: () => void) => task() },
}));
jest.mock('@/infrastructure/expoSqliteDriver', () => ({
  openExpoSqliteDriver: jest.fn(() => Promise.resolve({})),
}));
jest.mock('@/infrastructure/sqlSaveStore', () => {
  const actual = jest.requireActual<{ openSqlSaveStore: typeof openSqlSaveStore }>(
    '@/infrastructure/sqlSaveStore',
  );
  return { openSqlSaveStore: jest.fn(actual.openSqlSaveStore) };
});
jest.mock('@/features/devMenu/DevMenuSection', () =>
  jest.requireActual<Record<string, unknown>>('@/features/devMenu/TestFlightDevMenuSection'),
);

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({
  loadDeviceGame: () => mockGame,
  SAVE_DATABASE_NAME: 'test.db',
}));

const storeEnvironment = jest.mocked(getAppleStoreEnvironmentAsync);
const OPEN = { name: 'Open dev menu' };

let session: TestGame;

beforeEach(async () => {
  session = await startTestGame();
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  mockUpdates.channel = 'preview';
  storeEnvironment.mockReset().mockResolvedValue('sandbox');
  jest.mocked(reloadAppAsync).mockClear();
});

const renderSection = () =>
  render(
    <GameProvider game={session.game}>
      <DevMenuSection />
    </GameProvider>,
  );

async function openDevMenu(): Promise<void> {
  await renderRouter('src/app', { initialUrl: '/settings' });
  await fireEvent.press(await screen.findByRole('button', OPEN));
}

it('opens in a TestFlight install and names the build', async () => {
  await openDevMenu();
  expect(screen.getByLabelText('Version, 1.3.1 (42)')).toBeOnTheScreen();
  expect(screen.getByLabelText('Channel, preview')).toBeOnTheScreen();
});

it('closes the sheets, saves a change and restarts the game', async () => {
  await openDevMenu();
  jest.mocked(openSqlSaveStore).mockResolvedValueOnce(session.store);
  await fireEvent.press(screen.getByRole('button', { name: '+$1M' }));
  await waitFor(() => expect(reloadAppAsync).toHaveBeenCalledTimes(1));
  expect(screen).toHavePathname('/home');
  expect(screen.queryByText('Dev menu')).not.toBeOnTheScreen();
  expect(currentState(session.saveDocument()).cashCents).toBe(dollars('1,000,000'));
});

it('explains a change it refuses and keeps the game running', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await openDevMenu();
  await fireEvent.press(screen.getByRole('button', { name: 'Start a downturn' }));
  await waitFor(() =>
    expect(alert).toHaveBeenCalledWith(
      'Nothing changed',
      'Own a profitable business for a Business day first.',
    ),
  );
  expect(screen.getByText('Dev menu')).toBeOnTheScreen();
  expect(reloadAppAsync).not.toHaveBeenCalled();
});

it.each([
  { install: 'the production channel', channel: 'production', store: 'sandbox' },
  { install: 'no channel', channel: null, store: 'sandbox' },
  { install: 'an App Store install', channel: 'preview', store: 'production' },
  { install: 'an unknown store', channel: 'preview', store: null },
] as const)('stays hidden on $install', async ({ channel, store }) => {
  mockUpdates.channel = channel;
  storeEnvironment.mockResolvedValue(store);
  await renderSection();
  await waitFor(() => expect(screen.queryByRole('button', OPEN)).not.toBeOnTheScreen());
  expect(screen.toJSON()).toBeNull();
});

it('stays hidden when the store environment cannot be read', async () => {
  storeEnvironment.mockRejectedValue(new Error('unavailable'));
  await renderSection();
  expect(screen.toJSON()).toBeNull();
});
