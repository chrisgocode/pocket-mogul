import type { EnteredAlert } from '@/application/priceAlertView';
import { formatPrice } from '@/domain/money';

export function enteredText(entered: EnteredAlert, name: string): string {
  if (entered.status === 'empty') return 'You are told once, the first time the price gets there.';
  if (entered.status === 'invalid') return 'Enter a price above $0.';
  if (entered.status === 'at_price') return 'That is the price now. Choose another one.';
  const verb = entered.direction === 'above' ? 'rises to' : 'falls to';
  return `Tells you once when ${name} ${verb} ${formatPrice(entered.price)}.`;
}

export const alertCount = (count: number) => (count === 1 ? '1 alert' : `${count} alerts`);
