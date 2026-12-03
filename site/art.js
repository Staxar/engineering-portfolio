const tau = Math.PI * 2;
const knot = t => [(1.52+.58*Math.cos(3*t))*Math.cos(2*t),(1.52+.58*Math.cos(3*t))*Math.sin(2*t),.83*Math.sin(3*t)];
const unit = v => v.map(x=>x/Math.hypot(...v));
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Cross-sections of a trefoil, painted back-to-front to preserve the over/under crossings.
const rings = Array.from({length:210}, (_,i) => {
  const t = tau*i/210, p = knot(t), next = knot(t+.0001);
  const axis = unit(next.map((v,j)=>v-p[j])), normal = unit(cross(axis,[0,0,1])), binormal = cross(axis,normal);
  return Array.from({length:32},(_,j) => p.map((v,k)=>v+.38*(Math.cos(tau*j/32)*normal[k]+Math.sin(tau*j/32)*binormal[k])));
});
function surface(ctx,w,h,angle) {
  const scale = Math.min(w*.18,h*.205);
  const projected = rings.map(points => points.map(([x,y,z]) => {
    const a=x*Math.cos(angle)-y*Math.sin(angle), b=x*Math.sin(angle)+y*Math.cos(angle);
    const vertical=.83*b-.56*z, depth=.56*b+.83*z;
    return [w/2+scale*(a*.96+vertical*.28),h/2+scale*(vertical*.96-a*.28),depth];
  }));
  const sorted = projected.map((ring,i)=>({ring,i,z:ring.reduce((s,p)=>s+p[2],0)})).sort((a,b)=>a.z-b.z);
  ctx.lineWidth=.85;
  for (const {ring,z} of sorted) {
    ctx.beginPath();
    ring.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fillStyle='#241a35';ctx.fill();
    const light=Math.min(86,Math.max(41,63+z*.44));
    ctx.strokeStyle='hsl(266 76% '+light+'%)';ctx.stroke();
  }
}
function draw(canvas, painter) {
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio,2);
  if (!w || !h) return;
  if (canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)) {
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);painter(ctx,w,h);
}
function trace(ctx,w,h) {
  for(let j=0;j<21;j++) {
    ctx.beginPath();
    for(let i=0;i<=200;i++) {
      const t=i/200, center=.46+j*.003, envelope=Math.exp(-100*(t-center)**2);
      const y=h*(.25+j*.021+envelope*.26*Math.sin(t*35+j*.13));
      i?ctx.lineTo(t*w,y):ctx.moveTo(0,y);
    }
    ctx.strokeStyle='hsl('+(265+j)+',68%,'+(60+j*.9)+'%)';ctx.stroke();
  }
}
function seeds(ctx,w,h) {
  for(let i=0;i<580;i++) {
    const t=i*2.399963, r=Math.sqrt(i/580)*h*.64;
    const x=w*.53+r*Math.cos(t),y=h*.48+r*Math.sin(t);
    ctx.beginPath();ctx.ellipse(x,y,1+r*.025,1+r*.011,t,0,tau);
    ctx.fillStyle='hsl('+(78+i%30)+' 35% '+(48+i%33)+'%)';ctx.fill();
  }
}
export function mountArt() {
  const canvas=document.querySelector('#surface'), button=document.querySelector('#motion');
  let angle=-.5, playing=false, frame, last=0;
  const render=()=>draw(canvas,(ctx,w,h)=>surface(ctx,w,h,angle));
  function tick(time) {
    if(time-last>=40){angle+=.009;render();last=time;}
    frame=requestAnimationFrame(tick);
  }
  function toggle() {
    playing=!playing;button.setAttribute('aria-pressed',String(playing));
    button.textContent=playing?'Pause motion Ⅱ':'Play motion ▷';
    if(playing) frame=requestAnimationFrame(tick);else cancelAnimationFrame(frame);
  }
  button.addEventListener('click',toggle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggle();});
  const refresh=()=>{render();draw(document.querySelector('#trace'),trace);draw(document.querySelector('#seeds'),seeds);};
  new ResizeObserver(refresh).observe(document.querySelector('.hero'));
  refresh();
}
