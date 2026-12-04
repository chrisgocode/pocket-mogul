import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGame } from '@/application/testGame';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

describe('a save that fails to open', () => {
  it('shows an error screen instead of crashing, and opens the game on Try again', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mockGame = Promise.reject(new Error('disk I/O error'));
    await renderRouter('src/app', { initialUrl: '/home' });
    expect(
      await screen.findByRole('header', { name: 'Pocket Fortune hit a problem' }),
    ).toBeOnTheScreen();
    const session = await startTestGame();
    mockGame = Promise.resolve({ status: 'ready', game: session.game });
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByLabelText('Cash $0.00')).toBeOnTheScreen();
  });
});
