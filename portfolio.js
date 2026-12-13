(() => {
  const html=document.documentElement;
  html.classList.add('js');
  const nav=document.querySelector('nav');
  const menu=document.querySelector('#menu');
  const language=document.querySelector('#language');
  const archive=document.querySelector('details');
  const links=[...nav.querySelectorAll('[href^="#"]')];
  const sections=links.map(a=>document.querySelector(a.hash));
  const isChinese=()=>html.lang==='zh-CN';
  try {if(localStorage.getItem('weiyi-lang')==='zh-CN') html.lang='zh-CN'} catch {}
  language.hidden=false;
  language.addEventListener('click',()=>{
    const target=document.elementFromPoint(innerWidth/2,Math.min(innerHeight/3,180))?.closest('article, li, .award, section');
    const top=target?.getBoundingClientRect().top;
    html.lang=isChinese()?'en':'zh-CN';
    if(target) {
      const current=target.getClientRects().length?target:sections[4];
      window.scrollBy({top:current.getBoundingClientRect().top-top,behavior:'instant'});
    }
    try {localStorage.setItem('weiyi-lang',html.lang)} catch {}
    highlight();
  });
  function toggle(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}
  });
  function reveal(hash) {
    const el=document.getElementById(hash.slice(1));
    if(el && archive.contains(el) && !archive.open) {
      archive.open=true;
      el.scrollIntoView({behavior:'instant'});
    }
  }
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>reveal(a.hash)));
  window.addEventListener('hashchange',()=>reveal(location.hash));
  reveal(location.hash);
  function highlight() {
    const active=innerHeight+scrollY>=html.scrollHeight-4?links.length-1:
      sections.findLastIndex(el=>el.getBoundingClientRect().top<=125);
    links.forEach((link,i)=>{
      if(i===active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',highlight,{passive:true});
  window.addEventListener('resize',highlight);
  highlight();
  document.querySelectorAll('[data-doi]').forEach(button=>{
    button.hidden=false;
    const label=button.innerHTML;
    let reset;
    button.setAttribute('aria-live','polite');
    button.addEventListener('click',async()=>{
      try {
        await navigator.clipboard.writeText(button.dataset.doi);
        button.textContent=isChinese()?'已复制':'Copied';
        clearTimeout(reset);
        reset=setTimeout(()=>button.innerHTML=label,1700);
      } catch {
        window.prompt(isChinese()?'请复制 DOI':'Copy DOI',button.dataset.doi);
      }
    });
  });
})();

// The record shelf follows the system motion preference independently.
(() => {
  const panel=document.querySelector('.music-invitation');
  const record=panel.querySelector('button');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let moving=!preference.matches, inView=false;
  function update(){
    record.setAttribute('aria-pressed',String(moving));
    record.innerHTML=moving?'<span lang="en">Pause record</span><span lang="zh-CN">暂停唱片</span>':
      '<span lang="en">Spin record</span><span lang="zh-CN">转动唱片</span>';
    panel.classList.toggle('record-paused',!moving||!inView||document.hidden);
  }
  record.addEventListener('click',()=>{moving=!moving;update()});
  preference.addEventListener('change',()=>{moving=!preference.matches;update()});
  document.addEventListener('visibilitychange',update);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update()}).observe(panel);
  update();
})();
