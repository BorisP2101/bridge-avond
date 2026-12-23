/* ---------- dagtoernooi: 12 spellen per dag, met bieden, tegen drie computers ---------- */
/* Supabase: vul hier de projectlink en de publieke (anon) sleutel in. Leeg = alleen lokaal. */
const SUPA={url:'https://oblvouckpcjfxknmkdkg.supabase.co',key:'sb_publishable_yyKoEbHRUzVF0JzdBU9HkQ_kZH2LbjX'};
const DGN=12;
let DG={day:dayKey(0),name:(()=>{try{return localStorage.getItem('bridge-naam')||'';}catch(e){return'';}})(),field:{},busy:false,err:'',dd:{}};
const dayOff=k=>dayNum(k)-dayNum(dayKey(0));
function dagDeals(k){const R=mulberry(hash('dag:'+k));return Array.from({length:DGN},()=>{const d=deck(R);return[0,1,2,3].map(i=>d.slice(i*13,i*13+13));});}
function dagGame(k,i){const g=newGame({H:dagDeals(k)[i],phase:'auction',auc:{A:[],dealer:i%4},kind:'dag',seed:'dag:'+k+':'+i});g.dag=[k,i];return g;}
function dagLoad(k){try{return JSON.parse(localStorage.getItem('bridge-dag:'+k))||{};}catch(e){return{};}}
function dagSave(k,d){try{localStorage.setItem('bridge-dag:'+k,JSON.stringify(d));}catch(e){}}
const conStr=r=>r.con==='P'?'Gepast':rs(r.con[0]+den(r.con[1]==='N'?null:r.con[1]))+(r.con.slice(2)||'');
function dagRecord(g){const [k,i]=g.dag,A=g.auc.A,c=contractOf(A);
 const r=c?{con:c.level+(c.trump||'N')+(c.dbl===2?'XX':c.dbl?'X':''),decl:'NESW'[c.decl],tricks:side(c.decl)===0?g.ns:g.ew,score:nsScore(g)}:{con:'P',decl:'',tricks:0,score:0};
 r.auc=A.map(x=>x.b).join('-');const L=dagLoad(k);if(L[i])return;L[i]=r;dagSave(k,L);
 const name=DG.name.trim();if(SUPA.url&&name)fetch(SUPA.url+'/rest/v1/results',{method:'POST',headers:{apikey:SUPA.key,'Content-Type':'application/json',Prefer:'return=minimal'},
  body:JSON.stringify({day:k,board:i+1,name,con:r.con,decl:r.decl,tricks:r.tricks,score:r.score,auction:r.auc})}).then(()=>dagFetch(true)).catch(()=>{});
 renderDag();}
async function dagFetch(force){const k=DG.day;if(!SUPA.url||DG.busy||(!force&&DG.field[k]))return;DG.busy=true;
 try{const r=await fetch(`${SUPA.url}/rest/v1/results?day=eq.${k}&select=board,name,con,decl,tricks,score&limit=5000`,{headers:{apikey:SUPA.key}});
  if(!r.ok)throw new Error('status '+r.status);DG.field[k]=await r.json();DG.err='';}catch(e){DG.err='De uitslagen van anderen konden niet geladen worden.';}
 DG.busy=false;if(view==='toernooi'){renderDag();renderDagInfo();}}
/* met perfect spel: slagen per troefkleur en leider */
async function ddTab(k,i){const key=k+':'+i;if(DG.dd[key])return DG.dd[key];
 try{const c=JSON.parse(localStorage.getItem('bridge-dd:'+key));if(c){DG.dd[key]=c;return c;}}catch(e){}
 if(!wOk)return null;const H=dagDeals(k)[i],t={};
 for(const tr of ['N','S','H','D','C']){t[tr]=[];for(const d of [0,1,2,3]){const r=await call({op:'solve',H,T:tr==='N'?null:tr,first:(d+1)%4,table:[]});t[tr][d]=13-Math.max(...r.map(x=>x.sc));}}
 DG.dd[key]=t;try{localStorage.setItem('bridge-dd:'+key,JSON.stringify(t));}catch(e){}return t;}
function compRes(k,i,t){const H=dagDeals(k)[i],A=compAuc(H,i%4),c=contractOf(A);if(!c)return{name:'Computer',con:'P',decl:'',tricks:0,score:0,comp:true};
 const tr=t[c.trump||'N'][c.decl],ns=side(c.decl)===0;const sc=score(c.level,c.trump,c.dbl||0,tr);
 return{name:'Computer',con:c.level+(c.trump||'N')+(c.dbl===2?'XX':c.dbl?'X':''),decl:'NESW'[c.decl],tricks:tr,score:ns?sc:-sc,comp:true};}
