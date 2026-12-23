/* ---------- dagpuzzel ---------- */
const PZ0=Date.UTC(2026,11,1);
const dayKey=off=>{const d=new Date();d.setDate(d.getDate()+off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const dayNum=k=>{const[y,m,d]=k.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-PZ0)/864e5);};
const dayLabel=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'});};
let PO=0;
function pzLoad(){try{return JSON.parse(localStorage.getItem('bridge-puz'))||{};}catch(e){return{};}}
function pzSave(d){try{localStorage.setItem('bridge-puz',JSON.stringify(d));}catch(e){}}
const holding=h=>h.length?h.slice().reverse().map(c=>RN(c.r)).join(' '):'–';
function telQ(k){const R=mulberry(hash('puz-tel:'+k)),H=miniDeal(R),n=H[0],s=H[2],per=sure(n,s),ans=per.reduce((t,x)=>t+x.t,0);
 const opts=[];for(let v=Math.max(0,ans-2);opts.length<5;v++)opts.push(String(v));
 const why='Een vaste slag maak je zonder de slag af te geven. Tel per kleur de hoge kaarten op rij, en nooit meer dan de lengte van de langste hand. '+
  per.map(x=>`${SYM[x.su]} ${holding(suit(n,x.su))} tegenover ${holding(suit(s,x.su))}: ${x.t}.`).join(' ')+` Samen ${ans}.`;
 return{n,s,ans:String(ans),opts,why};}
function bidQ(k){const R=mulberry(hash('puz-bied:'+k)),t=['open','resp','opp','neg'][((dayNum(k)%4)+4)%4],q={t};
 for(let i=0;i<20000;i++){q.M=R()<.5?'H':'S';q.O=FAN[Math.floor(R()*4)];if(t==='neg'){const x=NEG[Math.floor(R()*NEG.length)];q.P=x[0];q.O=x[1];}
  q.h=deck(R).slice(0,13);const a=t==='open'?openAns(q.h):t==='resp'?respAns(q.h,q.M):t==='opp'?ovAns(q.h,q.O):negAns(q.h,q.P,q.O);if(!a)continue;
  const p=hcp(q.h),r=R();if(a[0]==='Steun'&&r<.7)continue;
  if(t==='open'?(/^(2[♦♥♠]|3-)/.test(a[0])||(p>=12?r<.6:r<.15)):t==='resp'?(p>=4||r<.3):(p>=7||r<.25)){q.ans=a[0];q.why=a[1];break;}}
 q.opts={open:['Pas','1♣','1♦','1♥','1♠','1SA','2♣','2♦','2♥','2♠','2SA','3-niveau'],
  resp:q.M==='H'?['Pas','1♠','1SA','2♥','3♥','4♥','Nieuwe kleur']:['Pas','1SA','2♠','3♠','4♠','Nieuwe kleur'],
  opp:['Pas','Volgbod','1SA','Doublet'],neg:['Pas','Doublet',...(q.O==='H'?['1♠']:[]),'1SA',...(q.P==='H'?['Steun']:[])]}[t];
 q.q={open:'Jij biedt als eerste. Wat open je?',resp:`Je partner opent ${'1'+SYM[q.M]}. Wat antwoord je?`,opp:`Je rechtertegenstander opent ${'1'+SYM[q.O]}. Wat doe jij?`,
  neg:`Je partner opent ${'1'+SYM[q.P]}, je rechtertegenstander biedt ${'1'+SYM[q.O]}. Wat doe jij?`}[t];
 return q;}
const pzOf=k=>PUZ[((dayNum(k)%PUZ.length)+PUZ.length)%PUZ.length];
const conOf=p=>({level:+p.con[0],trump:p.con[1]==='N'?null:p.con[1]});
function pzGame(k){const p=pzOf(k),c=conOf(p);
 const g=newGame({H:['N','E','S','W'].map(x=>parse(p.deal[x])),level:c.level,trump:c.trump,decl:2,me:p.me??2,lead:p.lead?card1(p.lead):null,kind:'puz',seed:'puz:'+k});g.pz=k;return g;}
