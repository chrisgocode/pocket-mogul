import { useEffect } from 'react';

import { hideSplashScreen } from '@/ui/splashScreen';

export function useHideSplashScreen(afterMs = 0): void {
  useEffect(() => {
    const timer = setTimeout(hideSplashScreen, afterMs);
    return () => clearTimeout(timer);
  }, [afterMs]);
}
