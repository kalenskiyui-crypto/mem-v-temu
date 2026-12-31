/* Samsung Internet в тёмной теме перекрашивает обычные цвета и затемняет картинки, запретить это нельзя (проверено на телефоне).
   Поэтому там коробки рисует paint(), картинки идут через canvas, а цвет букв зашит в шрифт (sm.css собирает samsung.py) */
if(document.documentElement.classList.contains('sm')){
CSS.paintWorklet.addModule(URL.createObjectURL(new Blob([`
const SD=['top','right','bottom','left'],CR=['top-left','top-right','bottom-right','bottom-left'],O=24;
registerPaint('bx',class{static get inputProperties(){return['--bc','--bs',...SD.flatMap(s=>['width','color','style'].map(k=>'border-'+s+'-'+k)),...CR.map(c=>'border-'+c+'-radius')]}
paint(c,z,p){const g=k=>String(p.get(k)||''),w=z.width-2*O,h=z.height-2*O;if(w<=0||h<=0)return;c.translate(O,O);
 const len=v=>v.endsWith('%')?parseFloat(v)/100*Math.min(w,h):v.endsWith('cqw')?parseFloat(v)*w/90:parseFloat(v)||0;
 let R=CR.map(k=>len(g('border-'+k+'-radius').split(' ')[0]));const f=Math.min(1,w/((R[0]+R[1])||1),w/((R[2]+R[3])||1),h/((R[0]+R[3])||1),h/((R[1]+R[2])||1));R=R.map(r=>r*f);
 const rr=(x,y,a,b,r)=>c.roundRect(x,y,Math.max(0,a),Math.max(0,b),r.map(q=>Math.max(0,q))),path=(d=0,x=0,y=0)=>rr(x-d,y-d,w+2*d,h+2*d,R.map(r=>r?r+d:0));
 const st=SD.map(s=>g('border-'+s+'-style')),W=SD.map((s,i)=>st[i]==='none'?0:parseFloat(g('border-'+s+'-width'))||0),C=SD.map(s=>g('border-'+s+'-color')),bs=g('--bs').trim();
 const S=(bs&&bs!=='none'?bs.split(/,(?![^(]*\\))/):[]).map(t=>{const col=(t.match(/#[0-9a-f]+|rgba?\\([^)]*\\)/i)||['#000'])[0],n=t.replace(col,'').replace('inset','').trim().split(/\\s+/).map(len);return{i:t.includes('inset'),col,x:n[0]||0,y:n[1]||0,b:n[2]||0,s:n[3]||0}});
 const inner=()=>rr(W[3],W[0],w-W[1]-W[3],h-W[0]-W[2],[R[0]-Math.max(W[3],W[0]),R[1]-Math.max(W[1],W[0]),R[2]-Math.max(W[1],W[2]),R[3]-Math.max(W[3],W[2])]);
 const out=S.filter(s=>!s.i).reverse();if(out.length){c.save();c.beginPath();c.rect(-O,-O,w+2*O,h+2*O);path();c.clip('evenodd');for(const s of out){const N=s.b?9:1;c.fillStyle=s.col;c.globalAlpha=1/N;for(let k=0;k<N;k++){c.beginPath();path(s.s+(N>1?s.b*(.5-k/(N-1)):0),s.x,s.y);c.fill()}c.globalAlpha=1}c.restore()}
 c.fillStyle=g('--bc');c.beginPath();path();c.fill();
 for(const s of S.filter(s=>s.i).reverse()){c.save();c.beginPath();inner();c.clip();const N=s.b?7:1;c.fillStyle=s.col;c.globalAlpha=1/N;for(let k=0;k<N;k++){const q=s.s+(N>1?s.b*(k/(N-1)-.5):0);c.beginPath();c.rect(-60,-60,w+120,h+120);rr(W[3]+s.x+q,W[0]+s.y+q,w-W[1]-W[3]-2*q,h-W[0]-W[2]-2*q,R.map(r=>r-W[0]-q));c.fill('evenodd')}c.restore()}
 if(W.some(x=>x)){if(st[0]==='dashed'){c.strokeStyle=C[0];c.lineWidth=W[0];c.setLineDash([W[0]*3,W[0]*2.4]);c.beginPath();rr(W[0]/2,W[0]/2,w-W[0],h-W[0],R.map(r=>r-W[0]/2));c.stroke()}
  else if(new Set(C.filter((_,i)=>W[i])).size<2){c.fillStyle=C[W.findIndex(x=>x)];c.beginPath();path();inner();c.fill('evenodd')}
  else[[0,0,w,W[0]],[w-W[1],0,W[1],h],[0,h-W[2],w,W[2]],[0,0,W[3],h]].forEach((q,i)=>{c.fillStyle=C[i];c.fillRect(...q)})}}});
registerPaint('rays',class{static get inputProperties(){return['--rc','--rw','--rg']}paint(c,z,p){const x=z.width/2,y=z.height/2,r=Math.hypot(x,y),a=Math.PI/180,w=+p.get('--rw')*a,g=+p.get('--rg')*a;c.fillStyle=String(p.get('--rc'));c.beginPath();for(let t=-Math.PI/2;t<Math.PI*1.5-.01;t+=g){c.moveTo(x,y);c.lineTo(x+r*Math.cos(t),y+r*Math.sin(t));c.lineTo(x+r*Math.cos(t+w),y+r*Math.sin(t+w));c.closePath()}c.fill()}});`],{type:'text/javascript'})));
document.addEventListener('click',e=>{const t=e.target.closest('button.tile');if(t)location.hash=t.getAttribute('href')});
/* фильтры: ровная обводка букв и перекраска значков в точный цвет */
{const mt=(h,a)=>[1,3,5].map(i=>'0 0 0 0 '+(parseInt(h.slice(i,i+2),16)/255).toFixed(4)).join(' ')+' '+a,ol=(id,r,h)=>`<filter id="${id}" x="-15%" y="-40%" width="130%" height="180%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${r*.62}"/><feColorMatrix values="${mt(h,`0 0 0 ${14} ${-14*.055+.5-.5}`)}" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,fl=(id,h)=>`<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix values="${mt(h,'0 0 0 1 0')}"/></filter>`,d=document.createElement('div');
 d.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${ol('sm45',4.5,'#2B1D2E')+ol('sm3',2.8,'#2B1D2E')+ol('sm25',2.5,'#2B1D2E')+ol('smg25',2.5,'#23401a')+fl('smi','#2B1D2E')+fl('smy','#FFD84D')}</svg>`;document.body.append(d)}
const smI={},smLoad=(u,f)=>{let i=smI[u];if(!i){i=smI[u]=new Image();i.src=u}i.complete&&i.naturalWidth?f(i):i.addEventListener('load',()=>f(i),{once:true})},smUrl=s=>(s.match(/url\("?([^")]+)"?\)/)||[])[1];
const smCv=c=>{const e=document.createElement('canvas');e.className='smc '+c;e.setAttribute('aria-hidden','true');return e};
/* одна клетка из листа картинок */
const smCell=e=>{if(e._sm)return;const s=getComputedStyle(e),u=smUrl(s.backgroundImage);if(!u)return;e._sm=1;const[sx,sy]=s.backgroundSize.split(' ').map(x=>parseFloat(x)/100),[px,py]=s.backgroundPosition.split(' ').map(x=>parseFloat(x)/100),c=smCv(''),pos=s.position;c.style.imageRendering=s.imageRendering;e.style.backgroundImage='none';if(pos==='static')e.style.position='relative';e.prepend(c);
 smLoad(u,i=>{const w=i.naturalWidth/sx,h=i.naturalHeight/sy;c.width=Math.round(w);c.height=Math.round(h);c.getContext('2d').drawImage(i,px*(i.naturalWidth-w),py*(i.naturalHeight-h),w,h,0,0,c.width,c.height)})};
/* трава и дерево: плитка от середины, как в обычных стилях */
const smTile=(c,u,tw,th)=>smLoad(u,i=>{const d=Math.min(2,devicePixelRatio),go=()=>{const w=c.offsetWidth,h=c.offsetHeight;if(!w||!h)return;c.width=w*d;c.height=h*d;const H=th||tw*i.naturalHeight/i.naturalWidth,x=c.getContext('2d');x.scale(d,d);for(let a=(w-tw)/2-Math.ceil((w-tw)/2/tw)*tw;a<w;a+=tw)for(let b=(h-H)/2-Math.ceil((h-H)/2/H)*H;b<h;b+=H)x.drawImage(i,a,b,tw,H)};go();new ResizeObserver(go).observe(c)});
{const g=document.createElement('canvas');g.id='smg';g.setAttribute('aria-hidden','true');const u=smUrl(getComputedStyle(document.body).backgroundImage);document.body.prepend(g);smTile(g,u,640)}
const smWood=()=>document.querySelectorAll('.top,.dock,#rdock,#rtray').forEach(e=>{if(e.querySelector(':scope>.smw'))return;const c=smCv('smw');e.prepend(c);if(getComputedStyle(e).position==='static'){const f=()=>{c.style.cssText=`left:${e.offsetLeft}px;top:${e.offsetTop}px;width:${e.offsetWidth}px;height:${e.offsetHeight}px;right:auto;bottom:auto`};f();new ResizeObserver(f).observe(e);addEventListener('resize',f)}smTile(c,SMW,1000,300)});
/* картинка-мем: рисуем её на холсте с теми же стилями */
const smPic=i=>{if(i._sm)return;i._sm=1;const go=()=>{if(!i.naturalWidth||!i.isConnected)return;const c=i._c||(i._c=document.createElement('canvas'));c.className='smm '+i.className;c.style.cssText=i.style.cssText;c.style.display='';const k=Math.min(1,520/i.naturalWidth);c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);if(!c.isConnected)i.after(c);i.style.display='none'};i.addEventListener('load',()=>setTimeout(go,0));if(i.complete)setTimeout(go,0)};
const smGo=r=>{if(r.nodeType!==1)return;const q=s=>[...(r.matches(s)?[r]:[]),...r.querySelectorAll(s)];q('.av i,.rsp,.rit,.elf,.wf i').forEach(smCell);q('.art img').forEach(smPic)};
new MutationObserver(l=>{for(const m of l)m.addedNodes.forEach(smGo);smWood()}).observe(document.body,{childList:true,subtree:true});smGo(document.body);smWood();
}
