(() => {
  const $=s=>document.querySelector(s);
  const all=s=>Array.from(document.querySelectorAll(s));
  const root=document.documentElement;
  const lang=$('#lang');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function remember(key,value) {
    try {
      if(value===undefined) return localStorage.getItem(key);
      localStorage.setItem(key,value);
    }catch {}
  }
  if(remember('weiyi-lang')==='zh-CN')root.lang='zh-CN';
  lang.hidden=false;
  lang.onclick=()=>{
    const target=document.elementFromPoint(innerWidth/2,140)?.closest('.update,.card,.song,section');
    const top=target?.getBoundingClientRect().top;
    root.lang=root.lang==='en'?'zh-CN':'en';
    remember('weiyi-lang',root.lang);
    if(target)scrollBy({top:target.getBoundingClientRect().top-top,behavior:'instant'});
  };
  function swipe(el,turn) {
    let start;
    el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
    el.addEventListener('touchend',e=>{
      if(!start) return;
      const dx=e.changedTouches[0].clientX-start.clientX;
      const dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4) turn(-Math.sign(dx));
      start=null;
    });
  }
  if($('.turntable')){
    const cards=all('.card'),sleeve=$('.sleeve'),record=$('.record');
    const deck=$('.deck'),panel=$('.turntable'),motion=$('#motion');
    let index=0;
    function turn(step){
      index=(index+step+cards.length)%cards.length;
      const card=cards[index];
      const {cover,name,record:title,year,tint}=card.dataset;
      document.body.style.setProperty('--accent',tint);
      sleeve.href=record.href=card.href;
      const coverImg=sleeve.querySelector('img');
      coverImg.src='assets/'+cover+'.jpg';
      coverImg.alt=name+' · '+title;
      $('.record strong').textContent=title;
      $('.record small').textContent=name+' · '+year;
      record.title=name+' · '+title;
      $('.number').firstChild.textContent=String(index+1).padStart(2,'0')+' ';
      if(!reduced.matches) sleeve.animate([{transform:'rotate(-2deg) translateX(5%)',opacity:.4},{transform:'rotate(-6deg)',opacity:1}],{duration:350,easing:'ease-out'});
    }
    all('[data-turn]').forEach(b=>b.onclick=()=>turn(+b.dataset.turn));
    panel.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();
        turn(e.key==='ArrowLeft'?-1:1);
      }
    };
    swipe(deck,turn);
    let moving=!reduced.matches,visible=true;
    function sync(){
      motion.setAttribute('aria-pressed',String(moving));
      panel.classList.toggle('paused',!moving||!visible||document.hidden);
    }
    motion.onclick=()=>{moving=!moving;sync()};
    reduced.addEventListener('change',()=>{moving=!reduced.matches;sync()});
    new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(panel);
    document.addEventListener('visibilitychange',sync);
    sync();
    function layout(mode){
      $('.shelf').classList.toggle('list',mode==='list');
      all('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===mode)));
    }
    $('.switch').hidden=false;
    layout(remember('after-layout')||'grid');
    all('[data-layout]').forEach(b=>b.onclick=()=>{layout(b.dataset.layout);remember('after-layout',b.dataset.layout)});
  }
  const viewer=$('dialog');
  if(viewer){
    const frames=all('.frame img');
    let position=0;
    function display(i){
      position=(i+frames.length)%frames.length;
      const img=frames[position];
      $('dialog img').src=img.src;
      $('dialog img').alt=img.alt;
      $('dialog span').textContent=(position+1)+' / '+frames.length;
    }
    frames.forEach((img,i)=>img.parentElement.onclick=()=>{
      display(i);viewer.showModal();
    });
    $('[data-close]').onclick=()=>viewer.close();
    viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
    all('[data-dir]').forEach(b=>b.onclick=()=>display(position+Number(b.dataset.dir)));
    viewer.onkeydown=e=>{
      if(e.key==='ArrowRight')display(position+1);
      if(e.key==='ArrowLeft')display(position-1);
    };
    swipe(viewer,i=>display(position+i));
    const player=$('.player');
    const button=player.querySelector('button');
    button.hidden=false;
    button.onclick=()=>{
      const iframe=document.createElement('iframe');
      iframe.title='Spotify · '+$('h1').textContent;
      iframe.src='https://open.spotify.com/embed/artist/'+player.dataset.spotify+'?theme=0';
      iframe.allow='encrypted-media; fullscreen; picture-in-picture';
      iframe.height='352';
      button.replaceWith(iframe);
    };
  }
})();
