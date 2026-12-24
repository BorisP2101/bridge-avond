/* ---------- dagtoernooi: 12 spellen per dag, met bieden, tegen drie computers ---------- */
/* Supabase: vul hier de projectlink en de publieke (anon) sleutel in. Leeg = alleen lokaal. */
const SUPA={url:'https://oblvouckpcjfxknmkdkg.supabase.co',key:'sb_publishable_yyKoEbHRUzVF0JzdBU9HkQ_kZH2LbjX'};
const DGN=12;
let DG={day:dayKey(0),name:(()=>{try{return localStorage.getItem('bridge-naam')||'';}catch(e){return'';}})(),field:{},busy:false,err:'',dd:{},club:(()=>{try{return localStorage.getItem('bridge-club')||'';}catch(e){return'';}})(),scope:'alle'};
const fld=k=>(DG.field[k]||[]).filter(r=>DG.scope!=='club'||!DG.club||(r.club||'').toLowerCase()===DG.club.toLowerCase());
const dayOff=k=>dayNum(k)-dayNum(dayKey(0));
function dagDeals(k){const R=mulberry(hash('dag:'+k));return Array.from({length:DGN},()=>{const d=deck(R);return[0,1,2,3].map(i=>d.slice(i*13,i*13+13));});}
function dagGame(k,i){const g=newGame({H:dagDeals(k)[i],phase:'auction',auc:{A:[],dealer:i%4},kind:'dag',seed:'dag:'+k+':'+i});g.dag=[k,i];g.vul=vulOf(i+1);return g;}
function dagLoad(k){try{return JSON.parse(localStorage.getItem('bridge-dag:'+k))||{};}catch(e){return{};}}
function dagSave(k,d){try{localStorage.setItem('bridge-dag:'+k,JSON.stringify(d));}catch(e){}}
const conStr=r=>r.con==='P'?'Gepast':rs(r.con[0]+den(r.con[1]==='N'?null:r.con[1]))+(r.con.slice(2)||'');
function dagRecord(g){const [k,i]=g.dag,A=g.auc.A,c=contractOf(A);
 const r=c?{con:c.level+(c.trump||'N')+(c.dbl===2?'XX':c.dbl?'X':''),decl:'NESW'[c.decl],tricks:side(c.decl)===0?g.ns:g.ew,score:nsScore(g)}:{con:'P',decl:'',tricks:0,score:0};
 r.auc=A.map(x=>x.b).join('-');r.play=c?playStr(g):'';const L=dagLoad(k);if(L[i])return;L[i]=r;dagSave(k,L);
 const name=DG.name.trim();if(SUPA.url&&name){const row={day:k,board:i+1,name,con:r.con,decl:r.decl,tricks:r.tricks,score:r.score,auction:r.auc,play:r.play,...(DG.club?{club:DG.club}:{})};
  const post=b=>fetch(SUPA.url+'/rest/v1/results',{method:'POST',headers:{apikey:SUPA.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(b)});
  post(row).then(x=>{if(x.status===400){const {play,club,...rest}=row;return post(rest);}}).then(()=>dagFetch(true)).catch(()=>{});}
 renderDag();}
async function dagFetch(force){const k=DG.day;if(!SUPA.url||DG.busy||(!force&&DG.field[k]))return;DG.busy=true;
 try{const r=await fetch(`${SUPA.url}/rest/v1/results?day=eq.${k}&select=board,name,con,decl,tricks,score,auction,play,club&limit=5000`,{headers:{apikey:SUPA.key}});
  if(r.status===400){const r2=await fetch(`${SUPA.url}/rest/v1/results?day=eq.${k}&select=board,name,con,decl,tricks,score,auction&limit=5000`,{headers:{apikey:SUPA.key}});if(r2.ok){DG.field[k]=await r2.json();DG.err='';DG.busy=false;if(view==='toernooi'){renderDag();renderDagInfo();}return;}}
  if(!r.ok)throw new Error('status '+r.status);DG.field[k]=await r.json();DG.err='';}catch(e){DG.err='De uitslagen van anderen konden niet geladen worden.';}
 DG.busy=false;if(view==='toernooi'){renderDag();renderDagInfo();}}
/* met perfect spel: slagen per troefkleur en leider */
async function ddTab(k,i){const key=k+':'+i;if(DG.dd[key])return DG.dd[key];
 try{const c=JSON.parse(localStorage.getItem('bridge-dd:'+key));if(c){DG.dd[key]=c;return c;}}catch(e){}
 if(!wOk)return null;const H=dagDeals(k)[i],t={};
 for(const tr of ['N','S','H','D','C']){t[tr]=[];for(const d of [0,1,2,3]){const r=await call({op:'solve',H,T:tr==='N'?null:tr,first:(d+1)%4,table:[]});t[tr][d]=13-Math.max(...r.map(x=>x.sc));}}
 DG.dd[key]=t;try{localStorage.setItem('bridge-dd:'+key,JSON.stringify(t));}catch(e){}return t;}
function compRes(k,i,t){const H=dagDeals(k)[i],A=compAuc(H,i%4),c=contractOf(A);if(!c)return{name:'Computer',con:'P',decl:'',tricks:0,score:0,comp:true};
 const tr=t[c.trump||'N'][c.decl],ns=side(c.decl)===0;const sc=score(c.level,c.trump,c.dbl||0,tr,vulOf(i+1)[side(c.decl)]);
 return{name:'Computer',con:c.level+(c.trump||'N')+(c.dbl===2?'XX':c.dbl?'X':''),decl:'NESW'[c.decl],tricks:tr,score:ns?sc:-sc,comp:true};}
function fieldOf(k,i){const me=dagLoad(k)[i],out=[],name=DG.name.trim()||'Jij';
 if(me)out.push({...me,name,me:true});
 for(const r of fld(k))if(r.board===i+1&&r.name!==name)out.push(r);
 const t=DG.dd[k+':'+i];if(t)out.push(compRes(k,i,t));return out;}
function mpOf(list){return list.map(a=>{if(list.length<2)return null;let p=0;for(const b of list)if(b!==a)p+=a.score>b.score?2:a.score===b.score?1:0;return Math.round(100*p/(2*(list.length-1)));});}
function renderDag(){
 const k=DG.day,L=dagLoad(k),done=Object.keys(L).length,H12=dagDeals(k);
 const pc=[];for(let i=0;i<DGN;i++)if(L[i]){const f=fieldOf(k,i),m=mpOf(f)[0];if(m!=null)pc.push(m);}
 const avg=pc.length?Math.round(pc.reduce((a,b)=>a+b,0)/pc.length):null;
 const cards=Array.from({length:DGN},(_,i)=>{const r=L[i],f=r?fieldOf(k,i):null,m=f?mpOf(f)[0]:null,on=games.dag&&games.dag.dag&&games.dag.dag[0]===k&&games.dag.dag[1]===i;
  return `<button class="dgb${r?' done':''}${on?' on':''}" data-dg="${i}"><strong>Spel ${i+1}</strong><span>gever ${SEAT[i%4]} · ${(v=>v[0]&&v[1]?'allen kw.':v[0]?'NZ kw.':v[1]?'OW kw.':'niemand kw.')(vulOf(i+1))}</span><span>${r?`${conStr(r)}${r.decl?' '+r.decl:''}${r.con!=='P'?' · '+r.tricks+' sl.':''} · ${r.score>0?'+':''}${r.score}${m!=null?' · '+m+'%':''}`:on?'bezig':'nog spelen'}</span></button>`;}).join('');
 // ranking van de dag
 let rank='';const F=fld(k);
 if(F.length||done){const by={};for(const r of F){(by[r.name]=by[r.name]||[]).push(r);}const nm=DG.name.trim()||'Jij';by[nm]=Object.entries(L).map(([i,r])=>({...r,board:+i+1}));
  const rows=Object.entries(by).map(([n,rs0])=>{const ps=rs0.map(r=>{const f=fieldOf(k,r.board-1);const j=f.findIndex(x=>(x.name===n)||(x.me&&n===nm));return j>=0?mpOf(f)[j]:null;}).filter(x=>x!=null);
   return{n,cnt:rs0.length,p:ps.length?Math.round(ps.reduce((a,b)=>a+b,0)/ps.length):null};}).sort((a,b)=>(b.p??-1)-(a.p??-1));
  rank=`<h3>Stand van de dag${DG.scope==='club'&&DG.club?' · club '+esc(DG.club):''}</h3><div class="scroll"><table><thead><tr><th>Speler</th><th>Spellen</th><th>Gemiddeld</th></tr></thead><tbody>${rows.map(r=>`<tr${r.n===nm?' class="me"':''}><td>${esc(r.n)}</td><td>${r.cnt}</td><td>${r.p==null?'–':r.p+'%'}</td></tr>`).join('')}</tbody></table></div>
  <p class="sm">Per spel vergelijk je je score met iedereen die het spel speelde, en met de computer die het met NBB Standaard Hoog biedt. Een score van 50% is gemiddeld.</p>`;}
 const srv=SUPA.url?(DG.err?`<p class="sm">${DG.err} <button class="btn sm2" data-a="dfetch">Opnieuw</button></p>`:`<p class="sm">Uitslagen van anderen worden gedeeld. ${DG.name.trim()?'':'<strong>Vul je naam in</strong> om mee te doen in de stand.'}</p>`):
  `<p class="sm">De gedeelde uitslagen staan nog niet aan. Je ziet nu je eigen uitslagen en die van de computer.</p>`;
 $('dagtop').innerHTML=`<div class="top"><div><h2>Dagtoernooi</h2><p class="sm" style="margin:0">Elke dag twaalf nieuwe spellen. Jij zit Zuid, de computer speelt de andere drie handen. Je partner speelt jouw systeemkaart, de tegenstanders NBB Standaard Hoog. Iedereen krijgt op dezelfde dag dezelfde spellen. Hebben jullie het contract, dan speel jij beide handen.</p></div>
  <div class="row" style="align-items:center;margin:0"><button class="btn" data-dgd="-1" aria-label="Vorige dag"${dayOff(k)<=-30?' disabled':''}>‹</button><strong style="min-width:13ch;text-align:center">${dayOff(k)===0?'Vandaag':dayLabel(k)}</strong><button class="btn" data-dgd="1" aria-label="Volgende dag"${dayOff(k)>=0?' disabled':''}>›</button></div></div>
  <div class="form"><label class="f">Je naam<input id="dname" value="${esc(DG.name)}" autocomplete="off" maxlength="30"></label><label class="f">Clubcode (mag leeg)<input id="dclub" value="${esc(DG.club)}" autocomplete="off" maxlength="30" placeholder="bijv. bc-de-troef"></label><button class="btn" data-a="dname">Opslaan</button></div>
  ${DG.club?`<div class="seg" role="group" aria-label="Wie in de stand"><button data-dsc="alle" aria-pressed="${DG.scope!=='club'}">Iedereen</button><button data-dsc="club" aria-pressed="${DG.scope==='club'}">Alleen club ${esc(DG.club)}</button></div>`:''}
  ${srv}<p><strong>${done} van ${DGN} gespeeld</strong>${avg!=null?`, gemiddeld ${avg}%`:''}.</p>
  <div class="dgg">${cards}</div>${leerHtml()}${statsHtml()}${rank}<details class="leer"${DG.open?' open':''} data-dgopen="1"><summary>Week, maand en jouw verloop</summary>${SUPA.url?`<h3>Stand van de week</h3>${rangeTable('week')}<h3>Stand van de maand</h3>${rangeTable('maand')}`:''}${histHtml()||'<p class="sm">Je verloop verschijnt zodra je op twee dagen gespeeld hebt.</p>'}</details>`;
 if(avg!=null){try{const H=JSON.parse(localStorage.getItem('bridge-dagavg'))||{};if(H[k]!==avg){H[k]=avg;localStorage.setItem('bridge-dagavg',JSON.stringify(H));}}catch(e){}}
}
async function renderDagInfo(){const g=games.dag;if(!g||!g.dag){$('lesinfo').innerHTML='';return;}const [k,i]=g.dag;
 if(!g.done&&g.phase!=='passout'){$('lesinfo').innerHTML=`<h2>Spel ${i+1}</h2><p class="sm">Gever ${SEAT[i%4]}. ${vulTxt(vulOf(i+1))} Na afloop zie je wat anderen bij dit spel deden.</p>`;return;}
 const t=DG.dd[k+':'+i];
 if(!t){$('lesinfo').innerHTML=`<h2>Spel ${i+1}: uitslagen</h2><p class="sm">${wOk?'Bezig met rekenen…':'De rekenmodule laadt nog.'}</p>`;ddTab(k,i).then(x=>{if(x&&games.dag===g)renderDagInfo();});return;}
 const f=fieldOf(k,i),mp=mpOf(f),ord=f.map((r,j)=>({r,m:mp[j]})).sort((a,b)=>b.r.score-a.r.score);
 const ddRows=[0,2,1,3].map(d=>`<tr><td>${SEAT[d]}</td>${['N','S','H','D','C'].map(tr=>`<td>${t[tr][d]}</td>`).join('')}</tr>`).join('');
 $('lesinfo').innerHTML=`<h2>Spel ${i+1}: uitslagen</h2>
  <div class="scroll"><table><thead><tr><th>Speler</th><th>Contract</th><th>Slagen</th><th>Score NZ</th><th>%</th><th></th></tr></thead><tbody>${ord.map(({r,m})=>`<tr${r.me?' class="me"':''}><td>${esc(r.name)}${r.comp?' <span class="sm">(NBB Standaard Hoog)</span>':''}</td><td>${conStr(r)}${r.decl?' '+r.decl:''}</td><td>${r.con==='P'?'–':r.tricks}</td><td>${r.score>0?'+':''}${r.score}</td><td>${m==null?'–':m+'%'}</td><td>${r.play?`<button class="btn sm2" data-rvn="${esc(r.name)}">Bekijk</button>`:''}</td></tr>`).join('')}</tbody></table></div>${replayHtml(k,i)}
  <h3>Wat kon er met perfect spel?</h3><p class="sm">Slagen voor de leider, per troefkleur.</p>
  <div class="scroll"><table><thead><tr><th>Leider</th>${['N','S','H','D','C'].map(tr=>`<th>${rs(tr==='N'?'SA':SYM[tr])}</th>`).join('')}</tr></thead><tbody>${ddRows}</tbody></table></div>`;}
/* kansanalyse: per kaart van jou, gemiddeld over verdelingen die passen bij wat jij kon weten */
function stateAt(g,i){const s=g.seq.slice(0,i),t0=i-(i%4);let ns=0,ew=0,res=[],turn=g.seq[0].p,last=null;
 for(let j=0;j+4<=t0;j+=4){const tr=s.slice(j,j+4),w=winner(tr,g.trump);if(side(w.p)===0)ns++;else ew++;res.push(side(w.p)?'ew':'ns');last=tr;}
 const leads={};s.forEach((x,j)=>{if(j%4===0&&!leads[x.p])leads[x.p]=x.c.s;});
 return{...g,hands:g.orig.map((h,p)=>h.filter(c=>!s.some(x=>x.p===p&&same(x.c,c)))),trick:s.slice(t0),played:s.map(x=>x.c),seq:s,ns,ew,res,last,leads,turn:g.seq[i].p,done:false};}
async function chanceAna(g){if(g.chance||!wOk)return;g.chance={busy:true,done:0,items:[]};const us=userSeats(g),idx=g.seq.map((x,i)=>i).filter(i=>us.includes(g.seq[i].p));
 const tot=idx.length;
 try{for(const i of idx){const s=stateAt(g,i),p=g.seq[i].p,leg=legal(s,p);g.chance.done++;
   if(leg.length<2||eqClasses(s,leg)<2)continue;const inp=simInput(s,p);inp.n=30;inp.ms=1600;
   const r=await callC(inp);if(!r||r.n<8||!r.mk)continue;const v=c=>({mk:(r.mk[K(c)]||0)/r.n,av:(r.sum[K(c)]||0)/r.n});
   const mine=v(g.seq[i].c);let best=null,bc=null;for(const c of leg){const x=v(c);if(!best||x.mk>best.mk+1e-9||(Math.abs(x.mk-best.mk)<1e-9&&x.av>best.av)){best=x;bc=c;}}
   if(best.mk-mine.mk>=.1||(Math.abs(best.mk-mine.mk)<.1&&best.av-mine.av>=.4))g.chance.items.push({i,p,c:g.seq[i].c,bc,mine,best,n:r.n});
   if(g===cur())renderStatus();}
  g.chance.busy=false;leerAdd(g);}catch(e){g.chance={err:String(e.message||e)};}
 if(g===cur())renderStatus();}
function chanceHtml(g){const C=g.chance;if(!C)return'';if(C.err)return`<p class="sm">De kansanalyse lukte niet.</p>`;
 const head=`<h3>Kansanalyse</h3><p class="sm">Hier telt alleen wat jij op dat moment kon weten: je eigen kaarten, de dummy, het bieden en de kaarten die al gespeeld waren. Per kaart heeft de rekenmodule tientallen verdelingen van de onzichtbare kaarten doorgerekend die daarbij passen.</p>`;
 if(C.busy)return head+`<p class="sm">Bezig: kaart ${C.done} doorgerekend…</p>`;
 const pct=x=>Math.round(100*x)+'%',dS=side(g.decl)===side(g.me);
 if(!C.items.length)return head+`<p><strong>Geen duidelijke fouten:</strong> bij elke kaart koos je een speelwijze met de beste kansen.</p>`;
 return head+`<ul class="ana">${C.items.map(it=>`<li class="bad"><strong>Slag ${Math.floor(it.i/4)+1}, ${SEAT[it.p]}:</strong> je speelde ${rs(cname(it.c))}. Met ${rs(cname(it.bc))} ${dS?'maak je het contract':'gaat het contract down'} in ${pct(it.best.mk)} van de verdelingen, met jouw kaart in ${pct(it.mine.mk)}. Gemiddeld ${it.best.av.toFixed(1)} tegen ${it.mine.av.toFixed(1)} slagen vanaf dat moment.</li>`).join('')}</ul>`;}
/* ---------- claimen ---------- */
function claimHtml(g){const n=g.hands[g.turn].length,b=[];for(let k=n;k>=0;k--)b.push(`<button class="btn" data-cl="${k}">${k===n?`Alle ${n}`:k}</button>`);
 return `<div class="tip"><strong>Hoeveel van de laatste ${n} slagen claim je?</strong><div class="row">${b.join('')}</div>${g.claimMsg?`<p>${g.claimMsg}</p>`:''}</div>`;}
async function doClaim(g,n){if(g.done)return;const rem=g.hands[g.turn].length;let ok=false;
 if(wOk){try{const r=await call({op:'solve',H:g.hands,T:g.trump,first:g.trick.length?g.trick[0].p:g.turn,table:g.trick.map(x=>x.c)});ok=n<=Math.max(...r.map(x=>x.sc));}catch(e){ok=false;}}
 if(!ok){g.claimMsg=wOk?'De tegenstanders accepteren de claim niet. Speel verder.':'Claimen kan alleen als de rekenmodule geladen is.';render();return;}
 const us=side(g.me);if(us===0){g.ns+=n;g.ew+=rem-n;}else{g.ew+=n;g.ns+=rem-n;}
 for(let k=0;k<rem;k++)g.res.push((k<n)===(us===0)?'ns':'ew');
 g.claimed=n;g.claimOpen=false;g.trick=[];g.hands=g.hands.map(()=>[]);g.done=true;tok++;
 if(g.kind==='wed')wedRecord(g);if(g.kind==='dag')dagRecord(g);if(wOk)analyse(g);render();}
/* ---------- leerpunten ---------- */
const LEERK={uit:['Uitkomen',[['les',11],['ws','uitkomen']]],teg:['Tegenspel',[['les',12],['ws','signalen'],['ws','forcerend']]],troef:['Troef trekken of niet',[['les',7],['ws','kruistroef'],['ws','omkeren']]],
 houd:['Ophouden en de gevaarlijke hand',[['les',9],['ws','vermijden']]],kaart:['De juiste kaart in een kleur: snijden, korte kant',[['les',4],['les',1],['ws','zekerheid'],['ws','restricted']]],plan:['Speelplan: welke kleur eerst',[['les',8],['les',2]]]};
function leerCat(g,it){const def=side(it.p)!==side(g.decl);if(def)return it.i===0?'uit':'teg';
 if(g.trump&&(it.bc.s===g.trump)!==(it.c.s===g.trump))return'troef';
 if(!g.trump&&it.i<4&&g.seq[0].c.s===it.c.s)return'houd';
 if(it.bc.s===it.c.s)return'kaart';return'plan';}
function leerLoad(){try{return JSON.parse(localStorage.getItem('bridge-leer'))||[];}catch(e){return[];}}
function leerAdd(g){if(!g.dag||!g.chance||!g.chance.items)return;const [k,i]=g.dag,L=leerLoad().filter(x=>!(x.d===k&&x.b===i));
 for(const it of g.chance.items.filter(it=>userSeats(g).includes(it.p)||it.p===g.me))L.push({d:k,b:i,t:Math.floor(it.i/4)+1,c:leerCat(g,it),txt:`${SEAT[it.p]} speelde ${cname(it.c)}, beter was ${cname(it.bc)} (${it.best.mk-it.mine.mk>=.1?`${Math.round(100*it.best.mk)}% tegen ${Math.round(100*it.mine.mk)}% kans op het contract`:`gemiddeld ${it.best.av.toFixed(1).replace('.',',')} tegen ${it.mine.av.toFixed(1).replace('.',',')} slagen`}).`});
 try{localStorage.setItem('bridge-leer',JSON.stringify(L.slice(-300)));}catch(e){}}
function leerHtml(){const L=leerLoad();if(!L.length)return'';const by={};for(const x of L)(by[x.c]=by[x.c]||[]).push(x);
 const lk=([t,v])=>t==='les'?`<a href="#lessen" data-gol="${v}">les ${LES[v].title}</a>`:`<a href="#workshops" data-gow="${v}">workshop ${(WS.find(w=>w.id===v)||{}).name||v}</a>`;
 return `<details class="leer"><summary>Mijn leerpunten (${L.length})</summary><p class="sm">Uit de kansanalyse van je gespeelde toernooispellen, gegroepeerd per soort. Oefen het onderwerp dat het vaakst terugkomt.</p>
 ${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([c,xs])=>`<h4>${LEERK[c][0]} · ${xs.length}×</h4><p class="sm">Oefenen: ${LEERK[c][1].map(lk).join(', ')}.</p><ul>${xs.slice(-3).reverse().map(x=>`<li>${dayLabel(x.d)}, spel ${x.b+1}, slag ${x.t}: ${rs(x.txt)}</li>`).join('')}</ul>`).join('')}</details>`;}
/* ---------- stand over een week of maand, en je eigen verloop ---------- */
DG.rng='dag';DG.rows={};
async function dagRange(r){if(!SUPA.url)return;const n=r==='week'?7:30,from=dayKey(-(n-1)),key=r+':'+from;if(DG.rows[key])return;DG.rows[key]='laden';
 try{const x=await fetch(`${SUPA.url}/rest/v1/results?day=gte.${from}&select=day,board,name,score,club&limit=20000`,{headers:{apikey:SUPA.key}});DG.rows[key]=x.ok?await x.json():[];}catch(e){DG.rows[key]=[];}
 if(view==='toernooi')renderDag();}
function rangeTable(r){const n=r==='week'?7:30,from=dayKey(-(n-1)),rows=DG.rows[r+':'+from];if(!rows||rows==='laden'){dagRange(r);return'<p class="sm">Laden…</p>';}
 const by={};for(const x of rows.filter(x=>DG.scope!=='club'||!DG.club||(x.club||'').toLowerCase()===DG.club.toLowerCase()))(by[x.day+':'+x.board]=by[x.day+':'+x.board]||[]).push(x);const P={};
 for(const list of Object.values(by)){if(list.length<2)continue;const mp=mpOf(list);list.forEach((x,j)=>{(P[x.name]=P[x.name]||[]).push(mp[j]);});}
 const T=Object.entries(P).map(([nm,a])=>({nm,c:a.length,p:Math.round(a.reduce((s,v)=>s+v,0)/a.length)})).filter(x=>x.c>=(r==='week'?6:12)).sort((a,b)=>b.p-a.p);
 if(!T.length)return`<p class="sm">Nog te weinig spellen om een ${r}stand te maken. Je komt erin vanaf ${r==='week'?6:12} gespeelde spellen.</p>`;
 return`<div class="scroll"><table><thead><tr><th>Speler</th><th>Spellen</th><th>Gemiddeld</th></tr></thead><tbody>${T.map(x=>`<tr${x.nm===DG.name.trim()?' class="me"':''}><td>${esc(x.nm)}</td><td>${x.c}</td><td>${x.p}%</td></tr>`).join('')}</tbody></table></div><p class="sm">Alleen spelers vergeleken, zonder de computer. Een spel telt mee als minstens twee mensen het speelden.</p>`;}
function histHtml(){let H={};try{H=JSON.parse(localStorage.getItem('bridge-dagavg'))||{};}catch(e){}const ks=Object.keys(H).sort().slice(-21);if(ks.length<2)return'';
 return`<h3>Jouw verloop</h3><div class="hist" role="img" aria-label="Je gemiddelde per dag">${ks.map(k=>`<div title="${dayLabel(k)}: ${H[k]}%"><i style="height:${Math.max(4,H[k])}%"></i><span>${H[k]}</span></div>`).join('')}</div><p class="sm">Je gemiddelde per dag, de laatste ${ks.length} dagen. 50% is gemiddeld.</p>`;}
/* ---------- spel terugkijken, kaart voor kaart ---------- */
DG.rv=null;
const playStr=g=>g.seq.map(x=>x.c.s+RANKS[x.c.r-2]).join(',')+(g.claimed!=null?';'+g.claimed:'');
function replayHtml(k,i){const R=DG.rv;if(!R||R.k!==k||R.i!==i)return'';const H0=dagDeals(k)[i],[pl,cl]=R.play.split(';'),cards=pl?pl.split(',').map(card1):[];
 const lead=(('NESW'.indexOf(R.decl))+1)%4,seq=[];let t=lead,tr=[];for(const c of cards){let p=t;if(tr.length)p=(tr[tr.length-1].p+1)%4;tr.push({p,c});seq.push({p,c});if(tr.length===4){t=winner(tr,R.trump).p;tr=[];}}
 const st=Math.max(0,Math.min(R.step,seq.length)),done=seq.slice(0,st),H=H0.map((h,p)=>h.filter(c=>!done.some(x=>x.p===p&&same(x.c,c)))),cur=done.slice(done.length-((done.length%4)||(done.length?4:0)));
 const mid=`<strong>Slag ${Math.max(1,Math.ceil(st/4))}</strong>${cur.map(x=>`${SEAT[x.p][0]} ${rs(cname(x.c))}`).join('<br>')}`;
 return`<div class="panel rv"><h3 style="margin-top:0">${esc(R.name)}: ${conStr(R)}${R.decl?' '+R.decl:''}</h3>${R.auc?`<p class="sm">Bieden: ${R.auc.split('-').map(b=>rs(bname(b))).join(' – ')}</p>`:''}
  ${dia(H,mid)}<div class="row"><button class="btn" data-rv="0">⏮</button><button class="btn" data-rv="${st-4<0?0:st-((st%4)||4)}">‹ Slag</button><button class="btn" data-rv="${Math.max(0,st-1)}">‹</button><button class="btn" data-rv="${Math.min(seq.length,st+1)}">›</button><button class="btn" data-rv="${Math.min(seq.length,st+4-(st%4))}">Slag ›</button><button class="btn" data-rv="${seq.length}">⏭</button></div>
  <p class="sm">Kaart ${st} van ${seq.length}.${cl!=null&&st===seq.length?` Daarna claimde de leider ${cl} slagen.`:''}</p></div>`;}
function eqClasses(g,leg){const gone=new Set(g.played.map(K));const cls=new Set();for(const c of leg){let top=c.r;while(top<14){const n={s:c.s,r:top+1};if(leg.some(x=>same(x,n))||gone.has(K(n)))top++;else break;}cls.add(c.s+top);}return cls.size;}
