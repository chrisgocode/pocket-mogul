import { act, render, screen } from '@testing-library/react-native';

import { reachStartupStep } from '@/bootstrap/startupProgress';

import { OpeningSaveScreen } from './OpeningSaveScreen';

describe('the opening splash', () => {
  it('shows the game name and a loading bar', async () => {
    await render(<OpeningSaveScreen />);
    expect(screen.getByRole('header', { name: 'Pocket Fortune' })).toBeOnTheScreen();
    expect(screen.getByRole('progressbar', { name: 'Opening your save' })).toBeOnTheScreen();
  });

  it('names the step the save is on as it loads', async () => {
    await render(<OpeningSaveScreen />);
    expect(screen.getByText('Opening the vault')).toBeOnTheScreen();
    await act(() => reachStartupStep('earnings'));
    expect(screen.getByText('Counting what you earned while away')).toBeOnTheScreen();
  });
});
