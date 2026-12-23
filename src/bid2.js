/* ---------- uitgebreid biedsysteem: Stayman, transfers, RKCB, splinter, Jacoby 2SA, Michaels, Unusual 2SA ---------- */
let BSYS=null;/* tijdelijk vastgezet systeem, bijvoorbeeld in het dagtoernooi */
/* systeemkaarten: jij en je partner spelen jouw kaart, Oost-West altijd NBB Standaard Hoog */
const SYSN={nbb:'NBB Standaard Hoog','2o1':'2 over 1 manchforcing',basis:'Spiekbriefje'};
const normSys=v=>v==='uit'?'2o1':SYSN[v]?v:'nbb';
function mySys(){try{if(typeof view!=='undefined'&&view==='samen')return normSys(SB.sys);return normSys(S.sys);}catch(e){return'nbb';}}
function sysOf(p){if(BSYS)return BSYS;return p==null||side(p)===0?mySys():'nbb';}
const sysX=p=>sysOf(p)!=='basis';
const is4333=h=>DIA.map(s=>Ln(h,s)).sort((a,b)=>b-a).join('')==='4333';
const otherM=s=>s==='H'?'S':'H';
const kcOf=(h,t)=>h.filter(c=>c.r===14).length+(h.some(c=>c.s===t&&c.r===13)?1:0);
/* bijzondere biedingen van onze kant, en welke kleur we samen hebben afgesproken */
function ourBids(A,p){return A.map((x,i)=>({...x,i})).filter(x=>side(x.p)===side(p)&&x.b!=='P');}
function quietFor(A,p){return A.every(x=>side(x.p)===side(p)||x.b==='P');}
function natSuits(A,p){const our=ourBids(A,p),nat={};const add=(q,su,i)=>{(nat[q]=nat[q]||[]).push({s:su,i});};
 const b0=our[0];
 our.forEach((x,k)=>{const b=x.b;if(isCall(b))return;const su=b[1];
  if(b0&&(b0.b==='1N'||b0.b==='2N')&&k===1&&x.p!==b0.p){const lv=+b0.b[0]+1;if(b===lv+'D'){add(x.p,'H',x.i);return;}if(b===lv+'H'){add(x.p,'S',x.i);return;}if(b===lv+'C')return;}
  if(b0&&(b0.b==='1N'||b0.b==='2N')&&k===2&&our[1]&&our[1].b===(+b0.b[0]+1)+'C'&&b===(+b0.b[0]+1)+'D')return;
  if(b0&&k===1&&x.p!==b0.p&&+b0.b[0]===1&&majr(b0.b[1])&&(b==='2N'||isSplinter(b0.b,b))){add(x.p,b0.b[1],x.i);return;}
  if(su==='N')return;
  if(k>0&&our[k-1].b==='4N'&&our[k-1].p!==x.p)return;
  const opp=A.slice(0,x.i).filter(y=>side(y.p)!==side(p)&&!isCall(y.b)).map(y=>y.b[1]);if(opp.includes(su))return;
  add(x.p,su,x.i);});
 return{nat,our};}
function agreed(A,p){const {nat}=natSuits(A,p),a=nat[p]||[],b=nat[pard(p)]||[];let best=null,bi=-1;
 for(const x of [...a,...b]){if(a.some(y=>y.s===x.s)&&b.some(y=>y.s===x.s)&&x.i>bi){bi=x.i;best=x.s;}}return best;}
function isSplinter(op,b){if(isCall(b))return false;const M=op[1],l=+b[0],s=b[1];if(s===M||s==='N')return false;
 if(M==='H')return(s==='S'&&l===3)||((s==='C'||s==='D')&&l===4);return((s==='C'||s==='D'||s==='H')&&l===4);}
