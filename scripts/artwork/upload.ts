import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { z } from 'zod';

const REPOSITORY = 'chrisgocode/pocket-mogul';
const RELEASE_TAG = 'collectible-artwork';
const FINGERPRINT_LENGTH = 12;

type PreparedVariant = { path: string; width: number; height: number; bytes: number };

const releaseSchema = z.object({ id: z.number() });
const assetSchema = z.object({ browser_download_url: z.url(), state: z.literal('uploaded') });

async function github(url: string, token: string, upload?: Buffer): Promise<unknown> {
  const response = await fetch(url, {
    method: upload === undefined ? 'GET' : 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      ...(upload !== undefined && { 'Content-Type': 'image/webp' }),
    },
    ...(upload !== undefined && { body: new Uint8Array(upload) }),
  });
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status}: ${await response.text()}`);
  return response.json();
}

function uniqueName(path: string, content: Buffer): string {
  const extension = extname(path);
  const fingerprint = createHash('sha256').update(content).digest('hex');
  return `${basename(path, extension)}-${fingerprint.slice(0, FINGERPRINT_LENGTH)}${extension}`;
}

async function verify(uri: string, content: Buffer) {
  const response = await fetch(uri);
  if (!response.ok) throw new Error(`Image verification HTTP ${response.status}`);
  const remote = Buffer.from(await response.arrayBuffer());
  if (!remote.equals(content)) throw new Error('Uploaded bytes differ');
}

export async function uploadArtwork(variants: readonly PreparedVariant[], token: string) {
  const release = releaseSchema.parse(
    await github(`https://api.github.com/repos/${REPOSITORY}/releases/tags/${RELEASE_TAG}`, token),
  );
  const assets = `https://uploads.github.com/repos/${REPOSITORY}/releases/${release.id}/assets`;
  return Promise.all(
    variants.map(async ({ path, width, height, bytes }) => {
      const content = await readFile(path);
      const name = uniqueName(path, content);
      const asset = assetSchema.parse(await github(`${assets}?name=${name}`, token, content));
      await verify(asset.browser_download_url, content);
      return { uri: asset.browser_download_url, width, height, bytes };
    }),
  );
}
