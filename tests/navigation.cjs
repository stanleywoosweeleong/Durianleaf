// Run with Playwright available: node tests/navigation.cjs
// Serve the workspace on port 3000 first, or set APP_URL to another served build.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const screenshotDir=process.env.SCREENSHOT_DIR;
if(screenshotDir)require('node:fs').mkdirSync(screenshotDir,{recursive:true});
const url=process.env.APP_URL||'http://localhost:3000/Durianleaf/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{} )});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(url);await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
 assert.equal(await page.locator('#section-name').innerText(),'Overview');
 assert.equal(await page.locator('#section-prev').isDisabled(),true);
 await page.locator('#section-next').click();await page.waitForTimeout(350);
 assert.equal(await page.locator('#section-name').innerText(),'Leaf journey');assert.equal(new URL(page.url()).hash,'#stages');
 // Picker follows the current section, traps focus, restores it, and supports browser Back.
 await page.locator('#section-picker').click();assert.equal(await page.locator('#section-dialog').evaluate(e=>e.open),true);
 assert.equal(await page.locator('#section-list a[aria-current]').getAttribute('href'),'#stages');
 await page.keyboard.press('Escape');await page.waitForTimeout(150);assert.equal(await page.locator('#section-dialog').evaluate(e=>e.open),false);
 assert.equal(await page.locator('#section-picker').evaluate(e=>e===document.activeElement),true);
 await page.locator('#section-picker').click();await page.goBack();await page.waitForTimeout(150);assert.equal(await page.locator('#section-dialog').evaluate(e=>e.open),false);
 await page.locator('#section-picker').click();await page.locator('#section-list a[href="#flowering"]').click();
 assert.equal(await page.locator('#section-name').innerText(),'Flowering');assert.equal(await page.locator('#section-dialog').evaluate(e=>e.open),false);
 await page.locator('#section-next').click();await page.waitForTimeout(350);
 assert.equal(await page.locator('#section-name').innerText(),'Sources');assert.equal(await page.locator('#section-next').isDisabled(),true);
 assert.equal(await page.locator('#nav-progress-fill').evaluate(e=>e.style.width),'100%');
 await page.goBack();await page.waitForTimeout(400);assert.equal(await page.locator('#section-name').innerText(),'Flowering');
 // Language switches preserve the active destination when the control is in view.
 await page.setViewportSize({width:1440,height:900});
 await page.locator('#desktop-nav a[href="#flowering"]').click();
 await page.locator('#language').selectOption('zh');assert.equal(await page.locator('#section-name').innerText(),'开花判断');
 await page.setViewportSize({width:390,height:844});
 await page.locator('#section-picker').click();assert.match(await page.locator('#section-dialog-title').innerText(),/榴莲/);
 await page.locator('#close-sections').click();await page.waitForTimeout(150);
 // Deep links work across reloads; existing journal storage is untouched.
 await page.goto(url+'#journal');await page.locator('#tree').fill('Navigation regression tree');await page.locator('#flush-form button').click();
 await page.reload();assert.equal(await page.locator('.flush-card').count(),1);assert.equal(await page.locator('#section-name').innerText(),'我的果园');
 await page.locator('#language').selectOption('en');
 for(const width of [320,390,768,1100,1440]){
  await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow at ${width}`);
  assert.equal(await page.locator('#desktop-nav').isVisible(),width>=1100);
  assert.equal(await page.locator('#section-nav').isVisible(),width<1100);
 }
 await page.locator('#desktop-nav a[href="#evidence"]').click();assert.equal(await page.locator('#desktop-nav a[aria-current]').getAttribute('href'),'#evidence');
 if(screenshotDir)await page.screenshot({path:path.join(screenshotDir,'nav-desktop.png'),fullPage:false});
 await page.setViewportSize({width:390,height:844});await page.locator('#section-picker').click();if(screenshotDir)await page.screenshot({path:path.join(screenshotDir,'nav-menu.png')});
 await page.locator('#close-sections').click();await page.waitForTimeout(150);
 // Scroll spy follows reading in either direction.
 await page.mouse.wheel(0,-100000);await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(200);assert.equal(await page.locator('#section-name').innerText(),'Overview');
 await page.mouse.wheel(0,100000);await page.waitForTimeout(250);assert.equal(await page.locator('#section-name').innerText(),'Sources');
 await context.setOffline(true);await page.reload();assert.equal(await page.locator('.flush-card').count(),1);
 await page.locator('#section-picker').click();await page.locator('#section-list a[href="#journal"]').click();assert.equal(await page.locator('#section-name').innerText(),'My orchard');
 assert.deepEqual(errors,[]);console.log('PASS: next/previous boundaries, chooser, Escape/focus, Back, deep links, language, preserved journal, responsive tabs, scroll tracking, offline navigation.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
