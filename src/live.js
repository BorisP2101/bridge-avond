/* ---------- samen live: bieden en spelen met je partner, elk op een eigen toestel ---------- */
let LV={v:0,state:null,timer:null,busy:false,err:''};
const lvKey=()=>SB.code.trim().toLowerCase();
const lvHost=()=>LV.state&&LV.state.host==='NESW'[SB.me];
async function lvReq(method,q,body,pref){const r=await fetch(`${SUPA.url}/rest/v1/tafels${q}`,{method,headers:{apikey:SUPA.key,'Content-Type':'application/json',...(pref?{Prefer:pref}:{})},body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw new Error('status '+r.status);const t=await r.text();return t?JSON.parse(t):null;}
async function lvStart(){LV.err='';const k=lvKey();
 try{const ex=await lvReq('GET',`?code=eq.${encodeURIComponent(k)}&select=state,v`);
  const nm=(DG.name.trim()||SEAT[SB.me]).slice(0,14);
  if(ex&&ex.length){LV.state=ex[0].state;LV.v=ex[0].v;LV.state.names={...(LV.state.names||{}),['NESW'[SB.me]]:nm};await lvPush();}
  else{LV.state={n:SB.n,opp:SB.opp,sys:SB.sys,dag:SB.dag||null,A:[],seq:[],play:false,host:'NESW'[SB.me],names:{['NESW'[SB.me]]:nm}};LV.v=1;await lvReq('POST','',{code:k,state:LV.state,v:1},'return=minimal');}
  lvApply();lvPoll();}catch(e){LV.err='Live samen bieden lukte niet: de tabel in Supabase ontbreekt misschien nog.';SB.live=false;renderSamen();}}
async function lvPush(){if(!SB.live||!LV.state)return;const old=LV.v;
 try{const r=await lvReq('PATCH',`?code=eq.${encodeURIComponent(lvKey())}&v=eq.${old}`,{state:LV.state,v:old+1,updated_at:new Date().toISOString()},'return=representation');
  if(r&&r.length){LV.v=old+1;}else await lvPull();}catch(e){LV.err='Verbinding verbroken, opnieuw proberen…';}}
async function lvPull(){try{const r=await lvReq('GET',`?code=eq.${encodeURIComponent(lvKey())}&select=state,v`);if(r&&r.length&&r[0].v!==LV.v){LV.state=r[0].state;LV.v=r[0].v;lvApply();}LV.err='';}catch(e){LV.err='Verbinding verbroken, opnieuw proberen…';}}
function lvPoll(){clearTimeout(LV.timer);if(!SB.live)return;LV.timer=setTimeout(async()=>{if(SB.live&&(view==='samen'||view==='samenspel')&&!LV.busy){LV.busy=true;await lvPull();LV.busy=false;}lvPoll();},1300);}
function lvApply(){const s=LV.state;if(!s)return;SB.n=s.n;SB.opp=s.opp;SB.sys=s.sys||'uit';SB.dag=s.dag||null;SB.A=s.A.slice();
 if(lvHost()&&s.dag&&aucDone(sbAuc())&&!contractOf(sbAuc()))lvRecord(null);
 /* de gastheer biedt en speelt voor de tegenstanders */
 if(lvHost()&&!aucDone(sbAuc())&&side(sbTurn())===1){sbAdvance();s.A=SB.A.slice();lvPush();}
 if(s.play){const g=lvBuild();if(!games.live||games.live.seq.length!==g.seq.length||games.live.seed!==g.seed){tok++;games.live=g;}
  if(games.live.done)lvRecord(games.live);
  if(view!=='samenspel'&&!LV.hold){location.hash='#samenspel';return;}if(view==='samenspel'){render();flow();}}
 else if(view==='samenspel'){games.live=null;location.hash='#samen';return;}
 if(view==='samen')renderSamen();}
function lvBuild(){const s=LV.state,A=sbAuc(),c=contractOf(A),H=sbHands(SB.code,s.n);
 const g=newGame({H,level:c.level,trump:c.trump,decl:c.decl,me:SB.me,kind:'live',seed:'live:'+lvKey()+':'+s.n});g.dbl=c.dbl;g.auc={A,dealer:sbDealer(s.n)};g.vul=s.dag?vulOf(s.n):null;
 for(const k of s.seq){const cd=card1(k),p=g.turn,h=g.hands[p];const x=h.find(y=>same(y,cd));if(!x)break;g.hands[p]=h.filter(y=>!same(y,cd));if(!g.trick.length&&!g.leads[p])g.leads[p]=cd.s;g.trick.push({p,c:cd});g.played.push(cd);g.seq.push({p,c:cd});g.turn=(p+1)%4;
  if(g.trick.length===4){const w=winner(g.trick,g.trump);if(side(w.p)===0)g.ns++;else g.ew++;g.res.push(side(w.p)===0?'ns':'ew');g.last=g.trick;g.trick=[];g.turn=w.p;if(!g.hands[0].length)g.done=true;}}
 return g;}
function lvPlayed(g){if(g.kind!=='live'||!LV.state)return;LV.state.seq=g.seq.map(x=>x.c.s+RANKS[x.c.r-2]);lvPush();}
const lvSeats=g=>g.me===g.decl?[g.decl,g.dummy]:g.me===g.dummy?[]:[g.me];
const lvBot=(g,p)=>lvHost()&&side(p)!==side(SB.me);
function renderLive(){const g=games.live;if(!g){$('livetop').innerHTML='';return;}
 $('livetop').innerHTML=`<div class="top"><div><h2>Samen spelen · spel ${SB.n}</h2><p class="sm" style="margin:0">Jij zit ${SEAT[SB.me]}, je partner ${SEAT[pard(SB.me)]}. De computer speelt Oost en West. ${g.me===g.dummy?'Jij bent de dummy: je partner speelt.':''} ${LV.err?esc(LV.err):''}</p></div><button class="btn" data-a="lvback">Terug naar het bieden</button></div>`;}
function lvRecord(g){const s=LV.state;if(!s||!s.dag||!lvHost()||!SUPA.url)return;LV.rec=LV.rec||{};const key=s.dag+':'+s.n;if(LV.rec[key])return;LV.rec[key]=1;
 const A=sbAuc(),c=contractOf(A),nm=`${(s.names&&s.names.S)||'Zuid'} & ${(s.names&&s.names.N)||'Noord'}`.slice(0,30);let r;
 if(!c||!g)r={con:'P',decl:'',tricks:0,score:0};else{const tr=side(c.decl)===0?g.ns:g.ew,sc=score(c.level,c.trump,c.dbl||0,tr,vulOf(s.n)[side(c.decl)]);r={con:c.level+(c.trump||'N')+(c.dbl===2?'XX':c.dbl?'X':''),decl:'NESW'[c.decl],tricks:tr,score:side(c.decl)===0?sc:-sc};}
 const row={day:s.dag,board:s.n,name:nm,...r,auction:A.map(x=>x.b).join('-'),play:c&&g?playStr(g):'',...(DG.club?{club:DG.club}:{})};
 const post=b=>fetch(SUPA.url+'/rest/v1/results',{method:'POST',headers:{apikey:SUPA.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(b)});
 post(row).then(x=>{if(x.status===400){const {play,club,...rest}=row;return post(rest);}}).catch(()=>{});}
