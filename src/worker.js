/* Rekenmodule: DDS (double dummy solver) als WebAssembly, plus simulatie voor de sterke bots. */
const DDS_URL='https://cdn.jsdelivr.net/npm/bridge-dds@1.4.0/dist/lib/dds.js';
const SU='SHDC',RC='23456789TJQKA';
let M=null,dp=0,fp=0;
const init=(async()=>{const mod=await import(DDS_URL);M=await mod.default();M.ccall('SetMaxThreads',null,['number'],[0]);dp=M._malloc(112);fp=M._malloc(216);})();
init.then(()=>postMessage({op:'ready',ok:true}),e=>postMessage({op:'ready',ok:false,err:String(e&&e.message||e)}));
const pbn=H=>'N:'+H.map(h=>SU.split('').map(s=>h.filter(c=>c.s===s).sort((a,b)=>b.r-a.r).map(c=>RC[c.r-2]).join('')).join('.')).join(' ');
function solveRaw(H,T,first,table){
 M.setValue(dp,T==null?4:SU.indexOf(T),'i32');M.setValue(dp+4,first,'i32');
 for(let i=0;i<3;i++){const x=table[i];M.setValue(dp+8+4*i,x?SU.indexOf(x.s):0,'i32');M.setValue(dp+20+4*i,x?x.r:0,'i32');}
 M.stringToUTF8(pbn(H),dp+32,80);
 const res=M.ccall('SolveBoardPBN','number',['number','number','number','number','number','number'],[dp,-1,3,1,fp,0]);
 if(res!==1)throw new Error('DDS-fout '+res);
 const n=M.getValue(fp+4,'i32'),out=[];
 for(let j=0;j<n;j++){const s=SU[M.getValue(fp+8+4*j,'i32')],r=M.getValue(fp+60+4*j,'i32'),eq=M.getValue(fp+112+4*j,'i32'),sc=M.getValue(fp+164+4*j,'i32');
  out.push({s,r,sc});for(let q=2;q<=14;q++)if(eq&(1<<q))out.push({s,r:q,sc});}
 return out;
}
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* Verdeel de onbekende kaarten over de onbekende spelers: aantallen kloppen, renonces blijven renonces,
   en (als het lukt) passen de punten en kleurlengtes bij wat er geboden of verteld is. */
function sample(d,R,useRanges){const lvl=useRanges===true?2:useRanges||0;
 const used=new Set();d.H.forEach(h=>h&&h.forEach(c=>used.add(c.s+c.r)));d.played.forEach(c=>used.add(c.s+c.r));
 const pool=[];for(const s of SU)for(let r=2;r<=14;r++)if(!used.has(s+r))pool.push({s,r});
 for(let att=0;att<(lvl?900:200);att++){
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=pool[i];pool[i]=pool[j];pool[j]=t;}
  const cap=d.counts.slice(),out=d.H.map(h=>h?h.slice():[]);let ok=true;
  for(const c of pool){
   let tot=0,lastQ=-1;for(const q of d.unk)if(cap[q]>0&&!d.voids[q].includes(c.s)){tot+=cap[q];lastQ=q;}
   if(!tot){ok=false;break;}
   let x=R()*tot,pick=lastQ;for(const q of d.unk){if(cap[q]>0&&!d.voids[q].includes(c.s)){x-=cap[q];if(x<0){pick=q;break;}}}
   out[pick].push(c);cap[pick]--;
  }
  if(!ok)continue;
  if(lvl&&d.ranges){let good=true;
   for(const q of d.unk){const g=d.ranges[q];if(!g)continue;const all=out[q].concat(d.playedBy[q]);
    const h=all.reduce((t,c)=>t+Math.max(0,c.r-10),0);if(h<g.lo||h>g.hi){good=false;break;}
    if(g.len)for(const s of SU)if(g.len[s]&&all.filter(c=>c.s===s).length<g.len[s]){good=false;break;}
    if(good&&g.max)for(const s of SU)if(g.max[s]!=null&&all.filter(c=>c.s===s).length>g.max[s]){good=false;break;}
    if(!good)break;}
   if(good&&lvl>=2&&d.sig)for(const x of d.sig){if(!d.unk.includes(x.q))continue;const all=out[x.q].concat(d.playedBy[x.q]);
    const held=all.filter(c=>c.s===x.s&&c.r<=10&&!x.before.includes(c.r)).map(c=>c.r);if(held.length<2)continue;
    const hi=x.r===Math.max(...held),lo=x.r===Math.min(...held),hon=all.some(c=>c.s===x.s&&c.r>=12);
    const bad=(x.kind==='att'&&(hon?!hi:!lo))||(x.kind==='cnt'&&(all.filter(c=>c.s===x.s).length%2===0?!hi:!lo))||(x.kind==='dis'&&(hon?x.r<7:!lo));
    if(bad&&R()<(x.w??.85)){good=false;break;}}
   if(!good)continue;}
  return out;
 }
 return null;
}
function sim(d){
 const R=rng(d.seed),t0=Date.now(),tot={},sum={},mk={};let n=0;
 while(n<d.n&&Date.now()-t0<d.ms){
  const s=sample(d,R,2)||sample(d,R,1)||sample(d,R,0);if(!s)break;
  const res=solveRaw(s,d.T,d.first,d.table);
  for(const x of res){const k=x.s+x.r;tot[k]=(tot[k]||0)+x.sc+(x.sc>=d.goal?2:0);sum[k]=(sum[k]||0)+x.sc;mk[k]=(mk[k]||0)+(x.sc>=d.goal?1:0);}
  n++;
 }
 return{n,tot,sum,mk};
}
/* bieden met simulatie: verwachte score per mogelijk eindcontract */
function score(level,trump,dbl,tricks,vul){const need=6+level;
 if(tricks<need){const u=need-tricks;if(!dbl)return -(vul?100:50)*u;let s=0;for(let i=1;i<=u;i++)s+=vul?(i===1?200:300):(i===1?100:i<=3?200:300);return -(dbl===2?2*s:s);}
 const per=(trump==='C'||trump==='D')?20:30,mult=dbl===2?4:dbl?2:1,ts=(per*level+(trump==null?10:0))*mult;
 let s=ts+(ts>=100?(vul?500:300):50);if(level===6)s+=vul?750:500;if(level===7)s+=vul?1500:1000;if(dbl)s+=dbl===2?100:50;return s+(tricks-need)*(dbl?(dbl===2?2:1)*(vul?200:100):per);}
function bsim(d){const R=rng(d.seed),t0=Date.now(),tot=d.cands.map(()=>0);let n=0;
 while(n<d.n&&Date.now()-t0<d.ms){const s=sample(d,R,1)||sample(d,R,0);if(!s)break;const tr={};
  d.cands.forEach((c,i)=>{if(!c){return;}const k=(c.trump||'N')+c.decl;if(tr[k]==null)tr[k]=13-Math.max(...solveRaw(s,c.trump,(c.decl+1)%4,[]).map(x=>x.sc));
   const sc=score(c.level,c.trump,c.dbl||0,tr[k],d.vul[c.decl%2]);tot[i]+=c.decl%2===0?sc:-sc;});n++;}
 return{n,avg:tot.map(x=>n?x/n:0)};}
onmessage=async e=>{const d=e.data;
 try{await init;const r=d.op==='solve'?solveRaw(d.H,d.T,d.first,d.table):d.op==='bsim'?bsim(d):sim(d);postMessage({id:d.id,r});}
 catch(err){postMessage({id:d.id,err:String(err&&err.message||err)});}};
