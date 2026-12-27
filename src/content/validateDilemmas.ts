import type { Dilemma, DilemmaChoice, DilemmaEffect } from '@/domain/business/dilemmaRules';
import { PASS_CHOICE } from '@/domain/business/dilemmaRules';

import type { Content } from './schema';

const LEAST_PER_BUSINESS = 2;

function effectIssues(effect: DilemmaEffect, name: string): string[] {
  const lasting = effect.profitPercent !== 0;
  return [
    lasting !== effect.days > 0 && `Choice ${name} needs days exactly when it changes profit`,
    !lasting && effect.treasuryDayPercent === 0 && `Choice ${name} must change something`,
  ].filter((issue) => issue !== false);
}

function choiceIssues(choice: DilemmaChoice, dilemma: Dilemma): string[] {
  const name = `${dilemma.id}/${choice.id}`;
  const effects =
    choice.kind === 'sure' ? [choice.ending.effect] : [choice.won.effect, choice.lost.effect];
  return [
    ...(choice.id === PASS_CHOICE ? [`Choice ${name} uses the reserved pass ID`] : []),
    ...effects.flatMap((effect) => effectIssues(effect, name)),
  ];
}

export function dilemmasFit(content: Content): string[] {
  const { list } = content.dilemmas;
  if (list.length === 0) return [];
  const owned = content.businesses.map((business) => business.id);
  return [
    ...list
      .filter((dilemma) => !owned.includes(dilemma.businessId))
      .map((dilemma) => `Dilemma ${dilemma.id} belongs to an unknown business`),
    ...owned
      .filter(
        (businessId) =>
          list.filter((dilemma) => dilemma.businessId === businessId).length < LEAST_PER_BUSINESS,
      )
      .map((businessId) => `Business ${businessId} needs at least two dilemmas`),
    ...list.flatMap((dilemma) =>
      dilemma.choices.flatMap((choice) => choiceIssues(choice, dilemma)),
    ),
  ];
}
