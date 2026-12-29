# Collectible artwork

Artwork is cosmetic. Its manifest is separate from the economy, save state and appraisals. The app registers all 70 approved pieces: ten each for cars, watches, yachts, art, and wine and spirits, plus twenty curiosities including the five Collector’s pass pieces in The Strongroom and the five login calendar pieces in The Corner Office (210 mobile variants). The same shared `Artwork` component can support another catalogue later; property and business-stage manifests are not registered here.

## Rendering

`src/content/collectible-artwork.json` maps existing piece IDs to three square WebP variants, ordered 256, 512 and 1024 pixels. Each entry records its public immutable URL, dimensions and byte count. New artwork lives on the repository's [`collectible-artwork` release](https://github.com/chrisgocode/pocket-mogul/releases/tag/collectible-artwork) (owner decision 2026-12-29); the first 65 pieces stay on UploadThing. The schema rejects unknown piece IDs, incorrect dimensions, URLs from anywhere else and files above 100,000 bytes. Every collectible has an entry; a piece without one would use a local fallback.

Auction lots show full artwork; owned pieces keep compact 72-point thumbnails for scanning a large collection. The showpiece uses the same thumbnail on Earn and on the Profile shelf (#156). All use `CollectibleArtwork`, backed by the shared `Artwork` component. Expo Image picks the source for the container size and screen density, keeps the whole composition visible, and caches loaded images in memory and on disk. A category fallback reserves the same square while loading or after failure. Changing the source resets loading/error state, preventing a previously displayed piece from leaking into the new one. Artwork is decorative for screen readers; the adjacent row provides the piece name, category, rarity and value.

The game never waits for artwork, and there is no bulk download at launch. Previously viewed images may work offline from cache; eviction is controlled by the platform, so the local fallback is always available. Artwork that has never been downloaded cannot appear on a first offline launch.

This adds the native `expo-image` module: make a new development/Release build before running it. Expo Go is not supported. SDK reference: <https://docs.expo.dev/versions/v58.0.0/sdk/image/>.

## Catalogue decisions

Watches use the corrected front-facing dials. The art catalogue mixes modest original works with playful interpretations of familiar masterpieces. At the owner’s request, the stable `corner_cafe_sketch` ID now displays as **Office Building Sketch**, a watercolour inspired by Pam’s office-building painting from _The Office_; its price and saved identity are unchanged. The other catalogue names remain fictional.

Wine and spirits show a representative bottle beside its case when applicable, or the complete cask. Curiosities include fossils, meteorites and fictional flown space hardware. The Strongroom adds the Railway Share Certificate, Brass Ticker Machine, Bank Vault Door, Exchange Opening Bell and Solid Gold Briefcase in the same dark studio catalogue style. Master PNGs and exact generation prompts remain in the asset archive; only optimized WebPs are downloaded by the app.

## Strongroom source archive

The five approved master PNGs and their [exact generation prompts](https://vn983smg1q.ufs.sh/f/LJGxwDt70D1eCS9KL18Yc06F8oEH5mqndw7ZijAKOQLp4DUh) are archived in the Pocket Fortune UploadThing project. The app uses only the mobile variants in its manifest.

- [Railway Share Certificate](https://vn983smg1q.ufs.sh/f/LJGxwDt70D1ensWobMyXOHU9dQZrwDMzhaLk203gYAFGxTqR)
- [Brass Ticker Machine](https://vn983smg1q.ufs.sh/f/LJGxwDt70D1eK9obmQXj8NFKpAcwDgVIjm2kT46ztEGWMJ3r)
- [Bank Vault Door](https://vn983smg1q.ufs.sh/f/LJGxwDt70D1es1NbMSxyq20ZONXME4gVAyoPB5vYk1RcQeJb)
- [Exchange Opening Bell](https://vn983smg1q.ufs.sh/f/LJGxwDt70D1eUAMarlmh5KEAXbkzdYMLc2R8jFN19PyJ47Bx)
- [Solid Gold Briefcase](https://vn983smg1q.ufs.sh/f/LJGxwDt70D1eldSgwfkR9GmDQhjFd7l1yrT04MLHZVIY2pSE)

## Corner Office source archive

The Engraved Desk Nameplate, Walnut Abacus, Brass Desk Globe, Framed First Dollar and Corner Office Chair use the same dark studio catalogue style. The banknote is an invented design, never a real one. Their master PNGs (`master-<piece-id>.png`) and exact prompts (`corner-office-prompts.md`) are on the `collectible-artwork` release.

## Hosting on GitHub

Released versions of the game load artwork straight from the `collectible-artwork` release. Deleting that release, renaming the repository or making it private breaks those images, and players see the fallback. The release is marked as a pre-release so it never counts as the latest app version, and release-please ignores its tag because it isn't a version.

## Add or replace a piece

1. Generate a square master of at least 1024 × 1024 pixels. Use the approved dark studio catalogue style, a complete subject with safe margins, fictional designs and no real branding. Wine labels use the fictional catalogue names. Keep the master and exact prompt in the asset archive. Review it at full size and thumbnail size before publishing.
2. Supply a GitHub token that can write to this repository's releases as `GITHUB_TOKEN`, such as the one from `gh auth token`. Never put it in the app, manifest, source code or a committed environment file. The installed `sharp` is a development tool only.
3. From the repository root run:

   ```sh
   GITHUB_TOKEN=$(gh auth token) bun run artwork:publish corner_cafe_sketch /path/to/approved-master.png
   ```

   The command validates the piece ID and existing manifest first, creates sRGB WebP variants in `.scratch/artwork/<piece-id>/` starting at quality 82 and reducing quality only as needed to stay within the byte budget, uploads all three to the release under names that include a hash of their contents, and downloads them again to compare their bytes. Only after verification does it atomically replace that piece's entry in the local manifest. If uploading or verification fails, the existing manifest remains intact. Successfully uploaded files can remain orphaned after a failure; delete those files from the release before retrying the same image. The command never deletes old assets, including images referenced by older app builds.
4. Review the manifest diff and all three local images. Run `bun run format` and `bun run check`, then open a PR. A publish command modifies the manifest; it does not publish a new app build.

Keep each URL immutable. Replacements get new upload keys. Because the manifest is bundled and OTA updates are disabled, adding or replacing artwork requires an app release. Publishing credentials and dependencies are never needed on a player's device.