function fieldOf(k,i){const me=dagLoad(k)[i],out=[],name=DG.name.trim()||'Jij';
 if(me)out.push({...me,name,me:true});
 for(const r of (DG.field[k]||[]))if(r.board===i+1&&r.name!==name)out.push(r);
 const t=DG.dd[k+':'+i];if(t)out.push(compRes(k,i,t));return out;}
function mpOf(list){return list.map(a=>{if(list.length<2)return null;let p=0;for(const b of list)if(b!==a)p+=a.score>b.score?2:a.score===b.score?1:0;return Math.round(100*p/(2*(list.length-1)));});}
function renderDag(){
 const k=DG.day,L=dagLoad(k),done=Object.keys(L).length,H12=dagDeals(k);
 const pc=[];for(let i=0;i<DGN;i++)if(L[i]){const f=fieldOf(k,i),m=mpOf(f)[0];if(m!=null)pc.push(m);}
 const avg=pc.length?Math.round(pc.reduce((a,b)=>a+b,0)/pc.length):null;
 const cards=Array.from({length:DGN},(_,i)=>{const r=L[i],f=r?fieldOf(k,i):null,m=f?mpOf(f)[0]:null,on=games.dag&&games.dag.dag&&games.dag.dag[0]===k&&games.dag.dag[1]===i;
  return `<button class="dgb${r?' done':''}${on?' on':''}" data-dg="${i}"><strong>Spel ${i+1}</strong><span>gever ${SEAT[i%4]}</span><span>${r?`${conStr(r)}${r.decl?' '+r.decl:''}${r.con!=='P'?' · '+r.tricks+' sl.':''} · ${r.score>0?'+':''}${r.score}${m!=null?' · '+m+'%':''}`:on?'bezig':'nog spelen'}</span></button>`;}).join('');
 // ranking van de dag
 let rank='';const F=DG.field[k]||[];
 if(F.length||done){const by={};for(const r of F){(by[r.name]=by[r.name]||[]).push(r);}const nm=DG.name.trim()||'Jij';by[nm]=Object.entries(L).map(([i,r])=>({...r,board:+i+1}));
  const rows=Object.entries(by).map(([n,rs0])=>{const ps=rs0.map(r=>{const f=fieldOf(k,r.board-1);const j=f.findIndex(x=>(x.name===n)||(x.me&&n===nm));return j>=0?mpOf(f)[j]:null;}).filter(x=>x!=null);
   return{n,cnt:rs0.length,p:ps.length?Math.round(ps.reduce((a,b)=>a+b,0)/ps.length):null};}).sort((a,b)=>(b.p??-1)-(a.p??-1));
  rank=`<h3>Stand van de dag</h3><div class="scroll"><table><thead><tr><th>Speler</th><th>Spellen</th><th>Gemiddeld</th></tr></thead><tbody>${rows.map(r=>`<tr${r.n===nm?' class="me"':''}><td>${esc(r.n)}</td><td>${r.cnt}</td><td>${r.p==null?'–':r.p+'%'}</td></tr>`).join('')}</tbody></table></div>
  <p class="sm">Per spel vergelijk je je score met iedereen die het spel speelde, en met de computer die het met het spiekbriefje biedt. Een score van 50% is gemiddeld.</p>`;}
 const srv=SUPA.url?(DG.err?`<p class="sm">${DG.err} <button class="btn sm2" data-a="dfetch">Opnieuw</button></p>`:`<p class="sm">Uitslagen van anderen worden gedeeld. ${DG.name.trim()?'':'<strong>Vul je naam in</strong> om mee te doen in de stand.'}</p>`):
  `<p class="sm">De gedeelde uitslagen staan nog niet aan. Je ziet nu je eigen uitslagen en die van de computer.</p>`;
 $('dagtop').innerHTML=`<div class="top"><div><h2>Dagtoernooi</h2><p class="sm" style="margin:0">Elke dag twaalf nieuwe spellen. Jij zit Zuid, de computer speelt de andere drie handen en biedt met het spiekbriefje. Iedereen krijgt op dezelfde dag dezelfde spellen. Hebben jullie het contract, dan speel jij beide handen.</p></div>
  <div class="row" style="align-items:center;margin:0"><button class="btn" data-dgd="-1" aria-label="Vorige dag"${dayOff(k)<=-30?' disabled':''}>‹</button><strong style="min-width:13ch;text-align:center">${dayOff(k)===0?'Vandaag':dayLabel(k)}</strong><button class="btn" data-dgd="1" aria-label="Volgende dag"${dayOff(k)>=0?' disabled':''}>›</button></div></div>
  <div class="form"><label class="f">Je naam<input id="dname" value="${esc(DG.name)}" autocomplete="off" maxlength="30"></label><button class="btn" data-a="dname">Opslaan</button></div>
  ${srv}<p><strong>${done} van ${DGN} gespeeld</strong>${avg!=null?`, gemiddeld ${avg}%`:''}.</p>
  <div class="dgg">${cards}</div>${rank}`;
}
async function renderDagInfo(){const g=games.dag;if(!g||!g.dag){$('lesinfo').innerHTML='';return;}const [k,i]=g.dag;
 if(!g.done&&g.phase!=='passout'){$('lesinfo').innerHTML=`<h2>Spel ${i+1}</h2><p class="sm">Gever ${SEAT[i%4]}. Niemand is kwetsbaar. Na afloop zie je wat anderen bij dit spel deden.</p>`;return;}
 const t=DG.dd[k+':'+i];
 if(!t){$('lesinfo').innerHTML=`<h2>Spel ${i+1}: uitslagen</h2><p class="sm">${wOk?'Bezig met rekenen…':'De rekenmodule laadt nog.'}</p>`;ddTab(k,i).then(x=>{if(x&&games.dag===g)renderDagInfo();});return;}
 const f=fieldOf(k,i),mp=mpOf(f),ord=f.map((r,j)=>({r,m:mp[j]})).sort((a,b)=>b.r.score-a.r.score);
 const ddRows=[0,2,1,3].map(d=>`<tr><td>${SEAT[d]}</td>${['N','S','H','D','C'].map(tr=>`<td>${t[tr][d]}</td>`).join('')}</tr>`).join('');
 $('lesinfo').innerHTML=`<h2>Spel ${i+1}: uitslagen</h2>
  <div class="scroll"><table><thead><tr><th>Speler</th><th>Contract</th><th>Slagen</th><th>Score NZ</th><th>%</th></tr></thead><tbody>${ord.map(({r,m})=>`<tr${r.me?' class="me"':''}><td>${esc(r.name)}${r.comp?' <span class="sm">(spiekbriefje)</span>':''}</td><td>${conStr(r)}${r.decl?' '+r.decl:''}</td><td>${r.con==='P'?'–':r.tricks}</td><td>${r.score>0?'+':''}${r.score}</td><td>${m==null?'–':m+'%'}</td></tr>`).join('')}</tbody></table></div>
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
   if(leg.length<2)continue;const inp=simInput(s,p);inp.n=40;inp.ms=2500;
   const r=await call(inp);if(!r||r.n<8||!r.mk)continue;const v=c=>({mk:(r.mk[K(c)]||0)/r.n,av:(r.sum[K(c)]||0)/r.n});
   const mine=v(g.seq[i].c);let best=null,bc=null;for(const c of leg){const x=v(c);if(!best||x.mk>best.mk+1e-9||(Math.abs(x.mk-best.mk)<1e-9&&x.av>best.av)){best=x;bc=c;}}
   if(best.mk-mine.mk>=.1||(Math.abs(best.mk-mine.mk)<.1&&best.av-mine.av>=.4))g.chance.items.push({i,p,c:g.seq[i].c,bc,mine,best,n:r.n});
   if(g===cur())renderStatus();}
  g.chance.busy=false;}catch(e){g.chance={err:String(e.message||e)};}
 if(g===cur())renderStatus();}
function chanceHtml(g){const C=g.chance;if(!C)return'';if(C.err)return`<p class="sm">De kansanalyse lukte niet.</p>`;
 const head=`<h3>Kansanalyse</h3><p class="sm">Hier telt alleen wat jij op dat moment kon weten: je eigen kaarten, de dummy, het bieden en de kaarten die al gespeeld waren. Per kaart heeft de rekenmodule tientallen verdelingen van de onzichtbare kaarten doorgerekend die daarbij passen.</p>`;
 if(C.busy)return head+`<p class="sm">Bezig: kaart ${C.done} doorgerekend…</p>`;
 const pct=x=>Math.round(100*x)+'%',dS=side(g.decl)===side(g.me);
 if(!C.items.length)return head+`<p><strong>Geen duidelijke fouten:</strong> bij elke kaart koos je een speelwijze met de beste kansen.</p>`;
 return head+`<ul class="ana">${C.items.map(it=>`<li class="bad"><strong>Slag ${Math.floor(it.i/4)+1}, ${SEAT[it.p]}:</strong> je speelde ${rs(cname(it.c))}. Met ${rs(cname(it.bc))} ${dS?'maak je het contract':'gaat het contract down'} in ${pct(it.best.mk)} van de verdelingen, met jouw kaart in ${pct(it.mine.mk)}. Gemiddeld ${it.best.av.toFixed(1)} tegen ${it.mine.av.toFixed(1)} slagen vanaf dat moment.</li>`).join('')}</ul>`;}
