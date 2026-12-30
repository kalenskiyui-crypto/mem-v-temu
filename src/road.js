/* ---------- «Злой эльф»: добрые ведут дорогу к золоту, злые тайно мешают ---------- */
/* поле 5 на 7, снизу старт, сверху три сундука; стороны света: 0 вверх, 1 вправо, 2 вниз, 3 влево */
const RW=5,RH=7,RS=2,RG=[30,32,34];
const RT={ns:[1,0,1,0,1],ew:[0,1,0,1,1],ne:[1,1,0,0,1],nw:[1,0,0,1,1],nes:[1,1,1,0,1],new:[1,1,0,1,1],x:[1,1,1,1,1],
 dns:[1,0,1,0,0],dew:[0,1,0,1,0],dne:[1,1,0,0,0],dnw:[1,0,0,1,0],dnes:[1,1,1,0,0],dnew:[1,1,0,1,0],dx:[1,1,1,1,0]};
/* состав колоды как в «Лиходій Лакі» и «Саботёре»: 40 карт дорог (9 из них тупики) и 27 карт действий */
const RPOOL={ns:4,ew:3,ne:4,nw:5,nes:5,new:5,x:5,dns:1,dew:1,dne:1,dnw:1,dnes:1,dnew:1,dx:3,lock:9,key:9,burn:3,eye:6};
const REVIL=n=>n<5?1:n<7?2:n<10?3:n<12?4:5;
/* размер колоды подобран на ботах (size.js), чтобы добрые и злые выигрывали примерно поровну; на руках 6, 5 или 4 карты */
const RSIZE=n=>({3:52,4:47,5:78,6:62,7:95,8:73,9:67,10:82,11:78,12:94})[n]||67,RHAND=n=>n<6?6:n<8?5:4;
const rPath=t=>t in RT;
/* f: сколько раз карту повернули на четверть по часовой */
const rEd=(t,f)=>{const a=RT[t],k=(f|0)&3;return[0,1,2,3].map(d=>a[(d-k+4)&3])};
/* разные на вид повороты карты: у прямой их два, у крестовины один */
const rRots=t=>{const u=new Set();return[0,1,2,3].filter(f=>{const k=rEd(t,f).join();return!u.has(k)&&u.add(k)})};
const rNb=(c,d)=>{const x=c%RW,y=c/RW|0;return d===0?(y<RH-1?c+RW:-1):d===1?(x<RW-1?c+1:-1):d===2?(y>0?c-RW:-1):x>0?c-1:-1};
const rGoal=c=>RG.indexOf(c);
/* между сундуками строить нельзя, а сам сундук всегда тупик: к каждому дорога подходит только снизу */
const rGap=c=>c>=RW*(RH-1)&&rGoal(c)<0;
/* куда уже дошла дорога от старта; cells: {клетка:{t,f}}, open: какие сундуки уже открыты и пусты */
function rReach(cells,open){const seen=new Set([RS]),q=[RS],hit=new Set();while(q.length){const c=q.pop(),k=cells[c],e=c===RS?[1,1,1,1]:rEd(k.t,k.f);
  if(k&&!RT[k.t][4])continue;for(let d=0;d<4;d++){if(!e[d])continue;const n=rNb(c,d);if(n<0||seen.has(n))continue;const gi=rGoal(n);if(gi>=0){hit.add(gi);continue}
   const m=cells[n];if(m&&rEd(m.t,m.f)[(d+2)%4]){seen.add(n);q.push(n)}}}
 return{seen,hit}}
/* правило из книжки «Лиходій Лакі», стр. 8: карта продолжает дорогу от домика, и все её края сходятся с соседями: дорога к дороге, трава к траве.
   Карты у нас квадратные, поэтому крутить их можно на все четыре стороны */
function rFits(cells,open,seen,t,f,c){if(cells[c]||c===RS||rGoal(c)>=0||rGap(c))return 0;const e=rEd(t,f);let link=0;for(let d=0;d<4;d++){const n=rNb(c,d);if(n<0||rGoal(n)>=0)continue;const m=cells[n];
  if(n!==RS&&!m)continue;const o=n===RS?1:rEd(m.t,m.f)[(d+2)%4];if(o!==e[d])return 0;if(o&&seen.has(n)&&(n===RS||RT[m.t][4]))link=1}return link}
