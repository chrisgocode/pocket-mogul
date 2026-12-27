import { economyV2 } from './economy-v2';
import { economyV1 } from './economy-v1';
import { economyV3 } from './economy-v3';
import type { Content } from './schema';
import { checkContent, ContentValidationError, validateContent } from './validate';

export * from './schema';
export type { Incident } from './riskSchema';
export type { Rival } from './takeoverSchema';
export { businessDefinition } from './businessCore';
export { ContentValidationError, findContentIssues, validateContent } from './validate';

const bundledContentByEconomyVersion = { 1: economyV1, 2: economyV2, 3: economyV3 } as const;
export const CURRENT_ECONOMY_VERSION = 3;

const currentContent = checkContent(bundledContentByEconomyVersion[CURRENT_ECONOMY_VERSION]);

export function getContent(): Content {
  if (!currentContent.ok) throw new ContentValidationError(currentContent.issues);
  return currentContent.content;
}

let cachedPast: readonly Content[] | undefined;

export function getPastContent(): readonly Content[] {
  cachedPast ??= Object.values(bundledContentByEconomyVersion)
    .filter((content) => content.economyVersion !== CURRENT_ECONOMY_VERSION)
    .map(validateContent);
  return cachedPast;
}

export const FICTIONAL_NOTICE = 'All companies and coins are fictional.';

export const STARTUP_CONTENT_ISSUES: readonly string[] = currentContent.ok
  ? []
  : currentContent.issues;
