(() => {
  const html=document.documentElement;
  html.classList.add('js');
  const nav=document.querySelector('nav');
  const menu=document.querySelector('#menu');
  const language=document.querySelector('#language');
  const archive=document.querySelector('#archive');
  const links=[...nav.querySelectorAll('[href^="#"]')];
  const sections=links.map(a=>document.querySelector(a.hash));
  const isChinese=()=>html.lang==='zh-CN';
  try {if(localStorage.getItem('weiyi-lang')==='zh-CN') html.lang='zh-CN'} catch {}
  language.hidden=false;
  language.addEventListener('click',()=>{
    const target=document.elementFromPoint(innerWidth/2,Math.min(innerHeight/3,180))?.closest('article, li, .award, section');
    const awardIndex=target?.matches(".award")?[...target.closest(".honors-grid").querySelectorAll(".award")].indexOf(target):-1;
    const top=target?.getBoundingClientRect().top;
    html.lang=isChinese()?'en':'zh-CN';
    if(target) {
      const current=target.getClientRects().length?target:
        [...document.querySelectorAll('.honors-grid:not([lang="'+(isChinese()?'en':'zh-CN')+'"]) .award')][awardIndex]||sections[4];
      window.scrollBy({top:current.getBoundingClientRect().top-top,behavior:'instant'});
    }
    try {localStorage.setItem('weiyi-lang',html.lang)} catch {}
    highlight();
  });
  function toggle(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  archive.addEventListener('toggle',highlight);
  document.addEventListener('focusin',e=>{if(e.target!==menu&&!nav.contains(e.target))toggle(false)});
  menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}
  });
  function reveal(hash) {
    const el=document.getElementById(hash.slice(1));
    if(!el) return;
    const story=el.querySelector(':scope > .story');
    if(story) {
      if(archive.contains(el)) archive.open=true;
      story.open=true;
      requestAnimationFrame(()=>el.scrollIntoView({behavior:'instant'}));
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
function copyAction(button,read){
    button.hidden=false;
    const label=button.innerHTML;
    let reset;
    button.setAttribute('aria-live','polite');
    button.addEventListener('click',async()=>{
      const text=read();
      try {
        await navigator.clipboard.writeText(text);
        clearTimeout(reset);
        button.textContent=isChinese()?'已复制':'Copied';
        reset=setTimeout(()=>button.innerHTML=label,1550);
      } catch {
        window.prompt(isChinese()?'请复制以下内容':'Copy the following text',text);
      }
    });
  }
  document.querySelectorAll('[data-doi]').forEach(btn=>copyAction(btn,()=>btn.dataset.doi));
  copyAction(document.querySelector('.copy-email'),()=>document.querySelector('a[href^="mailto"]').textContent.trim());
  const dialog=document.querySelector('#citation');
  const formats=[...dialog.querySelectorAll('[data-format]')];
  const field=dialog.querySelector('pre');
  let entries={};
  function selectFormat(key){
    field.textContent=entries[key];
    formats.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.format===key)));
  }
  formats.forEach(btn=>btn.addEventListener('click',()=>selectFormat(btn.dataset.format)));
  copyAction(dialog.querySelector('.copy-citation'),()=>field.textContent);
  dialog.querySelector('[data-dismiss]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()});
  document.querySelectorAll('[data-cite]').forEach(btn=>{
    btn.hidden=false;
    const paper=btn.closest('article');
    btn.addEventListener('click',()=>{
      const {year,volume,pages}=paper.dataset;
      const title=paper.querySelector('h3 [lang=en]').textContent;
      const authors=paper.querySelector('.authors').textContent.trim();
      const journal=paper.querySelector('.venue span').textContent;
      const doi=paper.querySelector('[data-doi]').dataset.doi;
      const id=authors.split(',')[0].split(' ').pop()+year+volume;
      entries.plain=authors+'. '+title+'. '+journal+' '+volume+' ('+year+'), '+pages+'. https://doi.org/'+doi;
      entries.bib=['@article{'+id+',','  author = {'+authors.split(', ').join(' and ')+'},',
        '  title = {{'+title+'}},','  journal = {'+journal+'},','  year = {'+year+'},',
        '  volume = {'+volume+'},','  pages = {'+pages.replace('–','--')+'},','  doi = {'+doi+'}','}'].join('\n');
      selectFormat('plain');
      dialog.showModal();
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
