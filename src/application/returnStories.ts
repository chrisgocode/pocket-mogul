import type { Content } from '@/content';
import type { GameState, ReturnSummary } from '@/domain/gameState';
import { sortedBy } from '@/domain/sortedBy';

import { accountantStory } from './accountantView';
import { downturnStory } from './downturnView';
import { incidentLines } from './returnSummaryIncidents';

export type ReturnStory = {
  readonly key: string;
  readonly title: string;
  readonly detail: string;
};

export function returnStories(
  content: Content,
  { summary, state }: { summary: ReturnSummary; state: GameState },
): ReturnStory[] {
  const closures = summary.closures.map((businessId) => {
    const business = content.businesses.find((each) => each.id === businessId);
    return {
      key: `closed:${businessId}`,
      title: `${business?.name ?? businessId} closed`,
      detail: 'Its treasury ran out. Deposit cash to reopen it',
    };
  });
  const incidents = sortedBy(
    incidentLines(content, summary.incidents),
    (line, other) => line.lossCents > other.lossCents,
  );
  return [
    ...closures,
    ...downturnStory(state, { content, creditedMs: summary.creditedMs }),
    ...accountantStory(state, { content, creditedMs: summary.creditedMs }),
    ...incidents.map(({ key, title, detail }) => ({ key, title, detail })),
  ];
}
