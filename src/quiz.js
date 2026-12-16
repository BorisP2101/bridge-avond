/* ---------- biedquiz ---------- */
const RK={C:0,D:1,H:2,S:3};
const isBal=h=>['4333','4432','5332'].includes(DIA.map(s=>suit(h,s).length).sort((a,b)=>b-a).join(''));
const hon=(h,s)=>suit(h,s).filter(c=>c.r>=11).length;
const stop=(h,s)=>{const a=suit(h,s),n=a.length,has=r=>a.some(c=>c.r===r);return has(14)||has(13)&&n>=2||has(12)&&n>=3||has(11)&&n>=4;};
const desc=h=>`Je hebt ${hcp(h)} punten en ${DIA.map(s=>suit(h,s).length+' '+SN[s]).join(', ')}. `;
function openAns(h){
 const p=hcp(h),L=s=>suit(h,s).length,bal=isBal(h),base=desc(h);
 if(p<12){
  const lg=DIA.filter(s=>L(s)>=6).sort((a,b)=>L(b)-L(a))[0];
  if(lg&&p>=6&&p<=10){
   if(hon(h,lg)<2)return['Pas',base+`Je ${SN[lg]} zijn te zwak voor een zwakke opening: je wilt minstens twee honneurs (A, H, V of B) in de kleur.`];
   if(L(lg)>=7)return['3-niveau',base+`Zwak met een zevenkaart ${SN[lg]}: open 3${SYM[lg]}. Zo neem je de tegenpartij veel biedruimte af.`];
   if(lg==='C')return['Pas',base+'Een zeskaart klaveren kun je niet zwak openen, want 2♣ is de sterke opening.'];
   return['2'+SYM[lg],base+`Zwak met een goede zeskaart ${SN[lg]}: open 2${SYM[lg]}. Partner weet dan dat je 6–10 punten en zes ${SN[lg]} hebt.`];
  }
  if(lg&&p===11)return null;
  return['Pas',base+'Met minder dan 12 punten open je niet'+(lg?'. Voor een zwakke opening heb je 6–10 punten nodig.':'.')];
 }
 if(p>=22)return['2♣',base+'Met 22 punten of meer open je 2♣: sterk. Partner mag niet passen.'];
 if(bal&&p>=20&&p<=21)return['2SA',base+'Evenwichtig met 20–21 punten: 2SA.'];
 const fM=L('S')>=5||L('H')>=5;
 if(bal&&p>=15&&p<=17&&!fM)return['1SA',base+'Evenwichtig met 15–17 punten: 1SA. Daarmee vertel je partner in één bod bijna alles.'];
 if(fM){const s=L('S')>=L('H')?'S':'H';return['1'+SYM[s],base+`Je hebt vijf of meer ${SN[s]}: open 1${SYM[s]}.${L('S')>=5&&L('H')>=5?' Met twee vijfkaarten open je de hoogste.':''}${bal&&p>=15&&p<=17?' Een vijfkaart hoog gaat voor 1SA.':''}`];}
 const d=L('D'),c=L('C'),m=d>c?'D':c>d?'C':(d===3?'C':'D');
 return['1'+SYM[m],base+`Geen vijfkaart hoog${bal?' en niet 15–17 evenwichtig':''}: open je langste lage kleur.${d===c?(d===3?' Met 3-3 in de lage kleuren open je 1♣.':' Met evenveel ruiten als klaveren (4-4 of meer) open je 1♦.'):''}`];
}
function respAns(h,M){
 const p=hcp(h),L=s=>suit(h,s).length,sup=L(M),base=`Je hebt ${p} punten en ${sup} ${SN[M]}. `;
 if(p<6)return['Pas',base+'Met minder dan 6 punten pas je.'];
 if(sup>=3){const lv=p<=9?2:p<=12?3:4;return[lv+SYM[M],base+`Met 3 of meer ${SN[M]} hebben jullie samen minstens 8: een fit. Steun met 6–9 punten op 2, met 10–12 op 3 en met 13+ op 4.`];}
 if(M==='H'&&L('S')>=4)return['1♠',base+'Geen steun, wel vier schoppen: die bied je op 1-niveau.'];
 if(p<=9)return['1SA',base+`Geen steun${M==='H'?' en geen vier schoppen':''}, 6–9 punten: 1SA.`];
 const lg=(M==='H'?['D','C']:['H','D','C']).sort((a,b)=>L(b)-L(a))[0];
 return['Nieuwe kleur',base+`Geen steun, wel 10+ punten: bied je langste kleur op 2-niveau, hier 2${SYM[lg]}.`];
}
function ovAns(h,O){
 const p=hcp(h),L=s=>suit(h,s).length,base=desc(h);
 if(isBal(h)&&p>=15&&p<=18&&stop(h,O))return['1SA',base+`Evenwichtig, 15–18 punten en een stopper in ${SN[O]}: bied 1SA, net als een 1SA-opening.`];
 const g5=DIA.filter(s=>s!==O&&L(s)>=5&&hon(h,s)>=2).sort((a,b)=>L(b)-L(a)||RK[b]-RK[a])[0];
 if(g5&&p<=16){const lv=RK[g5]>RK[O]?1:2;if(p>=(lv===1?8:10))return['Volgbod',base+`Een goede vijfkaart ${SN[g5]} en ${p} punten: volgbod ${lv}${SYM[g5]}.${lv===2?' Op 2-niveau wil je minstens 10 punten.':''}`];}
 if(p>=12&&L(O)<=2&&DIA.every(s=>s===O||L(s)>=3))return['Doublet',base+`12+ punten, kort in ${SN[O]} en minstens drie kaarten in elke andere kleur: informatiedoublet. Partner kiest de troefkleur.`];
 if(p>=17)return['Doublet',base+'Met 17+ punten ben je te sterk voor een volgbod: eerst doublet, daarna bied je je eigen kleur.'];
 if(p<12)return['Pas',base+(g5?`Te weinig punten voor een volgbod in ${SN[g5]}.`:'Geen goede vijfkaart en geen 12 punten: pas.')];
 return null;
}
function negAns(h,P,O){
 const p=hcp(h),L=s=>suit(h,s).length,base=desc(h);
 if(p<6)return['Pas',base+'Met minder dan 6 punten pas je, ook na een tussenbod.'];
 if(P!=='H'&&O==='H'){
  if(L('S')===4)return['Doublet',base+'Negatief doublet: precies vier schoppen en 6+ punten. Met vijf schoppen bied je gewoon 1♠.'];
  if(L('S')>=5)return['1♠',base+'Met vijf of meer schoppen bied je 1♠ zelf. Het doublet belooft er precies vier.'];
 }
 if(P!=='H'&&O==='S'&&L('H')>=4)return['Doublet',base+'Negatief doublet: vier of meer harten en 6+ punten. Zelf 2♥ bieden zou 10+ punten beloven.'];
 if(P==='H'){
  if(L('H')>=3){const lv=p<=9?2:p<=12?3:4;return['Steun',base+`Met 3+ harten steun je partner gewoon, hier met ${lv}♥.`];}
  if(L('D')>=4&&L('C')>=4)return['Doublet',base+'Geen hartensteun, wel 4+ ruiten en 4+ klaveren: negatief doublet. Partner kiest.'];
 }
 if(p<=9&&stop(h,O))return['1SA',base+`Geen kleur om te laten zien, 6–9 punten en een stopper in ${SN[O]}: 1SA.`];
 return null;
}
const ansOf=()=>Q.t==='open'?openAns(Q.h):Q.t==='resp'?respAns(Q.h,Q.M):Q.t==='opp'?ovAns(Q.h,Q.O):negAns(Q.h,Q.P,Q.O);
const NEG=[['C','H'],['D','H'],['C','S'],['D','S'],['H','S']];
function newQ(){
 for(let i=0;i<20000;i++){
  Q.M=Math.random()<.5?'H':'S';Q.O=FAN[Math.floor(Math.random()*4)];
  if(Q.t==='neg'){const n=NEG[Math.floor(Math.random()*NEG.length)];Q.P=n[0];Q.O=n[1];}
  Q.h=deck().slice(0,13);const a=ansOf(),p=hcp(Q.h),r=Math.random();if(!a||a[0]==='Steun'&&r<.7)continue;
  if(Q.t==='open'?(/^(2[♦♥♠]|3-)/.test(a[0])||(p>=12?r<.6:r<.15)):Q.t==='resp'?(p>=4||r<.3):(p>=7||r<.25))break;
 }
 Q.pick=null;
}
function renderQ(){
 if(!Q.h||!ansOf())newQ();
 const [ans,why]=ansOf();
 const opts={open:['Pas','1♣','1♦','1♥','1♠','1SA','2♣','2♦','2♥','2♠','2SA','3-niveau'],
  resp:Q.M==='H'?['Pas','1♠','1SA','2♥','3♥','4♥','Nieuwe kleur']:['Pas','1SA','2♠','3♠','4♠','Nieuwe kleur'],
  opp:['Pas','Volgbod','1SA','Doublet'],
  neg:['Pas','Doublet',...(Q.O==='H'?['1♠']:[]),'1SA',...(Q.P==='H'?['Steun']:[])]}[Q.t];
 const qs={open:'Jij biedt als eerste. Wat open je met deze hand?',
  resp:`Je partner opent <strong>${rs('1'+SYM[Q.M])}</strong>. Wat antwoord je?`,
  opp:`Je rechtertegenstander opent <strong>${rs('1'+SYM[Q.O])}</strong>. Wat doe jij?`,
  neg:`Je partner opent <strong>${rs('1'+SYM[Q.P])}</strong>, je rechtertegenstander biedt <strong>${rs('1'+SYM[Q.O])}</strong>. Wat doe jij?`}[Q.t];
 const T=[['open','Wat open je?'],['resp','Partner opent 1♥ of 1♠'],['opp','Tegenstander opent'],['neg','Negatief doublet']];
 $('quiz').innerHTML=`<div class="chips" role="group" aria-label="Soort vraag">${T.map(([k,l])=>`<button class="chip" data-qt="${k}" aria-pressed="${Q.t===k}">${rs(l)}</button>`).join('')}</div>
 <p class="qq">${qs}</p>
 <div class="hand qh">${handRow(Q.h)}</div>
 <div class="row">${opts.map(o=>`<button class="btn${Q.pick?(o===ans?' good':o===Q.pick?' bad':''):''}" data-q="${o}"${Q.pick?' disabled':''}>${rs(o)}</button>`).join('')}</div>
 ${Q.pick?`<div class="fb"><strong>${Q.pick===ans?'Goed!':'Niet helemaal: het is '+rs(ans)+'.'}</strong> ${rs(why)}</div><button class="btn pri" data-a="qnext">Volgende hand</button>`:''}
 <p class="sm">${Q.ok} van ${Q.n} goed.</p>`;
}

