import type { Content } from '@/content';
import type { ReturnSummary } from '@/domain/gameState';
import { sortedBy } from '@/domain/sortedBy';

import { incidentLines } from './returnSummaryIncidents';

export type ReturnStory = {
  readonly key: string;
  readonly title: string;
  readonly detail: string;
};

export function returnStories(content: Content, summary: ReturnSummary): ReturnStory[] {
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
  return [...closures, ...incidents.map(({ key, title, detail }) => ({ key, title, detail }))];
}
