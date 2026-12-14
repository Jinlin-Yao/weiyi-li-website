// An abstract fiber bundle, drawn locally. No external assets or 3D library.
(() => {
  const host = document.querySelector('.sculpture');
  let canvas = host.querySelector('canvas');
  let ctx = canvas.getContext('2d');
  const button = host.querySelector('[aria-pressed]');
  if (!ctx) return;
  const {sin, cos, PI, hypot} = Math;
  const tau = 2 * PI;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let seed, size, running = !reduced.matches, visible = true;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function curve(t) {
    const a = -0.32;
    const x = sin(t) + 2 * sin(2*t);
    const y = cos(t) - 2 * cos(2*t);
    return [x*cos(a) + y*sin(a), x*sin(a) - y*cos(a), -1.12*sin(3*t)];
  }
  function frame(t) {
    const [x,y,z] = curve(t);
    const [u,v,w] = curve(t+.001);
    const d = hypot(u-x,v-y);
    const h = hypot(d,w-z);
    return {x,y,z,nx:(v-y)/d,ny:(x-u)/d, tilt:(w-z)/h, depth:d/h};
  }
  function bead(x,y,r,color,alpha=1) {
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x-.35*r,y-.48*r,0,x,y,r);
    g.addColorStop(0,'#ffffff');
    g.addColorStop(.25,'#b4efff');
    g.addColorStop(.66,color);
    g.addColorStop(.9,'#1952a5');
    g.addColorStop(1,'#d6f7ff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
// Conceptual fiber models. The view is orthographic and does not encode data.
  let scene=0;
  const titles=[...host.querySelectorAll('.scene-title a')];
  function show(n){
    scene=(n+titles.length)%titles.length;
    titles.forEach((a,i)=>a.hidden=i!==scene);
    size=0;
    paint();
    if(!reduced.matches) canvas.animate([{opacity:.24},{opacity:1}],{duration:350});
  }
  host.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>show(scene+Number(b.dataset.step))));
  let startX,startY;
  canvas.addEventListener('pointerdown',e=>{startX=e.clientX; startY=e.clientY});
  canvas.addEventListener('pointerup',e=>{
    const dx=e.clientX-startX;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.clientY-startY)) show(scene-Math.sign(dx));
  });
  function stroke(points,color,w){
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.stroke();
  }
  function strandGrid(){
    // Two undulating meshes and filaments spanning the gap between layers.
    const at=(a,b,h)=>{
      const x=335+204*a+106*b+14*sin(b*3+a*2);
      const y=231-50*a+92*b+61*sin(3.24*a+.85*b-.25)+28*cos(b*3.3-a*1.3)+h*(73+16*sin(a*4+b));
      return [x,y];
    };
    for(let k=0;k<410;k++){
      const [x,y]=at(2.36*random()-1.18,2.6*random()-1.3,1.8*random()-.9);
      const r=random();
      if(r>.94)bead(x,y,2+r*3,'#609cef',.4);
      else{ctx.fillStyle='rgba(24,98,199,'+(.12+random()*.36)+')';ctx.beginPath();ctx.arc(x,y,.5+r*1.25,0,tau);ctx.fill()}
    }
    for(let layer=0;layer<2;layer++){
      const h=layer?-.78:.78;
      if(layer)for(let k=0;k<145;k++){
        const a=random()*2-1,b=random()*2-1;
        const [x,y]=at(a,b,.78),[u,v]=at(a+random()*.12-.06,b+random()*.12-.06,-.78);
        const points=Array.from({length:34},(_,j)=>{
          const t=j/33;
          return [x+(u-x)*t+sin(t*PI)*cos(t*7+k)*11,y+(v-y)*t];
        });
        stroke(points,'rgba(22,112,211,.24)',.85);
        if(k%3===0)bead(...points[17],random()*3.9+1.5,'#209ac4',.8);
      }
      for(let i=0;i<122;i++){
        const b=i/60.5-1;
        const points=Array.from({length:161},(_,j)=>at(j/80-1,b,h));
        const grad=ctx.createLinearGradient(...points[0],...points[160]);
        const shift=.085*cos(b*1.4);
        const colors=layer?['#1848be','#076ccd','#56d9e6','#186ad4','#193ca8','#4ecce0']:['#519fe3','#154cb8','#242e87','#2d8acf','#223f9a','#137ecb'];
        colors.forEach((c,j)=>grad.addColorStop(j===0?0:j===5?1:j/5+shift,c));
        ctx.globalAlpha=i%5===0?.95:.64;
        stroke(points,grad,i%5===0?1.9:1.03);
        ctx.globalAlpha=1;
        if(i%3===0){
          const a=i/61-1;
          const cross=Array.from({length:101},(_,j)=>at(a,j/50-1,h));
          stroke(cross,layer?'#1051b482':'#0b368e7a',1.05);
        }
      }
      for(let k=0;k<152;k++){
        const a=Math.floor(random()*21)/10-1,b=Math.floor(random()*21)/10-1;
        bead(...at(a,b,h),1.7+random()**3*6.6,layer?'#0b84d4':'#2b68c0',.93)
      }
    }
  }
  function chains(){
    const links=[];
    for(let k=0;k<9;k++)for(let j=0;j<80;j++){
      const t=j/79;
      const angle=t*10+k*.72;
      const x=70+550*t+cos(angle)*33;
      const y=300-153*t+83*sin(angle)+(k-4)*17;
      const z=cos(angle);
      links.push({x,y,z,k,j});
    }
    const ordered=links.slice().sort((a,b)=>a.z-b.z);
    ordered.forEach(p=>{
      const {x,y,z,k,j}=p;
      if(j>0){
        const next=links[80*k+j-1];
        stroke([[x,y],[next.x,next.y]],k%3?'#1555ae':'#2bacc0',3+z)
      }
      bead(x,y,5.3+1.9*z,k%3?'#1752b9':'#22baca',.66+.34*z)
    })
  }

  function paint() {
    const width = Math.min(1920, Math.round(canvas.clientWidth * Math.max(2,devicePixelRatio)));
    if (!width || size === width) return;
    seed = 67;
    size = width;
    canvas.width = width;
    canvas.height = width * .8;
    ctx.scale(width/680,width/680);
    ctx.lineCap = 'round';
    if(scene===0)return strandGrid();
    if(scene===2)return chains();
    ctx.translate(48,9);ctx.scale(.87,.87);
    // Scatter a lighter halo of free particles outside the bundle.
    for(let i=0;i<540;i++) {
      const x=340+310*(random()+random()-1), y=272+254*(random()+random()-1);
      ctx.fillStyle = 'rgba(42,126,215,'+(.1+.48*random())+')';
      ctx.beginPath();
      ctx.arc(x,y,.35+random()*1.5,0,tau);
      ctx.fill();
    }
    const blocks=60, steps=6;
    const frames = Array.from({length:blocks*steps+1},(_,i)=>frame(tau*i/(blocks*steps)));
    const lines = [];
    for (let i=0;i<184;i++) {
      const a = i * 2.39996;
      const loose = i>166;
      const r = loose ? 1.08 + random()*.46 : Math.sqrt(random());
      const points = frames.map((f,k)=>{
        const t=k*tau/(blocks*steps);
        const angle=a+3*t+.32*sin(5*t+a)+.12*cos(9*t);
        const radius= r*(.54+.095*cos(3*t-1)+.045*sin(8*t+a));
        const p=cos(angle)*radius, q=sin(angle)*radius;
        return {
          x:337+85*(f.x+f.nx*p+f.ny*f.tilt*q),
          y:238+74*(f.y+f.ny*p-f.nx*f.tilt*q),
          z:f.z+q*f.depth, light:q
        };
      });
      for(let j=0;j<blocks;j++) {
        const start = j*steps;
        const mid = points[start+3];
        const tint = .5+.5*cos(a+1.1);
        const lum = 38 + 20*mid.light + 6*mid.z + tint*13;
        const hue = 226-35*tint-6*sin(j*tau/blocks);
        const color = 'hsla('+hue+',88%,'+lum+'%,'+(loose?.35:.76)+')';
        lines.push({points,start,z:mid.z,color,weight:loose?.65:(i%11===0?2.7:1.18),beaded:i%9===0});
      }
    }
    lines.sort((a,b)=>a.z-b.z);
    for(const {points,start,z,color,weight,beaded} of lines) {
      ctx.strokeStyle=color;
      ctx.lineWidth=weight;
      ctx.beginPath();
      ctx.moveTo(points[start].x,points[start].y);
      for(let k=1;k<=steps;k++) ctx.lineTo(points[start+k].x,points[start+k].y);
      ctx.stroke();
      if(beaded && random()>.45) {
        const p=points[start+3];
        bead(p.x,p.y,1.1+random()*2.6,'#40b8fa',.85);
      }
    }
    for(let i=0;i<70;i++) {
      const f=frames[Math.floor(random()*360)];
      const d=(random()>.5?1:-1)*(.52+.8*random());
      bead(337+85*(f.x+f.nx*d),238+74*(f.y+f.ny*d),1.4+random()**3*7,'#4bbbf5',.45+.55*random());
    }
  }
  function sync() {
    host.classList.toggle('paused',!running || !visible || document.hidden);
    button.setAttribute('aria-pressed',String(running));
  }
  button.addEventListener('click',()=>{running=!running;sync()});
  reduced.addEventListener('change',()=>{running=!reduced.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(host);
  let timer;
  new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(paint,160)}).observe(canvas);
  paint();
  sync();
  // Draw a static detail from each study when the research section approaches.
  const observer=new IntersectionObserver(records=>{
    records.filter(entry=>entry.isIntersecting).forEach(entry=>{
      const box=entry.target;
      observer.unobserve(box);
      const old={canvas,ctx,scene,size};
      canvas=document.createElement('canvas');
      box.append(canvas);
      ctx=canvas.getContext('2d');
      scene=Number(box.closest('article').id.slice(-1))-1;
      size=0;
      try {paint()} finally {({canvas,ctx,scene,size}=old)}
    });
  },{rootMargin:'480px'});
  document.querySelectorAll('.topic-art').forEach(box=>observer.observe(box));
})();
