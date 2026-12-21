# 榴莲叶片 · Durian Leaf · Daun Durian

A free, offline, trilingual (中文 / English / Malay) PWA for durian growers: tap the picture that matches your shoot to see which leaf-flush stage it is at and what to do next, and keep a simple flush journal on the phone.

Live: https://stanleywoosweeleong.github.io/Durianleaf/

## What is in it

- **Leaf stages**: five drawn stages (tip, opening, full expansion, hardening, mature flush). Tapping a picture opens "what to do now" and the next stage to watch for.
- **My orchard**: flush journal with a "look again by" date for each flush, observations entered with tappable stage buttons, JSON backup export/import. Records stay in the browser on that phone.
- **Flowering**: what a mature flush does and does not tell you about flowering.
- **Sources**: the three studies, their findings and their limits, with DOI or publisher links.

## Standard features (same as PhotoSyn and the other recent apps)

- First launch shows a full-screen language picker (中文 / English / Malay); the header button shows the current language (中文 / EN / BM) and reopens it.
- One header row: logo and name, then language, Aa text size (3 steps) and Share at top right.
- Share box: offline QR code of the GitHub Pages address, WhatsApp share, copy link, install button, Woo Brothers link. Open Graph image for WhatsApp link previews.
- Paper-white background, large dark text (base 17px), rectangular buttons, no dropdowns, no placeholder text.
- Own manifest id `/Durianleaf/`; icons are a drawn durian leaf with no text.
- Service worker fetches fresh files on every open (`cache: 'no-cache'`) and keeps an offline copy. When a new version takes over, a "new version is ready" button appears. Bump `CACHE` in `sw.js` and every `?v=` in `index.html` together.

## Files

`index.html` (layout, share box, QR), `strings.js` (all text in three languages, stage data), `app.js` (logic), `style.css`, `sw.js`, `manifest.webmanifest`, `icons/`, `og-image.png`.

Storage keys are unchanged from earlier versions (`durianleaf-journal-v1`, `durianleaf-language`), so existing journals carry over. Old links `#journal` and `#evidence` open the matching tab.

## Check

`npm i jsdom` somewhere, then `NODE_PATH=<that>/node_modules node tests/app.test.cjs`.

## Evidence

1. Ogawa K, Furukawa A, Hagihara A, Abdullah AM, Awang M (1995). Morphological and phenological characteristics of leaf development of *Durio zibethinus* Murray (Bombacaceae). *Journal of Plant Research* 108: 511–515. https://doi.org/10.1007/BF02344241
2. Vincent G (2006). Leaf life span plasticity in tropical seedlings grown under contrasting light regimes. *Annals of Botany* 97(2): 245–255. https://doi.org/10.1093/aob/mcj023
3. Siriphanich J, Pakcharoen A, Mohpraman K, Tisarum R (2011). The effect of shading and leaf flushing on the ripening pattern of durians. *J. Japan. Soc. Hort. Sci.* 80: 365–371 (methods, p. 366). https://www.jstage.jst.go.jp/article/jjshs1/80/3/80_3_365/_pdf/-char/en

The app does not judge flowering readiness or prescribe flower-induction treatments.
