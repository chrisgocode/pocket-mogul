import type { TutorialStep } from '@/domain/tutorial';

export const TUTORIAL_COPY: Readonly<Record<TutorialStep, { title: string; message: string }>> = {
  tap: {
    title: 'Tap your wallet',
    message: 'Each tap adds cash to your balance.',
  },
  upgradeWallet: {
    title: 'Upgrade your wallet',
    message: 'Save for the next level to earn more per tap.',
  },
  buyBusiness: {
    title: 'Buy your first business',
    message: 'Open Businesses to start earning while you’re away.',
  },
};
