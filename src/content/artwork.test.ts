import { parseArtwork } from './artworkSchema';
import manifest from './collectible-artwork.json';
import { collectibleArtwork } from './collectibleArtwork';
import { getContent } from './index';

const { collection } = getContent();
const ids = collection.pieces.map((piece) => piece.id);
const AWAITING_ARTWORK = new Set([
  'engraved_desk_nameplate',
  'walnut_abacus',
  'brass_desk_globe',
  'framed_first_dollar',
  'corner_office_chair',
]);

describe('collectible artwork', () => {
  it('has three mobile variants for every illustrated collectible across all six categories', () => {
    const pieces = collection.pieces.filter(({ id }) => !AWAITING_ARTWORK.has(id));
    expect(new Set(Object.keys(manifest))).toEqual(new Set(pieces.map((piece) => piece.id)));
    expect(new Set(pieces.map((piece) => piece.category)).size).toBe(6);
    expect(pieces.map((piece) => collectibleArtwork(piece.id)?.map((v) => v.width))).toEqual(
      Array.from({ length: pieces.length }, () => [256, 512, 1024]),
    );
  });

  it('keeps the fallback available for unregistered artwork', () => {
    expect(parseArtwork({}, ids)).toEqual({});
    expect(collectibleArtwork('unknown')).toBeUndefined();
  });

  it('rejects artwork that points at a nonexistent piece', () => {
    expect(() => parseArtwork({ unknown: manifest.marlow_roadster }, ids)).toThrow(
      'Unknown artwork pieces',
    );
  });

  it('rejects oversized downloads, wrong dimensions and non-public URLs', () => {
    const variants = manifest.marlow_roadster;
    expect(() =>
      parseArtwork(
        { marlow_roadster: [{ ...variants[0], bytes: 100001 }, ...variants.slice(1)] },
        ids,
      ),
    ).toThrow(/Invalid|Too big/);
    expect(() =>
      parseArtwork(
        { marlow_roadster: [{ ...variants[0], width: 1024 }, ...variants.slice(1)] },
        ids,
      ),
    ).toThrow(/Invalid|Too big/);
    expect(() =>
      parseArtwork(
        {
          marlow_roadster: [
            { ...variants[0], uri: 'http://example.com/private' },
            ...variants.slice(1),
          ],
        },
        ids,
      ),
    ).toThrow(/Invalid|Too big/);
  });
});