function pzStreak(D){let n=0;for(let off=D[dayKey(0)]&&Object.keys(D[dayKey(0)]).length===3?0:-1;;off--){const x=D[dayKey(off)];if(x&&Object.keys(x).length===3)n++;else break;}return n;}
function renderPuz(){
 const k=dayKey(PO),D=pzLoad(),A=D[k]||{},T1=telQ(k),B=bidQ(k),P=pzOf(k),c=conOf(P);
 const ok={t:A.t===T1.ans,b:A.b===B.ans,s:A.s===String(P.k)},nDone=Object.keys(A).length,nOk=['t','b','s'].filter(x=>A[x]!=null&&ok[x]).length;
 const btns=(part,opts,ans,pick)=>`<div class="row">${opts.map((o,i)=>{const v=part==='s'?String(i):o;return`<button class="btn${pick!=null?(v===ans?' good':v===pick?' bad':''):''}" data-pz="${part}|${esc(v)}"${pick!=null?' disabled':''}>${rs(o)}</button>`;}).join('')}</div>`;
 const fb=(pick,good,why)=>pick==null?'':`<div class="fb"><strong>${good?'Goed!':'Niet helemaal.'}</strong> ${rs(why)}</div>`;
 const hid=`<div class="slip">?</div>`;
 const Hs=['N','E','S','W'].map(x=>parse(P.deal[x]));
 const pre=P.pre&&P.pre.length?` Gespeeld: ${P.pre.map((x,i)=>`${SEAT[(3+i)%4]} ${cname(card1(x))}`).join(', ')}.`:'';
 const diag=A.s!=null?dia(Hs,`<strong>${rs(P.con[0]+den(c.trump))}</strong>Zuid speelt`):P.me===3?`<div class="hand qh">${handRow(Hs[3])}</div>`:
  `<div class="dia"><div class="dn"><em>Noord</em>${slip(Hs[0],c.trump)}</div><div class="dw"><em>West</em>${hid}</div><div class="dc"><strong>${rs(P.con[0]+den(c.trump))}</strong>Zuid speelt</div><div class="de"><em>Oost</em>${hid}</div><div class="ds"><em>Zuid</em>${slip(Hs[2],c.trump)}</div></div>`;
 const ddTxt=A.s==null?'':`<p class="sm">Met de computer die alle kaarten kent: ${P.opts.map((o,i)=>`${rs(o)} geeft Noord-Zuid ${P.dd[i]} slagen`).join('; ')}. ${P.me===3?'Zuid heeft er 9 nodig.':`Je hebt er ${6+c.level} nodig.`}</p>`;
 const share=nDone===3?`<button class="btn" data-a="pzshare">Deel je score</button>`:'';
 $('puztop').innerHTML=`<div class="top"><div><h2>Dagpuzzel</h2><p class="sm" style="margin:0">Elke dag drie vragen: tellen, bieden en een speelprobleem. Iedereen krijgt op dezelfde dag dezelfde puzzel.</p></div>
  <div class="row" style="align-items:center;margin:0"><button class="btn" data-pzd="-1" aria-label="Vorige dag"${PO<=-60?' disabled':''}>‹</button><strong style="min-width:13ch;text-align:center">${PO===0?'Vandaag':dayLabel(k)}</strong><button class="btn" data-pzd="1" aria-label="Volgende dag"${PO>=0?' disabled':''}>›</button></div></div>
  <p class="sm">${nDone} van 3 beantwoord, ${nOk} goed. Reeks: ${pzStreak(D)} ${pzStreak(D)===1?'dag':'dagen'} op rij alles beantwoord. ${share}</p>
  <div class="pzg">
  <div class="panel"><h3 style="margin-top:0">1. Tellen</h3><p>Je speelt Sans Atout. Hoeveel vaste slagen hebben Noord en Zuid samen?</p>
   <p class="sm">Noord</p><div class="hand qh">${handRow(T1.n)}</div><p class="sm">Zuid</p><div class="hand qh">${handRow(T1.s)}</div>${btns('t',T1.opts,T1.ans,A.t)}${fb(A.t,ok.t,T1.why)}</div>
  <div class="panel"><h3 style="margin-top:0">2. Bieden</h3><p>${rs(B.q)}</p><div class="hand qh">${handRow(B.h)}</div>${btns('b',B.opts,B.ans,A.b)}${fb(A.b,ok.b,(A.b!=null&&!ok.b?'Het is '+B.ans+'. ':'')+B.why)}</div>
  <div class="panel"><h3 style="margin-top:0">3. ${rs(P.title)}</h3><p>${rs(P.q)}</p>${diag}${btns('s',P.opts,String(P.k),A.s)}${fb(A.s,ok.s,(A.s!=null&&!ok.s?'Het goede antwoord is: '+P.opts[P.k]+'. ':'')+P.why)}${ddTxt}
   ${A.s!=null?`<div class="row"><button class="btn pri" data-a="pzplay">Speel het spel uit</button></div>`:''}</div>
  </div>${installHtml()}`;
}
function renderPuzDeal(){const g=games.puz;if(!g||!g.pz){$('lesinfo').innerHTML='';return;}const P=pzOf(g.pz);
 $('lesinfo').innerHTML=`<h2>${rs(P.title)}</h2><p>${rs(P.q)}</p><details class="plan"><summary>Uitleg</summary><p>${rs(P.why)}</p></details>`;}
