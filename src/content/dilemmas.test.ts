import type { DilemmaChoice, DilemmaEffect } from '@/domain/business/dilemmaRules';

import { economyV1 } from './economy-v1';
import { economyV2 } from './economy-v2';
import { findContentIssues, getContent, validateContent } from './index';
import type { ContentInput } from './schema';

type Dilemmas = NonNullable<ContentInput['dilemmas']>;

const PERCENT = 100;
const MOST_WORTH = 150;

const issuesFor = (mutate: (dilemmas: Dilemmas) => void) => {
  const content: ContentInput & { dilemmas: Dilemmas } = structuredClone(economyV2);
  mutate(content.dilemmas);
  return findContentIssues(content);
};

const worthOf = (effect: DilemmaEffect) =>
  effect.treasuryDayPercent + effect.profitPercent * effect.days;

const expectedWorth = (choice: DilemmaChoice) =>
  choice.kind === 'sure'
    ? worthOf(choice.ending.effect)
    : (worthOf(choice.won.effect) * choice.chancePercent +
        worthOf(choice.lost.effect) * (PERCENT - choice.chancePercent)) /
      PERCENT;

describe('dilemmas in content (BUS23)', () => {
  it('asks about every six business days and covers every business twice', () => {
    const { dilemmas, businesses } = getContent();
    expect(dilemmas.periodDays).toBe(6);
    expect(dilemmas.list).toHaveLength(27);
    expect(new Set(dilemmas.list.map((dilemma) => dilemma.id)).size).toBe(27);
    expect(new Set(dilemmas.list.map((dilemma) => dilemma.businessId)).size).toBe(
      businesses.length,
    );
  });

  it('makes every choice worth taking on average, and none worth more than a day and a half', () => {
    const worths = getContent().dilemmas.list.flatMap((dilemma) =>
      dilemma.choices.map(expectedWorth),
    );
    expect(Math.min(...worths)).toBeGreaterThan(0);
    expect(Math.max(...worths)).toBeLessThanOrEqual(MOST_WORTH);
  });

  it('leaves economy 1 without dilemmas', () => {
    expect(validateContent(economyV1).dilemmas.list).toEqual([]);
  });

  it('rejects dilemmas that do not fit', () => {
    expect(
      issuesFor((dilemmas) => {
        dilemmas.list[0]!.businessId = 'casino';
      }),
    ).toContain('Dilemma vending_school_visit belongs to an unknown business');
    expect(
      issuesFor((dilemmas) => {
        dilemmas.list = dilemmas.list.filter((each) => each.id !== 'space_launch_never');
        dilemmas.list[0]!.choices[0]!.id = 'pass';
      }),
    ).toEqual(['Choice vending_school_visit/pass uses the reserved pass ID']);
  });
});
