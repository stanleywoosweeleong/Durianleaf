# Durian Leaf

A self-contained, bilingual (English / 简体中文) PWA for observing durian leaf development and keeping an orchard journal.

Live: https://stanleywoosweeleong.github.io/Durianleaf/

## Features

- Leaf stages: visible tip, opening, expansion, hardening and mature flush.
- Research findings and limitations, with source links and an explicit correction of earlier unsupported estimates.
- Multiple flush records, dated observations, notes, flowering and leaf-fall milestones.
- Local device storage; JSON export/import; no backend, telemetry or account.
- Offline app shell, web app manifest, installable icons and relative paths compatible with `/Durianleaf/`.

## Run

No build or dependencies are needed. Serve this directory with `python3 -m http.server 3000 --bind 0.0.0.0`. Open the local origin in a browser. Service workers require HTTPS or localhost. GitHub Pages publishes the main branch root.

## Evidence

1. Ogawa K, Furukawa A, Hagihara A, Abdullah AM, Awang M. (1995). *Morphological and phenological characteristics of leaf development of Durio zibethinus Murray (Bombacaceae).* Journal of Plant Research 108:511–515. [Record and abstract](https://consensus.app/papers/ogawa-furukawa-morphological-and-phenological-characteristics-of/w:7818f700-d50c-4199-85be-47469501d3b6/?utm_source=chatgpt).
2. Vincent G. (2005 online; 2006 issue). *Leaf Life Span Plasticity in Tropical Seedlings Grown under Contrasting Light Regimes.* Annals of Botany 97:245–255. [Record and abstract](https://consensus.app/papers/vincent-leaf-life-span-plasticity-in-tropical-seedlings/w:3f7b5c01-47b6-46a1-b70d-3e49b6c9d7da/?utm_source=chatgpt).

Evidence was reviewed at abstract level. Approximately two weeks refers to leaf expansion, not the whole tip-to-hardening period. The reported 100–133-day longevity is study-specific. No fixed hardening interval or flower-induction readiness interval is asserted. No Musang King-specific developmental schedule is established by these abstracts.

Journal records are local to each browser, device and site origin. Back up regularly. External citation links need internet access. The app does not determine flowering readiness or prescribe flower-induction treatments.
