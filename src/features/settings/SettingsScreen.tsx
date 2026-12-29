import Constants from 'expo-constants';

import { CURRENT_ECONOMY_VERSION, FICTIONAL_NOTICE } from '@/content';
import { DevMenuSection } from '@/features/devMenu/DevMenuSection';
import { RemindersSection } from '@/features/reminders/RemindersSection';
import { Card } from '@/ui/Card';
import { ListRow } from '@/ui/ListRow';
import { Screen } from '@/ui/Screen';
import { Section } from '@/ui/Section';
import { AppText } from '@/ui/Typography';

import { HelpSection } from './HelpSection';
import { PreferencesSection } from './PreferencesSection';
import { PurchasesSection } from './PurchasesSection';
import { RateAppSection } from './RateAppSection';
import { ReportAdSection } from './ReportAdSection';
import { ResetSaveSection } from './ResetSaveSection';
import { UsageDataSection } from './UsageDataSection';

export function SettingsScreen() {
  return (
    <Screen>
      <PreferencesSection />
      <RemindersSection />
      <HelpSection />
      <PurchasesSection />
      <UsageDataSection />
      <ResetSaveSection />
      <RateAppSection />
      <ReportAdSection />
      <Section title="About">
        <Card>
          <ListRow title="App version" detail={Constants.expoConfig?.version ?? 'unknown'} />
          <ListRow title="Economy version" detail={String(CURRENT_ECONOMY_VERSION)} />
          <AppText variant="caption" muted>
            {FICTIONAL_NOTICE}
          </AppText>
        </Card>
      </Section>
      <DevMenuSection />
    </Screen>
  );
}
