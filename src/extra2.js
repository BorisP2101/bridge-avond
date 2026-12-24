/* ---------- weergave: kaarten, achterkant, speelveld ---------- */
const TH_DEF={deck:'klassiek',k4:false,rug:'rood',veld:'groen',en:false,anim:true,geluid:false,rev:false};
let TH={...TH_DEF};try{Object.assign(TH,JSON.parse(localStorage.getItem('bridge-thema'))||{});}catch(e){}
function thApply(){const b=document.body;if(!b)return;b.dataset.deck=TH.deck;b.dataset.rug=TH.rug;b.dataset.veld=TH.veld;b.classList.toggle('k4',!!TH.k4);b.classList.toggle('noanim',!TH.anim);
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.content={groen:'#0f4c33',blauw:'#0d2f4f',bordeaux:'#4a0f1f',licht:'#0f4c33'}[TH.veld]||'#0f4c33';}
function thSave(){try{localStorage.setItem('bridge-thema',JSON.stringify(TH));}catch(e){}thApply();}
const THO=[['deck','Kaarten',[['klassiek','Klassiek'],['plat','Modern'],['groot','Grote tekens']]],['k4','Kleuren',[[false,'Twee kleuren'],[true,'Vier kleuren']]],
 ['rug','Achterkant',[['rood','Rood'],['blauw','Blauw'],['groen','Groen'],['goud','Goud']]],['veld','Speelveld',[['groen','Groen'],['blauw','Blauw'],['bordeaux','Bordeaux'],['licht','Licht']]],
 ['en','Tekens',[[false,'H V B'],[true,'K Q J']]],['anim','Beweging',[[true,'Aan'],[false,'Uit']]],['geluid','Geluid',[[false,'Uit'],[true,'Aan']]]];
function themeHtml(){const pv=[{s:'S',r:14},{s:'H',r:13},{s:'D',r:12},{s:'C',r:11},{s:'S',r:10}];
 return `<div class="thema"><div class="thprev"><div class="hand">${pv.map(c=>card(c)).join('')}</div><span class="back"></span></div>
 ${THO.map(([k,l,os])=>`<div class="throw"><span>${l}</span><div class="seg" role="group" aria-label="${l}">${os.map(([v,t])=>`<button data-th="${k}:${v}" aria-pressed="${TH[k]===v}">${t}</button>`).join('')}</div></div>`).join('')}
 <p class="sm">Je keuze wordt op dit toestel onthouden. Vier kleuren: ruiten oranje en klaveren groen, zodat je ze niet met harten en schoppen verwart. Bij K Q J veranderen alleen de kaarten, de uitleg blijft Nederlands.</p></div>`;}
function renderTheme(){const el=$('thpanel');if(el&&!el.hidden)el.innerHTML=themeHtml();}
/* ---------- geluid ---------- */
let ACX=null;function snd(){if(!TH.geluid)return;try{ACX=ACX||new (window.AudioContext||window.webkitAudioContext)();const o=ACX.createOscillator(),g=ACX.createGain(),t=ACX.currentTime;
 o.type='triangle';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(260,t+.07);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(ACX.destination);o.start(t);o.stop(t+.1);}catch(e){}}
