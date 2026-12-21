'use strict';
/* Continuous reading, with the same section controls on desktop and mobile. */
(() => {
  const sections = [
    {id:'overview',en:'Overview',zh:'概览',desc:'Start here and explore the guide',descZh:'认识应用，开始观察叶片'},
    {id:'stages',en:'Leaf journey',zh:'叶片生长',desc:'From visible tip to a mature flush',descZh:'从新梢露尖到整批叶成熟'},
    {id:'journal',en:'My orchard',zh:'我的果园',desc:'Record your flushes and observations',descZh:'记录每批新叶及实际变化'},
    {id:'flowering',en:'Flowering',zh:'开花判断',desc:'Leaf maturity and flower induction',descZh:'了解叶片成熟与催花的关系'},
    {id:'evidence',en:'Sources',zh:'研究依据',desc:'Research findings, citations and limits',descZh:'研究结果、参考来源与适用范围'}
  ];
  const byId = id => document.getElementById(id);
  const picker = byId('section-picker');
  const dialog = byId('section-dialog');
  let language = 'en';
  let current = sections[0].id;
  let target = null;
  let frame = 0;
  let settleTimer;
  let targetY = null;
  let dialogHasHistory = false;
  let returnFocus = null;
  const text = (en,zh,ms) => language === 'ms' ? (ms ?? window.durianMalay.phrases[en] ?? en) : language === 'zh' ? zh : en;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const name = section => text(section.en,section.zh);
  const exists = id => sections.some(s => s.id === id);

  function mark(id) {
    current = id;
    const index = sections.findIndex(s => s.id === id);
    const section = sections[index];
    byId('section-count').textContent = text(`Section ${index+1} of ${sections.length}`,`第 ${index+1} / ${sections.length} 节`,`Bahagian ${index+1} daripada ${sections.length}`);
    byId('section-name').textContent = name(section);
    picker.setAttribute('aria-label',text(`Choose section. Current: ${name(section)}`,`选择章节。当前：${name(section)}`,`Pilih bahagian. Semasa: ${name(section)}`));
    byId('section-prev').disabled = index === 0;
    byId('section-next').disabled = index === sections.length-1;
    byId('nav-progress-fill').style.width = `${index/(sections.length-1)*100}%`;
    document.querySelectorAll('[data-section]').forEach(el => {
      if(el.dataset.section === id) el.setAttribute('aria-current','location');
      else el.removeAttribute('aria-current');
    });
  }

  function refresh(lang) {
    language = lang;
    byId('desktop-nav').innerHTML = sections.map(s => `<a href="#${s.id}" data-section="${s.id}">${name(s)}</a>`).join('');
    byId('section-list').innerHTML = sections.map((s,i) => `<a href="#${s.id}" data-section="${s.id}"><span class="section-index">0${i+1}</span><span><b>${name(s)}</b><small>${text(s.desc,s.descZh)}</small></span><span class="section-chevron" aria-hidden="true">›</span></a>`).join('');
    byId('section-dialog-title').textContent = text('Explore Durian Leaf','探索榴莲叶片');
    byId('section-dialog-hint').textContent = text('Choose a section','选择章节');
    byId('section-prev').setAttribute('aria-label',text('Previous section','上一节'));
    byId('section-next').setAttribute('aria-label',text('Next section','下一节'));
    byId('close-sections').setAttribute('aria-label',text('Close sections','关闭章节列表'));
    [byId('desktop-nav'),byId('section-nav')].forEach(el=>el.setAttribute('aria-label',text('Sections','章节导航')));
    byId('section-list').setAttribute('aria-label',text('Choose a section','选择章节'));
    document.querySelector('.skip-link').textContent = text('Skip to content','跳到正文');
    mark(current);
  }

  function readSection() {
    const header = document.querySelector('header');
    const top = getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().bottom : 0;
    const nav = byId('section-nav');
    const bottom = getComputedStyle(nav).display === 'none' ? innerHeight : nav.getBoundingClientRect().top;
    const line = top + (bottom-top)*0.3;
    const atEnd = innerHeight+scrollY >= document.documentElement.scrollHeight-4;
    let id = sections[0].id;
    sections.forEach(section => {
      const y = byId(section.id).getBoundingClientRect().top;
      if(y<=line || (atEnd && y<bottom-60)) id=section.id;
    });
    return id;
  }

  function sync() {
    // Keep the chosen destination steady through smooth scrolling and layout changes.
    if(target) {
      if(targetY === null) {
        clearTimeout(settleTimer);
        settleTimer=setTimeout(()=>{targetY=scrollY;},180);
        return;
      }
      if(Math.abs(scrollY-targetY)<32) return;
      target=null;
    }
    mark(readSection());
  }

  function go(id,replace=false) {
    if(!exists(id)) return;
    const hash='#'+id;
    if(replace || location.hash===hash) history.replaceState(null,'',hash);
    else history.pushState(null,'',hash);
    target=id;
    targetY=null;
    mark(id);
    clearTimeout(settleTimer);
    settleTimer=setTimeout(()=>{targetY=scrollY;},300);
    byId(id).scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
    const heading=byId(id).querySelector('h1,h2');
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  }

  function hidePicker(restore=true) {
    if(dialog.open) dialog.close();
    document.body.classList.remove('section-menu-open');
    picker.setAttribute('aria-expanded','false');
    if(restore && returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
  }

  function closePicker() {
    if(dialogHasHistory){dialogHasHistory=false;history.back();}
    else hidePicker();
  }

  picker.addEventListener('click',()=>{
    if(dialog.open) return;
    returnFocus=document.activeElement;
    history.pushState({leafSectionMenu:true},'',location.href);
    dialogHasHistory=true;
    dialog.showModal();
    document.body.classList.add('section-menu-open');
    picker.setAttribute('aria-expanded','true');
    dialog.querySelector('[aria-current="location"]').focus({preventScroll:true});
  });
  byId('close-sections').addEventListener('click',closePicker);
  dialog.addEventListener('cancel',event=>{event.preventDefault();closePicker();});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closePicker();}});
  byId('section-prev').addEventListener('click',()=>{const i=sections.findIndex(s=>s.id===current);if(i>0)go(sections[i-1].id);});
  byId('section-next').addEventListener('click',()=>{const i=sections.findIndex(s=>s.id===current);if(i<sections.length-1)go(sections[i+1].id);});
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id=a.getAttribute('href').slice(1);
    if(!exists(id))return;
    event.preventDefault();
    const fromPicker=dialog.contains(a);
    if(fromPicker){dialogHasHistory=false;hidePicker(false);}
    go(id,fromPicker);
  });
  function releaseTarget(){if(target){target=null;clearTimeout(settleTimer);sync();}}
  window.addEventListener('wheel',releaseTarget,{passive:true});
  window.addEventListener('touchmove',releaseTarget,{passive:true});
  window.addEventListener('keydown',event=>{if(!dialog.open && /^(Arrow|Page|Home|End| )/.test(event.key))releaseTarget();});
  window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});},{passive:true});
  window.addEventListener('resize',()=>{if(!target)sync();});
  window.addEventListener('popstate',()=>{
    if(dialog.open){dialogHasHistory=false;hidePicker();}
    target=null;
    const id=location.hash.slice(1);
    // The browser restores scroll position; hold an explicit hash target until manual scrolling.
    if(exists(id)){target=id;targetY=null;mark(id);clearTimeout(settleTimer);settleTimer=setTimeout(()=>{targetY=scrollY;},300);}
    else setTimeout(sync,80);
  });
  window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(exists(id))mark(id);});
  new ResizeObserver(()=>{
    const header=document.querySelector('header');
    document.documentElement.style.setProperty('--nav-header-height',getComputedStyle(header).position==='sticky'?`${header.offsetHeight}px`:'0px');
  }).observe(document.querySelector('header'));
  window.leafNavigation={refresh};
  refresh(document.documentElement.lang);
  const initial=location.hash.slice(1);
  if(exists(initial)){
    mark(initial);
    window.addEventListener('load',()=>go(initial,true),{once:true});
  }else window.addEventListener('load',sync,{once:true});
})();
