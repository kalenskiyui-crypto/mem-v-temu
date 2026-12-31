/* ---------- «Злой эльф»: рисунки и экран ---------- */
/* графика нарисована скриптом в пикселях 64 на клетку: дороги, предметы и окружение лежат лентами */
const RK=Object.keys(RT),IT={house:0,'':1,gold:2,empty:3,lock:4,key:8,burn:6,eye:7};
/* повёрнутая карта = готовая картинка с такими же выходами, новых рисунков не нужно */
const rSpr={};const rPic=(t,f)=>rSpr[t+(f&3)]||(rSpr[t+(f&3)]=(()=>{const e=rEd(t,f).join(),p=RT[t][4];for(const k of RK)for(const z of[0,2])if(RT[k]&&RT[k][4]===p&&rEd(k,z).join()===e)return[k,z];return[t,0]})());
const rTile=(t,f)=>{const[k,z]=RT[t]?rPic(t,f|0):[t,0];return`<span class="rt rsp" style="background-position:${RK.indexOf(k)/(RK.length-1)*100}% ${z?100:0}%"></span>`};
const rItem=(k,bg='')=>`<span class="rt rit" style="background-position:${IT[k]/8*100}% 0;${bg?'--bc:'+bg+';background-color:'+bg:''}"></span>`;
const RC={lock:['Сломать','#F7C6B8'],key:['Лопата','#C9E7B8'],burn:['Поджог','#FFCFA0'],eye:['Подсмотреть','#C6E4F2']};
const rIcon=t=>rItem(t,RC[t][1]);
const rName=t=>T(rPath(t)?(RT[t][4]?'Дорога':'Тупик'):RC[t][0]);
/* под открытым сундуком дорожка только с тех сторон, где она правда подходит */
const rArms=c=>{const cs=rR().cells;return[0,1,2,3].map(d=>{const n=rNb(c,d),k=n<0?null:cs[n];return k&&rEd(k.t,k.f)[(d+2)%4]?`<i class="ra${d}">${rTile('x',0)}</i>`:''}).join('')};
const R_HOUSE=rTile('new',0)+rItem('house');
const rChest=st=>rItem(st),rBig=st=>rItem(st,st==='gold'?'#FFE27A':'#A9C98F');
/* девять портретов 3x3: у каждого игрока свой эльф, 8 = половина на половину */
/* победители над окном итога: добрые хлопают и подмигивают, злые хохочут. Кадры лежат друг на друге, стили по очереди их показывают */
const rWin=good=>`<div class="wn ${good?'g':'b'}" aria-hidden="true">${[0,1,2].map(i=>`<span class="wf">${(good?[0,1,2]:[0,1]).map(j=>`<i style="background-position:${((good?0:3)+i)*20}% ${j*50}%"></i>`).join('')}</span>`).join('')}</div>`;
const rElf=(b,n=0)=>{const k=n===-1?8:(b?[0,1,2,6]:[3,4,5,7])[Math.abs(n)%4],p=v=>((v*1.03+.015)/2.09*100).toFixed(2)+'%';return `<span class="rt elf" style="background-position:${p(k%3)} ${p(k/3|0)}"></span>`};
const rCard=(art,c='')=>`<span class="rc ${c}"><span class="rca">${art}</span></span>`;

/* лопата и поджог видны всем: большая картинка появляется посреди экрана и улетает на игрока или на кусок дороги.
   Пока летит, цель показываем прежней: дорога ещё целая, лопата ещё на месте */
