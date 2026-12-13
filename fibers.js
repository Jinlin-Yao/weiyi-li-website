// An abstract fiber bundle, drawn locally. No external assets or 3D library.
(() => {
  const host = document.querySelector('.sculpture');
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const button = host.querySelector('button');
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
  function paint() {
    const width = Math.min(1920, Math.round(canvas.clientWidth * Math.max(2,devicePixelRatio)));
    if (!width || size === width) return;
    seed = 67;
    size = width;
    canvas.width = width;
    canvas.height = width * .8;
    ctx.scale(width/680,width/680);
    ctx.lineCap = 'round';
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
})();
