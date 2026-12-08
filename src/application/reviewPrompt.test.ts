import { getContent } from '@/content';

import { reachesReviewMilestone } from './reviewPrompt';

const milestones = getContent().reviewPromptClaimedGoals;
const claimed = (before: number, after: number) =>
  reachesReviewMilestone({ before, after, milestones });

describe('asking for an App Store rating', () => {
  it('asks when the 5th, 15th and 30th goal rewards are claimed', () => {
    expect(milestones).toEqual([5, 15, 30]);
    expect(claimed(4, 5)).toBe(true);
    expect(claimed(14, 15)).toBe(true);
    expect(claimed(29, 30)).toBe(true);
  });

  it('asks when claiming several rewards at once passes a milestone', () => {
    expect(claimed(3, 7)).toBe(true);
  });

  it('does not ask between milestones, after the last one, or when nothing was claimed', () => {
    expect(claimed(0, 4)).toBe(false);
    expect(claimed(5, 6)).toBe(false);
    expect(claimed(30, 65)).toBe(false);
    expect(claimed(5, 5)).toBe(false);
  });
});
