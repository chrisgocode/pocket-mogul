import { TAX_BPS } from '@/domain/tax/types';

import { accountantFee } from './accountant';
import { dollars } from './money';

const rules = { feeBps: 500, minFeeCents: dollars('250') };

describe('the accountant fee (TAX13)', () => {
  it('is a share of the tax with a floor', () => {
    expect(accountantFee(dollars('1000'), rules)).toBe(dollars('250'));
    expect(accountantFee(dollars('100000'), rules)).toBe(dollars('5000'));
    expect(accountantFee(dollars('100000'), { ...rules, feeBps: Number(TAX_BPS) / 100 })).toBe(
      dollars('1000'),
    );
  });
});
