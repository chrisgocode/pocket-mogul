import type { Content } from '@/content';
import { NO_AD_REWARDS } from '@/domain/adRewards';
import { freshAdSchedule } from '@/domain/adSchedule';
import { NO_DILEMMA_ANSWER } from '@/domain/business/dilemmaRules';
import { dilemmaAt } from '@/domain/business/dilemmas';
import { withDownturnDay } from '@/domain/downturns';
import type { GameState } from '@/domain/gameState';
import { moneyCents, type MoneyCents } from '@/domain/money';

import { downturnEconomy } from '@/application/economy';
import type { SaveStore } from '@/application/ports';
import { decodeSave } from '@/application/saveFormat';

export type SaveEdit =
  | { readonly type: 'addCash'; readonly cents: MoneyCents }
  | { readonly type: 'skipTime'; readonly ms: number }
  | { readonly type: 'startDownturn' }
  | { readonly type: 'askDilemmaAgain' }
  | { readonly type: 'resetAdLimits' }
  | { readonly type: 'showTipsAgain' };

type Edited = { readonly status: 'edited'; readonly state: GameState };
type Refused = { readonly status: 'refused'; readonly reason: string };

export type SaveEditResult = { readonly status: 'edited' } | Refused;

const edited = (state: GameState): Edited => ({ status: 'edited', state });
const refused = (reason: string): Refused => ({ status: 'refused', reason });

function startDownturn(state: GameState, content: Content): Edited | Refused {
  const economy = downturnEconomy(content);
  if (economy === undefined) return refused('This economy has no downturns.');
  if (state.downturn.status !== 'calm')
    return refused('A downturn or recovery is already running.');
  const { dayMs } = economy.businesses.rules;
  const { simulationMs } = state.clock;
  const dayStartMs = simulationMs - (simulationMs % dayMs);
  const startsEveryDay = { ...economy.rules, cycleDays: 1, startDays: [0, 0] as const };
  const started = withDownturnDay(
    { ...state, clock: { ...state.clock, simulationMs: dayStartMs } },
    { ...economy, rules: startsEveryDay },
  );
  return started.downturn.status === 'slump'
    ? edited({ ...started, clock: state.clock })
    : refused('Own a profitable business for a Business day first.');
}

function askDilemmaAgain(state: GameState, content: Content): Edited | Refused {
  const { dayMs } = content.economy.businessRules;
  return dilemmaAt(state, { rules: content.dilemmas, dayMs }) === undefined
    ? refused('No business has a question right now. Skip some time and try again.')
    : edited({ ...state, dilemmaAnswer: NO_DILEMMA_ANSWER });
}

function skipTime(state: GameState, ms: number): Edited {
  const lastWallCheckpointMs = state.clock.lastWallCheckpointMs - ms;
  return edited({ ...state, clock: { ...state.clock, lastWallCheckpointMs } });
}

export function applySaveEdit(
  state: GameState,
  edit: SaveEdit,
  content: Content,
): Edited | Refused {
  if (edit.type === 'addCash')
    return edited({ ...state, cashCents: moneyCents(state.cashCents + edit.cents) });
  if (edit.type === 'skipTime') return skipTime(state, edit.ms);
  if (edit.type === 'startDownturn') return startDownturn(state, content);
  if (edit.type === 'askDilemmaAgain') return askDilemmaAgain(state, content);
  if (edit.type === 'showTipsAgain') return edited({ ...state, seenCoachMarks: [] });
  return edited({ ...state, adRewards: NO_AD_REWARDS, adSchedule: freshAdSchedule() });
}

export function editSave(
  store: SaveStore,
  change: { readonly edit: SaveEdit; readonly content: Content },
): Promise<SaveEditResult> {
  return store.transact(async (tx) => {
    const decoded = decodeSave((await tx.readSave()) ?? '');
    if (decoded.status !== 'current') return refused('The save could not be read.');
    const result = applySaveEdit(decoded.state, change.edit, change.content);
    if (result.status === 'refused') return result;
    await tx.writeState(result.state);
    return { status: 'edited' };
  });
}
