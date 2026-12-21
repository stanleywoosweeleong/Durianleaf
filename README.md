# Durian Leaf

A self-contained, trilingual (English / 简体中文 / Bahasa Melayu) PWA for observing durian leaf development and keeping an orchard journal.

Live: https://stanleywoosweeleong.github.io/Durianleaf/

## Features

- Leaf stages: visible tip, opening, expansion, hardening and mature flush. Numbered vertical cards on phones and a grid on wider screens keep every stage accessible without horizontal scrolling.
- Current research findings, source links and practical guidance on applying them to orchard observations.
- Multiple flush records, dated observations, notes, flowering and leaf-fall milestones.
- Local device storage; JSON export/import; no backend, telemetry or account.
- Offline app shell, web app manifest, installable icons and relative paths compatible with `/Durianleaf/`.

## Run

No build or dependencies are needed. Serve this directory with `python3 -m http.server 3000 --bind 0.0.0.0`. Open the local origin in a browser. Service workers require HTTPS or localhost. GitHub Pages publishes the main branch root.

## Evidence

1. Ogawa K, Furukawa A, Hagihara A, Abdullah AM, Awang M. (1995). *Morphological and phenological characteristics of leaf development of Durio zibethinus Murray (Bombacaceae).* Journal of Plant Research 108:511–515. [Record and abstract](https://consensus.app/papers/ogawa-furukawa-morphological-and-phenological-characteristics-of/w:7818f700-d50c-4199-85be-47469501d3b6/?utm_source=chatgpt).
2. Vincent G. (2005 online; 2006 issue). *Leaf Life Span Plasticity in Tropical Seedlings Grown under Contrasting Light Regimes.* Annals of Botany 97:245–255. [Record and abstract](https://consensus.app/papers/vincent-leaf-life-span-plasticity-in-tropical-seedlings/w:3f7b5c01-47b6-46a1-b70d-3e49b6c9d7da/?utm_source=chatgpt).

Ogawa et al. (1995) measured about two weeks of rapid expansion after leaves had already emerged. [Siriphanich et al. (2011), p. 366](https://www.jstage.jst.go.jp/article/jjshs1/80/3/80_3_365/_pdf/-char/en#page=2) observed 42 days from bud break to a hardened canopy flush in three fruit-bearing, 15-year-old Mon Thong trees. This is neither a Musang King schedule nor a flowering threshold. Once a mature flush is logged, the journal shows the interval from recorded tip emergence to the first such observation.

Journal records are local to each browser, device and site origin. Back up regularly. External citation links need internet access. The app does not determine flowering readiness or prescribe flower-induction treatments.

## Section navigation

Navigation follows the [Symbiosis](https://stanleywoosweeleong.github.io/Symbiosis/) pattern: sticky pill tabs on desktop (1100px and wider); a fixed current-section bar, previous/next controls, progress line and section picker on smaller screens. Five destinations cover Overview, Leaf journey, My orchard, Flowering and Sources. The active section follows manual scrolling. Hash links, browser Back/Forward, English/中文/Bahasa Melayu labels, reduced motion and keyboard dismissal are supported.

The service worker precaches the navigation script and versioned app/style URLs. Existing journal storage keys remain unchanged. On a worker update, an already controlled page reloads once to use the new app shell.

### Navigation checks

With Playwright available and a local server running, use `node tests/navigation.cjs`. Set `APP_URL` if the app is served at a different origin/path, and optionally `CHROMIUM_PATH` to an installed Chromium executable. Checks cover navigation boundaries, picker dismissal and focus, Back, deep links, language, preserved journal records, responsive layout, scroll tracking and offline navigation.

Language selection is saved on this device and works offline. Malay covers guidance, stages, references summaries, navigation, journal controls and messages. Bibliographic titles, author names and user-entered notes retain their original language.

Run `node tests/languages.cjs` with the same `APP_URL` and optional `CHROMIUM_PATH` settings to check Malay translation coverage, all three language choices, preference persistence, draft and journal preservation, backup messages, responsive layouts and offline language switching.