let rfly=null;
function rFlyGo(l,q){if(rfly)rfly.g.remove();const g=document.createElement('div'),F=rfly={l,g,k:l.k==='burn'?q.cells[l.c]:null,lock:l.to?q.ps[l.to]?.lock:0};g.className='rflyer';g.innerHTML=rItem(l.k);document.body.append(g);
 const on=()=>rfly===F&&rR()&&!$('#road').hidden,s=g.offsetWidth,cx=innerWidth/2-s/2,cy=innerHeight*.44-s/2,at=(x,y,k,a)=>`translate(${x}px,${y}px) scale(${k}) rotate(${a}deg)`,mid=at(cx,cy,1,0),fin=()=>{g.remove();if(rfly!==F)return;rfly=null;if(!rR())return;beep(l.k==='burn'?[300,180]:l.k==='lock'?[220,160]:[440,660],.09);render();const e=tgt();if(e)e.animate(l.k==='burn'?[{background:'#FF9A2E',boxShadow:'0 0 34px 16px rgba(255,140,30,.95)',offset:0},{background:'#FFD84D',boxShadow:'0 0 20px 8px rgba(255,190,60,.7)',offset:.4},{}]:[{transform:'none'},{transform:'translate(-5px,3px) rotate(-6deg)'},{transform:'translate(5px,0) rotate(5deg)'},{transform:'none'}],{duration:l.k==='burn'?700:420,easing:'ease-out'})},
 tgt=()=>l.k==='burn'?$(`[data-cell="${l.c}"]`):$(`#strip3 [data-p="${l.to}"]`);
 beep([523,392],.06);g.style.transform=mid;
 g.animate([{transform:at(cx,cy,.2,-25),opacity:0},{transform:at(cx,cy,1.12,6),opacity:1,offset:.35},{transform:mid,opacity:1,offset:.5},{transform:at(cx,cy,1.04,-3),offset:.75},{transform:mid,opacity:1}],{duration:850,easing:'ease-out'}).onfinish=()=>{const e=on()&&tgt();if(!e)return fin();
  const b=(e.querySelector('.av')||e).getBoundingClientRect(),k=Math.max(.16,b.width*1.05/s),x=b.left+b.width/2-s/2,y=b.top+b.height/2-s/2;
  g.animate([{transform:mid},{transform:at(cx-(x-cx)*.06,cy-(y-cy)*.06,1.08,-10),offset:.22},{transform:at(x,y,k,l.k==='burn'?0:360)}],{duration:calm?250:650,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'}).onfinish=fin}}

/* конец партии не сразу: 1 = медленно показываем последний ход, 2 = открываем сундуки, 3 = окно победы */
let rf=null;const rStep=()=>V.ph!=='roadend'?0:!rf?3:Date.now()<rf.a?1:Date.now()<rf.b?2:3;
let rs=null,rp=null,rno=-1,rdl=0,rseen='',rlog=0; // выбранная карта, место на поле, ход, таймер
const rR=()=>V&&V.r,rMine=()=>V.ph==='road'&&rR().turn===V.me;
const rOpenG=()=>rR().goals.map(g=>g.o&&g.g===false);
/* карту можно крутить на все четыре стороны. Если в клетке она подходит как есть, так и остаётся, иначе сама встаёт нужной стороной. rfl: поворот каждой карты */
let rfl={};const rF=h=>rfl[h.i]||0;
const rAll=h=>{const r=rR(),m=new Map();if(h&&rPath(h.t)&&!r.lock&&rMine())for(const x of rSpots(r.cells,rOpenG(),h.t))m.set(x.c,[...(m.get(x.c)||[]),x]);return m};
const rBest=(h,l)=>(l.find(x=>x.f===rF(h))||l[0]).f;
const rTurn=h=>{const F=rRots(h.t),ok=rp?(rAll(h).get(rp.c)||[]).map(x=>x.f):F,i=F.indexOf(rF(h));for(let k=1;k<=F.length;k++){const f=F[(i+k)%F.length];if(ok.includes(f)){rfl[h.i]=f;break}}if(rp)rp.f=rF(h);beep([480],.04);render()};
const RROT='<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.2-5.1M17.5 3v4.4h-4.4"/></svg>';
function rCells(){const r=rR(),h=r.hand.find(x=>x.i===rs);if(!h||!rMine())return new Map();const m=new Map();if(rPath(h.t)){for(const[c,f]of rAll(h))m.set(c,[rBest(h,f)])}else if(h.t==='burn')Object.keys(r.cells).forEach(c=>m.set(+c,[0]));else if(h.t==='eye')r.goals.forEach((g,i)=>{if(!g.o&&g.g===null)m.set(RG[i],[0])});return m}
function onRoad(old,o){const r=o.r,q=old&&old.r;rdl=r.lim&&o.ph==='road'?Date.now()+r.left:0;if(r.no!==rno||o.ph!=='road'){rno=r.no;rs=rp=null}if(o.ph!=='roadend'&&rf){rf.t.forEach(clearTimeout);rf=null}
 if(!q||old.ph==='lobby'||old.ph==='roadend'&&o.ph==='road'){rlog=0;rfl={};if(o.ph==='road')setTimeout(rRole,300);return}
 if(o.ph==='road'&&r.turn===o.me&&q.turn!==o.me)beep([523,659],.1);
 const l=r.log.at(-1);if(l&&l.n!==q.log.at(-1)?.n){if(['lock','key','burn'].includes(l.k))rFlyGo(l,q);else beep(l.k==='empty'?[330,220]:[260],.08)}
 if(old.ph==='road'&&o.ph==='roadend'){$('#pop').hidden=true;const me=r.ps[o.me],win=me&&me.bad===(r.win==='bad'),was=q.log.at(-1)?.n||0,m=r.log.filter(x=>x.n>was&&!['gold','empty'].includes(x.k)).at(-1),p1=m&&m.k==='put'?2800:m?1800:300,p2=p1+2000;
  rf={a:Date.now()+p1,b:Date.now()+p2,m,goals:q.goals,sc:Object.fromEntries(old.players.map(p=>[p.id,p.score])),t:[setTimeout(()=>{beep(r.win==='good'?[392,523,659]:[330,262],.12);render()},p1+20),setTimeout(()=>{confetti(win?260:90);cry(r.win);render()},p2+20)]};return}
 if(o.ph==='road')r.goals.forEach((g,i)=>{if(!g.o&&g.g!==null&&q.goals[i].g===null)pop(`<div class="panel rpop"><div class="big1a">${rBig(g.g?'gold':'empty')}</div><h2>${T(g.g?'Золото здесь!':'Здесь пусто, только жаба')}</h2><p class="mut">${T('Видишь это только ты. Можешь рассказать остальным, а можешь и соврать.')}</p><button class="btn" data-x="1">${T('Понятно')}</button></div>`)})}
function rRole(){const r=rR();if(!r)return;if(r.bad===null)return pop(`<div class="panel rpop"><h2>${T('Игра уже идёт')}</h2><p class="mut">${T('Посмотри, чем закончится, в следующую войдёшь со всеми.')}</p><button class="btn" data-x="1">${T('Понятно')}</button></div>`);
 pop(`<div class="panel rpop"><p class="mut">${T('Только для тебя. Если показываешь экран, отвернись!')}</p><div class="big1a">${rElf(r.bad,V.me)}</div><h2>${T(r.bad?'Ты злой эльф':'Ты добрый эльф')}</h2><p>${T(r.bad?'Не дай дороге дойти до золота. Строй тупики, поджигай, ломай лопаты, но не попадись.':'Доведите дорогу от домика до сундука с золотом. Кто-то среди вас мешает.')}</p><p class="mut">${T('Злых эльфов в игре: {0}',r.evil)}</p><button class="btn" data-x="1">${T('Понятно')}</button></div>`)}
const rHow=()=>`<div class="how">${[[rElf(false,0),'Добрые ведут дорогу от домика к золоту. Оно в одном из трёх сундуков, подойти к ним можно только снизу.'],[rElf(true,0),'Злые тайно мешают. Кто злой, узнаете только в конце.'],[rTile('nes',0),'За ход одна карта: положи её или сбрось. Дорога должна сойтись с соседними картами.'],[rItem('lock','#F7C6B8'),'Сломали лопату? Строить нельзя, пока не получишь новую.'],[rItem('gold','#FFE9A8'),'Дошли до золота, победили добрые. Кончилась колода, победили злые.']].map(([p,t])=>`<div><i>${p}</i><p>${T(t)}</p></div>`).join('')}</div>`;
function roadView(){const r=rR(),st=rStep(),end=st===3,mine=rMine(),q=r.ps[V.me];
 const tp=V.players.find(p=>p.id===r.turn);
 setH($('#strip3'),V.players.map(p=>{const x=rfly&&rfly.l.to===p.id&&r.ps[p.id]?{...r.ps[p.id],lock:rfly.lock}:r.ps[p.id],t=st<2&&p.id===r.turn,bad=end&&x&&x.bad;return `<button class="chip ${t?'j':''} ${bad?'win':''} ${p.on?'':'off'}" data-p="${p.id}">${avi(p.av)}<span><b>${esc(p.name)}${p.id===V.me?'<i>'+T(' (ты)')+'</i>':''}</b><small>${!p.on?T('не в сети'):!x?T('смотрит'):x.lock?T('без лопаты'):t?T('ходит'):T('в игре')}</small></span>${x&&x.lock?`<span class="rl" role="img" aria-label="${T('без лопаты')}">${rItem('lock')}</span>`:''}${x?`<span class="sc">${st===1||st===2?rf.sc[p.id]??p.score:p.score}</span>`:''}</button>`}).join(''));
 {const S=$('#strip3'),to=rfly&&rfly.l.to,e=S.querySelector(to?`[data-p="${to}"]`:'.j'),kk=r.no+(to?'f':'');if(e&&S._t!==kk){S._t=kk;S.scrollTo({left:e.offsetLeft-S.clientWidth/2+e.offsetWidth/2,behavior:'smooth'})}}
 const sp=rCells(),al=rAll(r.hand.find(x=>x.i===rs));let g='';const last=st?rf&&rf.m:r.log.at(-1),nw=last&&last.k==='put'?last.c:-1,NW=st===1?'fin':st?'fin2':'nw',GG=st===1?rf.goals:r.goals;
 for(let y=RH-1;y>=0;y--)for(let x=0;x<RW;x++){const c=y*RW+x,gi=rGoal(c),fk=rfly&&rfly.l.k==='burn'&&rfly.l.c===c&&rfly.k,k=r.cells[c]||fk,can=!fk&&sp.has(c),pv=rp&&rp.c===c,h=r.hand.find(z=>z.i===rs);let in_='';
  if(c===RS)in_=R_HOUSE;else if(gi>=0){const G=GG[gi];in_=(G.o?rArms(c):'')+rChest(G.g===null?'':G.g?'gold':'empty')+(!G.o&&G.g!==null?`<em>${T('знаешь ты')}</em>`:'')}else if(k)in_=rTile(k.t,k.f,c*7+k.by);else if(pv&&h&&rPath(h.t))in_=rTile(h.t,rp.f,c*7+V.me);
  g+=`<${can?'button type="button"':'div'} class="rcell ${in_?'':'e'} ${gi>=0?'goal':''} ${can?'can':''} ${pv?'pv':''} ${c===nw?NW:''} ${st===2&&gi>=0?'gop':''}" data-cell="${c}" ${can?`aria-label="${T('Клетка {0}',(RH-y)+'.'+(x+1))}"`:''}>${in_}${pv&&h&&!rPath(h.t)?`<i class="act">${rItem(h.t)}</i>`:''}${pv&&(al.get(c)||[]).length>1?`<i class="rot">${RROT}</i>`:''}</${can?'button':'div'}>`}
 setH($('#rb'),g);
 const N=id=>esc((V.players.find(p=>p.id===id)||{name:'?'}).name),l=st===1&&rf.m||r.log.at(-1),ev=!l?'':{put:T('{0} кладёт дорогу',N(l.by)),toss:T('{0} сбрасывает карту',N(l.by)),burn:T('{0} сжигает кусок дороги!',N(l.by)),lock:T('{0} ломает лопату: {1}',N(l.by),N(l.to)),key:T('{0} даёт новую лопату: {1}',N(l.by),N(l.to)),eye:T('{0} подсматривает в сундук {1}',N(l.by),(l.g||0)+1),empty:T('В сундуке {0} пусто!',(l.g||0)+1),gold:T('Золото найдено!')}[l.k]||'';
 setH($('#rev'),`<span class="rd" title="${T('Осталось карт в колоде: {0}',r.deck)}"><b>${r.deck}</b>${T('в колоде')}</span><span class="re">${ev}</span><span class="rtm" id="rtm"></span>`);
 const h=r.hand.find(x=>x.i===rs),hint=end?'':st===1?T('Последний ход!'):st===2?T(r.win==='good'?'Золото найдено!':'Колода кончилась...'):!q?T('Ты зритель до следующей игры'):!mine?T('Ходит {0}',N(r.turn)):!h?(r.lock?T(r.hand.some(x=>x.t==='key')?'Твоя лопата сломана. Выбери у себя карту с целой лопатой':'Лопата сломана, дорогу не построить. Нужна целая лопата или сбрось карту'):T('Твой ход! Выбери карту')):rPath(h.t)?(r.lock?T('Без лопаты дорогу не построить'):!al.size?T('Этой карте нет места, можно сбросить'):!rp?T('Выбери место на поле'):T(rRots(h.t).length>1&&(al.get(rp.c)||[]).length<2?'Сюда подходит только так':'Кладём сюда?')):h.t==='burn'?(!sp.size?T('Пока нечего жечь'):!rp?T('Какой кусок дороги сжечь?'):T('Сжигаем?')):h.t==='eye'?(!sp.size?T('Ты уже всё знаешь'):!rp?T('В какой сундук заглянуть?'):T('Заглянем?')):!rWhoL(h.t).length?T(h.t==='lock'?'Лопаты уже у всех сломаны':'Лопаты у всех целые, эту карту можно сбросить'):T(h.t==='lock'?'Нажми, кому сломать лопату':'Нажми, кому дать новую лопату');
 const sh=h&&(h.t==='lock'||h.t==='key'),go=h&&mine&&!sh&&!!rp;rTray(h);
 setH($('#rm'),`<span>${hint}</span>`);
 setH($('#rh'),r.hand.map(x=>`<button type="button" class="rhc ${x.i===rs?'on':''}" data-rh="${x.i}" ${mine?'':'disabled'} aria-pressed="${x.i===rs}" aria-label="${esc(rName(x.t))}">${rCard(rPath(x.t)?rTile(x.t,rF(x),x.i):rIcon(x.t),rPath(x.t)?(RT[x.t][4]?'':'dead'):'ac')}</button>`).join(''));
 setH($('#ra'),`${q?`<button type="button" class="rrole" data-role="1" aria-label="${T('Моя роль')}"><svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg></button>`:''}${h&&mine&&rPath(h.t)&&rRots(h.t).length>1?`<button type="button" class="rrole rturn" data-r="turn" ${rp&&(al.get(rp.c)||[]).length<2?'disabled':''} aria-label="${T('Повернуть карту')}">${RROT}</button>`:''}<button class="btn w" data-r="toss" ${h&&mine?'':'disabled'}>${T('Сбросить')}</button>${sh&&mine?`<button class="btn w" data-rh="${h.i}">${T('Отмена')}</button>`:`<button class="btn" data-r="go" ${go?'':'disabled'}>${T(!h||rPath(h.t)?'Положить':h.t==='burn'?'Поджечь':'Подсмотреть')}</button>`}`);
 const o=$('#over');o.hidden=!end;if(end){const w=r.win==='good',win=q&&q.bad!==w,who=V.players.filter(p=>r.ps[p.id]).sort((a,b)=>r.ps[b.id].bad-r.ps[a.id].bad),t=T(w?'Добрые победили!':'Злые победили!');
  setH(o,`<div class="rendw">${rWin(w)}<div class="panel rend"><h2 style="font-size:34px" aria-label="${t}">${jig(t)}</h2><p class="mut" style="margin-top:8px">${T(w?'Дорога дошла до золота.':'Колода кончилась, золото не нашли.')} ${q?T(win?'Ты в команде победителей, +1 очко.':'В этот раз не вышло.'):''}</p><div class="rendl">${who.map(p=>`<div class="rk ${r.ps[p.id].bad?'bad':'gd'}"><span class="ef">${rElf(r.ps[p.id].bad,p.id)}</span><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>${V.boss?`<div class="bar"><button class="btn" data-a="start" ${V.players.length<3?'disabled':''}>${T('Ещё раз')}</button><button class="btn w" data-a="lobby">${T('В лобби')}</button></div>`:`<p>${T('Ждём, пока создатель запустит новую игру.')}</p>`}</div></div>`)}else o._h='';
 rSize()}
/* поле целиком помещается на экран: подбираем размер клетки */
function rSize(){const b=$('#rw');if(!b||$('#road').hidden)return;const P=phone.matches?14:26,s=Math.max(34,Math.floor(Math.min((b.clientWidth-P)/RW,(b.clientHeight-P)/RH,112)));$('#rb').style.setProperty('--ts',s+'px');rScene(s)}
/* поляна: плиты там, где можно строить, вокруг блоки травы и лес; рисуем один раз на размер экрана */
const RE=/*ENVJ*/{};let rImg=null,rKey='';
function rScene(s){const cv=$('#rsc'),R=$('#road').getBoundingClientRect(),B=$('#rb').getBoundingClientRect(),q=Math.min(3,devicePixelRatio||1),key=[R.width,R.height,B.left,B.top,s,q].join();if(key===rKey)return;
 if(!rImg){const m=new Image();m.onload=()=>{const k=document.createElement('canvas');k.width=m.width*3;k.height=m.height*3;const x=k.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(m,0,0,k.width,k.height);rImg=k;rScene(+$('#rb').style.getPropertyValue('--ts').replace('px',''))};m.src=/*ENV*/'';return}
 rKey=key;cv.width=R.width*q;cv.height=R.height*q;const x=cv.getContext('2d'),X=v=>Math.round(v*q),bx=B.left-R.left,by=B.top-R.top;x.imageSmoothingQuality='high';
 const rn=(a,b,k)=>{let h=(a*374761393+b*668265263+k*974634777)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},put=(sx,sy,w,h,l,t,r,d)=>x.drawImage(rImg,sx*3,sy*3,w*3,h*3,X(l),X(t),X(r)-X(l),X(d)-X(t)),x0=-Math.ceil(bx/s),x1=Math.ceil((R.width-bx)/s),y0=-Math.ceil(by/s),y1=Math.ceil((R.height-by)/s),ob=[];
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const on=i>=0&&i<RW&&j>=0&&j<RH&&!rGap((RH-1-j)*RW+i),v=rn(i,j,on?7:1)*(on?12:8)|0;put(v%8*64,(on?64+(v>>3)*64:0),64,64,bx+i*s,by+j*s,bx+(i+1)*s,by+(j+1)*s);}
 /* поле чистое: только два куста по бокам */
 const lx=Math.max(.72,Math.min(bx/s-.75,1.9));ob.push([-lx,RH-1.2,'b0'],[RW+lx,2.1,'b1']);
 for(const[a,b,k]of ob.sort((p,q)=>p[1]-q[1])){const o=RE[k],w=o[2]/64*s,h=o[3]/64*s;put(o[0],o[1],o[2],o[3],bx+a*s-w/2,by+b*s-h,bx+a*s+w/2,by+b*s)}}
addEventListener('resize',()=>{if(rR())rSize()});
setInterval(()=>{const e=$('#rtm');if(!e||!rR())return;const l=Math.max(0,Math.ceil((rdl-Date.now())/1000)),t=rdl&&V.ph==='road'?String(Math.min(l,rR().lim)):'';if(e.textContent!==t){e.textContent=t;if(rMine()&&l<=5&&l>0)beep([880],.04,'square')}e.classList.toggle('hot',l<=5)},200);
/* полка с игроками: выезжает из-за доски, когда выбрана лопата; нажал на игрока и готово */
const rWhoL=k=>V.players.filter(p=>rR().ps[p.id]&&(k==='lock'?p.id!==V.me&&!rR().ps[p.id].lock:rR().ps[p.id].lock)).sort((a,b)=>(b.id===V.me)-(a.id===V.me));
let rhit=0;const rCurs={};
function rCur(k){if(rCurs[k]!==undefined)return rCurs[k];const e=document.createElement('span');e.className='rit';document.body.append(e);const u=getComputedStyle(e).backgroundImage.replace(/^url\(["']?|["']?\)$/g,'');e.remove();rCurs[k]='';
 const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=c.height=112;const s=m.height;c.getContext('2d').drawImage(m,IT[k]*s,0,s,s,0,0,112,112);const d=c.toDataURL(),a=`image-set(url("${d}") 2x) 10 46`;if(CSS.supports('cursor',a+',pointer'))rCurs[k]=a;else{const z=document.createElement('canvas');z.width=z.height=56;z.getContext('2d').drawImage(c,0,0,56,56);rCurs[k]=`url("${z.toDataURL()}") 10 46`}if(rR())roadView()};m.src=u;return''}
function rTray(h){const k=h&&rMine()&&(h.t==='lock'||h.t==='key')?h.t:'',a=k?rWhoL(k):[],up=!!a.length,e=$('#rtray'),R=$('#road');
 if(up)setH(e,`<div class="rwho">${a.map(p=>`<button type="button" data-rto="${p.id}">${avi(p.av)}<span>${esc(p.name)}${p.id===V.me?T(' (ты)'):''}</span></button>`).join('')}</div>`);
 e.classList.toggle('up',up);e.inert=!up;const c=up?rCur(k):'';R.classList.toggle('aim',!!c);if(c)R.style.setProperty('--cur',c)}
function roadClick(t,d){const r=rR();if(!r)return false;const h=r.hand.find(x=>x.i===rs),no=r.no;
 if(d.role){rRole();return true}
 if(d.rh){rs=rs===+d.rh?null:+d.rh;rp=null;beep([400],.04);render();return true}
 if(d.cell!==undefined&&h){const c=+d.cell,f=rCells().get(c);if(!f)return true;if(rp&&rp.c===c){if((rAll(h).get(c)||[]).length>1)rTurn(h);return true}rp={c,f:f[0]};if(rPath(h.t))rfl[h.i]=f[0];beep([480],.04);render();return true}
 if(d.rto&&h){if(rhit)return true;rhit=1;t.closest('[data-rto]').classList.add('hit',h.t);setTimeout(()=>{rhit=0;act({k:h.t,i:h.i,to:+d.rto,no})},140);return true}
 if(d.r==='turn'&&h){rTurn(h);return true}
 if(d.r==='toss'&&h){act({k:'toss',i:h.i,no});return true}
 if(d.r==='go'&&h){if(rPath(h.t)&&rp)act({k:'put',i:h.i,c:rp.c,f:rp.f,no});else if(h.t==='burn'&&rp)act({k:'burn',i:h.i,c:rp.c,no});else if(h.t==='eye'&&rp)act({k:'eye',i:h.i,g:rGoal(rp.c),no});return true}
 return false}
/* перетаскивание: карту тянут из руки на жёлтую клетку, с клетки на клетку или обратно в руку. Нажатия работают как раньше.
   Пальцем карта едет чуть выше касания, чтобы её было видно; ловим по середине карты */
let rDrag=null;
function rDragPos(e){const D=rDrag,s=D.s;D.x=e.clientX;D.y=e.clientY-D.up;D.g.style.transform=`translate(${D.x-s/2}px,${D.y-s/2}px)`;
 const B=$('#rb').getBoundingClientRect(),x=Math.floor((D.x-B.left)/s),y=Math.floor((D.y-B.top)/s),c=x<0||y<0||x>=RW||y>=RH?-1:(RH-1-y)*RW+x,f=D.sh?null:rCells().get(c),to=D.sh&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-rto]');
 D.c=f?c:-1;D.f=f?f[0]:rF(D.h);D.to=to?+to.dataset.rto:0;
 document.querySelectorAll('.hov').forEach(z=>z.classList.remove('hov'));if(f)$(`[data-cell="${c}"]`).classList.add('hov');if(to)to.classList.add('hov');
 if(rPath(D.h.t))setH(D.g.firstChild,rTile(D.h.t,D.f,D.h.i))}
function rDragEnd(ok,e){const D=rDrag;if(!D)return;rDrag=null;$('#road').classList.remove('drg');document.querySelectorAll('.hov').forEach(z=>z.classList.remove('hov'));if(!D.g)return;D.g.remove();
 if(rs!==D.h.i||!rMine())return render();
 if(ok&&D.to){render();const b=$(`#rtray [data-rto="${D.to}"]`);if(b)roadClick(b,b.dataset);return}
 if(ok&&D.c>=0){rp={c:D.c,f:D.f};if(rPath(D.h.t))rfl[D.h.i]=D.f;beep([480],.04)}
 else if(!ok||e.clientY<$('#rdock').getBoundingClientRect().top)rp=D.p; /* мимо: карта возвращается, где была */
 render()}
$('#road').addEventListener('pointerdown',e=>{if(rDrag||e.button||!e.isPrimary||!rR()||!rMine()||rhit)return;const a=e.target.closest('.rhc'),b=e.target.closest('.rcell.pv'),i=a?+a.dataset.rh:b?rs:null,h=i!==null&&rR().hand.find(x=>x.i===i);if(h)rDrag={h,id:e.pointerId,x0:e.clientX,y0:e.clientY,t:e.pointerType}});
addEventListener('pointermove',e=>{const D=rDrag;if(!D||e.pointerId!==D.id)return;
 if(!D.g){if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)<8)return;if(!rMine()||!rR().hand.some(x=>x.i===D.h.i)){rDrag=null;return}
  try{$('#road').setPointerCapture(D.id)}catch(_){}
  D.p=rs===D.h.i?rp:null;D.sh=D.h.t==='lock'||D.h.t==='key';D.s=$('#rb').getBoundingClientRect().width/RW;D.up=D.sh?D.s*.8:D.t==='mouse'?0:D.s*.7;rs=D.h.i;rp=null;
  D.g=document.createElement('div');D.g.className='rghost'+(rPath(D.h.t)?'':' ac');D.g.style.width=D.g.style.height=D.s+'px';D.g.innerHTML='<div>'+(rPath(D.h.t)?'':rItem(D.h.t))+'</div>';document.body.append(D.g);$('#road').classList.add('drg');beep([400],.04);render()}
 if(rs!==D.h.i)return rDragEnd(false,e);rDragPos(e)});
addEventListener('pointerup',e=>{const D=rDrag;if(!D||e.pointerId!==D.id)return;if(D.g){rDragPos(e);const st=z=>{z.stopPropagation();z.preventDefault()};document.addEventListener('click',st,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',st,true),0)}rDragEnd(true,e)});
addEventListener('pointercancel',e=>{if(rDrag&&e.pointerId===rDrag.id)rDragEnd(false,e)});
/* конец партии играют духовые: нота с мягкой атакой, звук светлеет к середине, на длинной дрожит. tu: туба, глуше и толще трубы */
function rHorn(c,out,t,d,f,g=1,pan=0,tu=false){const w=c.createBiquadFilter(),b=c.createBiquadFilter(),e=c.createGain(),p=c.createStereoPanner(),L=d>.6;w.type='lowpass';w.Q.value=.9;w.frequency.setValueAtTime(f*1.6,t);w.frequency.linearRampToValueAtTime(f*(tu?10:5.5),t+.06);w.frequency.linearRampToValueAtTime(f*(tu?6:L?3:3.8),t+d);b.type='peaking';b.frequency.value=tu?560:1250;b.Q.value=1;b.gain.value=tu?7:5;
 e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.03);e.gain.linearRampToValueAtTime(g*.78,t+.1);e.gain.setValueAtTime(g*.78,t+d*.6);e.gain.linearRampToValueAtTime(0,t+d);p.pan.value=pan;
 for(const[k,v]of[[1,.6],[1.003,.35]]){const o=c.createOscillator(),a=c.createGain();o.type='sawtooth';a.gain.value=v;o.frequency.setValueAtTime(f*k*.975,t);o.frequency.linearRampToValueAtTime(f*k,t+.035);if(L){const l=c.createOscillator(),q=c.createGain();l.frequency.value=5.2;q.gain.setValueAtTime(0,t+.25);q.gain.linearRampToValueAtTime(f*.009,t+.6);l.connect(q).connect(o.frequency);l.start(t);l.stop(t+d+.05)}o.connect(a).connect(w);o.start(t);o.stop(t+d+.05)}w.connect(b).connect(e).connect(p).connect(out)}
function rCry(c,t0,w){const out=c.createGain(),cp=c.createDynamicsCompressor(),v=c.createGain();out.connect(cp).connect(v).connect(c.destination);
 if(w==='good'){out.gain.value=.3;v.gain.value=.62; /* добрые: простая мелодия на трубе, на последней ноте вторая труба ниже */
  const e=c.createDelay(),q=c.createGain();e.delayTime.value=.17;q.gain.value=.16;out.connect(e).connect(q).connect(cp);
  let t=t0;for(const[f,d]of[[392,.17],[523.3,.17],[659.3,.17],[784,.36],[659.3,.17],[784,1.35]]){rHorn(c,out,t,d*(d<.2?.92:1),f);if(d>1){rHorn(c,out,t,d,523.3,.45,-.3);rHorn(c,out,t,d,659.3,.4,.3)}t+=d}}
 else{out.gain.value=.9;v.gain.value=.42; /* злые: грубая туба крадётся вниз и рычит на последней ноте. Перегруз даёт хрип и делает низ слышным на телефоне */
  const sh=c.createWaveShaper(),lp=c.createBiquadFilter(),am=c.createGain(),l=c.createOscillator(),q=c.createGain(),n=1025,k=new Float32Array(n);for(let i=0;i<n;i++){const x=i/512-1;k[i]=Math.tanh(x*5+.35)-Math.tanh(.35)}sh.curve=k;sh.oversample='2x';lp.type='lowpass';lp.frequency.value=1900;
  out.disconnect();out.connect(sh).connect(lp).connect(am).connect(cp);l.frequency.value=27;q.gain.setValueAtTime(.12,t0);let t=t0;
  for(const[f,d]of[[98,.32],[73.4,.32],[98,.32],[116.5,.5],[110,.26],[103.8,.26],[73.4,1.5]]){const L=d>1;if(L){q.gain.setValueAtTime(.12,t);q.gain.linearRampToValueAtTime(.42,t+.35)}rHorn(c,out,t,d*(L?1:.84),f,1,0,true);rHorn(c,out,t,d*(L?1:.84),f*1.012,.6,0,true);if(L)rHorn(c,out,t,d,f/2,.7,0,true);t+=d}
  l.connect(q).connect(am.gain);l.start(t0);l.stop(t+.1)}}
const cry=w=>{if(mute)return;try{ac=ac||new AudioContext();ac.resume&&ac.resume();rCry(ac,ac.currentTime+.05,w)}catch(e){}};