const rSpots=(cells,open,t)=>{const{seen}=rReach(cells,open),r=[],F=rRots(t);for(let c=0;c<RW*RH;c++)for(const f of F){if(rFits(cells,open,seen,t,f,c))r.push({c,f})}return r};
/* сколько карт примерно осталось до сундуков want */
function rDist(cells,open,want){const{seen,hit}=rReach(cells,open);if(want.some(g=>hit.has(g)))return 0;const D=new Map(),q=[];for(const c of seen){const k=cells[c],e=c===RS?[1,1,1,1]:rEd(k.t,k.f);if(k&&!RT[k.t][4])continue;for(let d=0;d<4;d++){const n=rNb(c,d);if(e[d]&&n>=0&&!cells[n]&&n!==RS&&rGoal(n)<0&&!rGap(n)&&!D.has(n)){D.set(n,1);q.push(n)}}}
 for(let i=0;i<q.length;i++){const c=q[i],v=D.get(c);for(let d=0;d<4;d++){const n=rNb(c,d);if(n<0)continue;const g=rGoal(n);if(g>=0){if(want.includes(g))return v;continue}if(!cells[n]&&n!==RS&&!rGap(n)&&!D.has(n)){D.set(n,v+1);q.push(n)}}}return 30}
const ROAD={
 rOpen(){return this.s.r.goals.map(g=>g.o&&!g.g)},
 rStart(){const s=this.s,ids=shuf(s.players.map(p=>p.id)),n=ids.length,bad=new Set(ids.slice(0,REVIL(n))),gold=rnd(3);if(s.ph!=='roadend')s.players.forEach(p=>p.score=0);
  let pool=[];const size=RSIZE(n);while(pool.length<size)pool=pool.concat(shuf(Object.entries(RPOOL).flatMap(([t,k])=>Array(k).fill(t))));let uid=0;
  const r=s.r={cells:{},goals:[0,1,2].map(i=>({o:false,g:i===gold})),deck:pool.slice(0,size).map(t=>({i:++uid,t})),ps:{},ord:s.players.map(p=>p.id),turn:0,no:0,log:[],win:'',sus:{},n};
  for(const id of r.ord)r.ps[id]={bad:bad.has(id),hand:r.deck.splice(-RHAND(n)),lock:false,know:{}};
  s.ph='road';s.plays=[];s.judge=0;r.turn=r.ord[rnd(n)];this.rClock(4)},
 rClock(x=0){const s=this.s,l=s.rlim??40;s.r.dl=Date.now()+((l||15)+x)*1000+400;s.r.no++;s.r.lim=l},
 rLog(o){const l=this.s.r.log;l.push({...o,n:(l.at(-1)?.n||0)+1});if(l.length>5)l.shift()},
 rNext(){const s=this.s,r=s.r,i=r.ord.indexOf(r.turn),n=r.ord.length;for(let k=1;k<=n;k++){const id=r.ord[(i+k)%n];if(r.ps[id].hand.length){r.turn=id;return this.rClock()}}this.rEnd('bad')},
 rEnd(w){const s=this.s,r=s.r;r.win=w;r.goals.forEach(g=>g.o=true);s.ph='roadend';for(const p of s.players){const q=r.ps[p.id];if(q&&q.bad===(w==='bad'))p.score++}},
 rView(p){const s=this.s,r=s.r,q=r.ps[p.id],end=s.ph==='roadend';return{turn:r.turn,no:r.no,deck:r.deck.length,lim:r.lim,left:end||!r.lim?0:Math.max(0,r.dl-Date.now()),cells:r.cells,goals:r.goals.map((g,i)=>({o:g.o,g:g.o||(q&&i in q.know)?g.g:null})),
  bad:q?q.bad:null,hand:q?q.hand:[],lock:!!(q&&q.lock),evil:Object.values(r.ps).filter(x=>x.bad).length,ps:Object.fromEntries(r.ord.map(id=>[id,{n:r.ps[id].hand.length,lock:r.ps[id].lock,bad:end?r.ps[id].bad:undefined}])),log:r.log,win:r.win}},
 /* ход игрока */
 rAct(p,a){const s=this.s,r=s.r,q=r.ps[p.id];if(!['put','burn','lock','key','eye','toss'].includes(a.k))return false;if(!q||r.turn!==p.id||a.no!==r.no)return true;const h=q.hand.find(x=>x.i===a.i);if(!h)return true;
  const open=this.rOpen(),L=o=>this.rLog({by:p.id,...o}),sus=(id,v)=>r.sus[id]=(r.sus[id]||0)+v,want=[0,1,2].filter(g=>!r.goals[g].o);
  if(a.k==='toss')L({k:'toss'});
  else if(a.k==='put'){if(!rPath(h.t)||q.lock)return true;const{seen}=rReach(r.cells,open),f=(a.f|0)&3;if(!Number.isInteger(a.c)||a.c<0||a.c>=RW*RH||!rFits(r.cells,open,seen,h.t,f,a.c))return true;const d0=rDist(r.cells,open,want);r.cells[a.c]={t:h.t,f,by:p.id};const d1=rDist(r.cells,open,want);
   if(!RT[h.t][4])sus(p.id,d1>d0?4:2);else if(d1>d0)sus(p.id,2);else if(d1<d0)sus(p.id,-1);L({k:'put',c:a.c})}
  else if(a.k==='burn'){const x=r.cells[a.c];if(h.t!=='burn'||!x)return true;const d0=rDist(r.cells,open,want);delete r.cells[a.c];const d1=rDist(r.cells,open,want);sus(p.id,d1>d0?4:-1);L({k:'burn',c:a.c})}
  else if(a.k==='lock'){const x=r.ps[a.to];if(h.t!=='lock'||!x||x.lock||a.to===p.id)return true;x.lock=true;sus(p.id,(r.sus[a.to]||0)>1?-1:2);L({k:'lock',to:a.to})}
  else if(a.k==='key'){const x=r.ps[a.to];if(h.t!=='key'||!x||!x.lock)return true;x.lock=false;L({k:'key',to:a.to})}
  else if(a.k==='eye'){if(h.t!=='eye'||!r.goals[a.g]||r.goals[a.g].o)return true;q.know[a.g]=1;L({k:'eye',g:a.g})}
  q.hand=q.hand.filter(x=>x!==h);
  for(;;){const x=[...rReach(r.cells,this.rOpen()).hit].filter(g=>!r.goals[g].o);if(!x.length)break;for(const g of x){r.goals[g].o=true;if(r.goals[g].g){this.rLog({by:p.id,k:'gold',g});this.rEnd('good');return true}this.rLog({by:p.id,k:'empty',g})}}
  if(r.deck.length)q.hand.push(r.deck.pop());
  /* колода кончилась: злые победили сразу, карты на руках не считаются */
  if(!r.deck.length){this.rEnd('bad');return true}this.rNext();return true},
 rDrop(q){const s=this.s,r=s.r;if(s.ph!=='road'||!r.ps[q.id])return;const was=r.turn===q.id;if(was)this.rNext();r.ord=r.ord.filter(x=>x!==q.id);delete r.ps[q.id];if(s.ph==='road'){const l=Object.values(r.ps);if(l.length<2||!l.some(x=>x.bad))this.rEnd('good');else if(l.every(x=>x.bad))this.rEnd('bad')}},
 rTime(){const s=this.s,r=s.r,p=s.players.find(x=>x.id===r.turn);if(!p){this.rNext();return this.bump()}if(Date.now()<r.dl+700||(!r.lim&&this.on(p)))return;const q=r.ps[p.id],h=q.hand[rnd(q.hand.length)];if(h)this.rAct(p,{k:'toss',i:h.i,no:r.no});else this.rNext();this.bump()},
 rBots(){const s=this.s,r=s.r,p=s.players.find(x=>x.id===r.turn);if(!p||!p.bot)return;const n=Date.now();if(this.rw!==r.no){this.rw=r.no;this.rt=n+2200+rnd(2600);return}if(n<this.rt)return;this.rAct(p,this.rThink(p));if(s.ph==='road'&&this.rw===r.no&&r.ps[p.id].hand.length){const h=r.ps[p.id].hand[0];this.rAct(p,{k:'toss',i:h.i,no:r.no})}this.bump()},
 /* боты: добрый идёт к золоту и лечит дорогу, злой какое-то время притворяется */
 rThink(p){const s=this.s,r=s.r,q=r.ps[p.id],open=this.rOpen(),no=r.no,H=q.hand,of=t=>H.find(h=>h.t===t),all=[0,1,2].filter(g=>!r.goals[g].o),kg=Object.keys(q.know).map(Number),gold=kg.find(g=>r.goals[g].g),want=gold!==undefined?[gold]:all.filter(g=>!kg.includes(g)),W=want.length?want:all;
  const d0=rDist(r.cells,open,W),su=id=>r.sus[id]||0,oth=r.ord.filter(id=>id!==p.id),mv=[];
  if(!q.lock)for(const h of H)if(rPath(h.t))for(const x of rSpots(r.cells,open,h.t)){const d=rDist({...r.cells,[x.c]:{t:h.t,f:x.f}},open,W);mv.push({h,...x,d,v:RT[h.t].slice(0,4).reduce((a,b)=>a+b,0)})}
  const put=m=>({k:'put',i:m.h.i,c:m.c,f:m.f,no}),best=(l,f)=>{const m=Math.min(...l.map(f)),z=l.filter(x=>f(x)===m);return z[rnd(z.length)]},toss=()=>{const w=q.bad?h=>rPath(h.t)&&RT[h.t][4]?0:1:h=>rPath(h.t)?(RT[h.t][4]?2:0):h.t==='key'||h.t==='burn'?3:1;return{k:'toss',i:best(H,w).i,no}};
  if(q.lock&&of('key'))return{k:'key',to:p.id,i:of('key').i,no};
  if(!q.bad){
   const good=mv.filter(m=>RT[m.h.t][4]&&m.d<d0);if(good.length)return put(best(good,m=>m.d*10-m.v));
   if(of('burn')){const c=Object.keys(r.cells).map(Number).map(c=>{const x={...r.cells};delete x[c];return{c,d:rDist(x,open,W)}}).filter(x=>x.d<d0);if(c.length)return{k:'burn',c:best(c,x=>x.d).c,i:of('burn').i,no}}
   const fr=oth.filter(id=>r.ps[id].lock&&su(id)<2);if(of('key')&&fr.length)return{k:'key',to:fr[rnd(fr.length)],i:of('key').i,no};
   const ev=oth.filter(id=>!r.ps[id].lock&&su(id)>=3);if(of('lock')&&ev.length)return{k:'lock',to:best(ev,id=>-su(id)),i:of('lock').i,no};
   if(of('eye')&&gold===undefined&&W.length>1)return{k:'eye',g:W[rnd(W.length)],i:of('eye').i,no};
   const eq=mv.filter(m=>RT[m.h.t][4]&&m.d===d0);if(eq.length&&rnd(3)===0)return put(eq[rnd(eq.length)]);return toss()}
  const hot=d0<=3||r.deck.length<r.n*2,hurt=mv.filter(m=>m.d>d0);
  if(hot||rnd(100)<22){if(hurt.length)return put(best(hurt,m=>-m.d));if(of('burn')){const c=Object.keys(r.cells).map(Number).map(c=>{const x={...r.cells};delete x[c];return{c,d:rDist(x,open,W)}}).filter(x=>x.d>d0);if(c.length)return{k:'burn',c:best(c,x=>-x.d).c,i:of('burn').i,no}}
   const v=oth.filter(id=>!r.ps[id].lock);if(of('lock')&&v.length)return{k:'lock',to:v[rnd(v.length)],i:of('lock').i,no}}
  if(of('eye')&&gold===undefined&&W.length>1&&rnd(2))return{k:'eye',g:W[rnd(W.length)],i:of('eye').i,no};
  if(!hot){const m=mv.filter(m=>RT[m.h.t][4]&&m.d<=d0);if(m.length&&rnd(100)<45)return put(m[rnd(m.length)])}return toss()}
};