function ext(A,p){
 const SY=sysOf(p);if(SY==='basis')return null;
 const c=ctx(A,p),our=ourBids(A,p),bs=our.map(x=>x.b),quiet=quietFor(A,p),me=x=>x.p===p;
 if(c.k==='open')return{pick:h=>{const pts=hcp(h),bal=isBal(h);const r20=rule20(h);if(r20)return r20;if(bal&&pts>=20&&pts<=22)return['2N',`Evenwichtig met ${pts} punten: 2SA (20–22).`];if(pts>=23&&bal||pts>=20&&!bal)return['2C',`${pts} punten${bal?', evenwichtig':''}: de sterke opening 2♣.`];return null;},
  mean:b=>!isCall(b)&&b[0]==='1'&&b[1]!=='N'?Mm(10,21,{[b[1]]:majr(b[1])?5:b[1]==='D'?4:3}):b==='2N'?Mm(20,22,{},{bal:1}):b==='2C'?Mm(20,37,{},{al:'Sterk: 20+ punten, of 23+ evenwichtig. Partner mag niet passen',art:1,f:1}):null};
 if(c.k==='resp'&&c.op==='2C'&&quiet)return{pick:()=>null,mean:b=>b==='2D'?Mm(0,37,{},{al:'Wachtbod: zegt niets over ruiten',art:1}):null};
 /* --- Blackwood: antwoorden en vervolg --- */
 const i4=bs.lastIndexOf('4N');
 if(i4>=0&&quiet){const asker=our[i4].p,t=agreed(A.slice(0,our[i4].i),p);
  if(t){
   if(i4===bs.length-1&&asker!==p)return{pick:h=>{const k=kcOf(h,t),q=h.some(x=>x.s===t&&x.r===12);const b=k===1||k===4?'5C':k===0||k===3?'5D':q?'5S':'5H';
     return[b,`Antwoord op Blackwood: ${k} sleutelkaart${k===1?'':'en'} (de azen en ${SYM[t]}H)${k===2?(q?', met de troefvrouw':', zonder de troefvrouw'):''}.`];},
    mean:b=>({'5C':Mm(0,37,{},{al:'1 of 4 sleutelkaarten',art:1}),'5D':Mm(0,37,{},{al:'0 of 3 sleutelkaarten',art:1}),'5H':Mm(0,37,{},{al:'2 sleutelkaarten zonder de troefvrouw',art:1}),'5S':Mm(0,37,{},{al:'2 sleutelkaarten met de troefvrouw',art:1})})[b]||null};
   if(i4===bs.length-2&&asker===p)return{pick:h=>{const r=bs[bs.length-1],mine=kcOf(h,t);const opt={'5C':[1,4],'5D':[0,3],'5H':[2,2],'5S':[2,2]}[r];if(!opt)return['P','Pas.'];
     const th=mine+opt[1]<=5&&mine<=1?opt[1]:opt[0],miss=5-mine-th,pi=infer(A).I[pard(p)],tot=hcp(h)+pi.lo;
     let b=miss>=2?'5'+t:miss===1?'6'+t:(tot>=36?'7'+t:'6'+t);if(!legalB(A,p).includes(b))b=(miss>=2?'6':miss===1?'6':'7')+t;if(!legalB(A,p).includes(b))b='P';
     return[b,`Partner heeft ${th} sleutelkaart${th===1?'':'en'}, ik ${mine}: er ${miss===1?'ontbreekt er één':miss===0?'ontbreekt er geen':`ontbreken er ${miss}`}. ${miss>=2?'Geen slem.':miss===1?'Klein slem.':b[0]==='7'?'Groot slem.':'Klein slem.'}`];},mean:b=>null};
   if(i4<=bs.length-3)return{pick:()=>['P','Het contract is gekozen: pas.'],mean:()=>null};}}
 /* --- na een SA-opening --- */
 const b0=our[0];
 if(b0&&(b0.b==='1N'||b0.b==='2N')&&quiet&&our.every(x=>!isCall(x.b))){const lv=+b0.b[0]+1,St=lv+'C',TD=lv+'D',TH=lv+'H',one=b0.b==='1N',maxP=one?16:21;
  const opener=b0.p,resp=pard(opener);
  if(bs.length===1&&p===resp)return{pick:h=>{const pts=hcp(h),H=Ln(h,'H'),Sp=Ln(h,'S');
     if((one&&pts>=10||!one&&pts>=4)&&(H>=6||Sp>=6)&&pts<=15){const M=Sp>=6?'S':'H';return[(lv+2)+M,`Zes ${SN[M]} en genoeg voor de manche: meteen ${lv+2}${SYM[M]}.`];}
     if(H>=5||Sp>=5){const M=Sp>=H?'S':'H';if(!one&&pts<=3)return['P','0–3 punten: pas.'];return[M==='H'?TD:TH,`Vijf of meer ${SN[M]}: transfer. ${bname(M==='H'?TD:TH)} vraagt partner om ${lv}${SYM[M]} te bieden, zodat hij de leider wordt.`];}
     if((H===4||Sp===4)&&pts>=(one?8:4)&&!is4333(h))return[St,`${pts} punten en een vierkaart hoog: Stayman. ${bname(St)} vraagt naar een vierkaart hoog.`];
     return null;},
    mean:b=>b===St?Mm(one?8:4,37,{},{al:'Stayman: vraagt naar een vierkaart hoog',art:1,f:1}):b===TD?Mm(0,37,{H:5},{al:'Transfer naar harten',art:1,f:1}):b===TH?Mm(0,37,{S:5},{al:'Transfer naar schoppen',art:1,f:1}):null,_ret:1};
  if(bs.length===2&&p===opener&&[St,TD,TH].includes(bs[1]))return{pick:h=>{const pts=hcp(h);
     if(bs[1]===St){if(Ln(h,'H')>=4)return[lv+'H','Ik heb vier harten.'];if(Ln(h,'S')>=4)return[lv+'S','Ik heb vier schoppen.'];return[lv+'D','Ik heb geen vierkaart hoog.'];}
     const M=bs[1]===TD?'H':'S';if(one&&Ln(h,M)>=4&&pts>=17)return['3'+M,`Vier ${SN[M]} en een maximum: ik neem de transfer met een sprong aan.`];return[lv+M,`Partner heeft vijf ${SN[M]}: ik bied ${lv}${SYM[M]}.`];},
    mean:b=>{if(bs[1]===St)return b===lv+'D'?Mm(0,37,{},{al:'Geen vierkaart hoog',art:1}):b===lv+'H'?Mm(0,37,{H:4}):b===lv+'S'?Mm(0,37,{S:4}):null;const M=bs[1]===TD?'H':'S';return b===lv+M?Mm(0,37,{[M]:2}):b==='3'+M?Mm(17,17,{[M]:4}):null;}};
  if(bs.length===3&&p===resp&&[St,TD,TH].includes(bs[1]))return{pick:h=>{const pts=hcp(h),R=bs[2];
     if(bs[1]===St){const fM=R===lv+'H'&&Ln(h,'H')>=4?'H':R===lv+'S'&&Ln(h,'S')>=4?'S':null;
      if(one){if(pts>=16)return null;if(fM)return pts<=9?['3'+fM,`Een fit in ${SN[fM]}, 8–9 punten: uitnodigend.`]:['4'+fM,`Een fit in ${SN[fM]} en genoeg voor de manche.`];return pts<=9?['2N','Geen fit, 8–9 punten: 2SA nodigt uit.']:['3N','Geen fit, 10–15 punten: 3SA.'];}
      if(pts>=12)return null;return fM?['4'+fM,`Een fit in ${SN[fM]}: manche.`]:['3N','Geen fit: 3SA.'];}
     const M=bs[1]===TD?'H':'S',L=Ln(h,M);
     if(R==='3'+M&&one)return pts>=6?['4'+M,'Partner heeft vier kaarten steun en een maximum: manche.']:['P','Te weinig voor de manche: pas.'];
     if(one){if(pts<=7)return['P',`Zwak met ${SN[M]}: pas. ${lv}${SYM[M]} speelt beter dan 1SA.`];if(pts<=9)return L>=6?['3'+M,`Zes ${SN[M]} en 8–9 punten: uitnodigend.`]:['2N',`Vijf ${SN[M]} en 8–9 punten: 2SA nodigt uit.`];if(pts<=15)return L>=6?['4'+M,`Zes ${SN[M]}: manche.`]:['3N',`Vijf ${SN[M]} en manchekracht: partner kiest tussen 3SA en 4${SYM[M]}.`];return null;}
     if(pts>=12)return null;return L>=6?['4'+M,`Zes ${SN[M]}: manche.`]:['3N',`Vijf ${SN[M]}: partner kiest.`];},
    mean:b=>{const M=bs[1]===TD?'H':bs[1]===TH?'S':null;if(b==='2N')return Mm(8,9,{},{inv:1});if(b==='3N')return Mm(one?10:4,one?15:11);if(b==='P')return Mm(0,7);
     if(M){if(b==='3'+M)return Mm(8,9,{[M]:6},{inv:1});if(b==='4'+M)return Mm(one?10:4,15,{[M]:6});}
     if(!isCall(b)&&b[0]==='3')return Mm(8,9,{[b[1]]:4},{inv:1});if(!isCall(b)&&b[0]==='4')return Mm(10,15,{[b[1]]:4});return null;}};
  if(bs.length===4&&p===opener&&[St,TD,TH].includes(bs[1]))return{pick:h=>{const pts=hcp(h),R=bs[2],X=bs[3],mx=pts>=maxP;
     if(bs[1]===St){const s4=R===lv+'H'&&Ln(h,'S')>=4;
      if(X==='2N')return s4?(mx?['4S','Partner heeft vier schoppen (anders had hij Stayman niet gebruikt), ik ook, en een maximum.']:['3S','Partner heeft vier schoppen, ik ook, maar een minimum.']):(mx?['3N','Maximum: ik neem de uitnodiging aan.']:['P','Minimum: pas.']);
      if(X==='3N')return s4?['4S','Partner heeft vier schoppen, ik ook: 4♠.']:['P','Pas.'];
      if(X==='3H'||X==='3S')return mx?['4'+X[1],'Maximum: ik neem de uitnodiging aan.']:['P','Minimum: pas.'];return['P','Pas.'];}
     const M=bs[1]===TD?'H':'S',f3=Ln(h,M)>=3;
     if(X==='2N')return mx?(f3?['4'+M,`Drie ${SN[M]} en een maximum: manche.`]:['3N','Maximum, maar geen drie kaarten steun: 3SA.']):(f3?['3'+M,`Drie ${SN[M]}, minimum: 3${SYM[M]}.`]:['P','Minimum: pas.']);
     if(X==='3'+M)return mx||f3&&pts>=16?['4'+M,'Ik neem de uitnodiging aan.']:['P','Minimum: pas.'];
     if(X==='3N')return f3?['4'+M,`Drie ${SN[M]}: de hoge kleur speelt beter.`]:['P','Pas.'];return['P','Pas.'];},
    mean:b=>b==='4S'||b==='4H'?Mm(0,37):b==='3S'?Mm(15,15,{S:4}):null};}
 /* --- splinter en Jacoby 2SA op 1♥/1♠, en 2 over 1 --- */
 if(c.k==='resp'&&quiet&&(c.op==='1H'||c.op==='1S')){const M=c.op[1];
  return{pick:h=>{const pts=hcp(h);const tw=SY==='2o1'?twoOver1(h,M,pts):null;if(tw)return tw;
    if(Ln(h,M)>=3&&pts>=5&&pts<=12&&!(Ln(h,M)>=4&&pts>=13)){const sp=pts+distPts(h,M,{len:{[M]:5}});const lv=sp>=13?4:sp>=10?3:sp>=6?2:0;
     if(lv&&sp>pts&&lv!==(pts<=9?2:pts<=12?3:4))return[lv+M,`${pts} punten plus ${sp-pts} voor korte kleuren met steun: ${sp} steunpunten. Daarom ${lv}${SYM[M]}.`];}if(Ln(h,M)>=4&&pts>=13){const sh=DIA.filter(s=>s!==M&&Ln(h,s)<=1)[0];
     if(sh&&pts<=15){const b=(M==='H'&&sh==='S'?3:4)+sh;return[b,`Splinter: vier ${SN[M]}, manchekracht en hooguit één ${SN[sh]}.`];}
     if(!sh)return['2N',`Jacoby 2SA: vier ${SN[M]} en 13+ punten, manchforcing.`];}return null;},
   mean:b=>{if(SY==='2o1'&&b==='1N')return Mm(6,11);if(SY==='2o1'&&!isCall(b)&&b[0]==='2'&&b[1]!==M&&b[1]!=='N'&&!(M==='H'&&b[1]==='S'))return Mm(12,37,{[b[1]]:b[1]==='H'?5:4},{al:'2 over 1: manchforcing',f:1,gf:1});
    if(b==='2N')return Mm(13,37,{[M]:4},{al:'Jacoby 2SA: vier kaarten steun, manchforcing',art:1,f:1});if(isSplinter(c.op,b))return Mm(13,15,{[M]:4},{al:`Splinter: steun, manchekracht, kort in ${SN[b[1]]}`,art:1,spl:b[1]});return null;}};}
 if(c.k==='rebid'&&quiet&&(c.op==='1H'||c.op==='1S')&&(c.pb==='2N'||isSplinter(c.op,c.pb))){const M=c.op[1];
  if(c.pb==='2N')return{pick:h=>{const pts=hcp(h),sh=DIA.filter(s=>s!==M&&Ln(h,s)<=1)[0];if(sh)return['3'+sh,`Na Jacoby 2SA: ik heb hooguit één ${SN[sh]}.`];if(pts>=16)return['3'+M,'Na Jacoby 2SA: extra kracht zonder korte kleur.'];return['4'+M,'Na Jacoby 2SA: minimum zonder korte kleur.'];},
   mean:b=>b==='4'+M?Mm(12,15):b==='3'+M?Mm(16,21):(!isCall(b)&&b[0]==='3')?Mm(12,21,{},{al:`Kort in ${SN[b[1]]}`,art:1}):null};
  const sp=c.pb[1];return{pick:h=>{const pts=hcp(h),w=h.filter(x=>x.s===sp&&x.r>=11&&x.r<14).reduce((t,x)=>t+x.r-10,0),adj=pts-w;
    if(adj>=16)return['4N',`Weinig verspilde punten in ${SN[sp]} (${w}), samen genoeg voor slem: Blackwood.`];return['4'+M,w?`${w} punten in ${SN[sp]} zijn verspild tegenover partners korte kleur: manche.`:'Geen slem: manche.'];},
   mean:b=>b==='4N'?Mm(16,37,{},{al:'Blackwood (RKCB 1430): vraagt naar sleutelkaarten',art:1}):null};}
 /* --- Michaels en Unusual 2SA --- */
 if(c.k==='ovc'){const O=c.op[1],l=+c.op[0],active=l===1&&O!=='N'&&ast(A).last===c.op;
  const OX={pick:h=>ovcX(A,p,h,active),mean:b=>ovcMean(A,p,b)};
  if(active){const lows=['C','D','H','S'].filter(s=>s!==O).slice(0,2);
   return{pick:h=>{const pts=hcp(h);if(pts<8||(pts>=12&&pts<=16&&false))return null;
     if(!majr(O)&&Ln(h,'S')>=5&&Ln(h,'H')>=5)return['2'+O,'Michaels: vijf schoppen en vijf harten.'];
     if(majr(O)&&Ln(h,otherM(O))>=5&&(Ln(h,'C')>=5||Ln(h,'D')>=5))return['2'+O,`Michaels: vijf ${SN[otherM(O)]} en een lage vijfkaart.`];
     if(Ln(h,lows[0])>=5&&Ln(h,lows[1])>=5)return['2N',`Unusual 2SA: vijf ${SN[lows[0]]} en vijf ${SN[lows[1]]}.`];return ovcX(A,p,h,true);},
    mean:b=>b==='2'+O?Mm(8,37,majr(O)?{[otherM(O)]:5}:{S:5,H:5},{al:majr(O)?`Michaels: ${SN[otherM(O)]} en een lage kleur`:'Michaels: beide hoge kleuren',art:1}):b==='2N'?Mm(8,37,{[lows[0]]:5,[lows[1]]:5},{al:`Unusual 2SA: ${SN[lows[0]]} en ${SN[lows[1]]}`,art:1}):ovcMean(A,p,b)};}
  return OX;}
 if(c.k==='advo'&&(c.ov==='2'+c.op[1]||c.ov==='2N')&&+c.op[0]===1&&c.op[1]!=='N'){const O=c.op[1],mich=c.ov!=='2N';
  const known=mich?(majr(O)?[otherM(O)]:['S','H']):['C','D','H','S'].filter(s=>s!==O).slice(0,2);
  return{pick:h=>{const pts=hcp(h);const best=known.slice().sort((a,b)=>Ln(h,b)-Ln(h,a)||RK[b]-RK[a])[0];
    if(mich&&majr(O)&&Ln(h,best)<3){const cl=cheap(A,'N');return cl<=2?['2N','Partner heeft een lage kleur, maar welke? 2SA vraagt het.']:['P','Pas.'];}
    const cl=cheap(A,best);if(cl>5)return['P','Pas.'];
    if(pts>=12&&majr(best)&&Ln(h,best)>=3&&cl<=4)return['4'+best,`Steun voor partners ${SN[best]} en 12+ punten: manche.`];
    if(pts>=10&&Ln(h,best)>=4&&cl+1<=4)return[(cl+1)+best,`Steun en 10–11 punten: met een sprong.`];
    return[cl+best,`Partner heeft twee kleuren getoond: ik kies ${SN[best]}.`];},
   mean:b=>{if(b==='2N'&&mich)return Mm(0,37,{},{al:'Vraagt naar de lage kleur',art:1,f:1});if(isCall(b))return null;return Mm(0,37,{[b[1]]:3});}};}
 if(c.k==='capt'&&bs.length>=2){/* Michaels over een hoge kleur, partner vraagt met 2SA */
  const fst=our[0],op=A.find(x=>!isCall(x.b));
  if(op&&side(op.p)!==side(p)&&fst.p===p&&fst.b==='2'+op.b[1]&&majr(op.b[1])&&bs[1]==='2N'&&bs.length===2)
   return{pick:h=>{const m=Ln(h,'C')>=Ln(h,'D')?'C':'D';const b=cheap(A,m)+m;return[b,`Mijn lage kleur is ${SN[m]}.`];},mean:b=>isCall(b)?null:Mm(0,37,{[b[1]]:5})};}
 if(c.k==='advo'&&!isCall(c.ov)&&c.ov[1]!=='N'){const t=c.ov[1],lv=+c.ov[0];
  const R={pick:h=>{const pts=hcp(h),sup=Ln(h,t);if(sup>=(majr(t)?3:4)&&pts>=5&&pts<=7&&cheap(A,t)<=3)return[cheap(A,t)+t,`Steun voor partners ${SN[t]} en ${pts} punten: één keer verhogen, zodat de tegenpartij het moeilijker heeft.`];
    if(sup>=4&&pts<=9&&majr(t)&&cheap(A,t)<=4&&Ln(h,c.op[1])<=1&&cheap(A,t)+1<=4)return[(cheap(A,t)+1)+t,`Vier kaarten steun en weinig punten: een preëmptieve sprong.`];return null;},
   mean:b=>null};return R;}
 if(c.k==='capt'){const st=ast(A);if(st.last&&side(st.lp)!==side(p)&&!st.dbl&&+st.last[0]<=3){
  return{pick:h=>{const {I}=infer(A),pi=I[pard(p)],cand=DIA.filter(s=>s!==st.last[1]).map(s=>({s,L:Ln(h,s)+(pi.len[s]||0)})).filter(x=>x.L>=8&&(pi.len[x.s]||0)>=3).sort((a,b)=>b.L-a.L||RK[b.s]-RK[a.s]);
    if(!cand.length)return null;const {s:t,L}=cand[0],cl=cheap(A,t),tot=hcp(h)+pi.lo;if(cl>3||cl>L-6)return null;if(tot<17)return null;
    if(A.some(x=>x.p===p&&!isCall(x.b)&&+x.b[0]>=cl&&x.b[1]===t))return null;
    return[cl+t,`De tegenpartij biedt boven ons. We hebben samen ${L} ${SN[t]}: dan mogen we op ${cl}-niveau meebieden (zoveel slagen als troeven).`];},mean:b=>null};}}
 return null;
}
function twoOver1(h,M,pts){if(Ln(h,M)>=3&&pts>=10)return null;if(M==='H'&&Ln(h,'S')>=4)return null;
 const lows=(M==='H'?['D','C']:['H','D','C']).filter(s=>Ln(h,s)>=(s==='H'?5:4)).sort((a,b)=>Ln(h,b)-Ln(h,a)||RK[a]-RK[b]);
 if(pts>=12&&!(Ln(h,M)>=4)){const s=lows[0]||(Ln(h,'C')>=Ln(h,'D')?'C':'D');return['2'+s,`${pts} punten, geen steun: 2 over 1. ${bname('2'+s)} is manchforcing: we spelen minstens de manche.`];}
 if(pts>=10&&pts<=11&&Ln(h,M)<3)return['1N','10–11 punten zonder steun: te weinig voor 2 over 1 (manchforcing), dus 1SA.'];
 return null;}
