import { Stack } from 'expo-router';

import { useScreenAnimation } from './motion';
import { colors } from './tokens';

export function RootStack() {
  const animation = useScreenAnimation();
  return (
    <Stack
      screenOptions={{
        animation,
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'none' }} />
      <Stack.Screen name="goals" options={{ title: 'Goals', presentation: 'modal' }} />
      <Stack.Screen name="rich-list" options={{ title: 'Rich List', presentation: 'modal' }} />
      <Stack.Screen name="collection" options={{ title: 'Collection', presentation: 'modal' }} />
      <Stack.Screen name="showroom/[categoryId]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="taxes" options={{ title: 'Taxes', presentation: 'modal' }} />
      <Stack.Screen name="store" options={{ title: 'Shop', presentation: 'modal' }} />
      <Stack.Screen name="help/index" options={{ title: 'How to play', presentation: 'modal' }} />
      <Stack.Screen name="help/[topicId]" options={{ presentation: 'modal' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings', presentation: 'modal' }} />
    </Stack>
  );
}
