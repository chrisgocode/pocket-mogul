import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const DEV_MENU_TEXT = [
  'Every change is saved and restarts the game.',
  'The dev menu only works in TestFlight.',
  'Own a profitable business for a Business day first.',
  'Ask the question again',
];

const [, , expected, folder] = process.argv;
if ((expected !== 'absent' && expected !== 'present') || folder === undefined)
  throw new Error('Usage: bun run dev-menu:check absent|present <export folder>');

const bundles = readdirSync(folder, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(?:hbc|js)$/.test(file))
  .map((file) => readFileSync(path.join(folder, file)));
if (bundles.length === 0) throw new Error(`No JavaScript bundle in ${folder}`);

const wrong = DEV_MENU_TEXT.filter(
  (text) => bundles.some((bundle) => bundle.includes(text)) !== (expected === 'present'),
);
if (wrong.length > 0)
  throw new Error(`The dev menu should be ${expected} from this bundle. Check: ${wrong.join(' ')}`);

process.stdout.write(`The dev menu is ${expected}, as expected.\n`);
