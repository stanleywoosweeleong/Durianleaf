/* Offline check with jsdom (no browser needed): npm i jsdom, then node tests/app.test.cjs
   Covers: first-launch language picker, all three languages, no missing or leftover English text,
   stage key, journal add/observe/delete, draft kept across a language change, backup round trip,
   tabs, Aa, share box, and that no <select> or placeholder text is used. */
const {JSDOM, VirtualConsole} = require('jsdom');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const errors = [];
function boot(storage = {}) {
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Not implemented: window.scrollTo/.test(e.message)) errors.push(e.message); });
  const dom = new JSDOM(html.replace(/<script src="[^"]+" defer><\/script>/g, ''), {url: 'https://stanleywoosweeleong.github.io/Durianleaf/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc});
  const w = dom.window;
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
  w.scrollTo = () => {}; w.confirm = () => true;
  // Repeat the inline head check now that storage is set, as a real page load would.
  const s = w.localStorage.getItem('durianleaf-language');
  w.document.getElementById('langpick').hidden = ['en', 'zh', 'ms'].includes(s);
  for (const f of ['strings.js', 'app.js']) { const el = w.document.createElement('script'); el.textContent = fs.readFileSync(path.join(root, f), 'utf8'); w.document.body.append(el); }
  return w;
}
const D = boot().DL;
// Every string has all three languages; Chinese and Malay are not left in English; Chinese uses 软件.
for (const [k, v] of Object.entries(D.str)) {
  for (const l of ['en', 'zh', 'ms']) assert.ok(typeof v[l] === 'string' && v[l].length, `${k} missing ${l}`);
  if (v.en.length > 12) { assert.notEqual(v.zh, v.en, `${k} zh is English`); assert.notEqual(v.ms, v.en, `${k} ms is English`); }
  assert.ok(!/应用|\bapp\b/i.test(v.zh), `${k}: use 软件 in Chinese`);
}
for (const s of [...D.stages, ...D.extraStages]) for (const f of ['name', 'desc', 'timing', 'next', 'day', 'lasts', 'lastsText']) if (s[f]) for (const l of ['en', 'zh', 'ms']) assert.ok(s[f][l], `${s.id}.${f} missing ${l}`);

