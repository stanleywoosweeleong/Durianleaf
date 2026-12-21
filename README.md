# 榴莲叶片 · Durian Leaf · Daun Durian

A free, offline, trilingual (中文 / English / Malay) PWA for durian growers: tap the picture that matches your shoot to see which leaf-flush stage it is at and what to do next, and keep a simple flush journal on the phone.

Live: https://stanleywoosweeleong.github.io/Durianleaf/

## What is in it

- **Leaf stages**: five drawn stages (tip, opening, full expansion, hardening, mature flush). Tapping a picture opens "what to do now" and the next stage to watch for.
- **My orchard**: flush journal with a "look again by" date for each flush, observations entered with tappable stage buttons, JSON backup export/import. Records stay in the browser on that phone.
- **Flowering**: a quick check (newest leaves, new shoots, last 2 weeks' weather, flower buds) that gives a verdict, what to do now, a look-again date and the reason with sources. It does not prescribe water stress or chemicals.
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

4. Kozai N et al. (2024). Effects of paclobutrazol application and soil mulching on flower induction and physiological conditions in durian trees. *JARQ* 58(2): 121–128. https://doi.org/10.6090/jarq.58.121
5. Eguchi A, Hassan N, Numata S (2025). Dry spells trigger durian flowering in aseasonal tropics. *Int J Biometeorol* 69(2): 403–409. https://doi.org/10.1007/s00484-024-02819-x
6. Love K, Gasik L, Paull RE (2019). Durian for Hawai‘i. UH CTAHR F_N-53. https://www3.ctahr.hawaii.edu/oc/freepubs/pdf/F_N-53.pdf
7. Plant Health Clinic, Kasetsart University, Kamphaeng Saen. Answer on the KU Thai Farmer service: a flush is fully mature at about 45–60 days old. https://thaifarmer.lib.ku.ac.th/question/6260bc986ba4095e4179cff7

Stage cards show how long each stage lasts and the day from stage 1. Sourced: full expansion lasts about 2 weeks [1]; mature leaves live about 100–133 days [1]; flush hard by about day 42 [3]; fully mature about day 45–60 [7]. Estimates (dashed amber, marked as estimates) are bounds built from [1] and [3]: tip and opening together under about 4 weeks; leaves open before about day 28; full expansion about day 14–42; hardening up to about 4 weeks.

The flowering check only says when to watch; it does not prescribe flower-induction treatments.