function ovcX(A,p,h,active){const pts=hcp(h),st=ast(A);if(!st.last||st.dbl||side(st.lp)===side(p))return null;const O=st.last[1],lvO=+st.last[0];
 if(active&&isBal(h)&&pts>=15&&pts<=18&&stop(h,O))return null;
 const opp=new Set(A.filter(x=>side(x.p)!==side(p)&&!isCall(x.b)).map(x=>x.b[1])),bal4=A.length>=2&&A[A.length-1].b==='P'&&A[A.length-2].b==='P',bonus=bal4?3:0;
 const cand=DIA.filter(s=>!opp.has(s)&&Ln(h,s)>=5).sort((a,b)=>Ln(h,b)-Ln(h,a)||RK[b]-RK[a]);
 for(const s of cand){const cl=cheap(A,s);if(cl>3)continue;const need=cl===1?8:cl===2?10:13,q=hon(h,s)+(Ln(h,s)>=6?1:0);
  if(pts+bonus>=need&&pts<=17&&q>=(cl===1?1:2))return[cl+s,`${bal4?'In de laatste hand mag je wat lichter meebieden. ':''}Een vijfkaart ${SN[s]} en ${pts} punten: volgbod ${cl}${SYM[s]}.`];}
 if(!bal4&&lvO===1&&O!=='N')for(const s of cand){const cl=cheap(A,s);if(Ln(h,s)>=6&&pts>=6&&pts<=10&&hon(h,s)>=2&&cl+1<=3)return[(cl+1)+s,`Zwak sprongvolgbod: zes ${SN[s]} en 6–10 punten. Dat maakt het de tegenpartij lastig.`];}
 const others=DIA.filter(s=>!opp.has(s));
 if(O!=='N'&&lvO<=3&&Ln(h,O)<=(bal4?3:2)&&others.every(s=>Ln(h,s)>=3)&&pts+bonus>=(lvO>=2?13:12)&&pts<=17)return['X',`Informatiedoublet: ${pts} punten en kort in ${SN[O]}${bal4?', in de laatste hand':''}. Partner kiest de kleur.`];
 if(bal4&&lvO===1&&O!=='N'&&isBal(h)&&pts>=11&&pts<=14&&stop(h,O))return['1N','In de laatste hand: evenwichtig, 11–14 punten en een stopper. 1SA.'];
 return null;}
