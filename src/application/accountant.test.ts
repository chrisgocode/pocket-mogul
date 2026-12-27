import { getContent } from '@/content';
import type { GameState } from '@/domain/gameState';
import { dollars, moneyCents } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

import { selectAccountant } from './accountantView';
import { selectReturnSummary } from './returnSummaryView';
import { encodeSave } from './saveFormat';
import { taxReturnOwner } from './taxTesting';
import { currentState, startTestGameFrom, withoutIncidents, type TestGame } from './testGame';

const content = withoutIncidents(getContent());
const DAY_MS = content.economy.businessRules.dayMs;
const TAX = dollars('1000');
const FEE = dollars('250');

const owner = (cash: string, change: Partial<GameState> = {}): GameState => ({
  ...taxReturnOwner(),
  cashCents: dollars(cash),
  accountant: { status: 'hired', filings: [] },
  ...change,
});
const stateOf = ({ game }: TestGame) => game.getSnapshot().state;
const start = (state: GameState) => startTestGameFrom(state, { content });
const order = (session: TestGame, type: 'HireAccountant' | 'DismissAccountant') =>
  session.game.dispatch({ id: session.game.createCommandId(), command: { type } });

async function dayPasses(session: TestGame) {
  session.clock.advance(DAY_MS);
  await session.game.checkpoint();
}

describe('the accountant (TAX13)', () => {
  it('costs nothing to hire, then files honestly at the next Business day', async () => {
    const session = await start(owner('2000', { accountant: { status: 'none', filings: [] } }));
    await order(session, 'HireAccountant');
    expect(stateOf(session).cashCents).toBe(dollars('2000'));
    await dayPasses(session);
    expect(stateOf(session)).toMatchObject({
      cashCents: moneyCents(dollars('2000') - TAX - FEE),
      tax: { returns: [{ id: 1, filing: { status: 'honest' } }], paidCents: TAX, debts: [] },
      accountant: { filings: [{ returnId: 1, taxCents: TAX, feeCents: FEE }] },
    });
  });

  it('files the same open and closed, and the return screen says so', async () => {
    const trading = owner('2000', {
      businesses: [ownedBusiness('vending')],
      tax: { ...taxReturnOwner().tax, basis: { 'business:vending': dollars('250') } },
    });
    const open = await start(trading);
    await dayPasses(open);
    const left = await start(trading);
    const back = await left.restart({ awayMs: DAY_MS });
    expect(stateOf(back).cashCents).toBe(stateOf(open).cashCents);
    expect(stateOf(back).accountant).toEqual(stateOf(open).accountant);
    expect(selectReturnSummary(stateOf(back), content)?.stories).toContainEqual({
      key: 'accountant',
      title: 'Penny Ledgerwell filed a tax return',
      detail: '$1,000.00 tax and a $250.00 fee, paid from cash',
    });
  });

  it('does nothing while cash is short of the tax and the fee', async () => {
    const session = await start(owner('1249.99'));
    await dayPasses(session);
    expect(stateOf(session)).toMatchObject({
      cashCents: dollars('1249.99'),
      tax: { returns: [{ filing: { status: 'unfiled' } }], paidCents: 0n },
    });
    expect(selectAccountant(session.game.getSnapshot(), content)?.work).toEqual({
      status: 'short',
      returnId: 1,
      missingCents: moneyCents(1),
    });
  });

  it('stops filing once dismissed', async () => {
    const session = await start(owner('2000'));
    await order(session, 'DismissAccountant');
    await dayPasses(session);
    expect(stateOf(session).cashCents).toBe(dollars('2000'));
  });
});

describe('the accountant around exemption and saves (TAX13)', () => {
  it('is hidden from and refused to a tax-exempt player', async () => {
    const { tax } = taxReturnOwner();
    const session = await start(owner('2000', { tax: { ...tax, status: 'exempt', returns: [] } }));
    expect(selectAccountant(session.game.getSnapshot(), content)).toBeUndefined();
    expect(await order(session, 'HireAccountant')).toMatchObject({
      ok: false,
      error: 'TAX_RETURN_UNAVAILABLE',
    });
  });

  it('round trips through the save', () => {
    const accountant = {
      status: 'hired' as const,
      filings: [{ returnId: 3, atMs: 9, taxCents: TAX, feeCents: FEE }],
    };
    expect(currentState(encodeSave(owner('1', { accountant }))).accountant).toEqual(accountant);
  });
});
