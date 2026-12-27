import type { Content } from '@/content';

import { ASSET_TOPICS } from './assetTopics';
import { BUSINESS_TOPICS } from './businessTopics';
import { EVENT_TOPICS } from './eventTopics';
import type { HelpTopic, HelpWriter } from './helpTopic';
import { MONEY_TOPICS } from './moneyTopics';
import { specialties } from './specialtyTopic';
import { START_TOPICS } from './startTopics';

const CHAPTERS: readonly { title: string; writers: readonly HelpWriter[] }[] = [
  { title: 'The basics', writers: START_TOPICS },
  { title: 'Running a business', writers: [...BUSINESS_TOPICS, specialties] },
  { title: 'What can happen to one', writers: EVENT_TOPICS },
  { title: 'Markets, property and collecting', writers: ASSET_TOPICS },
  { title: 'Taxes, ads and your save', writers: MONEY_TOPICS },
];

export type HelpChapter = { readonly title: string; readonly topics: readonly HelpTopic[] };

export function selectHelp(content: Content): readonly HelpChapter[] {
  return CHAPTERS.map(({ title, writers }) => ({
    title,
    topics: writers.map((write) => write(content)).filter(({ points }) => points.length > 0),
  }));
}

export function selectHelpTopic(content: Content, topicId: string): HelpTopic | undefined {
  return selectHelp(content)
    .flatMap(({ topics }) => topics)
    .find(({ id }) => id === topicId);
}
