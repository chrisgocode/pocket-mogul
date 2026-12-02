import { use, type ReactNode } from 'react';

import { loadDeviceGame } from '@/bootstrap/deviceGame';
import { GameProvider } from '@/features/game/GameContext';
import { MotionSettingProvider } from '@/features/game/MotionSettingProvider';
import { useHideSplashScreen } from '@/ui/effects/useHideSplashScreen';

import { SaveStoppedScreen } from './SaveStoppedScreen';

export function DeviceGameProvider({ children }: { children: ReactNode }) {
  useHideSplashScreen();
  const opened = use(loadDeviceGame());
  if (opened.status === 'stopped') return <SaveStoppedScreen reason={opened.reason} />;
  return (
    <GameProvider game={opened.game}>
      <MotionSettingProvider>{children}</MotionSettingProvider>
    </GameProvider>
  );
}
