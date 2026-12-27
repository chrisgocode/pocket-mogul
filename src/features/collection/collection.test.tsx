import { CURRENT_ECONOMY_VERSION } from '@/content';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom, type TestGame } from '@/application/testGame';
import type { OwnedCollectible } from '@/domain/collection/rules';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const HARBOR = '/showroom/yachts';

const DINGHY: OwnedCollectible = {
  pieceId: 'puffin_dinghy',
  acquiredDay: 0,
  paidCents: dollars('941.67'),
};

async function open(
  cash: string,
  {
    collectibles = [] as OwnedCollectible[],
    initialUrl = '/collection',
    showpiece = null as string | null,
  } = {},
): Promise<TestGame> {
  const fresh = freshGameState({
    saveId: 'collector',
    economyVersion: CURRENT_ECONOMY_VERSION,
    wallMs: 0,
  });
  const session = await startTestGameFrom({
    ...fresh,
    cashCents: dollars(cash),
    collectibles,
    showpiece,
  });
  await session.game.checkpoint();
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
  return session;
}

const confirm = () => fireEvent.press(screen.getByRole('button', { name: /^Confirm/ }));

describe('the Collection screen (COL01)', () => {
  it('opens from Profile', async () => {
    await open('3,000', { initialUrl: '/portfolio' });
    await fireEvent.press(screen.getByRole('button', { name: 'Collection' }));
    expect(await screen.findByText('Auction house')).toBeOnTheScreen();
  });

  it('shows three lots, an empty collection and what the player cannot afford yet', async () => {
    await open('3,000');
    expect(screen.getByText('New lots in 6 days · 3 lots every 6 days')).toBeOnTheScreen();
    expect(screen.getByText('0 of 60')).toBeOnTheScreen();
    expect(screen.getByText(/^Nothing yet\./)).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Osprey Bay Cruiser, Need $814.40 more' }),
    ).toBeDisabled();
  });

  it('buys a lot after a review and hangs it in its room', async () => {
    const session = await open('3,000');
    await fireEvent.press(screen.getByRole('button', { name: 'Puffin Dinghy, Buy · $941.67' }));
    expect(screen.getByRole('header', { name: 'Buy Puffin Dinghy' })).toBeOnTheScreen();
    expect(screen.getByText('-$941.67')).toBeOnTheScreen();
    await confirm();
    expect(
      await screen.findByRole('button', { name: 'Puffin Dinghy, In your collection' }),
    ).toBeDisabled();
    expect(screen.getByText('1 of 60')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^The Harbor, 1 of 10/ }));
    expect(screen).toHavePathname('/showroom/yachts');
    expect(screen.getByText('Bought today · $0.00 since you bought it')).toBeOnTheScreen();
    expect(session.game.getSnapshot().state.collectibles).toEqual([DINGHY]);
  });

  it('sells a piece for 90 percent of its appraised value', async () => {
    const session = await open('100', { collectibles: [DINGHY], initialUrl: HARBOR });
    await fireEvent.press(
      screen.getByRole('button', { name: 'Sell Puffin Dinghy, Sell · +$847.50' }),
    );
    expect(screen.getByRole('header', { name: 'Sell Puffin Dinghy' })).toBeOnTheScreen();
    expect(screen.getByText('90% of appraised value')).toBeOnTheScreen();
    expect(screen.getByText('Tax basis consumed')).toBeOnTheScreen();
    await confirm();
    expect(await screen.findByText('0 of 10')).toBeOnTheScreen();
    expect(session.game.getSnapshot().state.collectibles).toEqual([]);
  });
});

const SHOWN = { collectibles: [DINGHY], showpiece: 'puffin_dinghy' };

describe('sets and the showpiece (COL07, COL08)', () => {
  it('lists every set with its perk and what is still missing', async () => {
    await open('100', { collectibles: [DINGHY] });
    expect(screen.getByText('Sets')).toBeOnTheScreen();
    expect(
      screen.getByText('0 of 12 finished · selling a piece ends its set perk'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Yachts · +2% tap income')).toBeOnTheScreen();
    expect(screen.getByText('1 of 5')).toBeOnTheScreen();
    expect(screen.getByText('Art · Sales pay +1%')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Missing: Sandpiper Daysailer, Osprey Bay Cruiser, Larkspur 32 Sloop, Corsair Sport Fisher',
      ),
    ).toBeOnTheScreen();
  });

  it('puts a piece on show and takes it down', async () => {
    const session = await open('100', { collectibles: [DINGHY], initialUrl: HARBOR });
    await fireEvent.press(screen.getByRole('button', { name: 'Put Puffin Dinghy on show' }));
    const takeDown = await screen.findByRole('button', { name: 'Take Puffin Dinghy off show' });
    expect(session.game.getSnapshot().state.showpiece).toBe('puffin_dinghy');
    await fireEvent.press(takeDown);
    expect(
      await screen.findByRole('button', { name: 'Put Puffin Dinghy on show' }),
    ).toBeOnTheScreen();
  });

  it('shows the piece on Earn', async () => {
    await open('100', { ...SHOWN, initialUrl: '/' });
    expect(
      screen.getByRole('button', { name: 'Open Collection, on show: Puffin Dinghy' }),
    ).toBeOnTheScreen();
  });

  it('shows the shelf on Profile, which opens the Collection', async () => {
    await open('100', { ...SHOWN, initialUrl: '/portfolio' });
    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Collection shelf, 1 of 60 pieces · 0 of 12 sets, On show: Puffin Dinghy',
      }),
    );
    expect(await screen.findByText('Auction house')).toBeOnTheScreen();
  });
});

describe('the showroom (COL10)', () => {
  it('has a room per category with what it holds', async () => {
    await open('100', { collectibles: [DINGHY] });
    expect(screen.getAllByRole('button', { name: /^The .* of 10 .* pieces, worth/ })).toHaveLength(
      6,
    );
    expect(
      screen.getByRole('button', { name: 'The Harbor, 1 of 10 yachts pieces, worth $941.67' }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'The Garage, 0 of 10 cars pieces, worth $0.00' }),
    ).toBeOnTheScreen();
  });

  it('shows the pieces still to find in a room', async () => {
    await open('100', { collectibles: [DINGHY], initialUrl: HARBOR });
    expect(screen.getByRole('button', { name: /^Sell Puffin Dinghy/ })).toBeOnTheScreen();
    expect(screen.getAllByLabelText(/, not in your collection, /)).toHaveLength(9);
    expect(screen.getByText('These turn up at the auction house.')).toBeOnTheScreen();
  });

  it('says so when a room does not exist', async () => {
    await open('100', { initialUrl: '/showroom/attic' });
    expect(screen.getByText('No such room')).toBeOnTheScreen();
  });
});