function ovcMean(A,p,b){const st=ast(A);if(!st.last)return null;const bal4=A.length>=2&&A[A.length-1].b==='P'&&A[A.length-2].b==='P';
 if(b==='X')return Mm(bal4?9:12,37,{},{});if(b==='1N')return bal4?Mm(11,14,{},{bal:1}):Mm(15,18,{},{bal:1});if(isCall(b)||b[1]==='N')return null;
 const cl=cheap(A,b[1]),lv=+b[0];if(lv>cl)return Mm(6,10,{[b[1]]:6},{al:'Zwak sprongvolgbod'});return Mm(bal4?5:lv===1?8:10,17,{[b[1]]:5});}
/* 2 over 1: onder de manche niet passen */
function gfOn(A,p){if(sysOf(p)!=='2o1')return false;const our=ourBids(A,p);if(our.length<2)return false;const o=our[0].b,r=our[1].b;
 if(!['1H','1S'].includes(o)||our[1].p!==pard(our[0].p)||isCall(r)||r[0]!=='2'||r[1]==='N'||r[1]===o[1]||(o==='1H'&&r[1]==='S'))return false;
 return A.slice(our[0].i+1,our[1].i).every(x=>x.b==='P');}
function belowGame(b){const l=+b[0],s=b[1];return s==='N'?l<3:majr(s)?l<4:l<5;}
function gfFix(A,p,h){const st=ast(A);if(!st.last||side(st.lp)!==side(p)||!belowGame(st.last))return null;const leg=legalB(A,p),t=agreed(A,p);
 const tries=t&&majr(t)?['4'+t]:t?['3N','5'+t]:['3N','4'+st.last[1],'5'+st.last[1]];const b=tries.find(x=>leg.includes(x));if(!b)return null;
 return[b,`2 over 1 is manchforcing: we passen niet onder de manche. ${t&&majr(t)?`We hebben een fit in ${SN[t]}: ${bname(b)}.`:'Zonder fit in een hoge kleur: '+bname(b)+'.'}`];}
