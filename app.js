'use strict';
/* Durian Leaf: stage key, orchard journal, tabs, language, text size, share box and updates.
   Storage keys are unchanged from earlier versions, so existing journals and language choices carry over. */
(() => {
const D = window.DL;
const $ = s => document.querySelector(s);
const KEY = 'durianleaf-journal-v1', LANG_KEY = 'durianleaf-language', SIZE_KEY = 'durianleaf-textsize', TAB_KEY = 'durianleaf-tab';
const APP_URL = 'https://stanleywoosweeleong.github.io/Durianleaf/';
const LABELS = {zh:'中文', en:'EN', ms:'BM'};
const stages = D.stages, allStages = [...D.stages, ...D.extraStages];
const TABS = ['stages','orchard','flowering','sources'];
const OLD_HASH = {overview:'stages', journal:'orchard', flowering:'flowering', evidence:'sources'};

let lang = 'zh';
try { const s = localStorage.getItem(LANG_KEY); if (['en','zh','ms'].includes(s)) lang = s; } catch {}
const tx = key => { const e = D.str[key]; return e ? (e[lang] ?? e.en) : key; };
const fill = (key, vars) => tx(key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
const pick = obj => obj[lang] ?? obj.en;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2,'0');
function localDate(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function isDate(v) { if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false; const d = new Date(v+'T00:00:00Z'); return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === v; }
function addDays(v, n) { const d = new Date(v+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function daysSince(v, end = localDate()) { return Math.floor((Date.parse(end+'T00:00:00Z') - Date.parse(v+'T00:00:00Z')) / 86400000); }
function showDate(v) {
 const locale = lang === 'zh' ? 'zh-CN' : lang === 'ms' ? 'ms-MY' : 'en-GB';
 try { return new Intl.DateTimeFormat(locale, {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'}).format(new Date(v+'T00:00:00Z')); } catch { return v; }
}

/* ---------- storage ---------- */
function validRecords(v) {
 const today = localDate();
 return Array.isArray(v) && v.length <= 500 && v.every(r => r && typeof r.id === 'string' && r.id.length <= 100 && typeof r.name === 'string' && r.name.trim().length > 0 && r.name.length <= 80 && typeof r.location === 'string' && r.location.length <= 100 && isDate(r.tipDate) && r.tipDate <= today && Array.isArray(r.observations) && r.observations.length <= 2000 && r.observations.every(o => o && typeof o.id === 'string' && o.id.length <= 100 && isDate(o.date) && o.date >= r.tipDate && o.date <= today && allStages.some(s => s.id === o.stage) && typeof o.note === 'string' && o.note.length <= 1000)) && new Set(v.map(r => r.id)).size === v.length;
}
let journals = [], loadFailed = false;
try { const raw = localStorage.getItem(KEY); if (raw) { const p = JSON.parse(raw); if (!validRecords(p)) throw Error(); journals = p; } } catch { loadFailed = true; }
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('visible'); clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('visible'), 5000); }
function persist(next) {
 try { localStorage.setItem(KEY, JSON.stringify(next)); journals = next; renderJournal(); return true; }
 catch { toast(tx('couldNotSave')); return false; }
}

/* ---------- illustrations: a durian shoot at each stage ---------- */
// One long, pointed durian leaf; x,y = leaf base, ang = direction in degrees (0 = right, 90 = hanging down).
function leaf(x, y, len, ang, w, fill, vein) {
 const L = len, W = w;
 const body = `M0 0C${L*.2} ${-W*1.2} ${L*.6} ${-W*1.1} ${L*.86} ${-W*.3}Q${L*.94} ${-W*.08} ${L} 0Q${L*.94} ${W*.08} ${L*.86} ${W*.3}C${L*.6} ${W*1.1} ${L*.2} ${W*1.2} 0 0Z`;
 const veins = L < 20 ? '' : [.25,.42,.59,.74].map(f => `M${L*f} 0L${L*(f+.1)} ${-W*.75}M${L*f} 0L${L*(f+.1)} ${W*.75}`).join('');
 return `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="${body}" fill="${fill}"/><path d="M0 0L${L*.96} 0${veins}" stroke="${vein}" stroke-width=".9" fill="none" stroke-linecap="round"/></g>`;
}
function stageArt(id) {
 // Older wood and one mature leaf from the previous flush, the same in every picture, for comparison.
 let art = '<path d="M8 114C32 98 52 82 66 60" stroke="#7b5b3c" stroke-width="5" fill="none" stroke-linecap="round"/>' + leaf(30, 99, 44, 12, 6.5, '#2f5b3a', '#6f9a63');
 const shoot = (x, y, w) => `<path d="M66 60L${x} ${y}" stroke="#86643f" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 if (id === 'tip') art += '<path d="M65 61C66 48 72 36 80 28C80 40 75 52 68 62Z" fill="#b98b4f" stroke="#8a6436" stroke-width="1"/><path d="M67 59C70 49 74 40 79 31" stroke="#e7c992" stroke-width="1.1" fill="none"/>';
 if (id === 'opening') art += shoot(78, 40, 3) + leaf(72,50,19,-5,4.4,'#cfa95f','#9a7742') + leaf(75,45,17,-125,4,'#c69e57','#9a7742') + leaf(78,40,16,-62,3.8,'#d4b26c','#9a7742');
 if (id === 'expanded') art += shoot(88, 28, 3.4) + leaf(71,52,40,118,5.6,'#c3d685','#8fa85c') + leaf(78,42,40,88,5.6,'#bfd47f','#8fa85c') + leaf(85,33,38,58,5.4,'#c8da8a','#8fa85c') + '<path d="M88 28 91 20" stroke="#c9a45c" stroke-width="2.5" stroke-linecap="round"/>';
 if (id === 'hardened') art += shoot(88, 28, 3.6) + leaf(71,52,42,40,6,'#6f9a55','#aac88f') + leaf(78,42,42,138,6,'#77a05b','#aac88f') + leaf(85,33,40,25,5.8,'#6a9551','#aac88f') + '<path d="M88 28 90 20" stroke="#9c7a48" stroke-width="2.5" stroke-linecap="round"/>';
 if (id === 'mature') art += shoot(88, 28, 4) + leaf(71,52,44,14,6.4,'#2f5b3a','#6f9a63') + leaf(78,42,42,172,6.2,'#34613f','#6f9a63') + leaf(85,33,40,-8,6,'#2c5637','#6f9a63') + '<path d="M87 29C86 24 88 19 90 16C92 20 91 25 89 29Z" fill="#7b5b3c"/>';
 return `<svg class="stage-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><rect width="120" height="120" rx="14" fill="#f3efe1"/>${art}</svg>`;
}

/* ---------- static text ---------- */
function applyText() {
 document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
 document.querySelectorAll('[data-t]').forEach(el => { el.innerHTML = tx(el.dataset.t); });
 document.querySelectorAll('[data-aria]').forEach(el => { const v = tx(el.dataset.aria); el.setAttribute('aria-label', v); el.title = v; });
 $('#langLabel').textContent = LABELS[lang];
 { const u = document.getElementById('updateToast'); if (u) u.textContent = tx('updateReady'); }
 document.title = tx('docTitle');
 showSize();
}

/* ---------- Leaf stages tab ---------- */
let chosenStage = null;
/* A day box: label, value and the estimate tag in separate spans, so phones can lay them out as a small card. */
function dayBox(kind, label, text) {
 const m = /^(.*?)(\s*[（(][^（()）]*[)）])$/.exec(text), value = m ? m[1] : text, tag = m ? m[2] : '';
 return `<span class="stage-day${kind ? ' ' + kind : ''}"><span class="sd-in"><span class="sd-label">${tx(label)}<span class="sd-colon">${tx('colon')}</span></span><span class="sd-value">${esc(value)}</span>${tag ? `<span class="sd-tag">${esc(tag).replace(/([（(])(.*)([)）])/, '<span class="sd-p">$1</span>$2<span class="sd-p">$3</span>')}</span>` : ''}</span></span>`;
}
const openFoot = new Set();
function renderStages() {
 $('#stage-cards').innerHTML = stages.map((s, i) => {
  const open = chosenStage === s.id, nxt = stages[i+1];
  return `<div class="stage-card${s.measured ? ' measured' : ''}${open ? ' chosen' : ''}"><button type="button" class="stage-pick" data-stage="${s.id}" aria-expanded="${open}" aria-controls="next-${s.id}">${stageArt(s.id)}<span class="stage-text"><span class="stage-num">${i+1}</span><span class="stage-name">${esc(pick(s.name))}</span><span class="stage-days">${dayBox(s.lastsEst ? 'est' : 'sourced', 'lastsLabel', pick(s.lasts))}${dayBox(s.dayEst ? 'est' : s.measured || s.id === 'tip' ? 'sourced' : '', 'dayCount', pick(s.day))}</span><span class="stage-desc">${esc(pick(s.desc))}</span></span></button>`
   + `<div class="stage-next" id="next-${s.id}"${open ? '' : ' hidden'}><b>${tx('doNow')}</b><p>${esc(pick(s.next))}</p>${nxt ? `<p class="next-stage">${tx('nextStage')}<strong>${esc(pick(nxt.name))}</strong></p>` : ''}</div>`
   + `<div class="stage-foot${openFoot.has(s.id) ? ' open' : ''}"><button type="button" class="foot-toggle" data-foot="${s.id}" aria-expanded="${openFoot.has(s.id)}">${tx('whyDays')}</button><p class="timing"><b>${tx('lastsLabel')}${tx('colon')}</b>${esc(pick(s.lastsText))}</p><p class="timing"><b>${tx('dayCount')}${tx('colon')}</b>${esc(pick(s.timing))}</p></div></div>`;
 }).join('') + (chosenStage ? '' : `<p class="pick-first">${tx('pickFirst')}</p>`);
}
$('#stage-cards').addEventListener('click', e => {
 const f = e.target.closest('.foot-toggle');
 if (f) { const id = f.dataset.foot; if (openFoot.has(id)) openFoot.delete(id); else openFoot.add(id); const box = f.parentElement; box.classList.toggle('open', openFoot.has(id)); f.setAttribute('aria-expanded', String(openFoot.has(id))); return; }
 const b = e.target.closest('.stage-pick'); if (!b) return;
 chosenStage = chosenStage === b.dataset.stage ? null : b.dataset.stage;
 renderStages();
 const again = $(`.stage-pick[data-stage="${b.dataset.stage}"]`); if (again) again.focus({preventScroll:true});
});

/* ---------- Flowering tab: a quick check with a verdict ---------- */
const fc = {stage:null, shoots:null, weather:null, buds:null};
let fcFrom = '';
const WX = {
 dry:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="#f2b632"/><g stroke="#e0941c" stroke-width="3" stroke-linecap="round"><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M10.5 37.5l4.2-4.2M33.3 14.7l4.2-4.2"/></g></svg>',
 some:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="16" r="7" fill="#f2b632"/><path d="M14 33a8 8 0 0 1 2-15.6A10 10 0 0 1 35 19a7 7 0 0 1 0 14z" fill="#9fb0b8"/><path d="M20 38l-2 5M30 38l-2 5" stroke="#3b78b8" stroke-width="3" stroke-linecap="round"/></svg>',
 wet:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 28a9 9 0 0 1 2.5-17.6A11 11 0 0 1 36 13a8 8 0 0 1 0 15z" fill="#7f8f99"/><path d="M15 33l-3 7M24 33l-3 7M33 33l-3 7M19 41l-2 4M28 41l-2 4" stroke="#2f6fb3" stroke-width="3" stroke-linecap="round"/></svg>'
};
function prefillFlower() {
 if (fc.stage) return;
 const withObs = journals.filter(r => r.observations.length);
 if (!withObs.length) return;
 const last = r => r.observations.reduce((m, o) => o.date > m ? o.date : m, r.tipDate);
 const r = withObs.reduce((a, b) => last(b) > last(a) ? b : a);
 const idx = Math.max(0, ...r.observations.map(o => stages.findIndex(s => s.id === o.stage)));
 fc.stage = stages[idx].id;
 if (r.observations.some(o => ['flower-buds','flowering'].includes(o.stage))) fc.buds = 'yes';
 fcFrom = r.name;
}
function fcGroup(q, title, opts) {
 return `<span class="field-title" id="fcq-${q}">${tx(title)}</span><div class="choices${q === 'stage' ? ' fc-stages' : q === 'weather' ? ' fc-weather' : ''}" role="group" aria-labelledby="fcq-${q}">`
  + opts.map(o => `<button type="button" class="choice" data-fc="${q}" data-v="${o.v}" aria-pressed="${fc[q] === o.v}">${o.art || ''}<span>${o.label}</span></button>`).join('') + '</div>';
}
function renderFlowerCheck() {
 prefillFlower();
 const pre = $('#fc-prefill');
 pre.hidden = !fcFrom; if (fcFrom) pre.textContent = fill('fromJournal', {name: fcFrom});
 $('#fc-questions').innerHTML =
  fcGroup('stage', 'q1', stages.map(s => ({v:s.id, label:esc(pick(s.name)), art:stageArt(s.id)}))) +
  fcGroup('shoots', 'q2', [{v:'yes', label:tx('yesSome')}, {v:'no', label:tx('no')}]) +
  fcGroup('weather', 'q3', [{v:'dry', label:tx('dry'), art:WX.dry}, {v:'some', label:tx('someRain'), art:WX.some}, {v:'wet', label:tx('wet'), art:WX.wet}]) +
  fcGroup('buds', 'q4', [{v:'yes', label:tx('yes')}, {v:'no', label:tx('no')}]);
 renderVerdict();
}
function flowerVerdict() {
 const today = localDate();
 if (fc.buds === 'yes') return {tone:'buds', title:'vBuds', act:tx('vBudsDo'), why:tx('vBudsWhy')};
 if (!fc.stage || !fc.shoots || !fc.weather || !fc.buds) return null;
 const idx = stages.findIndex(s => s.id === fc.stage);
 const later = showDate(addDays(today, 4));
 if (idx < 3) return {tone:'wait', title:'vYoung', act:fill('vYoungDo', {date: later}), why:tx('whyLeaves')};
 if (fc.shoots === 'yes') return {tone:'wait', title:'vShoots', act:fill('vShootsDo', {date: later}), why:tx('whyLeaves')};
 if (fc.weather === 'dry') return {tone:'ready', title:'vReady', act:fill('vReadyDo', {from: showDate(addDays(today, 21)), to: showDate(addDays(today, 42))}), why:tx('vReadyWhy')};
 return {tone:'hold', title:'vWait', act:tx('vWaitDo'), why:tx('vWaitWhy')};
}
function renderVerdict() {
 const v = flowerVerdict(), box = $('#fc-result');
 if (!v) { box.dataset.tone = 'none'; box.innerHTML = `<p class="fc-pending">${tx('fcPending')}</p>`; return; }
 box.dataset.tone = v.tone;
 box.innerHTML = `<p class="verdict-label">${tx('verdict')}</p><h3 class="verdict-title">${tx(v.title)}</h3><div class="verdict-part"><b>${tx('doNowLabel')}</b><p>${v.act}</p></div><div class="verdict-part"><b>${tx('whyLabel')}</b><p>${v.why}</p></div>`;
}
$('#fc-questions').addEventListener('click', e => {
 const b = e.target.closest('[data-fc]'); if (!b) return;
 const had = !!flowerVerdict();
 fc[b.dataset.fc] = b.dataset.v;
 document.querySelectorAll(`[data-fc="${b.dataset.fc}"]`).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
 renderVerdict();
 // The first verdict appears below the questions: bring it into view.
 if (!had && flowerVerdict()) { const box = $('#fc-result'); if (box.scrollIntoView) box.scrollIntoView({behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'}); }
});

/* ---------- Sources tab ---------- */
document.addEventListener('click', e => {
 const t = e.target.closest('.ref-toggle'); if (!t) return;
 const art = t.closest('.reference'), on = !art.classList.contains('open');
 art.classList.toggle('open', on); t.setAttribute('aria-expanded', String(on));
});
function renderReferences() {
 const ref = (n, url, title, cite, a, b) => `<article class="reference panel"><span class="ref-number">[${n}]</span><div><h3 translate="no">${title}</h3><p class="cite">${cite}</p><button type="button" class="ref-toggle" aria-expanded="false">${tx('refMore')}</button><div class="ref-body"><p>${tx(a)}</p><p>${tx(b)}</p><a class="ref-link" href="${url}" target="_blank" rel="noopener noreferrer">${tx('readPaper')} ↗</a></div></div></article>`;
 $('#references').innerHTML =
  ref(1, 'https://doi.org/10.1007/BF02344241', 'Morphological and phenological characteristics of leaf development of <i>Durio zibethinus</i> Murray (Bombacaceae)', 'Ogawa, K.; Furukawa, A.; Hagihara, A.; Abdullah, A. M.; Awang, M. (1995). <em>Journal of Plant Research</em> 108: 511–515.', 'refFindings1', 'refLimits1') +
  ref(2, 'https://doi.org/10.1093/aob/mcj023', 'Leaf Life Span Plasticity in Tropical Seedlings Grown under Contrasting Light Regimes', 'Vincent, G. (2006). <em>Annals of Botany</em> 97(2): 245–255.', 'refFindings2', 'refLimits2') +
  ref(3, 'https://www.jstage.jst.go.jp/article/jjshs1/80/3/80_3_365/_pdf/-char/en#page=2', 'The Effect of Shading and Leaf Flushing on the Ripening Pattern of Durians', `Siriphanich, J.; Pakcharoen, A.; Mohpraman, K.; Tisarum, R. (2011). <em>J. Japan. Soc. Hort. Sci.</em> 80: 365–371. ${tx('refMethods3')}`, 'refFindings3', 'refLimits3') +
  ref(4, 'https://doi.org/10.6090/jarq.58.121', 'Effects of Paclobutrazol Application and Soil Mulching on Flower Induction and Physiological Conditions in Durian Trees (<i>Durio zibethinus</i> Murr.)', 'Kozai, N.; Higuchi, H.; Ogata, T.; Kondo, T.; Ugawa, S.; Yonemoto, Y. (2024). <em>JARQ</em> 58(2): 121–128.', 'refFindings4', 'refLimits4') +
  ref(5, 'https://doi.org/10.1007/s00484-024-02819-x', 'Dry spells trigger durian flowering in aseasonal tropics', 'Eguchi, A.; Hassan, N.; Numata, S. (2025). <em>International Journal of Biometeorology</em> 69(2): 403–409.', 'refFindings5', 'refLimits5') +
  ref(6, 'https://www3.ctahr.hawaii.edu/oc/freepubs/pdf/F_N-53.pdf', 'Durian for Hawai‘i', 'Love, K.; Gasik, L.; Paull, R. E. (2019). University of Hawai‘i at Mānoa, CTAHR, Fruit, Nut, and Beverage Crops F_N-53, p. 12.', 'refFindings6', 'refLimits6') +
  ref(7, 'https://thaifarmer.lib.ku.ac.th/question/6260bc986ba4095e4179cff7', 'Grower question: durian leaves dropping after harvest, how to get new shoots (answer in Thai)', 'Plant Health Clinic, Kasetsart University, Kamphaeng Saen campus. Answer on the KU Thai Farmer question service.', 'refFindings7', 'refLimits7');
}

/* ---------- My orchard tab ---------- */
const stageName = id => { const s = allStages.find(s => s.id === id); return s ? pick(s.name) : id; };
let openForm = null; // id of the flush whose observation form is open
let draft = {stage:'opening', date:'', note:''};

function nextLook(r) {
 const obs = [...r.observations].sort((a,b) => a.date.localeCompare(b.date));
 const latest = obs.at(-1);
 if (obs.some(o => ['flower-buds','flowering','fruit-set'].includes(o.stage))) return '';
 const idx = Math.max(0, ...obs.map(o => stages.findIndex(s => s.id === o.stage)));
 if (idx >= stages.length-1) return `<p class="look look-done">${tx('lookMature')}</p>`;
 const due = addDays(latest ? latest.date : r.tipDate, 4), next = pick(stages[idx+1].name);
 return due <= localDate()
  ? `<p class="look look-due">${fill('lookToday', {next:esc(next)})}</p>`
  : `<p class="look">${fill('lookBy', {date:showDate(due), next:esc(next)})}</p>`;
}
function obsForm(r) {
 const choices = allStages.map(s => `<button type="button" class="choice" data-choice="${s.id}" aria-pressed="${draft.stage === s.id}">${esc(pick(s.name))}</button>`).join('');
 return `<form class="obs-form" data-record="${esc(r.id)}" novalidate><h4>${tx('addObservation')}</h4><label for="obs-date">${tx('date')}</label><input type="date" id="obs-date" required min="${r.tipDate}" max="${localDate()}" value="${esc(draft.date)}"><span class="field-title" id="obs-stage-title">${tx('whatSee')}</span><div class="choices" role="group" aria-labelledby="obs-stage-title">${choices}</div><label for="obs-note">${tx('noteLabel')}</label><textarea id="obs-note" rows="3" maxlength="1000">${esc(draft.note)}</textarea><div class="form-actions"><button type="submit" class="primary">${tx('saveObservation')}</button><button type="button" class="btn-sec obs-cancel">${tx('cancel')}</button></div></form>`;
}
function renderJournal() {
 $('#empty').hidden = journals.length > 0;
 $('#flush-list').innerHTML = journals.map(r => {
  const obs = [...r.observations].sort((a,b) => a.date.localeCompare(b.date));
  const latest = obs.at(-1);
  const mature = obs.find(o => o.stage === 'mature');
  const interval = mature ? daysSince(r.tipDate, mature.date) : null;
  return `<article class="flush-card panel"><div class="flush-top"><div><h3>${esc(r.name)}</h3><p class="flush-meta">${showDate(r.tipDate)}${r.location ? ' · ' + esc(r.location) : ''}</p></div><span class="age">${daysSince(r.tipDate)}<small>${tx('days')}</small></span></div>`
   + `<p class="flush-status">${tx('lastRecorded')}<strong>${esc(stageName(latest?.stage || 'tip'))}</strong></p>${nextLook(r)}`
   + (interval === null ? '' : `<p class="help">${fill('matureInterval', {n:interval})}</p>`)
   + (mature || obs.some(o => ['flower-buds','flowering','fruit-set'].includes(o.stage)) ? '' : `<p class="help">${fill('matureWindow', {a: showDate(addDays(r.tipDate, 45)), b: showDate(addDays(r.tipDate, 60))})}</p>`)
   + `<ul class="observations">${obs.map(o => `<li><time datetime="${o.date}">${showDate(o.date)}</time><div><strong>${esc(stageName(o.stage))}</strong>${o.note ? '<p>' + esc(o.note) + '</p>' : ''}</div><button type="button" class="delete obs-delete" data-record="${esc(r.id)}" data-obs="${esc(o.id)}" aria-label="${tx('deleteObs')}" title="${tx('deleteObs')}">×</button></li>`).join('')}</ul>`
   + (openForm === r.id ? obsForm(r) : `<div class="flush-actions"><button type="button" class="primary add-observation" data-id="${esc(r.id)}">+ ${tx('addObservation')}</button><button type="button" class="delete-flush" data-id="${esc(r.id)}">${tx('deleteFlush')}</button></div>`)
   + `</article>`;
 }).join('');
}
function readDraft() {
 if (!$('.obs-form')) return;
 draft.date = $('#obs-date').value; draft.note = $('#obs-note').value;
}
$('#flush-list').addEventListener('click', e => {
 const add = e.target.closest('.add-observation'), del = e.target.closest('.delete-flush'), obsDel = e.target.closest('.obs-delete'), choice = e.target.closest('[data-choice]'), cancel = e.target.closest('.obs-cancel');
 if (add) {
  openForm = add.dataset.id;
  const r = journals.find(r => r.id === openForm);
  const idx = Math.max(0, ...r.observations.map(o => stages.findIndex(s => s.id === o.stage)));
  draft = {stage: stages[Math.min(idx+1, stages.length-1)].id, date: localDate(), note: ''};
  renderJournal(); const d = $('#obs-date'); if (d) d.focus();
 }
 if (choice) { readDraft(); draft.stage = choice.dataset.choice; document.querySelectorAll('.obs-form [data-choice]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.choice === draft.stage))); }
 if (cancel) { openForm = null; renderJournal(); }
 if (del && confirm(tx('confirmDeleteFlush'))) { if (openForm === del.dataset.id) openForm = null; persist(journals.filter(r => r.id !== del.dataset.id)); }
 if (obsDel && confirm(tx('confirmDeleteObs'))) { readDraft(); persist(journals.map(r => r.id === obsDel.dataset.record ? {...r, observations: r.observations.filter(o => o.id !== obsDel.dataset.obs)} : r)); }
});
$('#flush-list').addEventListener('submit', e => {
 e.preventDefault();
 const f = e.target.closest('.obs-form'); if (!f) return;
 readDraft();
 const r = journals.find(r => r.id === f.dataset.record); if (!r) return;
 if (!isDate(draft.date) || draft.date < r.tipDate || draft.date > localDate()) { toast(tx('badObsDate')); return; }
 if (r.observations.length >= 2000) { toast(tx('obsFull')); return; }
 const o = {id: uid(), date: draft.date, stage: draft.stage, note: draft.note.trim()};
 openForm = null;
 if (persist(journals.map(x => x.id === r.id ? {...x, observations: [...x.observations, o]} : x))) toast(tx('obsSaved'));
 else { openForm = r.id; renderJournal(); }
});
$('#tip-date').value = localDate(); $('#tip-date').max = localDate();
$('#flush-form').addEventListener('submit', e => {
 e.preventDefault();
 const name = $('#tree').value.trim(), tipDate = $('#tip-date').value;
 if (!name || !isDate(tipDate) || tipDate > localDate()) { toast(tx('badTip')); return; }
 if (journals.length >= 500) { toast(tx('journalFull')); return; }
 const r = {id: uid(), name, tipDate, location: $('#location').value.trim(), observations: [{id: uid(), date: tipDate, stage: 'tip', note: ''}]};
 if (persist([r, ...journals])) { $('#tree').value = ''; $('#location').value = ''; toast(tx('flushAdded')); }
});
$('#export').addEventListener('click', () => {
 const blob = new Blob([JSON.stringify({app:'Durian Leaf', version:1, exportedAt:new Date().toISOString(), journals}, null, 2)], {type:'application/json'});
 const url = URL.createObjectURL(blob), a = document.createElement('a');
 a.href = url; a.download = `durianleaf-${localDate()}.json`; document.body.append(a); a.click(); a.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('#import').addEventListener('change', async e => {
 const file = e.target.files[0]; if (!file) return;
 try {
  if (file.size > 5_000_000) throw Error();
  const data = JSON.parse(await file.text());
  if (data.app !== 'Durian Leaf' || data.version !== 1 || !validRecords(data.journals)) throw Error();
  const existing = new Set(journals.map(r => r.id));
  const fresh = data.journals.filter(r => !existing.has(r.id));
  const next = [...fresh, ...journals];
  if (!validRecords(next)) throw Error();
  if (persist(next)) toast(fill('imported', {n: fresh.length}));
 } catch { toast(tx('badBackup')); } finally { e.target.value = ''; }
});

/* ---------- tabs ---------- */
const tabButtons = [...document.querySelectorAll('.tabbar [data-tab]')];
const panels = [...document.querySelectorAll('main [data-tab]')];
const tabFrom = v => { v = String(v || '').replace(/^#/, ''); v = OLD_HASH[v] || v; return TABS.includes(v) ? v : null; };
let currentTab = null;
function showTab(tab, {push = false} = {}) {
 tab = tabFrom(tab) || 'stages';
 panels.forEach(p => { p.hidden = p.dataset.tab !== tab; });
 tabButtons.forEach(b => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; b.classList.toggle('active', on); });
 try { localStorage.setItem(TAB_KEY, tab); } catch {}
 if (push && location.hash !== '#' + tab) history.pushState({tab}, '', '#' + tab);
 if (currentTab && currentTab !== tab) window.scrollTo(0, 0);
 currentTab = tab;
 if (tab === 'flowering' && !fc.stage) renderFlowerCheck();
}
tabButtons.forEach((b, i) => {
 b.addEventListener('click', () => showTab(b.dataset.tab, {push: true}));
 b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const n = tabButtons[(i + d + tabButtons.length) % tabButtons.length]; n.focus(); showTab(n.dataset.tab, {push: true}); });
});
window.addEventListener('popstate', () => showTab(tabFrom(location.hash) || 'stages'));
window.addEventListener('hashchange', () => { const t = tabFrom(location.hash); if (t && t !== currentTab) showTab(t); });

/* ---------- language: full-screen picker on first launch and from the header button ---------- */
function render() { readDraft(); applyText(); renderStages(); renderReferences(); renderJournal(); renderFlowerCheck(); }
const langpick = $('#langpick');
const behind = () => document.querySelectorAll('body>header,body>nav,body>main,body>footer');
function showPicker(on) {
 langpick.hidden = !on;
 document.documentElement.classList.toggle('picking', on);
 behind().forEach(n => { n.inert = on; });
 if (on) setTimeout(() => (langpick.querySelector(`[data-lang="${lang}"]`) || langpick).focus(), 30);
}
langpick.addEventListener('click', e => {
 const b = e.target.closest('[data-lang]'); if (!b) return;
 lang = b.dataset.lang;
 try { localStorage.setItem(LANG_KEY, lang); } catch {}
 render(); showPicker(false); window.scrollTo(0, 0);
});
$('#langBtn').addEventListener('click', () => showPicker(true));
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || langpick.hidden) return; let saved = null; try { saved = localStorage.getItem(LANG_KEY); } catch {} if (saved) showPicker(false); });

/* ---------- Aa text size (three steps, remembered) ---------- */
function showSize() {
 const z = Number(document.documentElement.dataset.textsize || 0), b = $('#sizeBtn');
 b.setAttribute('aria-label', tx('size' + z)); b.title = tx('size' + z); b.dataset.level = String(z);
}
$('#sizeBtn').addEventListener('click', () => {
 const z = (Number(document.documentElement.dataset.textsize || 0) + 1) % 3;
 if (z) document.documentElement.dataset.textsize = String(z); else delete document.documentElement.dataset.textsize;
 try { if (z) localStorage.setItem(SIZE_KEY, String(z)); else localStorage.removeItem(SIZE_KEY); } catch {}
 showSize();
});

/* ---------- share box (the QR code is drawn in index.html, so it works offline) ---------- */
const dlg = $('#shareDlg'), status = $('#shareStatus');
let back = null, installPrompt = null;
const say = (msg, err) => { status.classList.toggle('error', !!err); status.textContent = msg; };
function openShare() {
 back = document.activeElement;
 $('#shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(tx('shareMsg') + ' ' + APP_URL);
 let native = false; try { native = !!navigator.share && window.top === window; } catch {}
 $('#shareMore').hidden = !native;
 let standalone = false; try { standalone = matchMedia('(display-mode: standalone)').matches; } catch {}
 $('#install').hidden = standalone;
 say('');
 behind().forEach(n => { n.inert = true; });
 dlg.hidden = false;
 setTimeout(() => $('#shareClose').focus(), 30);
}
function closeShare() { dlg.hidden = true; behind().forEach(n => { n.inert = false; }); if (back && back.focus) back.focus(); }
$('#shareBtn').addEventListener('click', openShare);
$('#shareClose').addEventListener('click', closeShare);
dlg.addEventListener('click', e => { if (e.target === dlg) closeShare(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.hidden) closeShare(); });
$('#shareCopy').addEventListener('click', () => {
 const el = $('#shareUrl');
 const fallback = () => { el.focus(); const r = document.createRange(); r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); let ok = false; try { ok = document.execCommand('copy'); } catch {} say(ok ? tx('copied') : tx('copyFail'), !ok); };
 try { navigator.clipboard.writeText(APP_URL).then(() => say(tx('copied')), fallback); } catch { fallback(); }
});
$('#shareMore').addEventListener('click', () => { navigator.share({title: tx('appName'), text: tx('shareMsg'), url: APP_URL}).catch(() => {}); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
$('#install').addEventListener('click', async () => {
 if (installPrompt) { await installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; }
 else say(tx('installHelp'));
});
window.addEventListener('appinstalled', () => { $('#install').hidden = true; });

/* ---------- start ---------- */
let savedTab = null; try { savedTab = localStorage.getItem(TAB_KEY); } catch {}
const startTab = tabFrom(location.hash) || tabFrom(savedTab) || 'stages';
if (location.hash && location.hash !== '#' + startTab && tabFrom(location.hash)) history.replaceState(null, '', '#' + startTab);
render();
showTab(startTab);
if (!langpick.hidden) showPicker(true);
if (loadFailed) toast(tx('loadFailed'));

/* ---------- updates: fresh files on every open, then a one-tap reload ---------- */
if ('serviceWorker' in navigator) {
 const hadController = !!navigator.serviceWorker.controller;
 navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(r => r.update()).catch(() => { if (!navigator.serviceWorker.controller) toast(tx('offlineSetup')); });
 navigator.serviceWorker.addEventListener('controllerchange', () => {
  if (!hadController || $('#updateToast')) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'updateToast'; b.className = 'update-toast'; b.textContent = tx('updateReady');
  b.addEventListener('click', () => location.reload()); document.body.append(b);
 });
}
window.durianLeaf = {render, showTab, get lang() { return lang; }};
})();
