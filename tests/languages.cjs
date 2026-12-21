const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');
const root=path.join(__dirname,'..');
const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'i18n-ms.js'),'utf8'),sandbox);
const dictionary=sandbox.window.durianMalay;
// Every literal translation call must have Malay text or an explicit third argument.
const explicit=new Set(['Language','Durian Leaf · Observe the flush','Methods, p. 366.']);
for(const file of ['app.js','navigation.js']){
 const source=fs.readFileSync(path.join(root,file),'utf8');
 const calls=/\b(?:t|text)\(\s*('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")\s*,/g;
 for(const m of source.matchAll(calls)){const key=vm.runInNewContext(m[1]);assert.ok(dictionary.phrases[key]||explicit.has(key),`Missing Malay phrase: ${key}`);}
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{} )});
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.APP_URL||'http://localhost:3000/Durianleaf/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
 assert.deepEqual(await page.locator('#language option').evaluateAll(es=>es.map(e=>e.value)),['en','zh','ms']);
 const missing=await page.evaluate(()=>({content:[...document.querySelectorAll('[data-t]')].map(e=>e.dataset.t).filter(k=>!window.durianMalay.content[k]),stages:allStages.flatMap(s=>[s.en,...(s.desc?[s.desc,s.timing]:[])]).filter(k=>!window.durianMalay.phrases[k])}));assert.deepEqual(missing,{content:[],stages:[]});
 await page.locator('#tree').fill('Pokok 01');await page.locator('#flush-form button').click();
 for(const [lang,heading,stageName] of [['en','My orchard journal','Tip emergence'],['zh','我的果园日志','新梢萌发'],['ms','Jurnal kebun saya','Pucuk mula kelihatan']]){
  await page.locator('#language').selectOption(lang);assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.locator('[data-t=orchard]').innerText(),heading);assert.equal(await page.locator('.observations strong').first().innerText(),stageName);
  await page.reload();assert.equal(await page.locator('#language').inputValue(),lang);assert.equal(await page.locator('.flush-card').count(),1);
  for(const width of [320,390,768,1100,1440]){await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${lang}: overflow at ${width}`);assert.ok(await page.locator('.stage-grid').evaluate(e=>e.scrollWidth<=e.clientWidth));}
 }
 await page.setViewportSize({width:390,height:844});await page.locator('.add-observation').click();await page.locator('#obs-stage').selectOption('mature');await page.locator('#obs-note').fill('Daun sudah keras.');
 // A language change must preserve draft input and the selected stage.
 await page.evaluate(()=>{const select=document.querySelector('#language');select.value='zh';select.dispatchEvent(new Event('change'));});assert.equal(await page.locator('#obs-stage').inputValue(),'mature');assert.equal(await page.locator('#obs-note').inputValue(),'Daun sudah keras.');await page.evaluate(()=>{const s=document.querySelector('#language');s.value='ms';s.dispatchEvent(new Event('change'));});
 await page.locator('#observation-form button[type=submit]').click();assert.match(await page.locator('.flush-card').innerText(),/Kelompok daun matang pertama/);assert.equal(await page.locator('#toast').innerText(),'Pemerhatian disimpan.');
 const downloaded=page.waitForEvent('download');await page.locator('#export').click();const download=await downloaded;const stream=await download.createReadStream();const parts=[];for await(const chunk of stream)parts.push(chunk);const backup=Buffer.concat(parts);
 await page.locator('#import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:backup});await page.waitForTimeout(100);assert.match(await page.locator('#toast').innerText(),/0 rekod kelompok daun baharu diimport/);assert.equal(await page.locator('.flush-card').count(),1);
 page.once('dialog',dialog=>{assert.match(dialog.message(),/^Padam pemerhatian/);dialog.dismiss();});await page.locator('.obs-delete').last().click();
 await context.setOffline(true);await page.reload();assert.equal(await page.locator('#language').inputValue(),'ms');assert.equal(await page.locator('[data-t=orchard]').innerText(),'Jurnal kebun saya');assert.equal(await page.locator('#references .reference').count(),3);
 for(const language of ['en','zh','ms']){await page.locator('#language').selectOption(language);assert.equal(await page.locator('html').getAttribute('lang'),language);}
 await page.locator('#section-picker').click();assert.equal(await page.locator('#section-dialog-title').innerText(),'Terokai Durian Leaf');await page.locator('#section-list a[href="#evidence"]').click();assert.equal(await page.locator('#section-name').innerText(),'Sumber');
 assert.deepEqual(errors,[]);console.log('PASS: Malay dictionary coverage, three languages, saved preference, preserved records/drafts, journal messages, backup, dialogs, responsive layouts, citations and offline switching.');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
