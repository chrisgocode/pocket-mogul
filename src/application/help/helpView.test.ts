import { getContent } from '@/content';

import { selectHelp, selectHelpTopic } from './helpView';

const content = getContent();
const topics = selectHelp(content).flatMap((chapter) => chapter.topics);
const textOf = (topicId: string, from = content) =>
  (selectHelpTopic(from, topicId)?.points ?? []).join(' ');

describe('the help guide (UX06)', () => {
  it('gives every topic its own ID, a summary and something to say', () => {
    expect(new Set(topics.map(({ id }) => id)).size).toBe(topics.length);
    expect(topics.filter(({ summary }) => summary === '')).toEqual([]);
    expect(topics.flatMap(({ points }) => points).join(' ')).not.toMatch(/undefined|NaN/);
  });

  it('describes the specialty of every business', () => {
    expect(selectHelpTopic(content, 'specialties')?.points).toHaveLength(content.businesses.length);
  });

  it('takes its figures from content', () => {
    expect(textOf('away')).toContain('up to 8h');
    const { economy } = content;
    const longer = { ...economy, time: { ...economy.time, offlineCapMs: 36_000_000 } };
    expect(textOf('away', { ...content, economy: longer })).toContain('up to 10h');
    expect(textOf('takeovers')).toContain('From Regional');
    expect(textOf('accountant')).toContain('5% of the tax, and at least $250');
  });

  it('leaves out a system the economy does not have', () => {
    const { downturns, ...without } = content;
    expect(downturns).toBeDefined();
    expect(selectHelpTopic(without, 'downturns')).toBeUndefined();
  });
});
