/* ---------- samen bieden ---------- */
let SB={code:'',n:1,me:2,opp:'p',A:[],pass:false,dd:null,ddKey:'',sys:'uit'};
const sbDealer=n=>(n-1)%4;
function sbHands(code,n){if(SB.dag)return dagDeals(SB.dag)[(n-1)%12];const R=mulberry(hash('samen:'+code.trim().toLowerCase()+':'+n)),d=deck(R);return[0,1,2,3].map(i=>d.slice(i*13,i*13+13));}
const sbAuc=()=>SB.A.map((b,i)=>({p:(sbDealer(SB.n)+i)%4,b}));
const sbTurn=()=>(sbDealer(SB.n)+SB.A.length)%4;
function sbAdvance(){const H=sbHands(SB.code,SB.n);for(let i=0;i<60;i++){const A=sbAuc();if(aucDone(A))return;const p=sbTurn();if(side(p)===0)return;SB.A.push(SB.opp==='c'?choose(A,p,H[p])[0]:'P');}}
function sbLink(forSeat){const q=new URLSearchParams({c:SB.code.trim(),n:SB.n,z:'NESW'[forSeat],o:SB.opp,y:SB.sys||'uit',a:SB.A.join('-')});return location.origin+location.pathname+'#samen?'+q.toString();}
function sbFromHash(qs){const q=new URLSearchParams(qs);if(!q.get('c'))return;
 SB={...SB,code:q.get('c'),n:Math.max(1,+q.get('n')||1),me:q.get('z')==='N'?0:2,opp:q.get('o')==='c'?'c':'p',sys:q.get('y')==='basis'?'basis':'uit',A:(q.get('a')||'').split('-').filter(Boolean),pass:false};}
function sbSync(){const u='#samen?'+new URLSearchParams({c:SB.code.trim(),n:SB.n,z:'NESW'[SB.me],o:SB.opp,y:SB.sys||'uit',a:SB.A.join('-')}).toString();if(location.hash!==u)history.replaceState(null,'',u);}
async function sbDD(){const key=SB.code+':'+SB.n;if(SB.ddKey===key||!wOk)return;SB.ddKey=key;SB.dd=null;
 const H=sbHands(SB.code,SB.n),out={};
 try{for(const t of [null,'S','H','D','C']){let best=0;for(const d of [0,2]){const r=await call({op:'solve',H,T:t,first:(d+1)%4,table:[]});best=Math.max(best,13-Math.max(...r.map(x=>x.sc)));}out[t||'N']=best;}
  SB.dd=out;}catch(e){SB.dd={err:true};}
 if(view==='samen')renderSamen();}
