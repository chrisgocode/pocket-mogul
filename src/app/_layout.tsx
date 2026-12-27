import { Suspense } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { STARTUP_CONTENT_ISSUES } from '@/content';
import { AdBreakCard } from '@/features/ads/AdBreakCard';
import { QuickBuyBanner } from '@/features/game/QuickBuyBanner';
import { QuickBuyProvider } from '@/features/game/QuickBuyProvider';
import { GoalCelebration } from '@/features/goals/GoalCelebration';
import { PriceAlertNews } from '@/features/priceAlerts/PriceAlertNews';
import { RichListNews } from '@/features/richList/RichListNews';
import { ContentErrorScreen } from '@/features/startup/ContentErrorScreen';
import { ReturnSummarySheet } from '@/features/returnSummary/ReturnSummarySheet';
import { DeviceGameProvider } from '@/features/startup/DeviceGameProvider';
import { OpeningSaveScreen } from '@/features/startup/OpeningSaveScreen';
import { RecoveryNoticeSheet } from '@/features/startup/RecoveryNoticeSheet';
import { NoticeStack } from '@/ui/NoticeStack';
import { RootStack } from '@/ui/RootStack';
import { holdSplashScreen } from '@/ui/splashScreen';

holdSplashScreen();

export { StartupErrorScreen as ErrorBoundary } from '@/features/startup/StartupErrorScreen';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {STARTUP_CONTENT_ISSUES.length > 0 ? (
        <ContentErrorScreen issues={STARTUP_CONTENT_ISSUES} />
      ) : (
        <Suspense fallback={<OpeningSaveScreen />}>
          <DeviceGameProvider>
            <QuickBuyProvider>
              <RootStack />
              <NoticeStack>
                <QuickBuyBanner />
                <GoalCelebration />
                <RichListNews />
                <PriceAlertNews />
              </NoticeStack>
            </QuickBuyProvider>
            <ReturnSummarySheet />
            <RecoveryNoticeSheet />
            <AdBreakCard />
          </DeviceGameProvider>
        </Suspense>
      )}
    </SafeAreaProvider>
  );
}
