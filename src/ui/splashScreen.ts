import { hide, preventAutoHideAsync } from 'expo-splash-screen';

export function holdSplashScreen(): void {
  preventAutoHideAsync().catch(() => undefined);
}

export function hideSplashScreen(): void {
  hide();
}
