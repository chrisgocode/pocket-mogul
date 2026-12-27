import { SHARE_PERCENT, TOTAL_SHARES } from './listingState';
import type { OwnedBusiness } from './owned';

export function sharesBesideInvestor({ investor }: Pick<OwnedBusiness, 'investor'>): bigint {
  return investor.status === 'partner'
    ? TOTAL_SHARES - BigInt(investor.sharePercent) * SHARE_PERCENT
    : TOTAL_SHARES;
}

export function ownerShares(business: Pick<OwnedBusiness, 'investor' | 'listing'>): bigint {
  return business.listing.status === 'listed'
    ? business.listing.sharesHeld
    : sharesBesideInvestor(business);
}