function compAuc(H,dealer){const A=[];for(let i=0;i<60&&!aucDone(A);i++){const p=(dealer+A.length)%4;A.push({p,b:choose(A,p,H[p])[0]});}return A;}
function renderSamen(){
 const el=$('samen');
 if(!SB.code){el.innerHTML=`<h2>Samen bieden</h2>
  <p>Oefen het bieden met je vaste partner. Jullie krijgen allebei hetzelfde spel, maar ieder ziet alleen zijn eigen hand.</p><ul><li><strong>Live:</strong> kies allebei dezelfde code, de een Zuid en de ander Noord. Je ziet elkaars biedingen meteen, en na het bieden spelen jullie het spel samen uit tegen twee computers.</li><li><strong>Via links:</strong> na elk bod stuur je een link naar je partner, bijvoorbeeld via WhatsApp. Handig als jullie niet tegelijk kunnen.</li></ul>
  <p>Na het bieden zien jullie alle vier de handen, hoeveel slagen er met perfect spel in elke kleur te halen zijn, en hoe de computer het spel met het spiekbriefje zou bieden.</p>
  <div class="form"><label class="f">Code (kies samen een woord)<input id="sbcode" value="${esc(SB.code||'')}" autocomplete="off" placeholder="bijvoorbeeld dinsdag"></label>
  <label class="f">Jij zit<select id="sbme"><option value="2"${SB.me===2?' selected':''}>Zuid</option><option value="0"${SB.me===0?' selected':''}>Noord</option></select></label>
  <label class="f">Spellen<select id="sbset"><option value="oefen"${!SB.dag?' selected':''}>oefenspellen bij de code</option><option value="dag"${SB.dag?' selected':''}${SUPA.url?'':' disabled'}>het dagtoernooi van vandaag, samen</option></select></label>
  <label class="f">Je naam (voor de stand)<input id="sbname" value="${esc(DG.name)}" maxlength="14" autocomplete="off"></label>
  <label class="f">Hoe<select id="sbmode"><option value="live"${SB.live!==false&&SUPA.url?' selected':''}${SUPA.url?'':' disabled'}>live, allebei online</option><option value="link"${SB.live===false||!SUPA.url?' selected':''}>via links</option></select></label>
  <label class="f">Tegenstanders<select id="sbopp"><option value="p"${SB.opp==='p'?' selected':''}>passen altijd</option><option value="c"${SB.opp==='c'?' selected':''}>computer biedt mee</option></select></label>
  <label class="f">Systeem (voor de tip en de computer)<select id="sbsys"><option value="uit"${SB.sys!=='basis'?' selected':''}>uitgebreid</option><option value="basis"${SB.sys==='basis'?' selected':''}>spiekbriefje</option></select></label>
  <label class="f">Spel<input id="sbn" inputmode="numeric" size="4" value="${SB.n}"></label><button class="btn pri" data-a="sbstart">Start</button></div>
  <p class="sm"><strong>Dagtoernooi samen:</strong> jullie spelen live de twaalf spellen van vandaag als Noord-Zuid tegen de computer. Jullie komen als paar in de stand van het dagtoernooi, bijvoorbeeld 'Anna & Bert'. De computer biedt dan altijd mee, met het uitgebreide systeem.</p>
  <p class="sm">Met dezelfde code en hetzelfde spelnummer krijgen jullie altijd dezelfde kaarten. Kies 'passen altijd' om rustig jullie eigen bieden te oefenen, of laat de computer meebieden voor de oefening met tussenbiedingen. Het werkt op vertrouwen: wie de link verandert, kan ook de andere hand zien.</p>`;return;}
 const H=sbHands(SB.code,SB.n),dealer=sbDealer(SB.n),A=sbAuc(),done=aucDone(A),turn=sbTurn(),me=SB.me,pt=pard(me);
 const head=`<div class="top"><div><h2>${SB.dag?`Dagtoernooi samen · spel ${SB.n} van 12`:`Samen bieden · spel ${SB.n}`}</h2><p class="sm" style="margin:0">Code ${esc(SB.code)} · jij zit ${SEAT[me]}, partner ${SEAT[pt]} · gever ${SEAT[dealer]} · tegenstanders ${SB.opp==='c'?'bieden mee':'passen'} · systeem ${SB.sys==='basis'?'spiekbriefje':'uitgebreid'}. ${vulTxt(SB.dag?vulOf(SB.n):null)}</p></div><button class="btn" data-a="sbquit">Andere code</button></div>`;
 const {Ms}=infer(A);
 const log=A.map((x,i)=>x.b==='P'&&!Ms[i]?'':`<li><strong>${SEAT[x.p]} ${rs(bname(x.b))}</strong>${Ms[i]?': '+rs(fmtM(Ms[i])):''}</li>`).join('');
 if(SB.pass){el.innerHTML=head+`<div class="panel"><h3 style="margin-top:0">Geef het toestel aan ${SEAT[me]}</h3><p>${SEAT[pd(me)]}, niet kijken. ${SEAT[me]}: tik op de knop om je kaarten te zien.</p><button class="btn pri" data-a="sbshow">Ik ben ${SEAT[me]}</button></div>`;return;}
 let box='';
 if(done){const c=contractOf(A);
  const ddT=SB.dd&&!SB.dd.err?`<table><thead><tr><th>Troef</th>${['N','S','H','D','C'].map(t=>`<th>${rs(t==='N'?'SA':SYM[t])}</th>`).join('')}</tr></thead><tbody><tr><td>Slagen voor Noord-Zuid</td>${['N','S','H','D','C'].map(t=>`<td>${SB.dd[t]}</td>`).join('')}</tr></tbody></table>`:SB.dd&&SB.dd.err?'<p class="sm">De rekenmodule gaf een fout.</p>':wOk?'<p class="sm">Bezig met rekenen…</p>':'<p class="sm">De rekenmodule laadt nog. De tabel verschijnt vanzelf.</p>';
  const CA=compAuc(H,dealer),cc=contractOf(CA);
  const cs=x=>x?`${rs(x.level+den(x.trump))}${x.dbl?(x.dbl===2?'XX':'X'):''} door ${SEAT[x.decl]}`:'iedereen past';
  let made='';if(c&&SB.dd&&!SB.dd.err&&side(c.decl)===0){const tr=SB.dd[c.trump||'N'];made=` Met perfect spel haalt Noord-Zuid in ${rs(den(c.trump))} ${tr} slagen: ${tr>=6+c.level?'het contract is te maken':'dat is te weinig'}. De tabel geldt voor de beste leider van jullie twee.`;}
  box=`<div class="panel"><h3 style="margin-top:0">Eindcontract: ${cs(c)}</h3><p>${made}</p>${ddT}
   <p>De computer biedt dit spel met ${SB.sys==='basis'?'het spiekbriefje':'het uitgebreide systeem'} zo: ${CA.map(x=>rs(bname(x.b))).join(' – ')}. Dat wordt ${cs(cc)}.</p>
   ${dia(H,`<strong>${c?rs(c.level+den(c.trump)):'–'}</strong>${c?SEAT[c.decl]+' speelt':''}`)}
   <div class="row" style="margin-top:12px">${SB.live?`${c?`<button class="btn pri" data-a="lvplay">${LV.state&&LV.state.play?'Terug naar het spel':SB.dag?'Speel het spel':'Speel het samen uit'}</button>`:''}${SB.dag&&SB.n>=12?'<a class="btn" href="#toernooi">Naar de stand</a>':'<button class="btn" data-a="sbnext">Volgend spel</button>'}`:`<button class="btn pri" data-a="sbnext">Volgend spel</button><button class="btn" data-a="sbsend" data-z="${pt}">Stuur de uitslag naar ${SEAT[pt]}</button>${c?'<button class="btn" data-a="sbplay">Speel dit spel</button>':''}`}</div></div>`;
  sbDD();}
 else if(turn===me){const leg=new Set(legalB(A,me)),st=ast(A),minL=st.last?+st.last[0]:1,lv=[];
  for(let l=minL;l<=7;l++)lv.push(['C','D','H','S','N'].map(d=>{const b=l+d;return`<button class="btn bb1" data-sbb="${b}"${leg.has(b)?'':' disabled'}>${rs(bname(b))}</button>`;}).join(''));
  const hint=SB.hint&&!SB.dag?choose(A,me,H[me]):null;
  box=`<p class="msg">Jouw beurt om te bieden.</p><div class="bb">${lv.join('')}</div><div class="row"><button class="btn" data-sbb="P">Pas</button><button class="btn" data-sbb="X"${leg.has('X')?'':' disabled'}>Doublet</button><button class="btn" data-sbb="XX"${leg.has('XX')?'':' disabled'}>Redoublet</button>${SB.dag?'':`<button class="btn" data-a="sbhint" aria-pressed="${!!SB.hint}">Tip</button>`}</div>${hint?`<div class="tip">${SB.sys==='basis'?'Het spiekbriefje zegt':'De computer zou bieden'}: <strong>${rs(bname(hint[0]))}</strong>. ${rs(hint[1])}</div>`:''}`;}
 else if(SB.live){box=`<div class="panel"><h3 style="margin-top:0">${SEAT[turn]} is aan de beurt</h3><p>${side(turn)===side(me)?`Wachten tot je partner biedt…`:'De computer biedt…'}</p><p class="sm">Live verbonden met code ${esc(SB.code)}. ${LV.err?esc(LV.err):''}</p></div>`;}
 else{const link=sbLink(pt);
  box=`<div class="panel"><h3 style="margin-top:0">${SEAT[pt]} is aan de beurt</h3><p>Stuur deze link naar je partner. Daarmee ziet ${SEAT[pt]} zijn eigen hand en het bieden tot nu toe.</p>
   <input class="lnk" readonly value="${esc(link)}" aria-label="Link voor ${SEAT[pt]}">
   <div class="row"><button class="btn pri" data-a="sbsend" data-z="${pt}">Delen of kopiëren</button><button class="btn" data-a="sbswap">Partner zit naast me</button></div>
   <p class="sm">Zitten jullie samen aan tafel, kies dan 'Partner zit naast me' en geef het toestel door.</p></div>`;}
 el.innerHTML=head+`<div class="two"><div><h3 style="margin-top:0">Jouw hand · ${SEAT[me]}</h3><div class="hand qh">${handRow(H[me])}</div><p class="sm">${hcp(H[me])} punten.</p>
  ${aucTable(A,dealer,!done)}${log?`<ul class="blog">${log}</ul>`:''}</div><div>${box}</div></div>`;
}
const pd=p=>pard(p);
async function sbSend(z,done){const link=sbLink(z),txt=done?`Bridge-avond, samen bieden: de uitslag van spel ${SB.n}.`:`Bridge-avond, samen bieden: spel ${SB.n}. ${SEAT[z]}, jij bent aan de beurt.`;
 try{if(navigator.share){await navigator.share({title:'Samen bieden',text:txt,url:link});return 'gedeeld';}}catch(e){if(e&&e.name==='AbortError')return '';}
 try{await navigator.clipboard.writeText(link);return 'Link gekopieerd';}catch(e){return 'Kopieer de link hierboven';}}
