import { Stack } from 'expo-router';

import { selectEmpire } from '@/application/empireView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { backLinkOptions } from '@/ui/backLinkOptions';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';

import { CompaniesSection } from './CompaniesSection';
import { EmpireStats } from './EmpireStats';
import { HeldSynergies } from './HeldSynergies';
import { LaterSynergies } from './LaterSynergies';
import { PartnersSection } from './PartnersSection';

const BACK_OPTIONS = backLinkOptions({ href: '/businesses', label: 'Businesses' });

export function EmpireScreen() {
  const empire = selectEmpire(useGameSnapshot(), getContent());
  return (
    <Screen tone="businesses">
      <Stack.Screen options={{ ...BACK_OPTIONS, title: 'Empire' }} />
      <EmpireStats empire={empire} />
      {empire.companies.length === 0 ? (
        <EmptyState
          title="No empire yet"
          message="Buy a business to see which others work well with it."
        />
      ) : null}
      <CompaniesSection companies={empire.companies} />
      <HeldSynergies synergies={empire.held} />
      <PartnersSection partners={empire.partners} />
      <LaterSynergies synergies={empire.later} />
    </Screen>
  );
}
