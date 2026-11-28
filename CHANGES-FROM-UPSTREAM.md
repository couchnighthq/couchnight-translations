# Changes from upstream

This fork tracks [Silo-Server/silo-translations](https://github.com/Silo-Server/silo-translations).
`main` mirrors upstream; CouchNight work lives on `couchnight`. Check every file below on each
upstream merge.

## Rename pass 1 (product name "Silo" -> "CouchNight")

- `README.md` — CouchNight fork header added at the top; upstream text unchanged below it.
- `CHANGES-FROM-UPSTREAM.md` — this file (new).
- `BRANDING-ASSETS.md` — branding asset inventory (new; this repo has none).
- `glossary.csv` — new `CouchNight` term (app name); `Silo` term note narrowed to the server software and its services.
- `catalog/en.arb` — 141 app-facing (non-web) messages: "Silo" naming the app -> "CouchNight"; server/account/password/Diagnostics uses kept. Descriptions, placeholders and keys unchanged.
- `catalog/<lang>.arb` (38 languages) — the same 141 keys: the app's "Silo" -> "CouchNight", with case endings in fi, et, hu, tr, hr and genitive -s in da, nb, sv, nl; server uses kept. Done by script, not by `make translate`.
- `state/<lang>.json` (38 languages) — for those 141 keys: `source` re-fingerprinted for the new English; entries whose value changed recorded as `by: human` with the new value hash (so `make translate` keeps them rather than retranslating).

Not changed on purpose: every `web.*` key (the web UI ships inside silo-server, which stays
upstream Silo), every `settingsManifest.*` key (imported from silo-server), `style/*.md`
examples, tools, tests, workflows, and `tools/sync-translations.sh` (still points at
`Silo-Server/silo-translations`; see the PR for how clients could point at this fork).

## Merging upstream

After merging upstream `main` into `couchnight`, re-run the rename for any new or changed key
whose English names the app "Silo" (non-`web.*`, non-`settingsManifest.*`), and re-record state.
