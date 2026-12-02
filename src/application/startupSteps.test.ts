import type { StartupStep } from './game';
import { startObservedTestGame } from './testGame';

describe('opening a save', () => {
  it('reports each startup step in order so the splash can show progress', async () => {
    const steps: StartupStep[] = [];
    await startObservedTestGame({ onStartupStep: (step) => steps.push(step) });
    expect(steps).toEqual(['save', 'purchases', 'earnings']);
  });
});