/* regel van 20: punten plus de lengte van de twee langste kleuren */
function rule20(h){const pts=hcp(h);if(pts<10||pts>11)return null;const L=DIA.map(s=>Ln(h,s)).sort((a,b)=>b-a),som=pts+L[0]+L[1];if(som<20)return null;
 const M=['S','H'].filter(s=>Ln(h,s)>=5).sort((a,b)=>Ln(h,b)-Ln(h,a)||RK[b]-RK[a])[0];const s=M||(Ln(h,'D')>=4&&Ln(h,'D')>=Ln(h,'C')?'D':'C');
 return['1'+s,`Regel van 20: ${pts} punten plus ${L[0]} en ${L[1]} kaarten in je twee langste kleuren is ${som}. Dat is genoeg om te openen: 1${SYM[s]}.`];}
/* verdelingspunten bij een fit: de lange hand telt lengte, de korte hand korte kleuren */
function distPts(h,t,pi){if(!t||t==='N')return 0;const mine=Ln(h,t),his=(pi&&pi.len[t])||0;
 if(mine>his)return Math.max(0,mine-5);if(mine<3)return 0;let s=0;for(const x of DIA){if(x===t)continue;const L=Ln(h,x);s+=L===0?(mine>=4?5:3):L===1?(mine>=4?3:2):L===2?1:0;}return s;}