let ANI=-1;
/* ---------- terugkijken tijdens het spel: bieden en slagen ---------- */
function tricksOf(g){const T=[];for(let i=0;i<g.seq.length;i+=4){const t=g.seq.slice(i,i+4);T.push({t,i,w:t.length===4?winner(t,g.trump).p:null});}return T;}
function aucTableI(A,dealer,sel){const col=p=>(p+1)%4,rows=[];let row=['','','',''],c=col(dealer);
 A.forEach((x,i)=>{row[c]=`<td><button class="ab${sel===i?' on':''}" data-am="${i}">${rs(bname(x.b))}</button></td>`;c++;if(c===4){rows.push(row);row=['','','',''];c=0;}});
 if(row.some(x=>x))rows.push(row);
 return `<div class="scroll"><table class="auc"><thead><tr><th>West</th><th>Noord</th><th>Oost</th><th>Zuid</th></tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>x||'<td></td>').join('')}</tr>`).join('')}</tbody></table></div>`;}
function reviewHtml(g){if(g.phase!=='play'&&!g.done)return'';const T=tricksOf(g);if(!g.auc&&!T.length)return'';
 let am='';if(g.auc&&g.amSel!=null&&g.auc.A[g.amSel]){const x=g.auc.A[g.amSel],m=infer(g.auc.A).Ms[g.amSel];am=`<p class="sm"><strong>${SEAT[x.p]} ${rs(bname(x.b))}</strong>: ${m?rs(fmtM(m))||'geen bijzondere afspraak':x.b==='P'?'pas':'geen bijzondere afspraak'}.</p>`;}
 const me=p=>userSeats(g).includes(p);
 const tl=T.map((x,j)=>`<li><button class="tlb${g.peek===j?' on':''}" data-pk="${j}" aria-label="Toon slag ${j+1} op tafel">${j+1}</button><span>${x.t.map((y,k)=>`<span class="${y.p===x.w?'w':''}">${SEAT[y.p][0]} ${rs(cname(y.c))}${me(y.p)?'':`<button class="why${g.why===x.i+k?' on':''}" data-wy="${x.i+k}" aria-label="Waarom deze kaart?">?</button>`}</span>`).join(' ')}</span></li>`).join('');
 const wy=g.why!=null&&g.seq[g.why]?`<div class="tip"><strong>${SEAT[g.seq[g.why].p]} ${rs(cname(g.seq[g.why].c))}.</strong> ${rs(whyCard(g,g.why))}</div>`:'';
 return `<details class="rev" data-rev="1"${TH.rev?' open':''}><summary>Bieden en slagen terugkijken</summary>
  ${g.auc?`<h4>Bieden</h4>${aucTable(g.auc.A,g.auc.dealer,false)}`:''}
  ${T.length?`<h4>Slagen</h4><ol class="tl">${tl}</ol><p class="sm">Tik op een nummer om die slag op tafel te zien, en op ? voor de reden achter een kaart van de computer.</p>${wy}`:''}</details>`;}
/* waarom speelde de computer deze kaart? een uitleg achteraf, met de bekende vuistregels */
function whyCard(g,i){const x=g.seq[i],c=x.c,p=x.p,t0=i-i%4,tr=g.seq.slice(t0,i),before=g.seq.slice(0,i);
 const H=g.orig[p].filter(y=>!before.some(z=>z.p===p&&same(z.c,y))),S=H.filter(y=>y.s===c.s).sort((a,b)=>b.r-a.r),def=side(p)!==side(g.decl),T=g.trump;
 const gone=new Set(before.map(z=>K(z.c)));const seqTop=S[0]&&same(S[0],c)&&S[1]&&S[1].r===c.r-1;
 const lowest=S.length&&same(S[S.length-1],c),pre='Zo kun je deze kaart lezen: ';
 if(!tr.length){
  if(i===0||(g.need==null&&before.length===0)){
   if(T&&c.s===T)return pre+'troef uitkomen. Dat beperkt het aftroeven in de dummy.';
   if(seqTop)return pre+'top van een reeks. Met bijvoorbeeld H-V-B kom je uit met de hoogste: dat kost geen slag en partner weet meteen wat je hebt.';
   if(S.length>=4&&same(S[3],c))return pre+'de vierde van boven uit de langste kleur. Tegen SA wil je je lange kleur vrijspelen; partner kan aan de kaart zien hoeveel hoge kaarten er nog zijn.';
   if(S.length<=2&&T&&same(S[0],c))return pre+'hoog uit een korte kleur, in de hoop dat partner later aan slag komt en hij deze kleur kan aftroeven.';
   if(S.length>=3&&lowest)return pre+'een kleine kaart uit een kleur met een honneur, om de honneur niet weg te geven.';
   return pre+'een rustige uitkomst die zo min mogelijk weggeeft.';}
  if(!def){if(T&&c.s===T)return pre+'troef trekken, zodat de tegenstanders je slagen niet meer kunnen aftroeven.';
   if(c.r===14||(S[0]&&same(S[0],c)&&[...Array(14-c.r)].every((_,k)=>gone.has(c.s+(c.r+1+k)))))return pre+'een vaste slag incasseren.';
   return pre+'de leider speelt deze kleur om slagen te ontwikkelen, een snit te nemen of naar de andere hand over te steken.';}
  const pl=before.filter((z,k)=>k%4===0&&z.p===pard(p)).map(z=>z.c.s);
  if(pl.includes(c.s))return pre+'partners kleur teruggespeeld. Partner kwam daar eerder mee uit en heeft er waarschijnlijk lengte.';
  if(seqTop||c.r===14)return pre+'een honneur van boven, om een slag te maken of de volgende kaart te promoveren.';
  return pre+'de verdediger kiest een kleur waarin hij weinig kan weggeven.';}
 const led=tr[0].c.s,cw=winner(tr,T),pw=side(cw.p)===side(p),after=winner([...tr,x],T),wins=after.p===p;
 if(c.s!==led){if(T&&c.s===T)return wins?(tr.some(z=>z.c.s===T)?pre+'kan niet bekennen en troeft over: hoger dan de troef die er al lag.':pre+'kan niet bekennen en troeft af. Zo wint hij de slag.'):pre+'kan niet bekennen; een kleine troef was niet genoeg om te winnen.';
  if(def)return pre+(c.r>=7&&c.r<=10?'afgooi. Een hoge kleine kaart is een seintje: deze kleur wil ik graag.':'afgooi van een kaart die hij niet nodig heeft. Een lage kaart zegt: geen interesse in deze kleur.');
  return pre+'kan niet bekennen en gooit een overbodige kaart af.';}
 const cheapest=wins&&S.filter(y=>{const t=winner([...tr,{p,c:y}],T);return t.p===p;}).every(y=>y.r>=c.r);
 if(tr.length===1){if(tr[0].c.r>=11&&c.r>tr[0].c.r&&c.r>=12)return pre+'dekt een honneur met een honneur. Dat kost de leider een hoge kaart, zodat een lagere kaart bij jou of partner later een slag kan worden.';
  if(lowest)return pre+'tweede hand laag. Partner zit nog achter de leider en kan de slag winnen.';if(wins)return pre+'neemt de slag direct, waarschijnlijk om te voorkomen dat de leider een slag ongestraft weggeeft.';}
 if(tr.length===2){if(pw&&lowest)return pre+'partner wint de slag al, dus de laagste kaart volstaat.';
  if(wins&&cheapest)return pre+'derde hand hoog, maar niet hoger dan nodig: de laagste kaart die de slag wint.';if(wins)return pre+'derde hand hoog.';if(lowest)return pre+'kan de slag niet winnen, dus de laagste kaart.';}
 if(tr.length===3){if(pw&&lowest)return pre+'partner wint al, dus de laagste kaart.';if(wins&&cheapest)return pre+'wint de slag met de laagste kaart die het kan.';if(lowest)return pre+'kan de slag niet winnen, dus de laagste kaart.';}
 if(def&&!wins&&!lowest)return pre+(tr[0].p===pard(p)?'een hoge kaart op partners uitkomst: aanmoedigen. Ik heb een honneur in deze kleur, speel hem maar door.':'een hoge kaart als de leider deze kleur speelt: lengtesein. Hoog-laag betekent een even aantal kaarten.');
 if(def&&!wins&&lowest&&S.length>=1&&tr.length<3)return pre+(tr[0].p===pard(p)?'een lage kaart op partners uitkomst: ontmoedigen, ik heb hier geen honneur.':'de laagste kaart als de leider deze kleur speelt: lengtesein voor een oneven aantal.');
 if(!def&&!wins&&!lowest)return pre+'hij bewaart een kleine kaart om later naar de andere hand over te steken.';
 return pre+'een gewone kaart in deze kleur.';}
/* ---------- statistieken uit je toernooispellen ---------- */
function statsHtml(){const D=[];for(let j=0;j<localStorage.length;j++){const key=localStorage.key(j);if(!/^bridge-dag:\d{4}-\d\d-\d\d$/.test(key))continue;const k=key.slice(11);let L={};try{L=JSON.parse(localStorage.getItem(key))||{};}catch(e){}
  for(const [i,r] of Object.entries(L)){let t=null;try{t=JSON.parse(localStorage.getItem('bridge-dd:'+k+':'+i));}catch(e){}D.push({k,i:+i,r,t});}}
 if(D.length<3)return'';const pct=(a,b)=>b?Math.round(100*a/b)+'%':'–';
 const ours=D.filter(x=>x.r.con!=='P'&&'NS'.includes(x.r.decl)),mine=ours.filter(x=>x.r.decl==='S'),def=D.filter(x=>x.r.con!=='P'&&'EW'.includes(x.r.decl));
 const need=r=>6+(+r.con[0]),made=x=>x.r.tricks>=need(x.r),kind=r=>{const l=+r.con[0],s=r.con[1];return l>=6?'Slem':s==='N'?'Sans Atout':'HS'.includes(s)?'Hoge kleur':'Lage kleur';};
 const by={};for(const x of ours)(by[kind(x.r)]=by[kind(x.r)]||[]).push(x);
 let hi=0,lo=0,ok=0,n=0;for(const x of ours){if(!x.t)continue;n++;const s=x.r.con[1],d='NESW'.indexOf(x.r.decl),dd=x.t[s]?.[d];if(dd==null)continue;
  const best=Math.max(...['N','S','H','D','C'].flatMap(tr=>[0,2].map(q=>x.t[tr][q]-({N:9,S:10,H:10,D:11,C:11})[tr])));const sl=Math.max(...['N','S','H','D','C'].flatMap(tr=>[0,2].map(q=>x.t[tr][q])));
  if(dd<need(x.r))hi++;else if((best>=0&&!(+x.r.con[0]>=4||x.r.con.startsWith('3N')))||(sl>=12&&+x.r.con[0]<6))lo++;else ok++;}
 const row=(l,a,b,extra)=>`<tr><td>${l}</td><td>${b}</td><td>${pct(a,b)}</td>${extra!=null?`<td>${extra}</td>`:''}</tr>`;
 return `<details class="leer" data-dgst="1"${DG.st?' open':''}><summary>Statistieken (${D.length} spellen)</summary>
 <div class="scroll"><table><thead><tr><th></th><th>Spellen</th><th>Gehaald</th></tr></thead><tbody>
 ${row('Jij als leider',mine.filter(made).length,mine.length)}${row('Partner (computer) als leider',ours.filter(x=>x.r.decl==='N'&&made(x)).length,ours.filter(x=>x.r.decl==='N').length)}
 ${Object.entries(by).map(([l,xs])=>row('· '+l,xs.filter(made).length,xs.length)).join('')}
 <tr><td>Jij in de verdediging: contract down</td><td>${def.length}</td><td>${pct(def.filter(x=>!made(x)).length,def.length)}</td></tr></tbody></table></div>
 ${n?`<h4>Bieden, vergeleken met perfect spel</h4><p>Van ${n} contracten van jullie: <strong>${ok}</strong> goed geboden, <strong>${hi}</strong> te hoog (niet te maken), <strong>${lo}</strong> te laag (er zat een manche of slem in).</p><p class="sm">Perfect spel betekent: alsof iedereen alle kaarten kan zien. Te hoog kan dus soms toch een goede gok zijn geweest.</p>`:''}
 </details>`;}
/* ---------- conventies oefenen ---------- */
let CQ={t:'sa',h:null,A:null,p:2,pick:null,ok:0,n:0};
const CQT=[['sa','Partner opent 1SA'],['stay','Jij opent 1SA'],['jac','Steun voor 1♥/1♠'],['two','Tweekleurenspel'],['bw','Blackwood']];
function cqMake(){const prev=BSYS;BSYS=mySys()==='basis'?'nbb':mySys();try{for(let k=0;k<30000;k++){const h=deck().slice(0,13),pts=hcp(h),L=s=>Ln(h,s),bal=DIA.every(s=>L(s)>=2)&&DIA.filter(s=>L(s)===2).length<=1;let A,p=2;
  if(CQ.t==='sa'){if(pts>15||Math.random()<.35&&!(L('H')>=4||L('S')>=4))continue;A=[{p:0,b:'1N'},{p:1,b:'P'}];}
  else if(CQ.t==='stay'){if(!bal||pts<15||pts>17)continue;A=[{p:2,b:'1N'},{p:3,b:'P'},{p:0,b:'2C'},{p:1,b:'P'}];}
  else if(CQ.t==='jac'){const M=Math.random()<.5?'H':'S';if(L(M)<4||pts<13||pts>18)continue;A=[{p:0,b:'1'+M},{p:1,b:'P'}];}
  else if(CQ.t==='two'){const O=FAN[Math.floor(Math.random()*4)];const ls=DIA.filter(s=>s!==O&&L(s)>=5);if(ls.length<2||pts<8||pts>16)continue;A=[{p:1,b:'1'+O}];}
  else{const M=Math.random()<.5?'H':'S';if(L(M)<5||pts<12||pts>15||DIA.some(s=>L(s)<=1))continue;A=[{p:2,b:'1'+M},{p:3,b:'P'},{p:0,b:'2N'},{p:1,b:'P'},{p:2,b:'4'+M},{p:3,b:'P'},{p:0,b:'4N'},{p:1,b:'P'}];}
  const [b,why]=choose(A,p,h);const m=handler(A,p).mean(b);if(['jac','two','bw'].includes(CQ.t)&&!(m&&m.art))continue;
  Object.assign(CQ,{h,A,p,ans:b,why,m,pick:null});return;}}finally{BSYS=prev;}}
function cqOpts(){const A=CQ.A,l=legalB(A,CQ.p),c={sa:['P','2C','2D','2H','2N','3N','4H','4S'],stay:['2D','2H','2S','2N'],bw:['5C','5D','5H','5S'],
 jac:['2N','3'+A[0].b[1],'4'+A[0].b[1],...l.filter(b=>isSplinter(A[0].b,b))],two:['P','X','2'+A[0].b[1],'2N',...l.filter(b=>!isCall(b)&&+b[0]<=2&&b[1]!=='N'&&b[1]!==A[0].b[1]).slice(0,2)]}[CQ.t];
 return [...new Set([CQ.ans,...c])].filter(b=>l.includes(b)).sort((a,b)=>(a==='P'?-2:a==='X'?-1:brank(a))-(b==='P'?-2:b==='X'?-1:brank(b)));}
function renderCQ(){const el=$('cquiz');if(!el)return;if(!CQ.h)cqMake();const ex=CQ.m?fmtM(CQ.m):'';
 el.innerHTML=`<div class="chips" role="group" aria-label="Soort vraag">${CQT.map(([k,l])=>`<button class="chip" data-cq="${k}" aria-pressed="${CQ.t===k}">${rs(l)}</button>`).join('')}</div>
 ${aucTable(CQ.A,CQ.A[0].p,true)}<p class="sm">Jij zit ${SEAT[CQ.p]}.${CQ.t==='bw'?' Jullie spelen 1430: 5♣ = 1 of 4 sleutelkaarten, 5♦ = 0 of 3, 5♥ = 2 zonder troefvrouw, 5♠ = 2 met.':''}</p>
 <div class="hand qh">${handRow(CQ.h)}</div><p class="sm">${hcp(CQ.h)} punten.</p>
 <div class="row">${cqOpts().map(o=>`<button class="btn${CQ.pick?(o===CQ.ans?' good':o===CQ.pick?' bad':''):''}" data-cqa="${o}"${CQ.pick?' disabled':''}>${rs(bname(o))}</button>`).join('')}</div>
 ${CQ.pick?`<div class="fb"><strong>${CQ.pick===CQ.ans?'Goed!':'Niet helemaal: het is '+rs(bname(CQ.ans))+'.'}</strong> ${rs(CQ.why)}${ex?` <span class="sm">(${rs(ex)})</span>`:''}</div><button class="btn pri" data-a="cqnext">Volgende hand</button>`:''}
 <p class="sm">${CQ.ok} van ${CQ.n} goed.</p>`;}
/* ---------- op je beginscherm ---------- */
let INST=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;if(view==='puzzel')renderPuz();});
function installHtml(){if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return'';
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
 return `<details class="leer"><summary>Bridge-avond op je beginscherm</summary><p>Zet de site als app op je telefoon. Dan staat hij tussen je andere apps en werken de lessen, vrij spelen en de dagpuzzel ook zonder internet.</p>
 ${INST?'<button class="btn pri" data-a="install">Installeren</button>':ios?'<p>Op de iPhone: tik in Safari op de deelknop (het vierkantje met de pijl) en kies <strong>Zet op beginscherm</strong>.</p>':'<p>Op Android: open het menu van Chrome (de drie puntjes) en kies <strong>App installeren</strong> of <strong>Toevoegen aan startscherm</strong>.</p>'}</details>`;}
