import NunitoExtraBold from '@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf';
import NunitoBlack from '@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { createContext, type ReactNode } from 'react';

export const FontsReady = createContext(false);

export function AppTheme({ children }: { children: ReactNode }) {
  const [loaded] = useFonts({ NunitoExtraBold, NunitoBlack });
  return (
    <SafeAreaProvider>
      <FontsReady value={loaded}>{children}</FontsReady>
    </SafeAreaProvider>
  );
}