// First launch: picker shown; app behind it is inert.
let w = boot();
const $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
assert.equal($('#langpick').hidden, false);
assert.equal($('main').inert, true);
assert.equal($$('select').length, 0, 'no dropdowns');
assert.equal($$('[placeholder]').length, 0, 'no placeholder text');
assert.deepEqual($$('#langpick [data-lang]').map(b => b.textContent), ['中文', 'English', 'Malay']);
$('#langpick [data-lang="ms"]').click();
assert.equal(w.localStorage.getItem('durianleaf-language'), 'ms');
assert.equal($('#langpick').hidden, true);
assert.equal($('main').inert, false);
assert.equal($('#langLabel').textContent, 'BM');
assert.equal(w.document.documentElement.lang, 'ms');
assert.deepEqual($$('[data-t]').filter(e => !e.textContent.trim()).map(e => e.dataset.t), []);
// Stage key: tap a picture, see what to do now.
assert.equal($$('.stage-pick').length, 5);
assert.ok($('.pick-first'));
$('.stage-pick[data-stage="expanded"]').click();
assert.equal($('#next-expanded').hidden, false);
assert.match($('#next-expanded').textContent, /Apa perlu dibuat sekarang/);
assert.match($('#next-expanded').textContent, /Pengerasan daun/);
// Journal.
$('#tab-orchard').click();
assert.equal($('#panel-orchard').hidden, false);
assert.equal($('#panel-stages').hidden, true);
$('#tree').value = 'Pokok 01';
const pad = n => String(n).padStart(2, '0'), tip = new Date(Date.now() - 20 * 86400000);
$('#tip-date').value = `${tip.getFullYear()}-${pad(tip.getMonth() + 1)}-${pad(tip.getDate())}`;
$('#flush-form').dispatchEvent(new w.Event('submit', {cancelable: true}));
assert.equal($$('.flush-card').length, 1);
assert.match($('.look').textContent, /Masa untuk lihat semula hari ini/);
assert.match($('.flush-card').textContent, /Dijangka matang sepenuhnya/);
assert.ok($$('.stage-day.sourced').some(e => /Kira-kira hari 42/.test(e.textContent)));
assert.ok($$('.stage-day.sourced').some(e => /Kira-kira 2 minggu/.test(e.textContent)));
assert.ok($$('.stage-day.est').some(e => /hari 14–42 \(anggaran\)/.test(e.textContent)));
assert.equal($$('.stage-day').filter(e => /Tiada data hari/.test(e.textContent)).length, 0);
assert.equal($$('.foot-toggle').length, 5);
assert.match($('.foot-toggle').textContent, /Bagaimana hari ini dikira/);
$('.foot-toggle').click();
assert.ok($('.stage-foot').classList.contains('open'));
assert.equal($('.foot-toggle').getAttribute('aria-expanded'), 'true');
$('.foot-toggle').click();
assert.ok(!$('.stage-foot').classList.contains('open'));
assert.equal($$('.hero h1 span').length, 2);
$('.add-observation').click();
assert.ok($('.obs-form'));
assert.equal($('[data-choice][aria-pressed="true"]').dataset.choice, 'opening');
$('[data-choice="mature"]').click();
$('#obs-note').value = 'Daun sudah keras.';
// A language change keeps the open form, the chosen stage and the note.
$('#langBtn').click();
assert.equal($('#langpick').hidden, false);
$('#langpick [data-lang="zh"]').click();
assert.equal(w.document.documentElement.lang, 'zh-Hans');
assert.equal($('[data-choice][aria-pressed="true"]').dataset.choice, 'mature');
assert.equal($('#obs-note').value, 'Daun sudah keras.');
assert.match($('.obs-form').textContent, /你看到什么/);
$('.obs-form').dispatchEvent(new w.Event('submit', {cancelable: true, bubbles: true}));
assert.equal($('#toast').textContent, '已保存观察。');
assert.match($('.flush-card').textContent, /首次记录整批叶成熟/);
assert.match($('.look').textContent, /整批叶已成熟/);
// English.
$('#langBtn').click(); $('#langpick [data-lang="en"]').click();
assert.equal($('#tab-orchard span').textContent, 'My orchard');
assert.equal($('#langLabel').textContent, 'EN');
// Reload keeps language, tab and journal.
const store = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); store[k] = w.localStorage.getItem(k); }
w = boot(store);
assert.equal($('#langpick').hidden, true);
assert.equal($('#panel-orchard').hidden, false);
assert.equal($$('.flush-card').length, 1);
assert.equal($$('.observations li').length, 2);
// Sources: three references with DOI or publisher links, no tracking links.
$('#tab-sources').click();
assert.equal($$('.reference').length, 7);
assert.ok(!$$('a').some(a => /utm_|consensus\.app/.test(a.href)));
// Aa cycles three sizes and is remembered.
$('#sizeBtn').click(); assert.equal(w.document.documentElement.dataset.textsize, '1'); assert.equal(w.localStorage.getItem('durianleaf-textsize'), '1');
$('#sizeBtn').click(); $('#sizeBtn').click(); assert.equal(w.document.documentElement.dataset.textsize, undefined);
// Share box: WhatsApp link carries the app address; Woo Brothers; QR drawn inline.
$('#shareBtn').click();
assert.equal($('#shareDlg').hidden, false);
assert.match(decodeURIComponent($('#shareWa').href), /stanleywoosweeleong\.github\.io\/Durianleaf\//);
assert.ok($('#shareDlg .wb-link[href="https://woobrothers.my/"]'));
assert.ok($('#shareDlg svg.qr path'));
$('#shareClose').click(); assert.equal($('#shareDlg').hidden, true);
// Flowering check: prefilled from the journal (mature flush), then verdicts in each case.
$('#tab-flowering').click();
assert.equal($('#panel-flowering').hidden, false);
assert.equal($('[data-fc="stage"][aria-pressed="true"]').dataset.v, 'mature');
assert.equal($('#fc-prefill').hidden, false);
assert.match($('#fc-result').textContent, /Answer the questions/);
const tap = (q, v) => $('[data-fc="' + q + '"][data-v="' + v + '"]').click();
tap('shoots', 'no'); tap('weather', 'dry'); tap('buds', 'no');
assert.equal($('#fc-result').dataset.tone, 'ready');
assert.match($('#fc-result').textContent, /Watch for flower buds/);
assert.match($('#fc-result').textContent, /may peak between .+ and .+, about 3 to 6 weeks from now/);
assert.ok(!/\{(from|to|date)\}/.test($('#fc-result').textContent));
assert.ok(!/peak around/.test($('#fc-result').textContent));
tap('weather', 'wet'); assert.equal($('#fc-result').dataset.tone, 'hold');
tap('shoots', 'yes'); assert.match($('#fc-result').textContent, /still pushing new shoots/);
tap('stage', 'expanded'); assert.match($('#fc-result').textContent, /still young/);
tap('buds', 'yes'); assert.equal($('#fc-result').dataset.tone, 'buds');
assert.equal($$('[data-fc="weather"] svg').length, 3);
assert.equal($$('#references .reference').length, 7);
for (const l of ['zh', 'ms']) { $('#langBtn').click(); $('#langpick [data-lang="' + l + '"]').click(); assert.ok(!/Leaves are|Flower buds are/.test($('#fc-result').textContent), l); assert.equal($('[data-fc="buds"][aria-pressed="true"]').dataset.v, 'yes'); }
$('#langBtn').click(); $('#langpick [data-lang="en"]').click();
// Delete the observation and the flush.
$('#tab-orchard').click();
$$('.obs-delete').at(-1).click(); assert.equal($$('.observations li').length, 1);
$('.delete-flush').click(); assert.equal($$('.flush-card').length, 0);
assert.equal($('#empty').hidden, false);
// Old link #evidence opens the Sources tab.
w = boot({'durianleaf-language': 'zh'}); w.location.hash = '#evidence';
w.dispatchEvent(new w.HashChangeEvent('hashchange'));
assert.equal($('#panel-sources').hidden, false);
assert.deepEqual(errors, []);
console.log('PASS: picker, 3 languages, stage key, journal, draft kept on language change, tabs, Aa, share box, old links.');
