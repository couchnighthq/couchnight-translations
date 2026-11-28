# Branding assets

This repository holds only text (ARB catalogs, state, glossary, style guides, tools). It has no
icons, logos, splash images, fonts or colours, so there is nothing to replace here.

Text that carries the Silo name and was left for later passes:

- `tools/sync-translations.sh` — `REPO=Silo-Server/silo-translations`, the `.silo-translations*` file names and the release asset name `silo-translations-<platform>-<version>.tar.gz` (a contract with every client).
- `tools/gen/android.ts` — the generated `android-shared/silo-locales.properties` file name (output contract).
- `.github/workflows/release.yml` — publishes releases only from `main`.
- `style/*.md` — grammar examples using "Silo" (e.g. `style/fi.md` *Silossa*, `style/bg.md` *Silo-то*).
- `catalog/*.arb` `web.*` keys — the Silo server's own web UI, kept as Silo.
