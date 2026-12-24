{
const $=id=>document.getElementById(id);
const FAN=['S','H','C','D'],DIA=['S','H','D','C'];
const SYM={S:'♠',H:'♥',D:'♦',C:'♣'},SN={S:'schoppen',H:'harten',D:'ruiten',C:'klaveren'};
const SEAT=['Noord','Oost','Zuid','West'];
const red=s=>s==='H'||s==='D';
const RN=r=>((typeof TH!=='undefined'&&TH.en)?{14:'A',13:'K',12:'Q',11:'J'}:{14:'A',13:'H',12:'V',11:'B'})[r]||String(r);
const RANKS='23456789TJQKA';
const parse=str=>str.split('.').flatMap((g,i)=>[...g].map(ch=>({s:DIA[i],r:RANKS.indexOf(ch)+2})));
const K=c=>c.s+c.r;
const same=(a,b)=>a.s===b.s&&a.r===b.r;
const fan=h=>h.slice().sort((a,b)=>FAN.indexOf(a.s)-FAN.indexOf(b.s)||b.r-a.r);
const ORD={S:['S','H','C','D'],H:['H','S','D','C'],D:['D','S','H','C'],C:['C','H','S','D']};
const fanT=(h,T)=>{const o=T?ORD[T]:FAN;return h.slice().sort((a,b)=>o.indexOf(a.s)-o.indexOf(b.s)||b.r-a.r);};
const suit=(h,s)=>h.filter(c=>c.s===s).sort((a,b)=>a.r-b.r);
const hcp=h=>h.reduce((t,c)=>t+Math.max(0,c.r-10),0);
const den=t=>t?SYM[t]:'SA';
const cname=c=>SYM[c.s]+RN(c.r);
const rs=s=>String(s).replace(/[♥♦♣]/g,m=>m==='♣'?'<span class="kC">♣</span>':`<span class="rd${m==='♦'?' kD':''}">${m}</span>`);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const side=p=>p%2,pard=p=>(p+2)%4;
const hash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
const mulberry=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};

/* ---------- lesspellen ---------- */
const LES=[
{name:'Vaste slagen',title:'Vaste slagen tellen',level:3,trump:null,lead:'SQ',
 deal:{N:'K65.A54.KQ4.8532',E:'873.JT96.J96.T97',S:'A42.KQ3.A532.A64',W:'QJT9.872.T87.KQJ'},
 intro:'Een vaste slag is een slag die je haalt zonder de tegenpartij aan slag te laten: je hebt de hoogste kaarten in die kleur. Tel per kleur vanaf de aas omlaag hoeveel kaarten op rij jullie samen hebben. Je telt nooit meer slagen dan het aantal kaarten in de langste hand.',
 qs:[['Hoeveel slagen heb je nodig in 3SA?','6 + 3 = 9 slagen.'],
  ['Hoeveel vaste slagen heb je in schoppen?','Twee: ♠A en ♠H. De ♠V zit bij de tegenpartij, dus de derde schoppen is geen vaste slag.'],
  ['En in harten, ruiten en klaveren?','Harten 3 (A, H en V). Ruiten 3 (A, H en V). De vierde ruiten wordt alleen een slag als de tegenstanders er allebei drie hebben. Klaveren 1, alleen de aas.'],
  ['Hoeveel vaste slagen heb je samen?','2 + 3 + 3 + 1 = 9. Precies genoeg: neem je slagen voordat de tegenpartij aan slag komt.']],
 plan:'Neem de uitkomst met ♠A of ♠H en speel daarna al je vaste slagen. Speel in een kleur met ongelijke lengte eerst de hoge kaarten uit de korte hand, anders loop je vast. In ruiten: eerst ♦H en ♦V uit de dummy, dan ♦A. Ruiten zit hier 3-3, dus je vierde ruiten is een tiende slag.'},
{name:'Korte kant',title:'Hoog van de korte kant',level:3,trump:null,lead:'SQ',
 deal:{N:'865.974.AJ432.84',E:'732.QT62.85.AT32',S:'AK4.AK3.KQ6.QJ95',W:'QJT9.J85.T97.K76'},
 intro:'Heb je in een kleur aan de ene kant meer kaarten dan aan de andere, speel dan eerst de hoge kaarten van de korte kant. Anders blijven de laatste slagen van de lange kant vastzitten in een hand waar je niet meer naartoe kunt.',
 qs:[['Hoeveel slagen heb je buiten ruiten?','Vier: ♠A, ♠H, ♥A en ♥H. Je hebt er 9 nodig.'],
  ['Hoeveel ruitenslagen kun je maken?','Vijf: ♦A, ♦H, ♦V, ♦B en de laatste kleine ruiten van de dummy. De tegenpartij heeft vijf ruitens. Zitten die 3-2, dan zijn ze na drie rondes op.'],
  ['Hoe kom je bij de dummy?','Alleen via ruiten: de dummy heeft verder geen hoge kaart. Wint jouw hand de laatste ruitenslag die je speelt, dan kom je niet meer bij de vrije ruitens van de dummy.'],
  ['In welke volgorde speel je ruiten?','Eerst ♦H en ♦V uit je eigen hand, de korte kant. Speel daarna ♦6 naar ♦A. Dan staat de dummy aan slag met ♦B en een vrije kleine ruiten.']],
 plan:'Neem de uitkomst, speel ♦H en ♦V en dan ♦6 naar ♦A. Neem in de dummy alle ruitenslagen en speel daarna je schoppen- en hartenslagen: 4 + 5 = 9 slagen.'},
{name:'Ontwikkelen',title:'Slagen ontwikkelen',level:3,trump:null,lead:'SQ',
 deal:{N:'K63.K942.KQ5.A83',E:'52.87.JT93.QJT75',S:'A84.QJT3.A72.K64',W:'QJT97.A65.864.92'},
 intro:'Heb je te weinig vaste slagen, dan maak je ze. Speel een kleur waarin je veel hoge kaarten hebt maar de aas mist. De tegenpartij neemt de aas, en daarna zijn jouw kaarten vaste slagen. Doe dat vroeg, zolang je in de kleur van de tegenpartij nog een stopper hebt.',
 qs:[['Hoeveel vaste slagen heb je?','Schoppen 2, harten 0, ruiten 3, klaveren 2: samen 7. Je komt er 2 tekort.'],
  ['Welke kleur kun je ontwikkelen?','Harten. Je hebt samen H-V-B-10-9, alleen de aas mist. Geef ♥A af, dan heb je 3 hartenslagen.'],
  ['Waarom speel je harten meteen, en niet eerst je vaste slagen?','Je vaste slagen lopen niet weg. Als je ze eerst neemt, maak je de kaarten van de tegenpartij hoog. Geef de slag af zolang je in schoppen nog een stopper hebt.']],
 plan:'Neem de schoppenuitkomst en speel direct harten tot de aas eruit is. Neem de schoppen die terugkomt met je tweede stopper en tel: 2 + 3 + 3 + 2 = 10 slagen.'},
{name:'Lengteslagen',title:'Lengteslagen ontwikkelen',level:3,trump:null,lead:'SQ',
 deal:{N:'653.764.85.AK643',E:'72.QJT8.QT96.JT7',S:'AK4.AK52.AK32.52',W:'QJT98.93.J74.Q98'},
 intro:'Een lange kleur levert extra slagen op als de tegenpartij er geen kaarten meer in heeft. Vaak moet je daarvoor eerst een slag in die kleur afgeven. Doe dat vroeg, terwijl je nog een overgang naar de lange kleur hebt.',
 qs:[['Hoeveel vaste slagen heb je?','Schoppen 2, harten 2, ruiten 2, klaveren 2: samen 8. Je hebt er 9 nodig.'],
  ['Waar haal je de negende slag?','Uit klaveren. Jullie hebben er samen 7, de tegenpartij 6. Zitten die 3-3, dan zijn na drie rondes de laatste twee klaveren van de dummy vrij.'],
  ['Waarom geef je de eerste klaverenslag af, en niet de derde?','De dummy heeft buiten ♣A en ♣H geen enkele overgang. Speel je eerst ♣A en ♣H en geef je dan een klaveren af, dan kom je niet meer bij de vrije klaveren. Geef je de eerste ronde af, dan zijn ♣A en ♣H later je overgang.']],
 plan:'Neem de uitkomst en speel meteen een kleine klaveren, waarbij je in de dummy ook klein speelt. Neem de terugkomst, speel klaveren naar ♣A en ♣H en neem daarna de laatste twee klaveren van de dummy: 10 slagen.'},
{name:'Snijden',title:'Snijden',level:3,trump:null,lead:'SQ',
 deal:{N:'863.AQ4.765.AK32',E:'52.JT98.J932.QJT',S:'AK4.753.AKQ4.864',W:'QJT97.K62.T8.975'},
 intro:'Met A-V in een kleur hoop je dat de heer zit bij de tegenstander die vóór die A-V speelt. Speel een kleine kaart náár de A-V toe. Speelt die tegenstander laag, leg dan de vrouw. Zit de heer goed, dan wint je vrouw.',
 qs:[['Hoeveel vaste slagen heb je?','Schoppen 2, harten 1, ruiten 3, klaveren 2: samen 8. Eén te weinig.'],
  ['Waar kan de negende slag vandaan komen?','Uit harten. De dummy heeft ♥A-V. Zit ♥H bij West, dan wint de vrouw.'],
  ['Vanuit welke hand speel je harten?','Vanuit je eigen hand (Zuid), naar de dummy toe. Dan moet West als eerste kiezen. Speel je de vrouw uit de dummy, dan neemt de tegenpartij gewoon met de heer.'],
  ['En als de snit mislukt?','Dan maak je 8 slagen. Een snit lukt ongeveer de helft van de keren. Zonder snit maak je er zeker 8, dus proberen kost niets. In dit spel zit de heer goed.']],
 plan:'Neem de uitkomst in je hand met ♠A of ♠H en speel een kleine harten. Speelt West laag, leg dan ♥V. Neem daarna ♥A en al je vaste slagen.'},
{name:'Naar de heer',title:'Naar de heer toe spelen',level:4,trump:'S',lead:'DQ',
 deal:{N:'7432.K54.765.K84',E:'86.JT2.832.97653',S:'AKQJ5.763.AK4.A2',W:'T9.AQ98.QJT9.QJT'},
 intro:'Een heer zonder aas wordt een slag als de aas zit bij de tegenstander die vóór de heer speelt. Speel daarom vanuit de andere hand een kleine kaart náár de heer toe. Speelt de tegenstander laag, leg dan de heer.',
 qs:[['Hoeveel verliezers mag je hebben in 4♠?','13 − 10 = 3.'],
  ['Tel je verliezers in Zuid.','Schoppen 0. Harten 7-6-3: 3 verliezers, of 2 als ♥H in de dummy een slag wordt. Ruiten A-H-4: 1 verliezer. Klaveren 0, de dummy heeft ♣H. Samen 3 of 4.'],
  ['Hoe maak je van ♥H een slag?','Speel een kleine harten vanuit je eigen hand naar de dummy toe. Zit ♥A bij West, dan moet West vóór de dummy kiezen. Speelt hij laag, dan wint ♥H. Neemt hij met ♥A, dan is ♥H later een slag.'],
  ['Waarom speel je ♥H niet uit de dummy?','Dan legt West er gewoon ♥A op en verlies je drie hartens. De heer wordt alleen een slag als de aas vóór hem moet spelen.']],
 plan:'Neem de uitkomst met ♦A en trek twee keer troef. Speel dan een kleine harten uit je hand. Speelt West laag, leg ♥H. Je verliest twee hartens en één ruiten: precies 10 slagen.'},
{name:'Verliezers',title:'Verliezers tellen',level:4,trump:'H',lead:'DQ',
 deal:{N:'62.Q963.A754.AQ3',E:'T97.T52.832.KT94',S:'A853.AKJ74.K6.72',W:'KQJ4.8.QJT9.J865'},
 intro:'In een troefcontract tel je verliezers in plaats van slagen. Kijk naar de hand van de leider, de hand met de meeste troeven, en tel per kleur hoeveel slagen de tegenpartij kan maken. Houd rekening met de hoge kaarten in de dummy. Te veel verliezers? Zoek een manier om er een kwijt te raken, bijvoorbeeld door af te troeven in de dummy.',
 qs:[['Hoeveel verliezers mag je hebben in 4♥?','13 − 10 = 3.'],
  ['Tel de verliezers in Zuid per kleur.','Schoppen A-8-5-3: 3 verliezers, want na de aas winnen de tegenstanders de rest. Harten 0. Ruiten 0, de dummy heeft ♦A. Klaveren 1, tenzij de snit naar ♣V lukt. Samen 4: één te veel.'],
  ['Hoe raak je een verliezer kwijt?','Troef af in de dummy. De dummy heeft maar twee schoppen. Na ♠A en een afgegeven schoppen troef je de laatste twee schoppens af in de dummy. Dat zijn slagen in plaats van verliezers.'],
  ['Wanneer speel je troef?','Speel twee keer troef (♥A en ♥H), maar houd twee troeven in de dummy over. Troef de derde schoppen af met ♥9 en de vierde met ♥V: zo hoog kan Oost niet overtroeven.']],
 plan:'Neem de uitkomst met ♦A. Speel ♥A en ♥H, dan ♠A en nog een schoppen die je afgeeft. Troef de laatste twee schoppens af in de dummy, en trek daarna de laatste troef. Je verliest alleen een schoppen en een klaveren.'},
{name:'Troef trekken',title:'Troef trekken',level:4,trump:'H',lead:'CK',
 deal:{N:'K72.965.AKQJ5.63',E:'A963.T87.42.JT98',S:'854.AKQJ2.63.A74',W:'QJT.43.T987.KQ52'},
 intro:'In een troefcontract haal je de troeven van de tegenpartij meestal zo snel mogelijk op. Zolang zij nog troeven hebben, kunnen ze je hoge kaarten in een andere kleur aftroeven.',
 qs:[['Tel je verliezers in Zuid.','Schoppen 8-5-4 tegenover ♠H: 2 of 3 verliezers. Harten 0. Ruiten 0, de dummy heeft A-H-V-B. Klaveren 7 en 4: 2 verliezers. Samen 4 of meer: te veel.'],
  ['Hoe raak je verliezers kwijt?','Op de ruitens van de dummy. Jij hebt maar twee ruitens. Op de derde, vierde en vijfde ruiten gooi je twee klaveren en een schoppen weg.'],
  ['Wat gebeurt er als je de ruitens speelt voordat de troeven weg zijn?','Oost heeft maar twee ruitens en nog troeven. Hij troeft de derde ruiten af, en dat kost je een slag.'],
  ['Hoe vaak moet je troef spelen?','De tegenpartij heeft vijf troeven. Speel ♥A, ♥H en ♥V: als ze 3-2 zitten, zijn ze dan op. Tel ze mee.']],
 plan:'Neem ♣A en speel drie keer troef. Speel dan vijf rondes ruiten vanuit de dummy en gooi twee klaveren en een schoppen weg. Je verliest alleen twee schoppens: 11 slagen.'},
{name:'Speelplan',title:'Een speelplan maken',level:4,trump:'S',lead:'HK',
 deal:{N:'8632.A4.AKQ.A842',E:'T7.T63.JT64.QT75',S:'KQJ94.752.53.K63',W:'A5.KQJ98.9872.J9'},
 intro:'Maak een plan voordat je de eerste kaart uit de dummy speelt. Tel hoeveel slagen je nodig hebt. Tel je vaste slagen of je verliezers. Bedenk waar het verschil vandaan komt en in welke volgorde je speelt. Pas dan speel je.',
 qs:[['Tel je verliezers in Zuid.','Schoppen 1 (de ♠A mist). Harten 2: na ♥A in de dummy houd je ♥7 en ♥5. Ruiten 0, de dummy heeft A-H-V. Klaveren 1, de derde ronde. Samen 4: één te veel.'],
  ['Wat gebeurt er als je meteen troef speelt?','West neemt ♠A en speelt ♥V en ♥B. Met later een klaveren maakt de tegenpartij 4 slagen: één down.'],
  ['Hoe raak je een verliezer kwijt?','Je hebt maar twee ruiten, de dummy heeft er drie hoge. Op de derde ruiten van de dummy gooi je een harten weg.']],
 plan:'Neem ♥A in de dummy. Speel ♦A, ♦H en ♦V vanuit de dummy en gooi op ♦V een harten weg. Speel daarna pas troef. Je verliest ♠A, één harten en één klaveren: 10 slagen.'},
{name:'Ophouden',title:'Ophouden',level:3,trump:null,lead:'SK',
 deal:{N:'32.A73.KQJT9.K42',E:'876.JT64.A43.763',S:'A54.KQ2.872.AQJ5',W:'KQJT9.985.65.T98'},
 intro:'Komt de tegenpartij uit in hun lange kleur en heb je daarin maar één stopper, neem die dan niet meteen. Laat ze een paar keer de slag winnen. Zo raakt de partner van de uitkomer zijn kaarten in die kleur kwijt, en kan hij die kleur later niet terugspelen.',
 qs:[['Hoeveel vaste slagen heb je?','Schoppen 1, harten 3, ruiten 0, klaveren 4: samen 8.'],
  ['Waar haal je de negende slag?','Uit ruiten. Na het afgeven van ♦A heb je vier ruitenslagen.'],
  ['Wat gaat er mis als je ♠A meteen neemt?','Je speelt ruiten, en Oost neemt ♦A en speelt schoppen terug. West maakt dan vier schoppenslagen, en met ♦A erbij gaat het contract één down.'],
  ['Hoe vaak houd je op?','Twee keer. West heeft vijf schoppens, dus Oost waarschijnlijk drie. Neem ♠A pas in de derde ronde. Dan heeft Oost geen schoppen meer als hij aan slag komt met ♦A.']],
 plan:'Laat de eerste twee schoppenslagen aan West en neem de derde met ♠A. Speel dan ruiten tot ♦A eruit is. Oost kan geen schoppen meer terugspelen. Je verliest twee schoppens en ♦A: 10 slagen.'},
{name:'Overgang',title:'Overgang bewaren',level:3,trump:null,lead:'SQ',
 deal:{N:'A4.753.KQJT9.862',E:'632.T98.A754.973',S:'K75.AK642.63.A54',W:'QJT98.QJ.82.KQJT'},
 intro:'Een vrije kleur in de dummy heb je alleen iets aan als je er ook bij kunt. Bewaar daarom de overgang naar de dummy, en neem slagen waar dat kan in je eigen hand.',
 qs:[['Hoeveel vaste slagen heb je?','Schoppen 2, harten 2, klaveren 1: samen 5. Je komt er 4 tekort.'],
  ['Waar komen die vandaan?','Uit ruiten. Na het afgeven van ♦A zijn H-V-B-10-9 vier slagen. Die heb je alle vier nodig.'],
  ['Met welke kaart neem je de uitkomst ♠V?','Met ♠H in je eigen hand. ♠A in de dummy is de enige overgang naar de ruitens als de tegenpartij ♦A een paar rondes ophoudt.'],
  ['Wat kan Oost doen als je ♠A al gebruikt hebt?','Oost houdt ♦A twee keer op. Jij hebt dan geen ruiten meer, en de laatste ruitens van de dummy zitten vast. Dan maak je maar 8 slagen.']],
 plan:'Neem ♠V met ♠H en speel ruiten tot ♦A eruit is. Kom daarna met ♠A bij de dummy en neem de rest van de ruitens: 2 + 2 + 1 + 4 = 9 slagen.'},
{name:'Uitkomen',title:'Uitkomen tegen Sans Atout',level:3,trump:null,lead:null,me:3,
 deal:{N:'T9.KQ32.KQ4.A765',E:'A72.765.T986.982',S:'Q54.AJ4.AJ52.K43',W:'KJ863.T98.73.QJT'},
 intro:'Nu zit jij in de verdediging: West, links van de leider. Tegen Sans Atout kom je meestal uit in je langste kleur. Je hoopt die kleur vrij te spelen, zodat je de laatste kaarten ervan als slagen incasseert. Heb je geen drie hoge kaarten op rij, kom dan uit met de vierde kaart van boven.',
 qs:[['Wat is je langste kleur?','Schoppen: H-B-8-6-3.'],
  ['Met welke schoppen kom je uit?','Met de vierde van boven: ♠6. H-B is geen volgorde, dus je komt niet uit met een honneur. Kom je uit met ♠H, dan maakt de leider er zelfs 11.'],
  ['Klaveren V-B-10 is toch een mooie volgorde?','Ja, maar je hebt er maar drie. Daarmee versla je 3SA niet. In schoppen kun je samen met partner vijf slagen maken.'],
  ['Wat hoop je dat partner doet?','Derde hand hoog: hij speelt zijn hoogste schoppen. Daarna speelt hij schoppen terug, door de leider heen.']],
 plan:'Kom uit met ♠6. Oost neemt met ♠A en speelt schoppen terug. Speel dan zo laag mogelijk, maar wel hoger dan de dummy. Met ♠H en ♠B over de ♠V van Zuid maak je nog vier schoppenslagen: 3SA gaat één down.'},
{name:'Derde hand',title:'Derde hand hoog',level:3,trump:null,lead:'H6',me:1,
 deal:{N:'Q53.954.KQJT9.86',E:'8762.Q72.A75.QJ2',S:'AK4.AT.632.AK753',W:'JT9.KJ863.84.T94'},
 intro:'Je zit Oost, in de verdediging. Komt je partner uit met een kleine kaart, dan speel je als derde hand je hoogste kaart in die kleur. Zo dwing je de leider een hoge kaart te gebruiken en help je partners kleur vrij te spelen. Kom je later aan slag, speel dan partners kleur terug.',
 qs:[['Partner komt uit met ♥6 en de dummy speelt klein. Welke harten speel jij?','♥V, je hoogste. Speel je laag, dan wint Zuid de slag goedkoop met ♥10 en houdt hij ♥A als stopper over.'],
  ['Hoe kom je later aan slag?','Met ♦A. De leider moet ruiten spelen om genoeg slagen te maken, en dan neem jij met ♦A.'],
  ['Wat speel je dan?','Harten terug, partners kleur: ♥7. Partner heeft nog H-B-8-3 en maakt vier hartenslagen. Met ♦A erbij zijn dat vijf: 3SA gaat down.']],
 plan:'Leg ♥V. Neem ♦A zodra de leider ruiten speelt, en speel ♥7 terug. Partner incasseert de hartens: 3SA gaat één down.'}
];

/* ---------- spelregels ---------- */
function winner(tr,T){let b=tr[0];for(const x of tr){if(x.c.s===b.c.s?x.c.r>b.c.r:(T&&x.c.s===T))b=x;}return b;}
function legal(g,p){const h=g.hands[p];if(!g.trick.length)return h;const f=h.filter(c=>c.s===g.trick[0].c.s);return f.length?f:h;}
const userSeats=g=>g.kind==='live'?lvSeats(g):side(g.decl)===side(g.me)?[g.decl,g.dummy]:[g.me];
const ctl=(g,p)=>userSeats(g).includes(p);
const dummyUp=g=>g.played.length>0||side(g.decl)===side(g.me);
const visible=(g,p)=>g.phase==='auction'?(p===g.me||!!g.openAll):(ctl(g,p)||g.open||g.done||p===g.me||(p===g.dummy&&dummyUp(g)));
const needOf=g=>g.need??6+g.level,totOf=g=>g.orig[0].length;
const userTurn=g=>g.phase==='play'&&!g.done&&g.trick.length<4&&ctl(g,g.turn);

/* ---------- regelbots ---------- */
function isBoss(g,c,own){for(let r=c.r+1;r<=14;r++){if(!g.played.some(x=>x.s===c.s&&x.r===r)&&!own.some(x=>x.s===c.s&&x.r===r))return false;}return true;}
function seqTop(a){const d=a.slice().reverse();return d.length>=2&&d[0].r>=10&&d[1].r===d[0].r-1?d[0]:null;}
function eqLow(g,p,cands,top){let best=top;for(let i=cands.length-1;i>=0;i--){const c=cands[i];if(c.r>=top.r)continue;let ok=true;for(let r=c.r+1;r<top.r;r++){if(!g.played.some(x=>x.s===c.s&&x.r===r)&&!g.hands[p].some(x=>x.s===c.s&&x.r===r)){ok=false;break;}}if(ok)best=c;else break;}return best;}
function openLead(h,T){
 let ss=FAN.filter(s=>s!==T&&h.some(c=>c.s===s));if(!ss.length)ss=[T];
 const I=ss.map(s=>{const a=suit(h,s);return{s,a,len:a.length,hc:hcp(a),sq:seqTop(a)};});
 const pick=i=>i.sq||(i.len>=4?i.a[i.len-4]:(i.len<=2||!i.a.some(c=>c.r>=11))?i.a[i.len-1]:i.a[0]);
 if(!T){I.sort((x,y)=>y.len-x.len||y.hc-x.hc);return pick(I[0]);}
 const sq=I.filter(i=>i.sq).sort((x,y)=>y.sq.r-x.sq.r)[0];if(sq)return sq.sq;
 const sg=I.find(i=>i.len===1&&i.a[0].r<11);if(sg&&h.some(c=>c.s===T))return sg.a[0];
 const ok=I.filter(i=>!(i.a[i.len-1].r===14&&!i.a.some(c=>c.r===13)));
 return pick((ok.length?ok:I).sort((x,y)=>y.len-x.len||y.hc-x.hc)[0]);
}
function defLead(g,p){
 const h=g.hands[p],T=g.trump,pt=pard(p);
 if(!g.played.length){if(g.fixed){const f=h.find(c=>same(c,g.fixed));if(f)return f;}return openLead(h,T);}
 const d=g.hands[g.dummy],ruff=s=>T&&s!==T&&!d.some(c=>c.s===s)&&d.some(c=>c.s===T);
 const order=[g.leads[pt],g.leads[p],...FAN].filter((s,i,a)=>s&&a.indexOf(s)===i);
 for(const s of order){if(s===T)continue;const a=suit(h,s);if(a.length&&!ruff(s)&&isBoss(g,a[a.length-1],h))return a[a.length-1];}
 const ps=g.leads[pt];if(ps&&ps!==T&&!ruff(ps)){const a=suit(h,ps);if(a.length)return a.length<=2?a[a.length-1]:a[0];}
 const os=g.leads[p];if(os&&os!==T&&!ruff(os)){const a=suit(h,os);if(a.length)return seqTop(a)||a[0];}
 let ss=FAN.filter(s=>s!==T&&h.some(c=>c.s===s)&&!ruff(s));if(!ss.length)ss=FAN.filter(s=>h.some(c=>c.s===s));
 ss.sort((x,y)=>suit(h,y).length-suit(h,x).length);const a=suit(h,ss[0]);return seqTop(a)||a[0];
}
function discard(h,T,keep){let best=null,bs=-1e9;
 for(const s of FAN){if(s===T)continue;const a=suit(h,s);if(!a.length)continue;const sc=a.length*2-(a.some(x=>x.r>=11)?6:0)-(keep&&keep(a)?8:0)-a[0].r*.1;if(sc>bs){bs=sc;best=a[0];}}
 return best||suit(h,T)[0];}
function defBot(g,p){
 const h=g.hands[p],tr=g.trick,T=g.trump,D=g.dummy;
 if(!tr.length)return defLead(g,p);
 const ls=tr[0].c.s,fol=suit(h,ls),pos=tr.length+1,w=winner(tr,T),pw=w.p===pard(p);
 const beats=c=>c.s===w.c.s?c.r>w.c.r:!!(T&&c.s===T);
 if(fol.length){
  const lo=fol[0],win=fol.filter(beats);
  if(pos===4)return pw?lo:(win[0]||lo);
  if(pos===2){if(tr[0].c.r>=11&&win.length&&win[0].r>=11)return win[0];return lo;}
  if((tr[0].p+3)%4===D){const d=suit(g.hands[D],ls);
   if(!d.length)return pw?lo:(win[0]||lo);
   const dm=d[d.length-1].r;if(pw&&w.c.s===ls&&w.c.r>dm)return lo;
   return fol.find(c=>beats(c)&&c.r>dm)||lo;}
  if(pw&&(w.c.r>=10||isBoss(g,w.c,h)))return lo;
  if(!win.length)return lo;
  return eqLow(g,p,win,win[win.length-1]);
 }
 const tru=T?suit(h,T):[];
 if(tru.length&&!(pw&&(pos===4||isBoss(g,w.c,h)))){const r=tru.filter(beats);if(r.length)return r[0];}
 return discard(h,T);
}
function declBot(g,p){
 const h=g.hands[p],ph=g.hands[pard(p)],tr=g.trick,T=g.trump,own=h.concat(ph);
 const boss=c=>isBoss(g,c,own);
 if(!tr.length){
  if(T){const out=13-suit(own,T).length-g.played.filter(c=>c.s===T).length,a=suit(h,T);
   if(out>0&&a.length){const top=a[a.length-1];return boss(top)?top:a[0];}}
  const cs=[];for(const s of FAN){const a=suit(h,s),b=suit(ph,s);if(!a.length)continue;const top=a[a.length-1];
   if(boss(top)&&!(T&&s!==T&&g.played.length<4))cs.push({c:top,sc:(a.length<=b.length?2:1)-(b.length&&b[b.length-1].r>top.r?0:0)});}
  if(cs.length){cs.sort((x,y)=>y.sc-x.sc);return cs[0].c;}
  for(const s of FAN){const a=suit(h,s),b=suit(ph,s);if(a.length&&b.length&&boss(b[b.length-1]))return a[0];}
  const ss=FAN.filter(s=>h.some(c=>c.s===s)).sort((x,y)=>suit(own,y).length-suit(own,x).length);
  return suit(h,ss[0])[0];
 }
 const ls=tr[0].c.s,fol=suit(h,ls),pos=tr.length+1,w=winner(tr,T),pw=side(w.p)===side(p);
 const beats=c=>c.s===w.c.s?c.r>w.c.r:!!(T&&c.s===T);
 if(fol.length){const lo=fol[0],win=fol.filter(beats);
  if(pw&&(pos===4||boss(w.c)))return lo;
  if(pos===2)return lo;
  return win[0]||lo;}
 const tru=T?suit(h,T):[];
 if(tru.length&&!(pw&&(pos===4||boss(w.c)))){const r=tru.filter(beats);if(r.length)return r[0];}
 return discard(h,T,a=>boss(a[a.length-1]));
}
const ruleBot=(g,p)=>side(p)===side(g.decl)?declBot(g,p):defBot(g,p);

/* ---------- rekenmodule ---------- */
let WK=null,wOk=false,wState='laden',rid=0;const reqs=new Map();
function startWorker(){
 if(self.__CALL__){wOk=true;wState='klaar';return;}
 try{const u=URL.createObjectURL(new Blob([$('wsrc').textContent],{type:'text/javascript'}));WK=new Worker(u,{type:'module'});
  const to=setTimeout(()=>{if(wState==='laden'){wState='mislukt';render();}},25000);
  WK.onmessage=e=>{const d=e.data;if(d.op==='ready'){clearTimeout(to);wOk=d.ok;wState=d.ok?'klaar':'mislukt';if(d.ok&&!WK2){try{WK2=new Worker(u,{type:'module'});WK2.onmessage=e2=>{const d2=e2.data;if(d2.op==='ready')return;const q=reqs.get(d2.id);if(q){reqs.delete(d2.id);d2.err?q.rej(new Error(d2.err)):q.res(d2.r);}};WK2.onerror=()=>{WK2=null;};}catch(e){WK2=null;}}render();if(view==='samen')renderSamen();const g=cur();if(g&&g.done&&!g.ana&&wOk)analyse(g);return;}
   const q=reqs.get(d.id);if(q){reqs.delete(d.id);d.err?q.rej(new Error(d.err)):q.res(d.r);}};
  WK.onerror=()=>{wOk=false;wState='mislukt';render();};
 }catch(e){wOk=false;wState='mislukt';}
}
let WK2=null;const callC=msg=>WK2&&!self.__CALL__?new Promise((res,rej)=>{const id=++rid;reqs.set(id,{res,rej});WK2.postMessage({...msg,id});}):call(msg);
const call=msg=>self.__CALL__?self.__CALL__(msg):new Promise((res,rej)=>{const id=++rid;reqs.set(id,{res,rej});WK.postMessage({...msg,id});});

function rangesOf(g){
 if(g.auc){const {I}=infer(g.auc.A);return I.map((t,q)=>({lo:t.lo,hi:t.hi,len:t.len,max:maxOf(g.auc.A,q)}));}
 return g.orig.map(h=>{const x=hcp(h);return{lo:x-1,hi:x+1};});
}
function simInput(g,p){
 const kn=p===g.dummy?g.decl:p,H=[null,null,null,null];
 H[kn]=g.hands[kn];H[p]=g.hands[p];if(dummyUp(g)||side(kn)===side(g.decl))H[g.dummy]=g.hands[g.dummy];
 const unk=[0,1,2,3].filter(q=>!H[q]),voids=[[],[],[],[]],playedBy=[[],[],[],[]];
 g.seq.forEach((x,i)=>{playedBy[x.p].push(x.c);const ld=g.seq[i-(i%4)].c;if(i%4&&x.c.s!==ld.s&&!voids[x.p].includes(ld.s))voids[x.p].push(ld.s);});
 const need=needOf(g),won=side(p)===0?g.ns:g.ew;
 const goal=side(p)===side(g.decl)?need-won:(totOf(g)+1-need)-won;
 const wed=g.kind==='wed';
 return{op:'sim',H,unk,counts:g.hands.map(h=>h.length),voids,playedBy,played:g.played.slice(),ranges:rangesOf(g),T:g.trump,
  first:g.trick.length?g.trick[0].p:p,table:g.trick.map(x=>x.c),goal,sig:readSignals(g).map(x=>({...x,w:x.q===g.me&&g.kind!=='live'&&!(g.kind==='vrij'&&false)?.5:.85})),n:wed?12:36,ms:wed?60000:1500,seed:hash(g.seed+'/'+g.played.length+'/'+p)};
}
/* twee rekenmodules tegelijk: elk de helft van de verdelingen */
async function simBoth(inp){if(!WK2||self.__CALL__&&!self.__TWO__)return call(inp);const h=Math.ceil(inp.n/2);
 const [a,b]=await Promise.all([call({...inp,n:h}),callC({...inp,n:inp.n-h,seed:(inp.seed^0x9e3779b9)>>>0})]);
 const o={n:a.n+b.n,tot:{},sum:{},mk:{}};for(const r of [a,b])for(const f of ['tot','sum','mk'])for(const k in r[f])o[f][k]=(o[f][k]||0)+r[f][k];return o;}
async function botCard(g,p){
 const sc=g.script&&g.script[g.played.length];if(sc){const c=g.hands[p].find(x=>K(x)===sc);if(c&&legal(g,p).some(x=>same(x,c)))return c;}
 const rule=ruleBot(g,p);
 if((S.str!=='sterk'&&g.kind!=='wed'&&g.kind!=='dag')||!wOk||(g.fixed&&!g.played.length))return rule;
 const leg=legal(g,p);if(leg.length===1)return leg[0];
 try{const r=await simBoth(simInput(g,p));if(!r||r.n<2)return rule;
  const v=c=>(r.tot[K(c)]??-1e9)/r.n;let best=-1e9;for(const c of leg)best=Math.max(best,v(c));
  const top=leg.filter(c=>v(c)>=best-1e-9);
  const sg=sigPick(g,p,top);if(sg)return sg;
  return top.find(c=>same(c,rule))||top.sort((a,b)=>a.r-b.r)[0];
 }catch(e){return rule;}
}
async function analyse(g){
 if(!wOk||(g.ana&&g.ana.busy))return;
 g.ana={busy:true,done:0};if(g===cur())render();
 try{let H=g.orig.map(h=>h.slice());const items=[];
  for(let i=0;i<g.seq.length;i++){
   const t0=i-(i%4),mv=g.seq[i];
   const res=await call({op:'solve',H,T:g.trump,first:g.seq[t0].p,table:g.seq.slice(t0,i).map(x=>x.c)});
   const best=Math.max(...res.map(x=>x.sc)),ch=res.find(x=>same(x,mv.c));
   items.push({i,p:mv.p,c:mv.c,best,got:ch?ch.sc:best,alts:res.filter(x=>x.sc===best).map(x=>({s:x.s,r:x.r})).sort((a,b)=>FAN.indexOf(a.s)-FAN.indexOf(b.s)||b.r-a.r)});
   H=H.map((h,q)=>q===mv.p?h.filter(c=>!same(c,mv.c)):h);
   if(g.ana)g.ana.done=i+1;if(i%4===3&&g===cur())renderStatus();
  }
  const f0=g.seq[0].p;g.ana={items,dd:side(f0)===side(g.decl)?items[0].best:totOf(g)-items[0].best};
 }catch(e){g.ana={err:String(e.message||e)};}
 if(g===cur())render();
 if(g.kind==='dag'&&g.ana&&g.ana.items)chanceAna(g);
}

/* ---------- score ---------- */
function score(level,trump,dbl,tricks,vul=false){
 const need=6+level;
 if(tricks<need){const u=need-tricks;if(!dbl)return -(vul?100:50)*u;let s=0;for(let i=1;i<=u;i++)s+=vul?(i===1?200:300):(i===1?100:i<=3?200:300);return -(dbl===2?2*s:s);}
 const per=(trump==='C'||trump==='D')?20:30,mult=dbl===2?4:dbl?2:1;
 const ts=(per*level+(trump===null?10:0))*mult;
 let s=ts+(ts>=100?(vul?500:300):50);if(level===6)s+=vul?750:500;if(level===7)s+=vul?1500:1000;if(dbl)s+=dbl===2?100:50;
 return s+(tricks-need)*(dbl?(dbl===2?2:1)*(vul?200:100):per);
}
const VULS=[[0,0],[1,0],[0,1],[1,1],[1,0],[0,1],[1,1],[0,0],[0,1],[1,1],[0,0],[1,0],[1,1],[0,0],[1,0],[0,1]];
const vulOf=n=>VULS[(n-1)%16].map(Boolean);
const vulTxt=v=>!v||(!v[0]&&!v[1])?'Niemand is kwetsbaar.':v[0]&&v[1]?'Iedereen is kwetsbaar.':v[0]?'Noord-Zuid is kwetsbaar.':'Oost-West is kwetsbaar.';
const nsScore=g=>{const sc=score(g.level,g.trump,g.dbl||0,side(g.decl)===0?g.ns:g.ew,!!(g.vul&&g.vul[side(g.decl)]));return side(g.decl)===0?sc:-sc;};

/* ---------- bieden ---------- */
const DEN='CDHSN';
const isCall=b=>b==='P'||b==='X'||b==='XX';
const brank=b=>(+b[0]-1)*5+DEN.indexOf(b[1]);
const bname=b=>b==='P'?'Pas':b==='X'?'Doublet':b==='XX'?'Redoublet':b[0]+(b[1]==='N'?'SA':SYM[b[1]]);
const majr=s=>s==='H'||s==='S';
const Ln=(h,s)=>suit(h,s).length;
const Mm=(lo,hi,len={},x={})=>Object.assign({lo,hi,len},x);
function ast(A){let last=null,lp=-1,dbl=0;for(const x of A){if(!isCall(x.b)){last=x.b;lp=x.p;dbl=0;}else if(x.b==='X')dbl=1;else if(x.b==='XX')dbl=2;}return{last,lp,dbl};}
function legalB(A,p){const st=ast(A),o=['P'];for(let l=1;l<=7;l++)for(const d of DEN){const b=l+d;if(!st.last||brank(b)>brank(st.last))o.push(b);}if(st.last&&side(st.lp)!==side(p)&&st.dbl===0)o.push('X');if(st.last&&side(st.lp)===side(p)&&st.dbl===1)o.push('XX');return o;}
function aucDone(A){const n=A.length;if(n<4)return false;if(A.every(x=>x.b==='P'))return true;return A[n-1].b==='P'&&A[n-2].b==='P'&&A[n-3].b==='P'&&A.some(x=>!isCall(x.b));}
function contractOf(A){const st=ast(A);if(!st.last)return null;const d=st.last[1],sd=side(st.lp);const decl=A.find(x=>!isCall(x.b)&&x.b[1]===d&&side(x.p)===sd).p;return{level:+st.last[0],trump:d==='N'?null:d,dbl:st.dbl,decl};}
const cheap=(A,s)=>{const st=ast(A);if(!st.last)return 1;for(let l=1;l<=7;l++)if(brank(l+s)>brank(st.last))return l;return 8;};
const sym2bid=t=>t==='Pas'?'P':t==='Doublet'?'X':t.replace('SA','N').replace('♣','C').replace('♦','D').replace('♥','H').replace('♠','S');

function ctx(A,p){
 const op=A.find(x=>!isCall(x.b));
 if(!op)return{k:'open'};
 const mine=A.filter(x=>x.p===p&&x.b!=='P'),pt=A.filter(x=>x.p===pard(p)&&x.b!=='P');
 const spoke=i=>A.slice(i+1).some(x=>x.p===p);
 if(side(op.p)===side(p)){
  if(op.p===p){if(!pt.length)return{k:'free'};if(mine.length===1&&pt.length===1&&pt[0].b!=='XX')return{k:'rebid',op:op.b,pb:pt[0].b};return{k:'capt'};}
  if(!mine.length&&!spoke(A.indexOf(op))){const after=A.slice(A.indexOf(op)+1).filter(x=>side(x.p)!==side(p)&&x.b!=='P');return after.length?{k:'comp',op:op.b,ov:after[after.length-1].b}:{k:'resp',op:op.b};}
  return{k:'capt'};
 }
 if(!mine.length&&!pt.length)return{k:'ovc',op:op.b};
 if(pt.length===1&&!mine.length&&!spoke(A.indexOf(pt[0])))return pt[0].b==='X'?{k:'advx',op:op.b}:{k:'advo',ov:pt[0].b,op:op.b};
 return{k:'capt'};
}
function H_open(){return{
 pick:h=>{const r=openAns(h);if(!r)return['P','11 punten met een zeskaart: in dit systeem pas je.'];const b=r[0]==='3-niveau'?'3'+DIA.slice().sort((a,c)=>Ln(h,c)-Ln(h,a))[0]:sym2bid(r[0]);return[b,r[1]];},
 mean:b=>{if(b==='P')return Mm(0,11);if(isCall(b))return null;const l=+b[0],s=b[1];
  if(b==='1N')return Mm(15,17,{},{bal:1});if(b==='2N')return Mm(20,21,{},{bal:1});if(b==='2C')return Mm(22,37,{},{f:1});
  if(l===1)return Mm(12,21,{[s]:majr(s)?5:3});if(l===2)return Mm(6,10,{[s]:6});return Mm(6,10,{[s]:7});}};}
function H_resp(op){const l=+op[0],s=op[1];
 if(l===1&&majr(s))return{
  pick:h=>{const r=respAns(h,s);let b=r[0];if(b==='Nieuwe kleur'){const lg=(s==='H'?['D','C']:['H','D','C']).sort((a,c)=>Ln(h,c)-Ln(h,a))[0];b='2'+lg;}else b=sym2bid(b);return[b,r[1]];},
  mean:b=>b==='P'?Mm(0,5):b==='2'+s?Mm(6,9,{[s]:3}):b==='3'+s?Mm(10,12,{[s]:3},{inv:1}):b==='4'+s?Mm(13,37,{[s]:3}):b==='1S'?Mm(6,37,{S:4},{f:1}):b==='1N'?Mm(6,9):(!isCall(b)&&b[0]==='2')?Mm(10,37,{[b[1]]:4},{f:1}):null};
 if(l===1&&s!=='N')return{
  pick:h=>{const p=hcp(h);if(p<6)return['P','Minder dan 6 punten: pas.'];const hh=Ln(h,'H'),ss=Ln(h,'S');
   if(hh>=4||ss>=4){const m=ss>hh?'S':'H';return['1'+m,`Met 6+ punten bied je eerst een vierkaart hoog: 1${SYM[m]}.${hh>=4&&hh===ss?' Met twee even lange hoge kleuren bied je de goedkoopste.':''}`];}
   if(s==='C'&&Ln(h,'D')>=4)return['1D','Geen vierkaart hoog, wel vier ruiten: 1♦.'];
   if(p<=9)return['1N','Geen vierkaart hoog, 6–9 punten: 1SA.'];if(p<=12)return['2N','Geen vierkaart hoog, 10–12 punten: 2SA.'];return['3N','Geen vierkaart hoog, 13+ punten: 3SA.'];},
  mean:b=>b==='P'?Mm(0,5):(b==='1H'||b==='1S')?Mm(6,37,{[b[1]]:4},{f:1}):b==='1D'?Mm(6,37,{D:4},{f:1}):b==='1N'?Mm(6,9):b==='2N'?Mm(10,12,{},{inv:1}):b==='3N'?Mm(13,15):null};
 const six=h=>Ln(h,'S')>=6?'S':Ln(h,'H')>=6?'H':null;
 if(op==='1N')return{
  pick:h=>{const p=hcp(h),m=six(h);if(m&&p>=10)return['4'+m,`Zes ${SN[m]} en 10+ punten: 4${SYM[m]}.`];if(p<=7)return['P','0–7 punten: samen geen manche. Pas.'];if(p<=9)return['2N','8–9 punten: 2SA nodigt partner uit.'];return['3N','10–15 punten: samen genoeg voor 3SA.'];},
  mean:b=>b==='P'?Mm(0,7):b==='2N'?Mm(8,9,{},{inv:1}):b==='3N'?Mm(10,15):(b==='4H'||b==='4S')?Mm(10,37,{[b[1]]:6}):null};
 if(op==='2N')return{
  pick:h=>{const p=hcp(h),m=six(h);if(p<=3)return['P','0–3 punten: pas.'];if(m)return['4'+m,`Zes ${SN[m]}: 4${SYM[m]}.`];return['3N','4+ punten: samen genoeg voor 3SA.'];},
  mean:b=>b==='P'?Mm(0,3):b==='3N'?Mm(4,37):(!isCall(b)&&b[0]==='4')?Mm(4,37,{[b[1]]:6}):null};
 if(op==='2C')return{
  pick:h=>{const p=hcp(h);if(p>=8){const f=DIA.filter(x=>Ln(h,x)>=5).sort((a,c)=>Ln(h,c)-Ln(h,a))[0];if(f)return[(majr(f)?'2':'3')+f,`8+ punten en vijf ${SN[f]}: bied die kleur.`];if(isBal(h))return['2N','8+ punten, evenwichtig: 2SA.'];}return['2D','2♦ is het wachtbod: je hebt (nog) niets bijzonders te melden.'];},
  mean:b=>b==='2D'?Mm(0,37):b==='2N'?Mm(8,37,{},{bal:1}):(!isCall(b))?Mm(8,37,{[b[1]]:5}):null};
 if(l===2)return{
  pick:h=>{const p=hcp(h),sup=Ln(h,s)>=3;
   if(sup&&p>=16&&majr(s))return['4'+s,`3+ ${SN[s]} en 16+ punten: manche.`];
   if(!sup&&p>=16)return['2N','16+ punten zonder steun: 2SA vraagt partner naar zijn kracht.'];
   if(sup)return['3'+s,`3+ ${SN[s]}: verhoog naar 3, dan heeft de tegenpartij minder ruimte.`];
   return['P','Geen steun en minder dan 16 punten: pas.'];},
  mean:b=>b==='4'+s?Mm(16,37,{[s]:3}):b==='2N'?Mm(16,37,{},{f:1}):b==='3'+s?Mm(0,15,{[s]:3}):b==='P'?Mm(0,15):null};
 return{pick:h=>{const p=hcp(h);if(majr(s)&&Ln(h,s)>=3&&p>=16)return['4'+s,'Steun en 16+ punten: manche.'];return['P','Partner opent zwak op 3-niveau. Zonder steun en 16+ punten pas je.'];},
  mean:b=>b==='P'?Mm(0,15):isCall(b)?null:Mm(16,37,{[s]:3})};
}
function H_comp(A,op,ov){const P=op[1],l=+op[0],os=ov[1],ol=+ov[0];
 return{pick:h=>{const pts=hcp(h);
   if(l===1&&P!=='N'&&ol===1&&os!=='N'){const r=negAns(h,P,os);if(r){const b=r[0]==='Steun'?((pts<=9?2:pts<=12?3:4)+'H'):sym2bid(r[0]);return[b,r[1]];}}
   if(pts<6)return['P','Minder dan 6 punten: pas.'];
   if(l===1&&majr(P)&&Ln(h,P)>=3){const lv=pts<=9?2:pts<=12?3:4;return[lv+P,`Steun voor partner: ${lv}${SYM[P]}.`];}
   if(l===1&&ol===2&&os!=='N'&&pts>=8&&brank(ov)<=brank('2S')){const mj=['S','H'].find(x=>x!==P&&x!==os&&Ln(h,x)>=4);if(mj)return['X',`Negatief doublet: 8+ punten en vier ${SN[mj]}.`];}
   if(os!=='N'&&pts>=10&&stop(h,os))return[pts<=12?'2N':'3N',`${pts} punten en een stopper in ${SN[os]}.`];
   if(os!=='N'&&pts<=9&&ol===1&&stop(h,os))return['1N','6–9 punten en een stopper: 1SA.'];
   if(pts>=10){const f=DIA.filter(x=>x!==P&&x!==os&&Ln(h,x)>=5).sort((a,c)=>Ln(h,c)-Ln(h,a))[0];if(f){const lv=cheap(A,f);if(lv<=3)return[lv+f,`10+ punten en vijf ${SN[f]}.`];}}
   return['P','Niets bijzonders te melden: pas.'];},
  mean:b=>{if(b==='X'){if(ol===1){if(!majr(P)&&os==='H')return Mm(6,37,{S:4});if(!majr(P)&&os==='S')return Mm(6,37,{H:4});if(P==='H'&&os==='S')return Mm(6,37,{D:4,C:4});return Mm(6,37);}return Mm(8,37);}
   if(isCall(b))return null;
   if(b[1]===P){const lv=+b[0];return lv<=2?Mm(6,9,{[P]:3}):lv===3?Mm(10,12,{[P]:3},{inv:1}):Mm(13,37,{[P]:3});}
   if(b==='1N')return Mm(6,9);if(b==='2N')return Mm(10,12,{},{inv:1});if(b==='3N')return Mm(13,37);
   if(b==='1S')return Mm(6,37,{S:5},{f:1});return Mm(10,37,{[b[1]]:5},{f:1});}};}
function H_ovc(A,op){const O=op[1],l=+op[0],active=l===1&&O!=='N'&&ast(A).last===op;
 return{pick:h=>{if(!active)return['P','Over deze bieding bieden we in dit systeem niet mee: pas.'];const r=ovAns(h,O);if(!r)return['P','Geen duidelijk bod: pas.'];
   if(r[0]==='Volgbod'){const g5=DIA.filter(s=>s!==O&&Ln(h,s)>=5&&hon(h,s)>=2).sort((a,b)=>Ln(h,b)-Ln(h,a)||RK[b]-RK[a])[0];return[(RK[g5]>RK[O]?1:2)+g5,r[1]];}
   return[sym2bid(r[0]),r[1]];},
  mean:b=>{if(b==='1N')return Mm(15,18,{},{bal:1});if(b==='X')return Mm(12,37);if(isCall(b))return null;const lv=+b[0];return Mm(lv===1?8:10,16,{[b[1]]:5});}};}
function H_advx(A,p,op){
 const opS=new Set(A.filter(x=>side(x.p)!==side(p)&&!isCall(x.b)).map(x=>x.b[1]));
 return{pick:h=>{const pts=hcp(h),rho=A[A.length-1],free=rho&&rho.b!=='P';
   const c=DIA.filter(s=>!opS.has(s)).sort((a,b)=>Ln(h,b)-Ln(h,a)||(majr(b)-majr(a)))[0];
   if(free&&pts<6)return['P','De tussenspeler heeft geboden, dus je hoeft niet. Met minder dan 6 punten pas je.'];
   if(pts>=12){const m=['S','H'].find(x=>!opS.has(x)&&Ln(h,x)>=4);if(m)return['4'+m,`12+ punten en vier ${SN[m]}: manche.`];return['3N','12+ punten: 3SA.'];}
   const lv=cheap(A,c);
   if(pts>=9&&lv+1<=3)return[(lv+1)+c,'9–11 punten: je langste kleur met een sprong.'];
   return[lv+c,'Partner vraagt je een kleur te kiezen. Met 0–8 punten bied je je langste kleur zo laag mogelijk.'];},
  mean:b=>{if(isCall(b))return null;if(b==='3N')return Mm(12,37);const s=b[1],cl=cheap(A,s),lv=+b[0];if(lv===cl)return Mm(0,8,{[s]:4});if(lv===cl+1&&lv<=3)return Mm(9,11,{[s]:4},{inv:1});return Mm(12,37,{[s]:4});}};}
function H_advo(A,ov,op){const s=ov[1],lv=+ov[0],O=op[1];
 return{pick:h=>{const pts=hcp(h);
   if(s==='N'){if(pts>=10)return['3N','Partner heeft 15–18: met 10+ samen genoeg voor 3SA.'];if(pts>=8)return['2N','8–9 punten: 2SA nodigt uit.'];return['P','Te weinig voor de manche: pas.'];}
   if(Ln(h,s)>=(majr(s)?3:4)){if(pts>=13)return[majr(s)?'4'+s:(stop(h,O)?'3N':'5'+s),'Steun en 13+ punten: manche.'];if(pts>=11)return[(lv+2)+s,'Steun en 11–12 punten: verhoog met een sprong.'];if(pts>=8)return[(lv+1)+s,'Steun en 8–10 punten: verhoog één keer.'];return['P','Steun, maar weinig punten: pas.'];}
   const m5=['S','H'].find(x=>x!==s&&x!==O&&Ln(h,x)>=5);if(m5&&pts>=8){const cl=cheap(A,m5);if(cl<=2)return[cl+m5,`8+ punten en vijf ${SN[m5]}.`];}
   if(stop(h,O)){if(pts>=13)return['3N','13+ punten en een stopper in hun kleur: 3SA.'];if(pts>=8&&pts<=10)return['1N','8–10 punten en een stopper: 1SA.'];}
   return['P','Geen steun en niets bijzonders: pas.'];},
  mean:b=>{if(isCall(b))return null;if(b[1]===s){const d=+b[0]-lv;return d===1?Mm(8,10,{[s]:3}):d===2?Mm(11,12,{[s]:3},{inv:1}):Mm(13,37,{[s]:3});}if(b==='1N')return Mm(8,10);if(b==='2N')return Mm(8,9,{},{inv:1});if(b==='3N')return Mm(10,37);return Mm(8,37,{[b[1]]:5});}};}
function H_rebid(A,p,op,pb){const s=op[1],l=+op[0];
 const pick=h=>{const pts=hcp(h),bal=isBal(h);
  if(op==='1N'){if(pb==='2N')return pts>=16?['3N','16–17 punten: ik neem de uitnodiging aan.']:['P','15 punten: ik sla de uitnodiging af.'];return null;}
  if(op==='2C'){if(pb==='2D'){if(bal&&pts<=24)return['2N','22–24 punten, evenwichtig: 2SA.'];const f=DIA.slice().sort((a,c)=>Ln(h,c)-Ln(h,a))[0];return[(majr(f)?'2':'3')+f,`Mijn langste kleur: ${SN[f]}.`];}return null;}
  if(l===2&&op!=='2N'){if(pb==='2N')return pts>=9?[majr(s)?'4'+s:'3N','Maximum (9–10): manche.']:['3'+s,'Minimum (6–8): 3 in mijn kleur.'];return['P','Mijn hand is al beschreven: pas.'];}
  if(l>=2||s==='N')return null;
  if(pb==='X'){const pm=infer(A).I[pard(p)];const mj=['S','H'].find(x=>pm.len[x]>=4&&Ln(h,x)>=4);
   if(mj){const cl=cheap(A,mj);return[(pts>=16?cl+1:cl)+mj,`Partner beloofde vier ${SN[mj]}, en die heb ik ook.`];}
   const ov=ast(A).last,os=ov?ov[1]:null;
   if(bal&&os&&os!=='N'&&stop(h,os))return[cheap(A,'N')+'N','Evenwichtig met een stopper in hun kleur.'];
   if(Ln(h,s)>=6)return[cheap(A,s)+s,'Zes kaarten in mijn kleur.'];
   const z=DIA.find(x=>x!==s&&x!==os&&Ln(h,x)>=4);if(z)return[cheap(A,z)+z,`Vier ${SN[z]}.`];
   return[cheap(A,s)+s,'Mijn kleur nog een keer.'];}
  if(isCall(pb))return null;
  if(pb[1]===s){const lv=+pb[0];if(!majr(s))return['P','Pas.'];
   if(lv===2)return pts>=18?['4'+s,'18+ punten: manche.']:pts>=15?['3'+s,'15–17 punten: ik nodig uit.']:['P','Minimum: pas.'];
   if(lv===3)return pts>=14?['4'+s,'Genoeg om de uitnodiging aan te nemen.']:['P','Minimum: pas.'];return['P','Manche bereikt: pas.'];}
  if(pb==='1N'){if(Ln(h,s)>=6)return pts>=16?['3'+s,'Zes kaarten en 16+: uitnodigend.']:['2'+s,'Zes kaarten, minimum.'];
   if(bal)return pts>=18?['3N','18+ punten: 3SA.']:pts>=16?['2N','16–17 punten: uitnodigend.']:['P','Evenwichtig minimum: pas.'];
   const z=DIA.find(x=>x!==s&&Ln(h,x)>=4&&RK[x]<RK[s]);if(z)return['2'+z,`Vier ${SN[z]}: een tweede kleur.`];return['P','Minimum: pas.'];}
  if(pb==='2N')return pts>=14?['3N','14+ punten: 3SA.']:['P','Minimum: pas.'];
  if(pb==='3N'||+pb[0]>=4)return['P','Manche bereikt: pas.'];
  const y=pb[1],yl=+pb[0];
  if(yl===1){if(majr(y)&&Ln(h,y)>=4)return pts>=18?['4'+y,`Vier ${SN[y]} en 18+: manche.`]:pts>=15?['3'+y,`Vier ${SN[y]} en 15–17: uitnodigend.`]:['2'+y,`Vier ${SN[y]}: steun.`];
   if(bal&&pts<=14)return['1N','Evenwichtig, 12–14: 1SA.'];if(bal&&pts>=18&&pts<=19)return['2N','Evenwichtig, 18–19: 2SA.'];
   const z=['H','S'].find(x=>x!==s&&x!==y&&RK[x]>RK[y]&&Ln(h,x)>=4);if(z)return['1'+z,`Vier ${SN[z]} op 1-niveau.`];
   if(Ln(h,s)>=6)return pts>=15?['3'+s,'Zes kaarten, 15–17.']:['2'+s,'Zes kaarten, minimum.'];
   const lw=DIA.find(x=>x!==s&&x!==y&&Ln(h,x)>=4&&RK[x]<RK[s]);if(lw)return['2'+lw,`Vier ${SN[lw]}.`];
   return Ln(h,s)>=5?['2'+s,'Mijn vijfkaart nog een keer.']:['1N','1SA.'];}
  if(yl===2){if(Ln(h,y)>=4||(majr(y)&&Ln(h,y)>=3))return['3'+y,`Steun voor ${SN[y]}.`];if(bal)return pts>=15?['3N','15+ evenwichtig: 3SA.']:['2N','12–14 evenwichtig: 2SA.'];if(Ln(h,s)>=6)return['2'+s,'Zes kaarten.'];return['2N','2SA.'];}
  return null;};
 const mean=b=>{if(isCall(b))return null;const bl=+b[0],bs=b[1];
  if(op==='1N'&&pb==='2N')return b==='3N'?Mm(16,17):null;
  if(op==='2C'&&pb==='2D')return b==='2N'?Mm(22,24,{},{bal:1}):Mm(22,37,{[bs]:5},{f:1});
  if(l===2&&pb==='2N')return bl===3&&bs===s?Mm(6,8):Mm(9,10);
  if(isCall(pb)){if(pb!=='X')return null;if(bs===s)return Mm(12,15,{[s]:majr(s)?5:4});return bs==='N'?Mm(12,21):Mm(12,21,{[bs]:4});}
  if(pb[1]===s&&majr(s)){const lv=+pb[0];if(lv===2)return bl===3?Mm(15,17,{},{inv:1}):Mm(18,21);if(lv===3)return Mm(14,21);}
  if(pb==='1N'){if(bs===s)return bl===3?Mm(16,18,{[s]:6},{inv:1}):Mm(12,15,{[s]:6});if(b==='2N')return Mm(16,17,{},{inv:1});if(b==='3N')return Mm(18,21);return Mm(12,17,{[bs]:4});}
  const y=pb[1],yl=+pb[0];
  if(yl===1){if(bs===y)return bl===2?Mm(12,14,{[y]:4}):bl===3?Mm(15,17,{[y]:4},{inv:1}):Mm(18,21,{[y]:4});if(b==='1N')return Mm(12,14,{},{bal:1});if(b==='2N')return Mm(18,19,{},{bal:1});if(bs===s)return bl===3?Mm(15,17,{[s]:6},{inv:1}):Mm(12,14,{[s]:5});return Mm(12,21,{[bs]:4});}
  if(yl===2){if(bs===y)return Mm(12,21,{[y]:3});if(b==='2N')return Mm(12,14);if(b==='3N')return Mm(15,21);if(bs===s)return Mm(12,21,{[s]:6});}
  return null;};
 return{pick:h=>pick(h)||captain(A,p,h),mean};
}
function captain(A,p,h){
 const {I,last,Ms}=infer(A),pi=I[pard(p)],me=I[p],st=ast(A),pts0=hcp(h),pl=last[pard(p)]||{};
 const ours=st.last&&side(st.lp)===side(p);
 const opS=[...new Set(A.filter(x=>side(x.p)!==side(p)&&!isCall(x.b)).map(x=>x.b[1]))].filter(s=>s!=='N');
 const fit=s=>Ln(h,s)+(pi.len[s]||0);
 const maj=['S','H'].filter(s=>fit(s)>=8).sort((a,b)=>fit(b)-fit(a))[0];
 const mnr=['D','C'].filter(s=>fit(s)>=8).sort((a,b)=>fit(b)-fit(a))[0];
 const pts=pts0+(sysX(p)?distPts(h,maj||mnr,pi):0);
 const stopped=opS.every(s=>stop(h,s));
 const lo=pts+pi.lo,hi=pts+Math.min(pi.hi,40-pts);
 const lastRho=A[A.length-1];
 const forced=pl.f&&lastRho&&lastRho.b==='P';
 const invDone=A.some((x,i)=>side(x.p)===side(p)&&Ms[i]&&Ms[i].inv);
 const myLast=A.map(x=>x.p===p&&x.b!=='P').lastIndexOf(true),pPass=myLast>=0&&A.slice(myLast+1).some(x=>x.p===pard(p)&&x.b==='P');
 let strain=maj||(stopped?'N':(mnr||'N')),target;
 if(pl.inv)target=pts>=(me.lo+Math.min(me.hi,lo+20))/2||pts>=me.lo+2?'game':'part';
 else if(lo>=33)target='slam';else if(lo>=25)target='game';else if(pts+Math.min(pi.hi,pi.lo+4)>=25&&!invDone&&!pPass)target='inv';else target='part';
 if(target==='game'&&strain===mnr&&lo<29){if(stopped)strain='N';else target='part';}
 let want=null;
 if(target==='slam')want=(strain!=='N'&&sysX(p)&&agreed(A,p)===strain&&!A.some(x=>side(x.p)===side(p)&&x.b==='4N')&&(!st.last||brank('4N')>brank(st.last)))?'4N':'6'+strain;
 else if(target==='game')want=({N:3,S:4,H:4,D:5,C:5})[strain]+strain;
 else if(target==='inv'){if(strain==='N')want='2N';else if(majr(strain))want='3'+strain;}
 const why=`Samen ongeveer ${lo}–${Math.min(hi,40)} punten${maj?` en een fit in ${SN[maj]}`:''}`;
 if(!want){
  if(ours&&!forced)return['P',why+': het contract is goed zo. Pas.'];
  const s2=maj||mnr;
  if(s2&&(forced||(!ours&&pts>=5&&st.last&&+st.last[0]<=2))){const cl=cheap(A,s2);if(cl<=3&&(forced||cl<=fit(s2)-6))return[cl+s2,forced?'Partner vraagt om nog een bod: ik steun zijn kleur.':why+': ik bied mee in onze fit.'];}
  if(forced){const cl=cheap(A,'N');if(cl<=3)return[cl+'N','Partner vraagt om nog een bod.'];}
  return['P',why+': pas.'];}
 if(st.last&&brank(want)<=brank(st.last))return['P',ours?why+': we zitten hoog genoeg. Pas.':why+': de tegenpartij zit hoger dan wij willen. Pas.'];
 return[want,why+`: ${bname(want)}.`];
}
function H_capt(A,p){const pt=A.filter(x=>x.p===pard(p)&&!isCall(x.b)).map(x=>x.b[1]);
 return{pick:h=>captain(A,p,h),mean:b=>b==='4N'&&sysX(p)&&agreed(A,p)?Mm(0,37,{},{al:'Blackwood (RKCB 1430): vraagt naar sleutelkaarten',art:1}):isCall(b)||b[1]==='N'?null:pt.includes(b[1])?Mm(0,37,{[b[1]]:3}):Mm(0,37,{[b[1]]:4})};}
function handler(A,p){const x=ext(A,p),base=handler0(A,p),H=x?{pick:h=>x.pick(h)||base.pick(h),mean:b=>x.mean(b)??base.mean(b)}:base;
 return{pick:h=>{const r=H.pick(h);if(r&&r[0]==='P'&&gfOn(A,p)){const f=gfFix(A,p,h);if(f)return f;}return r;},mean:H.mean};}
function handler0(A,p){const c=ctx(A,p);
 switch(c.k){case'open':return H_open();case'resp':return H_resp(c.op);case'comp':return c.ov==='X'?H_resp(c.op):H_comp(A,c.op,c.ov);
  case'ovc':return H_ovc(A,c.op);case'advx':return H_advx(A,p,c.op);case'advo':return H_advo(A,c.ov,c.op);
  case'rebid':return H_rebid(A,p,c.op,c.pb);case'free':return{pick:()=>['P','Partner heeft gepast: ik pas ook.'],mean:()=>null};default:return H_capt(A,p);}}
function choose(A,p,h){let[b,why]=handler(A,p).pick(h);if(!legalB(A,p).includes(b)){b='P';why+=' Dat bod kan hier niet meer, dus pas.';}return[b,why];}
function infer(A){
 const I=[0,1,2,3].map(()=>({lo:0,hi:37,len:{S:0,H:0,D:0,C:0}})),last=[null,null,null,null],Ms=[];
 for(let i=0;i<A.length;i++){const x=A[i];let m=null;try{m=handler(A.slice(0,i),x.p).mean(x.b);}catch(e){m=null;}
  Ms.push(m);last[x.p]=m;
  if(m){const t=I[x.p];t.lo=Math.max(t.lo,m.lo??0);t.hi=Math.min(t.hi,m.hi??37);if(t.hi<t.lo)t.hi=t.lo;for(const s of DIA)t.len[s]=Math.max(t.len[s],(m.len&&m.len[s])||0);}}
 return{I,last,Ms};
}
function fmtM(m){if(!m)return'';const t=m.al?[m.al]:[];if(m.lo>0&&m.hi<37)t.push(`${m.lo}–${m.hi} punten`);else if(m.lo>0)t.push(`${m.lo}+ punten`);else if(m.hi<37)t.push(`hooguit ${m.hi} punten`);
 for(const s of DIA)if(m.len&&m.len[s])t.push(`${m.len[s]}+ ${SN[s]}`);if(m.bal)t.push('evenwichtig');if(m.inv)t.push('uitnodigend');if(m.f)t.push('partner moet nog bieden');return t.join(', ');}

/* ---------- spellen maken ---------- */
function deck(R=Math.random){const d=[];for(const s of DIA)for(let r=2;r<=14;r++)d.push({s,r});for(let i=d.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[d[i],d[j]]=[d[j],d[i]];}return d;}
function sure(n,s){return DIA.map(su=>{const a=suit(n,su),b=suit(s,su),own=new Set([...a,...b].map(c=>c.r));let k=0;for(let r=14;own.has(r);r--)k++;const mx=Math.max(a.length,b.length),opp=13-a.length-b.length;return{su,t:k>=opp?mx:Math.min(k,mx)};});}
function advice(n,s){
 const p=hcp(n)+hcp(s),L=x=>Ln(n,x)+Ln(s,x),bal=h=>DIA.every(x=>Ln(h,x)>=2);
 const why=[`Samen ${p} punten.`];let t=null;
 const maj=['S','H'].filter(x=>L(x)>=8).sort((a,b)=>L(b)-L(a))[0],mnr=['D','C'].filter(x=>L(x)>=8).sort((a,b)=>L(b)-L(a))[0];
 if(maj){t=maj;why.push(`Jullie hebben samen ${L(maj)} ${SN[maj]}: een fit in een hoge kleur, dus ${SN[maj]} is troef.`);}
 else if(mnr&&!(bal(n)&&bal(s))&&(p<25||p>=29)){t=mnr;why.push(`Geen fit in een hoge kleur, wel ${L(mnr)} ${SN[mnr]} samen en een korte kleur: ${SN[mnr]} is troef.`);}
 else why.push('Geen fit in een hoge kleur: speel Sans Atout.');
 let level;if(p>=37)level=7;else if(p>=33)level=6;else if(p>=25)level=t===null?3:majr(t)?4:5;else level=t===null?(p>=23?2:1):2;
 why.push(level>=6?'Genoeg voor slem.':p>=25?'Genoeg punten voor de manche.':'Te weinig voor de manche, dus een deelscore.');
 return{level,t,why};
}
function miniDeal(R){for(;;){const d=deck(R);let H=[0,1,2,3].map(i=>d.slice(i*13,i*13+13));const ns=hcp(H[0])+hcp(H[2]),ew=hcp(H[1])+hcp(H[3]);if(ns===ew)continue;
 if(ew>ns)H=[H[1],H[2],H[3],H[0]];if(hcp(H[0])>hcp(H[2]))[H[0],H[2]]=[H[2],H[0]];return H;}}
function newGame(o){const decl=o.decl??2;
 return{hands:o.H.map(fan),orig:o.H.map(fan),level:o.level||1,trump:o.trump??null,dbl:0,decl,dummy:pard(decl),me:o.me??2,
  trick:[],last:null,turn:(decl+1)%4,ns:0,ew:0,res:[],played:[],seq:[],leads:{},fixed:o.lead||null,done:false,open:!!o.open,
  hist:[],phase:o.phase||'play',tip:false,ana:null,kind:o.kind,adv:o.adv||null,auc:o.auc||null,seed:o.seed||String(Math.random()),wi:o.wi};}
function lessonGame(i,open){const L=LES[i];
 return newGame({H:['N','E','S','W'].map(k=>parse(L.deal[k])),level:L.level,trump:L.trump,me:L.me??2,lead:L.lead?{s:L.lead[0],r:RANKS.indexOf(L.lead[1])+2}:null,open,kind:'les',seed:'les'+i});}
function freeGame(){
 if(S.kind==='bied'){const d=deck(),dealer=S.deal++%4;return newGame({H:[0,1,2,3].map(i=>d.slice(i*13,i*13+13)),phase:'auction',auc:{A:[],dealer},kind:'vrij'});}
 const H=miniDeal(Math.random),a=advice(H[0],H[2]);
 if(S.role==='def')return newGame({H,level:a.level,trump:a.t,me:3,kind:'vrij',adv:a});
 return newGame({H,level:a.level,trump:a.t,phase:'bid',kind:'vrij',adv:a});
}
function wedDeals(code,n){const R=mulberry(hash('wedstrijd:'+code.trim().toLowerCase()));return Array.from({length:n},()=>miniDeal(R));}
function wedGame(i){const H=wedDeals(W.code,W.n)[i],a=advice(H[0],H[2]);
 return newGame({H,level:a.level,trump:a.t,phase:'bid',kind:'wed',adv:a,seed:'wed:'+W.code.trim().toLowerCase()+':'+i,wi:i});}

/* ---------- toestand ---------- */
let games={les:null,vrij:null,wed:null,ws:null,puz:null,dag:null,live:null},mode='les',view='lessen',li=0,tok=0;
let S={kind:'mini',role:'decl',str:'sterk',deal:0,sys:(()=>{try{return localStorage.getItem('bridge-sys')||'nbb';}catch(e){return'nbb';}})()};
let W={code:'',name:'',n:4,on:false,i:0,scores:[],extra:[]};
let Q={t:'open',h:null,M:'H',pick:null,ok:0,n:0};
let wi=0,WQ={};
const cur=()=>games[mode];

function play(g,p,c){
 g.hands[p]=g.hands[p].filter(x=>!same(x,c));
 if(!g.trick.length&&!g.leads[p])g.leads[p]=c.s;
 g.trick.push({p,c});g.played.push(c);g.seq.push({p,c});g.turn=(p+1)%4;
 if(g.kind==='live')lvPlayed(g);
 g.peek=null;snd();
 if(g===cur()){render();flow();}
}
function resolve(g){
 const w=winner(g.trick,g.trump);if(side(w.p)===0)g.ns++;else g.ew++;
 g.res.push(side(w.p)===0?'ns':'ew');g.last=g.trick;g.trick=[];g.turn=w.p;
 if(!g.hands[0].length){g.done=true;if(g.kind==='wed')wedRecord(g);if(g.kind==='dag')dagRecord(g);if(g.kind==='live')lvRecord(g);if(wOk)analyse(g);}
 render();flow();
}
function flow(){
 const g=cur();if(!g)return;
 if(g.phase==='auction'){auctionFlow(g);return;}
 if(g.phase!=='play'||g.done)return;const my=++tok;
 if(g.trick.length===4){setTimeout(()=>{if(my===tok)resolve(g);},1100);return;}
 if(!ctl(g,g.turn)){if(g.kind==='live'&&!lvBot(g,g.turn))return;const t0=Date.now(),p=g.turn;
  botCard(g,p).then(c=>{if(my!==tok)return;setTimeout(()=>{if(my===tok)play(g,p,c);},Math.max(0,(g.played.length?650:500)-(Date.now()-t0)));});}
}
function auctionFlow(g){
 const my=++tok,A=g.auc.A;
 if(aucDone(A)){const c=contractOf(A);if(!c){g.phase='passout';if(g.kind==='dag')dagRecord(g);}else Object.assign(g,{level:c.level,trump:c.trump,dbl:c.dbl,decl:c.decl,dummy:pard(c.decl),turn:(c.decl+1)%4,phase:'play'});render();flow();return;}
 const p=(g.auc.dealer+A.length)%4;if(p===g.me){render();return;}
 setTimeout(async()=>{if(my!==tok)return;const[b]=await chooseSim(A,p,g.orig[p],g.vul);if(my!==tok)return;A.push({p,b});render();auctionFlow(g);},650);
}

/* ---------- tekenen ---------- */
function card(c,o={}){
 const cls=`cd s${c.s}${red(c.s)?' r':''}${o.gap?' gap':''}${o.nw?' nw':''}`,inner=`<b>${RN(c.r)}</b><b>${SYM[c.s]}</b><i>${SYM[c.s]}</i>`;
 return o.ok?`<button class="${cls}" data-p="${o.p}" data-k="${K(c)}" aria-label="${SN[c.s]} ${RN(c.r)}">${inner}</button>`:`<span class="${cls}" aria-label="${SN[c.s]} ${RN(c.r)}">${inner}</span>`;
}
const slip=(h,T)=>`<div class="slip">${(T?[T,...DIA.filter(x=>x!==T)]:DIA).map(s=>`<div><span class="${red(s)?'rd ':''}k${s}">${SYM[s]}</span> ${suit(h,s).reverse().map(c=>RN(c.r)).join(' ')||'–'}</div>`).join('')}</div>`;
const handRow=(h,ok,p,T)=>{const f=fanT(h,T);return f.map((c,i)=>card(c,{ok:ok&&ok.has(K(c)),gap:i>0&&f[i-1].s!==c.s,p})).join('');};
const dia=(H,mid)=>`<div class="dia"><div class="dn"><em>Noord</em>${slip(H[0])}</div><div class="dw"><em>West</em>${slip(H[3])}</div><div class="dc">${mid||''}</div><div class="de"><em>Oost</em>${slip(H[1])}</div><div class="ds"><em>Zuid</em>${slip(H[2])}</div></div>`;
const cstr=g=>g.need!=null?rs(g.trump?SYM[g.trump]+' troef':'SA'):rs(g.level+den(g.trump))+(g.dbl===2?'XX':g.dbl?'X':'');
function role(g,p){if(g.phase==='auction'||g.phase==='passout')return p===g.me?'jij':p===pard(g.me)?'partner':'computer';
 if(p===g.decl)return ctl(g,p)?'leider · jij':'leider';if(p===g.dummy)return'dummy';if(p===g.me)return'jij';if(p===pard(g.me))return'partner';return'tegenstander';}
function renderTable(){
 const g=cur(),ut=userTurn(g),pos=p=>['s','w','n','e'][(p-g.me+4)%4];
 const act=p=>g.phase==='play'&&!g.done&&g.trick.length<4&&g.turn===p,TT=g.phase==='play'||g.phase==='bid'?g.trump:null;
 const seat=p=>{const ps=pos(p),lb=`<div class="lb${act(p)?' on':''}">${SEAT[p]} · ${role(g,p)}</div>`,n=g.hands[p].length;
  if(!visible(g,p))return lb+`<div class="pile">${n?'<span class="back"></span>':''}<span>${n} kaart${n===1?'':'en'}</span></div>`;
  if(ps==='s'||ps==='n'){const L=ut&&g.turn===p?new Set(legal(g,p).map(K)):null;return lb+`<div class="hand${L?' act':''}">${handRow(g.hands[p],L,p,TT)}</div>`;}
  return lb+slip(g.hands[p],TT);};
 const at={},TR=tricksOf(g),pk=g.peek!=null&&TR[g.peek]?TR[g.peek]:null,lastC=g.trick[g.trick.length-1];
 if(pk)for(const x of pk.t)at[pos(x.p)]=card(x.c);else for(const x of g.trick)at[pos(x.p)]=card(x.c,{nw:x===lastC&&ANI!==g.seq.length});
 if(!pk)ANI=g.seq.length;
 const ctr=pk?`<strong class="pkl">Slag ${g.peek+1}</strong><span>${pk.w!=null?SEAT[pk.w]+' won':''} · <button class="lnk2" data-pk="${g.peek}">terug</button></span>`:g.phase==='bid'?`<strong>?</strong><span>kies contract</span>`:g.phase==='auction'?`<strong>…</strong><span>bieden</span>`:g.phase==='passout'?`<strong>–</strong><span>gepast</span>`:`<strong>${cstr(g)}</strong><span>${SEAT[g.decl][0]} · ${g.ns} – ${g.ew}</span>`;
 const by={};for(let p=0;p<4;p++)by[pos(p)]=seat(p);
 $('felt').innerHTML=`<div class="st n">${by.n}</div><div class="st w">${by.w}</div><div class="mid"><div class="trk"><div class="tn">${at.n||''}</div><div class="tw">${at.w||''}</div><div class="ctr">${ctr}</div><div class="te">${at.e||''}</div><div class="ts">${at.s||''}</div></div></div><div class="st e">${by.e}</div><div class="st s">${by.s}</div>`;
}
function strRow(g){
 if(g.kind==='dag')return `<p class="sm">In het dagtoernooi speelt de computer altijd op sterkte Sterk, zodat iedereen dezelfde tegenstanders heeft.</p>`;
 if(g.kind==='wed')return `<p class="sm">In de wedstrijd speelt de computer altijd op sterkte Sterk, zodat iedereen dezelfde tegenstanders heeft.${wOk?'':' De rekenmodule laadt hier niet, dus nu spelen ze met vuistregels: vergelijk dan alleen met spelers bij wie dat ook zo is.'}</p>`;
 const st=wState==='klaar'?'Rekenmodule klaar.':wState==='laden'?'Rekenmodule laden…':'De rekenmodule laadt niet in deze browser. De tegenstanders spelen met vuistregels en de analyse is niet beschikbaar.';
 return `<div class="row" role="group" aria-label="Sterkte van de computer"><span class="sm" style="align-self:center">Computer:</span><button class="btn" data-set="str:begin" aria-pressed="${S.str==='begin'}">Beginner</button><button class="btn" data-set="str:sterk" aria-pressed="${S.str==='sterk'}"${wOk?'':' disabled'}>Sterk</button></div><p class="sm">${st}${wOk?' Beginner speelt met vuistregels. Sterk rekent bij elke kaart een paar dozijn mogelijke verdelingen door.':''}</p>`;
}
function bidPanel(g){
 const n=hcp(g.orig[0]),s=hcp(g.orig[2]),ew=hcp(g.orig[1])+hcp(g.orig[3]),a=g.adv;
 return `<h3 style="margin-top:0">Kies het contract</h3>
 <p>Zuid ${s} punten, Noord ${n}: samen <strong>${n+s}</strong>, Oost-West ${ew}. Jullie spelen, en Zuid is als sterkste hand de leider. De dummy ligt al open.</p>
 <div class="row" role="group" aria-label="Niveau">${[1,2,3,4,5,6,7].map(l=>`<button class="btn sq" data-lv="${l}" aria-pressed="${g.level===l}">${l}</button>`).join('')}</div>
 <div class="row" role="group" aria-label="Troef">${[null,'S','H','D','C'].map(t=>`<button class="btn sq" data-tr="${t||''}" aria-pressed="${g.trump===t}">${rs(den(t))}</button>`).join('')}</div>
 <p>Je kiest <strong>${rs(g.level+den(g.trump))}</strong>: je moet ${6+g.level} slagen halen.</p>
 ${g.kind==='wed'?'<p class="sm">Wedstrijd: het advies staat uit, je kiest zelf.</p>':`<div class="tip"><strong>Advies: ${rs(a.level+den(a.t))}.</strong> ${rs(a.why.join(' '))}</div>`}
 <div class="row"><button class="btn pri" data-a="start">Begin met spelen</button>${g.kind==='vrij'?'<button class="btn" data-a="new">Ander spel</button>':''}</div>`;
}
let AMS=null;
function aucTable(A,dealer,open){const col=p=>(p+1)%4,rows=[];let row=['','','',''],c=col(dealer);let Ms=[];try{Ms=infer(A).Ms;}catch(e){}
 const art=i=>Ms[i]&&Ms[i].art;
 A.forEach((x,i)=>{row[c]=`<td><button class="ab${AMS===i?' on':''}" data-am="${i}" aria-label="${SEAT[x.p]} ${bname(x.b)}, tik voor de betekenis">${rs(bname(x.b))}${art(i)?'<sup>*</sup>':''}</button></td>`;c++;if(c===4){rows.push(row);row=['','','',''];c=0;}});
 if(open)row[c]=`<td><strong>?</strong></td>`;if(row.some(x=>x))rows.push(row);
 const stars=A.map((x,i)=>art(i)?`<li><sup>*</sup> <strong>${SEAT[x.p]} ${rs(bname(x.b))}</strong>: ${rs(Ms[i].al)}.</li>`:'').join('');
 const sel=AMS!=null&&A[AMS]?(()=>{const x=A[AMS],m=Ms[AMS],t=m?fmtM(m):'';return`<p class="amsel"><strong>${SEAT[x.p]} ${rs(bname(x.b))}</strong>: ${t?rs(t):x.b==='P'?'pas':x.b==='X'?'doublet':x.b==='XX'?'redoublet':'natuurlijk, geen bijzondere afspraak'}.${m&&!m.art&&!m.al&&!isCall(x.b)?' <span class="sm">Natuurlijk bod.</span>':''} <span class="sm">(${SYSN[sysOf(x.p)]})</span></p>`;})():'';
 return `<div class="scroll"><table class="auc"><thead><tr><th>West</th><th>Noord</th><th>Oost</th><th>Zuid</th></tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>x||'<td></td>').join('')}</tr>`).join('')}</tbody></table></div>${stars?`<ul class="alrt">${stars}</ul>`:''}${sel||(A.length?'<p class="sm">Tik op een bod voor de betekenis. Een * is een conventie (alert).</p>':'')}`;}
function sysSel(){return `<div class="syssel"><span class="sm">Jouw systeemkaart (ook die van je partner):</span><div class="seg" role="group" aria-label="Jouw systeemkaart">${['nbb','2o1','basis'].map(k=>`<button data-sys="${k}" aria-pressed="${mySys()===k}">${SYSN[k]}</button>`).join('')}</div>
 <details class="leer"><summary>Systeemkaarten bekijken</summary>${sysCard(mySys())}${mySys()!=='nbb'?`<h4>De tegenstanders: ${SYSN.nbb}</h4>${sysCard('nbb')}`:'<p class="sm">De tegenstanders spelen dezelfde kaart.</p>'}</details></div>`;}
function sysCard(k){const B=k==='basis',G=k==='2o1';
 const L=[['Punten tellen',B?['Alleen honneurpunten: A=4, H=3, V=2, B=1']:['Honneurpunten: A=4, H=3, V=2, B=1','Regel van 20: met 10–11 punten open je als punten plus de lengte van je twee langste kleuren 20 of meer is','Met een fit telt de korte hand korte kleuren: doubleton 1, singleton 3, renonce 5 (met drie troeven 1, 2, 3)','Met een fit telt de lange hand 1 punt per troef boven de vijf','Na 1SA geen Stayman met 4-3-3-3: dan speel je Sans Atout']],['Openingen',[B?'1♣: 12–19, drie of meer klaveren':'1♣: 12–19 (10–11 met de regel van 20), drie of meer klaveren','1♦: 12–19, vier of meer ruiten','1♥/1♠: 12–19, vijf of meer','1SA: 15–17, evenwichtig',B?'2♣*: sterk, 22+ punten, partner mag niet passen':'2♣*: sterk, 20+ punten of 23+ evenwichtig','2♦/2♥/2♠: zwak, 6–10 punten met een goede zeskaart',B?'2SA: 20–21, evenwichtig':'2SA: 20–22, evenwichtig','3-niveau: zwak, zevenkaart']],
  ['Antwoorden op 1♥/1♠',['2 in de kleur: 6–9 met drie kaarten steun','3 in de kleur: 10–12 met steun, uitnodigend','4 in de kleur: 13+ met steun',G?'1SA: 6–11, geen steun':'1SA: 6–9, geen steun, niet forcing',G?'Nieuwe kleur op 2-niveau: 12+, manchforcing (2 over 1)':'Nieuwe kleur op 2-niveau: 10+, één ronde forcing',...(B?[]:['2SA*: Jacoby, vier kaarten steun, 13+, manchforcing','Splinter*: sprong in een korte kleur, steun en 13–15'])]],
  ['Op 1SA',B?['2♣, 2♦, 2♥, 2♠: natuurlijk, om te spelen','2SA: 8–9 uitnodigend, 3SA: 10–15']:['2♣*: Stayman, vraagt naar een vierkaart hoog','2♦*/2♥*: Jacoby-transfer naar harten/schoppen','2SA: 8–9 uitnodigend, 3SA: 10–15']],
  ['Op 2♣',[B?'2♦: wachtbod':'2♦*: wachtbod','2♥/2♠/3♣/3♦: 8+ punten met een vijfkaart','2SA: 8+ evenwichtig']],
  ['Uitkomen en seinen (computers)',['Uitkomen: hoogste van een reeks (H uit H-V-B), vierde van boven uit een lange kleur, hoog uit een doubleton, klein uit drie met een honneur','Op partners uitkomst: hoog = aanmoedigen (ik heb een honneur), laag = ontmoedigen','Als de leider een kleur speelt: lengtesein, hoog-laag = even aantal, laag = oneven','Eerste afgooi: een hoge kaart (7 of hoger) = deze kleur graag; anders laag uit een kleur zonder honneur','De computers lezen deze seinen, ook die van jou']],
  ['Slem',B?['Klein slem direct bij 33+ samen']:['4SA*: Blackwood 1430: 5♣ = 1 of 4, 5♦ = 0 of 3, 5♥ = 2 zonder, 5♠ = 2 met troefvrouw']],
  ['Tegen een opening',B?['Volgbod: 8–16 met een vijfkaart met twee honneurs','1SA: 15–18 met stopper','Doublet: informatiedoublet, 12+ en kort in hun kleur']:['Volgbod: 8–17 met een vijfkaart (op 2-niveau 10+)','Sprongvolgbod: zwak, zeskaart en 6–10','1SA: 15–18 met stopper (in de laatste hand 11–14)','Doublet: informatiedoublet','Michaels*: 2 in hun kleur = vijf-vijf (hoge kleuren, of de andere hoge en een lage)','2SA*: Unusual, de twee laagste ongenoemde kleuren','Negatief doublet na een volgbod']]];
 return `<div class="scard">${L.map(([h,xs])=>`<div><h4>${h}</h4><ul>${xs.map(x=>`<li>${rs(x)}</li>`).join('')}</ul></div>`).join('')}</div><p class="sm">* = conventie: de tegenstanders mogen vragen wat het betekent, en de site toont het onder het bieden.</p>`;}
function auctionPanel(g){
 const A=g.auc.A,turn=(g.auc.dealer+A.length)%4,done=g.phase!=='auction';
 const {Ms}=infer(A);
 const log=A.map((x,i)=>x.b==='P'&&!Ms[i]?'':`<li><strong>${SEAT[x.p]} ${rs(bname(x.b))}</strong>${Ms[i]?': '+rs(fmtM(Ms[i])):''}</li>`).join('');
 let box='';
 if(!done&&turn===g.me){const leg=new Set(legalB(A,g.me)),st=ast(A),minL=st.last?+st.last[0]:1;
  const lv=[];for(let l=minL;l<=7;l++)lv.push(`${['C','D','H','S','N'].map(d=>{const b=l+d;return`<button class="btn bb1" data-bid="${b}"${leg.has(b)?'':' disabled'}>${rs(bname(b))}</button>`;}).join('')}`);
  box=`<p class="msg">Jouw beurt om te bieden.</p><div class="bb">${lv.join('')}</div><div class="row"><button class="btn" data-bid="P">Pas</button><button class="btn" data-bid="X"${leg.has('X')?'':' disabled'}>Doublet</button>${leg.has('XX')?'<button class="btn" data-bid="XX">Redoublet</button>':''}<button class="btn" data-a="bhint" aria-pressed="${!!g.bhint}">Tip</button></div>${g.bhint?`<div class="tip">${SYSN[mySys()]} zegt: <strong>${rs(bname(choose(A,g.me,g.orig[g.me])[0]))}</strong>. ${rs(choose(A,g.me,g.orig[g.me])[1])}</div>`:''}`;}
 else if(!done)box=`<p class="msg">${SEAT[turn]} denkt na…</p>`;
 return `<h3 style="margin-top:0">Bieden</h3><p class="sm">Gever: ${SEAT[g.auc.dealer]}. ${vulTxt(g.vul)}</p>
 ${aucTable(A,g.auc.dealer,!done)}
 ${box}${g.kind==='les'||g.kind==='ws'||g.kind==='puz'?'':sysSel()}
 ${g.phase==='passout'?`<p class="msg">Iedereen past. Dit spel wordt niet gespeeld.</p><div class="row"><button class="btn pri" data-a="${g.kind==='dag'?'dnext':'new'}">${g.kind==='dag'?'Volgend spel':'Nieuw spel'}</button></div>`:''}`;
}
function anaHtml(g){
 const A=g.ana;if(!A)return wState==='mislukt'?'':`<div class="row"><button class="btn" data-a="ana">Analyseer dit spel</button></div>`;
 if(A.busy)return `<p class="sm">Analyse: kaart ${A.done} van 52 doorgerekend…</p>`;
 if(A.err)return `<p class="sm">De analyse lukte niet: ${esc(A.err)}</p>`;
 const us=userSeats(g),dSide=side(g.decl),need=needOf(g),made=dSide===0?g.ns:g.ew;
 const rows=[];
 for(const it of A.items){const loss=it.best-it.got;if(loss<=0)continue;const t=Math.floor(it.i/4)+1,alts=(x=>x.length>1?x.slice(0,-1).join(', ')+' of '+x[x.length-1]:x[0])(it.alts.slice(0,4).map(c=>rs(cname(c))))+(it.alts.length>4?` (of nog ${it.alts.length-4} andere)`:''),sl=`${loss} slag${loss>1?'en':''}`;
  if(us.includes(it.p))rows.push(`<li class="bad"><strong>Slag ${t}, ${SEAT[it.p]}:</strong> je speelde ${rs(cname(it.c))}. Beter was ${alts}. Dat kostte ${sl}.${g.kind==='wed'||g.kind==='dag'?'':` <button class="btn sm2" data-a="from" data-i="${it.i}">Probeer vanaf hier</button>`}</li>`);
  else if(side(it.p)===side(g.me))rows.push(`<li><strong>Slag ${t}, je partner ${SEAT[it.p]}:</strong> speelde ${rs(cname(it.c))}, beter was ${alts}. Dat kostte jullie ${sl}.</li>`);
  else rows.push(`<li class="gift"><strong>Slag ${t}, ${SEAT[it.p]}:</strong> speelde ${rs(cname(it.c))}, beter was ${alts}. Een cadeautje van ${sl}.</li>`);}
 const mine=A.items.some(it=>us.includes(it.p)&&it.best>it.got);
 return `<h3>Analyse</h3><p>Met perfect spel van iedereen haalt de leider <strong>${A.dd}</strong> slagen (nodig: ${need}). Gehaald: <strong>${made}</strong>.</p>
 ${mine?'':'<p><strong>Je speelde foutloos:</strong> geen enkele kaart van jou kostte een slag.</p>'}
 ${rows.length?`<ul class="ana">${rows.join('')}</ul>`:''}
 <p class="sm">Perfect spel betekent hier: alsof iedereen alle kaarten kan zien. Een kaart die op die manier een slag kost, kan in het echt soms toch een goede gok zijn.</p>`;
}
function statusHtml(g){
 if(g.phase==='bid')return bidPanel(g)+strRow(g);
 if(g.phase==='auction'||g.phase==='passout')return auctionPanel(g)+strRow(g);
 const need=needOf(g),dS=side(g.decl),dWon=dS===0?g.ns:g.ew,defend=side(g.me)!==dS,tot=totOf(g);let msg;
 if(g.done){const d=dWon-need;const res=g.need!=null?`${dS===0?'Noord-Zuid':'Oost-West'} haalt ${dWon} van de ${tot} slagen${d>=0?'':`, en had er ${need} nodig`}.`:d>=0?`${SEAT[g.decl]} maakt ${cstr(g)}${d?` met ${d} overslag${d>1?'en':''}`:''}.`:`${cstr(g)} gaat ${-d} down.`;
  msg=`<strong>${defend?(d>=0?'Helaas.':'Gelukt!'):(d>=0?'Gemaakt!':'Helaas.')}</strong> ${res}`;
  if(g.auc||g.kind==='wed'){const sc=nsScore(g);msg+=` Score: ${sc>0?'+':''}${sc} voor Noord-Zuid.`;}}
 else if(userTurn(g))msg=g.turn===g.dummy?'Jouw beurt: speel een kaart uit de <strong>dummy</strong>.':`Jouw beurt: speel een kaart uit <strong>je eigen hand</strong> (${SEAT[g.turn]}).`;
 else if(g.trick.length===4)msg=`${SEAT[winner(g.trick,g.trump).p]} wint deze slag.`;
 else msg=`${SEAT[g.turn]} denkt na…`;
 const bar=Array.from({length:tot},(_,i)=>`<i class="${g.res[i]||''}${i===need-1&&!defend?' lim':''}"></i>`).join('');
 const last=g.last?`<p class="sm">Vorige slag: ${g.last.map(x=>`${SEAT[x.p][0]} ${rs(cname(x.c))}`).join(', ')}. ${SEAT[winner(g.last,g.trump).p]} won.</p>`:'';
 let tip='';
 if(g.tip){if(defend)tip=`<div class="tip">${rs(`${SEAT[g.decl]} speelt ${g.level+den(g.trump)} en moet ${need} slagen halen. Jullie hebben er ${tot+1-need} nodig om het contract te laten vallen. Tel de punten: de leider en de dummy hebben samen ${hcp(g.orig[g.decl])+hcp(g.orig[g.dummy])}, jij en partner de rest. Speel je partners kleur terug, en speel als derde hand hoog.`)}</div>`;
  else{const st=sure(g.orig[g.dummy],g.orig[g.decl]),tot=st.reduce((t,x)=>t+x.t,0);
  tip=`<div class="tip">${rs(`Vaste slagen bij de start: ${st.map(x=>SYM[x.su]+' '+x.t).join(', ')}. Samen ${tot}, je hebt er ${need} nodig.`)}${g.trump?' In een troefcontract tel je ook je verliezers: hoeveel slagen kan de tegenpartij per kleur maken?':''}${tot<need?' Zoek de ontbrekende slagen: ontwikkelen, snijden of aftroeven in de dummy.':' Neem je slagen voordat de tegenpartij aan slag komt.'}</div>`;}}
 const end=g.done?`${anaHtml(g)}<h3>Het hele spel</h3>${dia(g.orig,`<strong>${cstr(g)}</strong>${SEAT[g.decl]}`)}`:'';
 const strict=g.kind==='wed'||g.kind==='dag'||g.kind==='live';
 const wedNext=g.kind==='dag'&&g.done?'<button class="btn pri" data-a="dnext">Volgend spel</button>':g.kind==='wed'&&g.done?(W.i+1<W.n?'<button class="btn pri" data-a="wnext">Volgend spel</button>':'<button class="btn pri" data-a="wend">Naar de uitslag</button>'):'';
 return `<p class="msg">${msg}</p>
 <div class="bar" style="grid-template-columns:repeat(${tot},minmax(0,1fr))" aria-label="Slagen: groen voor Noord-Zuid, grijs voor Oost-West">${bar}</div>
 <p class="sm">Noord-Zuid ${g.ns}, Oost-West ${g.ew}.${defend?` De leider heeft er ${need} nodig.`:g.need!=null?` Je hebt ${need===tot?'alle ':''}${need} slagen nodig.`:` Rood omrand: je ${need}e slag, die heb je nodig voor ${rs(g.level+den(g.trump))}.`}</p>
 ${last}
 <div class="row">${wedNext}${strict?'':`<button class="btn" data-a="undo"${g.hist.length&&!g.done?'':' disabled'}>Ongedaan maken</button>`}${!strict?'<button class="btn" data-a="again">Opnieuw</button>':''}<button class="btn" data-a="open" aria-pressed="${g.open}"${strict&&!g.done?' disabled':''}>Open kaarten</button><button class="btn" data-a="tip" aria-pressed="${g.tip}">Tip</button>${!g.done&&g.need==null&&side(g.turn)===side(g.me)&&ctl(g,g.turn)&&g.played.length?'<button class="btn" data-a="claim" aria-pressed="'+!!g.claimOpen+'">Claim</button>':''}${g.kind==='vrij'?'<button class="btn pri" data-a="new">Nieuw spel</button>':''}</div>
 ${g.claimOpen&&!g.done?claimHtml(g):''}${tip}${reviewHtml(g)}${end}${g.kind==='dag'&&g.done?'<div class="row"><button class="btn" data-a="dopen">Speel dit spel opnieuw met open kaarten</button></div>':''}${g.kind==='dag'&&g.done?chanceHtml(g):''}${strRow(g)}`;
}
const renderStatus=()=>{if((view==='lessen'||view==='spelen'||view==='wedstrijd'||view==='workshops'||view==='puzzel'||view==='toernooi'||view==='samenspel')&&cur())$('status').innerHTML=statusHtml(cur());};
function renderLesson(){
 const L=LES[li],lc=cname({s:(L.lead||'S2')[0],r:RANKS.indexOf((L.lead||'S2')[1])+2});
 $('chips').innerHTML=LES.map((x,i)=>`<button class="chip" data-l="${i}" aria-pressed="${i===li}">${i+1}. ${x.name}</button>`).join('');
 const who=L.me===3?`Zuid speelt ${L.level+den(L.trump)}. Jij zit West en komt uit.`:L.me===1?`Zuid speelt ${L.level+den(L.trump)}. Jij zit Oost; partner West komt uit met ${lc}.`:`Zuid speelt ${L.level+den(L.trump)}, West komt uit met ${lc}.`;
 $('lesinfo').innerHTML=`<h2>${L.title}</h2><p>${rs(L.intro)}</p>
 <p class="sm">Spel ${li+1}: ${rs(who)} Stop na de uitkomst en beantwoord eerst de vragen.</p>
 ${L.qs.map(([q,a])=>`<details><summary>${rs(q)}</summary><p>${rs(a)}</p></details>`).join('')}
 <details class="plan"><summary>Speelplan</summary><p>${rs(L.plan)}</p></details>`;
}
function renderVrij(){
 $('vrijsets').innerHTML=`<div class="seg" role="group" aria-label="Soort spel"><button data-set="kind:mini" aria-pressed="${S.kind==='mini'}">Minibridge</button><button data-set="kind:bied" aria-pressed="${S.kind==='bied'}">Met bieden</button></div>
 
 ${S.kind==='mini'?`<div class="seg" role="group" aria-label="Jouw rol"><button data-set="role:decl" aria-pressed="${S.role==='decl'}">Ik ben leider</button><button data-set="role:def" aria-pressed="${S.role==='def'}">Ik verdedig</button></div>`:''}`;
 $('vrijuitleg').textContent=S.kind==='bied'?`Je zit Zuid. Jij en je partner Noord spelen jouw systeemkaart (${SYSN[mySys()]}); Oost en West spelen ${SYSN.nbb}, het gebruikelijke systeem van de Nederlandse Bridge Bond. Je kiest je kaart onder het bieden.`+' Wie het contract wint, speelt. Hebben jullie het contract, dan speel jij beide handen.':S.role==='def'?'Minibridge met een geschud spel. Noord-Zuid heeft de meeste punten en Zuid speelt. Jij zit West, komt uit en verdedigt samen met de computer als partner.':'Minibridge met een geschud spel. Jullie kant heeft altijd de meeste punten: jij speelt Zuid en de dummy, de computer speelt Oost en West.';
}
/* ---------- workshops: spel en weergave ---------- */
const card1=t=>({s:t[0],r:RANKS.indexOf(t[1])+2});
function wsAuc(d){return d.auc?d.auc.map((b,i)=>({p:(d.dealer+i)%4,b})):null;}
function wsGame(w,di){const d=WS[w].deals[di],A=wsAuc(d);let c;
 if(A)c=contractOf(A);else c={level:+d.con[0],trump:d.con[1]==='N'?null:d.con[1],decl:2,dbl:0};
 const g=newGame({H:['N','E','S','W'].map(k=>parse(d.deal[k])),level:c.level,trump:c.trump,decl:c.decl,me:d.me??2,lead:d.lead?card1(d.lead):null,kind:'ws',seed:'ws:'+WS[w].id+':'+di});
 g.dbl=c.dbl||0;g.wsi=[w,di];if(d.need)g.need=d.need;if(d.first!=null)g.turn=d.first;if(d.script)g.script=Object.fromEntries(Object.entries(d.script).map(([k,v])=>[k,v[0]+(RANKS.indexOf(v[1])+2)]));return g;}
function renderWs(){
 const W1=WS[wi],cats=[...new Set(WS.map(x=>x.cat))];
 const chips=cats.map(c=>`<div class="wscat"><span class="sm">${c}</span><div class="chips" role="group" aria-label="${c}">${WS.map((x,i)=>x.cat===c?`<button class="chip" data-w="${i}" aria-pressed="${i===wi}">${rs(x.name)}</button>`:'').join('')}</div></div>`).join('');
 const quiz=W1.quiz.map((q,i)=>{const pk=WQ[wi+':'+i];return `<div class="wq"><p class="qq">${rs(q.a)}</p><div class="hand qh">${handRow(parse(q.h))}</div>
  <div class="row">${q.o.map(o=>`<button class="btn${pk?(o===q.k?' good':o===pk?' bad':''):''}" data-wq="${i}|${esc(o)}"${pk?' disabled':''}>${rs(o)}</button>`).join('')}</div>
  ${pk?`<div class="fb"><strong>${pk===q.k?'Goed!':'Niet helemaal: het is '+rs(q.k)+'.'}</strong> ${rs(q.w)}</div>`:''}</div>`;}).join('');
 const nOk=W1.quiz.filter((q,i)=>WQ[wi+':'+i]===q.k).length,nDone=W1.quiz.filter((q,i)=>WQ[wi+':'+i]).length;
 $('wstop').innerHTML=`<div class="top"><div><h2>Workshops</h2><p class="sm" style="margin:0">Voor wie de basis kent: conventies en speeltechnieken, elk met uitleg, oefenvragen en een spel om zelf te spelen.</p></div></div>${chips}
 <div class="two wsbody"><div><h2>${rs(W1.title)}</h2><p>${rs(W1.intro)}</p>
  <table><thead><tr><th>${W1.cat==='Bieden'?'Bieding':'Stap'}</th><th>Betekenis</th></tr></thead><tbody>${W1.rules.map(([a,b])=>`<tr><td><strong>${rs(a)}</strong></td><td>${rs(b)}</td></tr>`).join('')}</tbody></table>
  <ul>${W1.tips.map(t=>`<li>${rs(t)}</li>`).join('')}</ul></div>
  <div>${W1.quiz.length?`<h3 style="margin-top:0">Oefenen</h3><p class="sm">${nDone} van ${W1.quiz.length} beantwoord, ${nOk} goed.${nDone?' <button class="btn sm2" data-a="wqreset" style="display:inline-block;margin:0 0 0 8px">Opnieuw</button>':''}</p>${quiz}`:''}
  <h3${W1.quiz.length?'':' style="margin-top:0"'}>Spel${W1.deals.length>1?'len':''}</h3>
  <div class="row">${W1.deals.map((d,i)=>{const on=games.ws&&games.ws.wsi&&games.ws.wsi[0]===wi&&games.ws.wsi[1]===i;return `<button class="btn${on?'':' pri'}" data-wd="${i}">${on?'Opnieuw: ':'Speel: '}${rs(d.t)}</button>`;}).join('')}</div></div></div>`;
}
function renderWsDeal(){const g=games.ws;if(!g||!g.wsi){$('lesinfo').innerHTML='';return;}
 const [w,di]=g.wsi,d=WS[w].deals[di],A=wsAuc(d);
 $('lesinfo').innerHTML=`<h2>${rs(d.t)}</h2><p>${rs(d.intro)}</p>
 ${A?aucTable(A,d.dealer,false):''}
 <p class="sm">${g.need!=null?`Eindspel met ${totOf(g)} kaarten per hand, ${rs(cstr(g))}. ${SEAT[g.turn]} is aan de beurt.`:`${SEAT[g.decl]} speelt ${rs(cstr(g))}${d.lead?`, ${SEAT[(g.decl+1)%4]} komt uit met ${rs(cname(card1(d.lead)))}`:''}.`} ${side(g.me)===side(g.decl)?`Jij speelt ${SEAT[g.decl]} en ${SEAT[g.dummy]}.`:`Jij speelt ${SEAT[g.me]} en verdedigt. De computer speelt de andere drie handen.`} Beantwoord de vragen voordat je begint.</p>
 ${d.qs.map(([q,a])=>`<details><summary>${rs(q)}</summary><p>${rs(a)}</p></details>`).join('')}
 <details class="plan"><summary>Speelplan</summary><p>${rs(d.plan)}</p></details>`;}
/* ---------- wedstrijd ---------- */
const wkey=()=>'bridge-wed:'+W.code.trim().toLowerCase();
function wload(){try{return JSON.parse(localStorage.getItem(wkey()))||{n:W.n,players:{}};}catch(e){return{n:W.n,players:{}};}}
function wsave(d){try{localStorage.setItem(wkey(),JSON.stringify(d));}catch(e){}}
function wedRecord(g){const sc=nsScore(g);W.scores[g.wi]=sc;const d=wload();d.n=W.n;d.players[W.name.trim()||'Speler']=W.scores.slice();wsave(d);}
function board(){const d=wload(),pl=Object.entries(d.players);for(const x of W.extra)pl.push([x.name,x.scores]);
 const n=W.n,mp=pl.map(()=>0);
 for(let k=0;k<n;k++)pl.forEach(([,a],i)=>{if(a[k]==null)return;pl.forEach(([,b],j)=>{if(i===j||b[k]==null)return;mp[i]+=a[k]>b[k]?2:a[k]===b[k]?1:0;});});
 return pl.map(([name,a],i)=>({name,a,mp:mp[i],tot:a.reduce((t,x)=>t+(x||0),0)})).sort((x,y)=>y.mp-x.mp||y.tot-x.tot);}
function renderWed(){
 const top=$('wedtop');
 if(!W.on){top.innerHTML=`<h2>Wedstrijd</h2><p>Iedereen speelt dezelfde spellen als leider, met dezelfde computertegenstanders. Kies samen een wedstrijdcode: wie dezelfde code invoert, krijgt dezelfde spellen. Dat kan na elkaar op één laptop, of tegelijk op ieders eigen telefoon.</p>
  <div class="form"><label class="f">Wedstrijdcode<input id="wcode" value="${esc(W.code)}" autocomplete="off"></label><label class="f">Je naam<input id="wname" value="${esc(W.name)}" autocomplete="off"></label>
  <label class="f">Aantal spellen<select id="wn">${[4,6,8].map(n=>`<option${W.n===n?' selected':''}>${n}</option>`).join('')}</select></label><button class="btn pri" data-a="wstart">Start</button></div>`;}
 else top.innerHTML=`<div class="top"><div><h2>Wedstrijd ${esc(W.code)}</h2><p class="sm" style="margin:0">${esc(W.name||'Speler')} speelt spel ${Math.min(W.i+1,W.n)} van ${W.n}. Score per spel: ${W.scores.map((s,i)=>`spel ${i+1}: ${s>0?'+':''}${s}`).join(' · ')||'nog geen'}.</p></div><button class="btn" data-a="wstop">Andere speler of code</button></div>`;
 const bd=W.code.trim()?board():[];
 $('wedboard').innerHTML=W.code.trim()?`<h2>Uitslag ${esc(W.code)}</h2>
  ${bd.length?`<div class="scroll"><table class="wt"><thead><tr><th>Speler</th>${Array.from({length:W.n},(_,k)=>`<th>Spel ${k+1}</th>`).join('')}<th>Totaal</th><th>Matchpunten</th></tr></thead><tbody>${bd.map(r=>`<tr><td>${esc(r.name)}</td>${Array.from({length:W.n},(_,k)=>`<td>${r.a[k]==null?'–':r.a[k]}</td>`).join('')}<td>${r.tot}</td><td><strong>${r.mp}</strong></td></tr>`).join('')}</tbody></table></div>`:'<p>Nog geen uitslagen.</p>'}
  <p class="sm">Per spel vergelijk je je score met die van iedereen: 2 matchpunten voor elke speler die je verslaat, 1 bij een gelijke score. Wie de meeste matchpunten heeft, wint. Scores zijn als in een wedstrijd: niet kwetsbaar, de manchepremie telt mee.</p>
  <h3>Score van iemand op een ander apparaat</h3><div class="form"><label class="f">Naam<input id="wm-name" autocomplete="off"></label>${Array.from({length:W.n},(_,k)=>`<label class="f">Spel ${k+1}<input id="wm-${k}" inputmode="numeric" size="5"></label>`).join('')}<button class="btn" data-a="wadd">Toevoegen</button></div>`:'';
}
/* ---------- render en navigatie ---------- */
function render(){
 if(view==='bieden'||view==='avond'||view==='systemen'||view==='samen'||!cur())return;
 renderTable();renderStatus();
 if(view==='spelen')renderVrij();
 if(view==='workshops'&&games.ws)renderWsDeal();
 if(view==='puzzel'&&games.puz)renderPuzDeal();
 if(view==='samenspel')renderLive();
 if(view==='toernooi'){renderDagInfo();if(games.dag&&games.dag.done)renderDag();}
 if(view==='wedstrijd')renderWed();
}
function renderSheets(){
 $('sheets').innerHTML=LES.map((L,i)=>{const H=['N','E','S','W'].map(k=>parse(L.deal[k]));
  return `<div class="sheet"><h3>${i+1}. ${L.title}</h3>${dia(H,`<strong>${rs(L.level+den(L.trump))}</strong>Zuid speelt${L.lead?`<br>uitkomst ${rs(cname({s:L.lead[0],r:RANKS.indexOf(L.lead[1])+2}))}`:''}`)}</div>`;}).join('');
}
const txtHand=h=>DIA.map(s=>SYM[s]+' '+(suit(h,s).reverse().map(c=>RN(c.r)).join(' ')||'–')).join('   ');
function sheetText(){return LES.map((L,i)=>{const H=['N','E','S','W'].map(k=>parse(L.deal[k]));
 return `Spel ${i+1}: ${L.title}. Zuid speelt ${L.level}${den(L.trump)}${L.lead?`, West komt uit met ${cname({s:L.lead[0],r:RANKS.indexOf(L.lead[1])+2})}`:''}.\n`+[0,1,2,3].map(p=>`${SEAT[p].padEnd(6)} ${txtHand(H[p])}`).join('\n');}).join('\n\n');}
const VIEWS=['lessen','spelen','toernooi','puzzel','workshops','wedstrijd','samen','samenspel','bieden','systemen','avond'];
function route(){
 const raw=(location.hash||'#lessen').slice(1),qi=raw.indexOf('?'),v=qi<0?raw:raw.slice(0,qi);view=VIEWS.includes(v)?v:'lessen';
 if(view==='samen'&&qi>=0){const qs=raw.slice(qi+1),c=new URLSearchParams(qs);if(c.get('c')&&(c.get('c')!==SB.code||+c.get('n')!==SB.n||(c.get('a')||'')!==SB.A.join('-')||c.get('z')!=='NESW'[SB.me])){sbFromHash(qs);sbAdvance();}}
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const pl=view==='lessen'||view==='spelen'||view==='wedstrijd'||view==='workshops'||view==='puzzel'||view==='toernooi'||view==='samenspel';
 $('v-play').hidden=!pl;$('v-samen').hidden=view!=='samen';$('v-bieden').hidden=view!=='bieden';$('v-sys').hidden=view!=='systemen';$('v-avond').hidden=view!=='avond';$('v-sheets').hidden=view!=='avond';
 tok++;
 if(pl){mode=view==='lessen'?'les':view==='spelen'?'vrij':view==='workshops'?'ws':view==='puzzel'?'puz':view==='toernooi'?'dag':view==='samenspel'?'live':'wed';
  if(!games.les)games.les=lessonGame(li,true);if(!games.vrij)games.vrij=freeGame();
  $('lestop').hidden=mode!=='les';$('lesinfo').hidden=!(mode==='les'||mode==='ws'||mode==='puz'||mode==='dag');$('dagtop').hidden=mode!=='dag';$('livetop').hidden=mode!=='live';if(mode==='live')renderLive();if(mode==='dag')renderDag();$('wstop').hidden=mode!=='ws';$('puztop').hidden=mode!=='puz';if(mode==='puz')renderPuz();
  if(mode==='ws')renderWs();if(mode==='les')renderLesson();$('vrijtop').hidden=mode!=='vrij';$('wedtop').hidden=mode!=='wed';$('wedboard').hidden=mode!=='wed';
  $('playgrid').hidden=(mode==='wed'&&(!W.on||!games.wed))||(mode==='ws'&&!games.ws)||(mode==='puz'&&!games.puz)||(mode==='dag'&&!games.dag)||(mode==='live'&&!games.live);
  if(!$('playgrid').hidden){render();flow();}}
 if(view==='bieden'){renderQ();renderCQ();}
 if(view==='samen')renderSamen();
 if(view==='toernooi')dagFetch(false);
}
function restore(g,s){s.hist=g.hist;s.open=g.open;s.tip=g.tip;s.ana=null;games[mode]=s;tok++;render();flow();}
document.addEventListener('toggle',e=>{const d=e.target.dataset;if(!d)return;if(d.dgopen)DG.open=e.target.open;if(d.dgst)DG.st=e.target.open;if(d.rev&&TH.rev!==e.target.open){TH.rev=e.target.open;thSave();}},true);
document.addEventListener('input',e=>{const t=e.target;if(t.id==='wcode')W.code=t.value;else if(t.id==='wname')W.name=t.value;else if(t.id==='wn')W.n=+t.value;});
document.addEventListener('click',async e=>{
 const gl=e.target.closest('[data-gol]');if(gl){li=+gl.dataset.gol;games.les=lessonGame(li,true);return;}
 const gw=e.target.closest('[data-gow]');if(gw){const i=WS.findIndex(x=>x.id===gw.dataset.gow);if(i>=0)wi=i;return;}
 const b=e.target.closest('button');if(!b)return;const g=cur(),ds=b.dataset;
 if(ds.th){const i=ds.th.indexOf(':'),k=ds.th.slice(0,i),v=ds.th.slice(i+1);TH[k]=v==='true'?true:v==='false'?false:v;thSave();renderTheme();render();if(view==='bieden'){renderQ();renderCQ();}return;}
 if(ds.am!==undefined){AMS=AMS===+ds.am?null:+ds.am;if(view==='samen')renderSamen();else if(view==='bieden')renderCQ();else if(view==='workshops'&&typeof renderWsDeal==='function'){renderWsDeal();}if(g)renderStatus();return;}
 if(ds.sys){S.sys=ds.sys;try{localStorage.setItem('bridge-sys',ds.sys);}catch(e){}if(!SB.live)SB.sys=ds.sys;CQ.h=null;renderVrij();if(view==='samen')renderSamen();if(view==='bieden')renderCQ();render();flow();return;}
 if(ds.pk!==undefined&&g){g.peek=g.peek===+ds.pk?null:+ds.pk;render();return;}
 if(ds.wy!==undefined&&g){g.why=g.why===+ds.wy?null:+ds.wy;renderStatus();return;}
 if(ds.dsc){DG.scope=ds.dsc;DG.rows={};renderDag();if(games.dag)renderDagInfo();return;}
 if(ds.cq){CQ.t=ds.cq;CQ.h=null;renderCQ();return;}
 if(ds.cqa){if(CQ.pick)return;CQ.pick=ds.cqa;CQ.n++;if(ds.cqa===CQ.ans)CQ.ok++;renderCQ();return;}
 if(ds.a==='cqnext'){CQ.h=null;renderCQ();return;}
 if(ds.a==='thema'){const el=$('thpanel');el.hidden=!el.hidden;b.setAttribute('aria-pressed',!el.hidden);renderTheme();return;}
 if(ds.a==='install'&&INST){INST.prompt();INST=null;return;}
 if(ds.a==='dopen'&&g&&g.kind==='dag'){const n=newGame({H:g.orig.map(h=>h.slice()),phase:'auction',auc:{A:[],dealer:g.auc.dealer},kind:'vrij'});n.vul=g.vul;n.open=true;n.openAll=true;S.kind='bied';games.vrij=n;location.hash='#spelen';return;}
 if(ds.k){const p=+ds.p,c=g.hands[p].find(x=>K(x)===ds.k);if(!c||!userTurn(g)||g.turn!==p)return;const{hist,...rest}=g;g.hist.push(JSON.stringify({...rest,ana:null}));play(g,p,c);return;}
 if(ds.bid){if(g.phase!=='auction'||(g.auc.dealer+g.auc.A.length)%4!==g.me||!legalB(g.auc.A,g.me).includes(ds.bid))return;g.auc.A.push({p:g.me,b:ds.bid});g.bhint=false;render();auctionFlow(g);return;}
 if(ds.l!==undefined){li=+ds.l;tok++;games.les=lessonGame(li,games.les?games.les.open:true);renderLesson();render();flow();return;}
 if(ds.w!==undefined){wi=+ds.w;renderWs();$('wstop').scrollIntoView({block:'start'});return;}
 if(ds.wq){const i=ds.wq.indexOf('|'),qi=ds.wq.slice(0,i),o=ds.wq.slice(i+1);if(!WQ[wi+':'+qi])WQ[wi+':'+qi]=o;renderWs();return;}
 if(ds.wd!==undefined){tok++;games.ws=wsGame(wi,+ds.wd);renderWs();$('playgrid').hidden=false;render();flow();$('playgrid').scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(ds.pz){const i=ds.pz.indexOf('|'),part=ds.pz.slice(0,i),v=ds.pz.slice(i+1),k=dayKey(PO),D=pzLoad();D[k]=D[k]||{};if(D[k][part]==null){D[k][part]=v;pzSave(D);}renderPuz();return;}
 if(ds.pzd){PO=Math.min(0,Math.max(-60,PO+ +ds.pzd));games.puz=null;tok++;route();return;}
 if(ds.sbb){const A=sbAuc();if(aucDone(A)||sbTurn()!==SB.me||!legalB(A,SB.me).includes(ds.sbb))return;SB.A.push(ds.sbb);SB.hint=false;sbAdvance();if(SB.live&&LV.state){LV.state.A=SB.A.slice();lvPush();}sbSync();renderSamen();return;}
 if(ds.rvn!==undefined){const g2=games.dag;if(!g2||!g2.dag)return;const [k,i]=g2.dag,r=fieldOf(k,i).find(x=>x.name===ds.rvn||(x.me&&ds.rvn===(DG.name.trim()||'Jij')));if(!r||!r.play)return;DG.rv={k,i,name:r.name,play:r.play,decl:r.decl,con:r.con,auc:r.auction||r.auc||'',trump:r.con[1]==='N'?null:r.con[1],step:0};renderDagInfo();return;}
 if(ds.rv!==undefined&&DG.rv){DG.rv.step=+ds.rv;renderDagInfo();return;}
 if(ds.dg!==undefined){tok++;games.dag=dagGame(DG.day,+ds.dg);route();$('playgrid').scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(ds.dgd){DG.day=dayKey(Math.min(0,Math.max(-30,dayOff(DG.day)+ +ds.dgd)));games.dag=null;tok++;route();dagFetch(true);return;}
 if(ds.lv){g.level=+ds.lv;render();return;}
 if(ds.tr!==undefined){g.trump=ds.tr||null;render();return;}
 if(ds.set){const[k,v]=ds.set.split(':');S[k]=v;if(k!=='str'&&k!=='sys'){tok++;games.vrij=freeGame();}if(k==='sys')renderVrij();render();flow();return;}
 if(ds.qt){Q.t=ds.qt;newQ();renderQ();return;}
 if(ds.q){Q.pick=ds.q;Q.n++;if(ds.q===ansOf()[0])Q.ok++;renderQ();return;}
 const a=ds.a;
 if(a==='undo'&&g.hist.length)restore(g,JSON.parse(g.hist.pop()));
 else if(a==='from'){const i=+ds.i,j=g.hist.findIndex(h=>JSON.parse(h).seq.length===i);if(j>=0){const s=JSON.parse(g.hist[j]);g.hist=g.hist.slice(0,j);restore(g,s);}}
 else if(a==='wqreset'){WQ=Object.fromEntries(Object.entries(WQ).filter(([k])=>!k.startsWith(wi+':')));renderWs();}
 else if(a==='again'){tok++;if(mode==='les')games.les=lessonGame(li,g.open);else if(mode==='ws'){const n=wsGame(...g.wsi);n.open=g.open;games.ws=n;}else if(mode==='puz'){const n=pzGame(g.pz);n.open=g.open;games.puz=n;}else{const n=newGame({H:g.orig,level:g.level,trump:g.trump,decl:g.decl,me:g.me,open:g.open,kind:g.kind,adv:g.adv,seed:g.seed});n.dbl=g.dbl;n.auc=g.auc;games.vrij=n;}render();flow();}
 else if(a==='pzplay'){tok++;games.puz=pzGame(dayKey(PO));route();$('playgrid').scrollIntoView({behavior:'smooth',block:'start'});}
 else if(a==='pzshare'){const k=dayKey(PO),A=pzLoad()[k]||{},T1=telQ(k),B=bidQ(k),P=pzOf(k);const sq=[A.t===T1.ans,A.b===B.ans,A.s===String(P.k)].map(x=>x?'🟩':'🟥').join('');const txt=`Bridge-avond dagpuzzel ${dayLabel(k)}: ${sq}`,url=location.origin+location.pathname+'#puzzel';
  try{if(navigator.share){await navigator.share({text:txt,url});return;}}catch(err){if(err&&err.name==='AbortError')return;}try{await navigator.clipboard.writeText(txt+'\n'+url);b.textContent='Gekopieerd';}catch(err){b.textContent=txt;}}
 else if(a==='sbstart'){const c=$('sbcode').value.trim();if(!c){$('sbcode').focus();return;}SB={...SB,code:c,me:+$('sbme').value,opp:$('sbopp').value,sys:$('sbsys').value,n:Math.max(1,parseInt($('sbn').value)||1),A:[],pass:false,hint:false,live:$('sbmode').value==='live'&&!!SUPA.url,dag:null};if($('sbset').value==='dag'&&SUPA.url){Object.assign(SB,{dag:dayKey(0),live:true,opp:'c'});}
 {const nm=$('sbname').value.trim().slice(0,30);if(nm&&nm!==DG.name){DG.name=nm;try{localStorage.setItem('bridge-naam',nm);}catch(e){}}}
if(SB.live){renderSamen();lvStart();}else{sbAdvance();sbSync();renderSamen();}}
 else if(a==='lvplay'){LV.hold=false;if(LV.state&&!LV.state.play){LV.state.play=true;LV.state.seq=[];lvPush();}lvApply();}
 else if(a==='lvback'){LV.hold=true;location.hash='#samen';}
 else if(a==='sbquit'){SB={...SB,code:'',A:[],pass:false,live:false,dag:null};clearTimeout(LV.timer);LV.state=null;games.live=null;history.replaceState(null,'','#samen');renderSamen();}
 else if(a==='sbnext'){SB.n++;SB.A=[];SB.hint=false;if(SB.live&&LV.state){LV.state={...LV.state,n:SB.n,A:[],seq:[],play:false};LV.hold=false;games.live=null;}sbAdvance();if(SB.live&&LV.state){LV.state.A=SB.A.slice();lvPush();}sbSync();renderSamen();window.scrollTo({top:0});}
 else if(a==='sbhint'){SB.hint=!SB.hint;renderSamen();}
 else if(a==='sbswap'){SB.me=pard(SB.me);SB.pass=true;SB.hint=false;sbSync();renderSamen();}
 else if(a==='sbshow'){SB.pass=false;renderSamen();}
 else if(a==='sbsend'){const r=await sbSend(+ds.z,aucDone(sbAuc()));if(r&&r!=='gedeeld'){b.textContent=r;setTimeout(()=>{b.textContent='Delen of kopiëren';},2500);}}
 else if(a==='sbplay'){const A=sbAuc(),c=contractOf(A);if(!c)return;tok++;const n=newGame({H:sbHands(SB.code,SB.n),level:c.level,trump:c.trump,decl:c.decl,me:SB.me,kind:'vrij',seed:'samen:'+SB.code+':'+SB.n});n.dbl=c.dbl;n.auc={A,dealer:sbDealer(SB.n)};games.vrij=n;location.hash='#spelen';}
 else if(a==='dnext'){const L=dagLoad(DG.day),i=[...Array(DGN).keys()].find(j=>!L[j]);if(i==null){games.dag=null;route();$('dagtop').scrollIntoView({behavior:'smooth'});}else{tok++;games.dag=dagGame(DG.day,i);route();$('playgrid').scrollIntoView({behavior:'smooth',block:'start'});}}
 else if(a==='dname'){const v=$('dname').value.trim().slice(0,30);if(!v){$('dname').focus();return;}DG.name=v;DG.club=($('dclub')?$('dclub').value:'').trim().slice(0,30);try{localStorage.setItem('bridge-naam',v);localStorage.setItem('bridge-club',DG.club);}catch(e){}DG.rows={};renderDag();renderDagInfo&&games.dag&&renderDagInfo();}
 else if(a==='dfetch')dagFetch(true);
 else if(a==='fs')setFs(!$('playgrid').classList.contains('fs'));
 else if(a==='open'){g.open=!g.open;render();}
 else if(a==='claim'){g.claimOpen=!g.claimOpen;g.claimMsg='';render();}
 else if(ds.cl!==undefined){doClaim(g,+ds.cl);}
 else if(a==='tip'){g.tip=!g.tip;render();}
 else if(a==='bhint'){g.bhint=!g.bhint;render();}
 else if(a==='new'){tok++;games.vrij=freeGame();render();flow();}
 else if(a==='start'){g.phase='play';render();flow();}
 else if(a==='ana')analyse(g);
 else if(a==='qnext'){newQ();renderQ();}
 else if(a==='wstart'){if(!W.code.trim()){$('wcode').focus();return;}W.on=true;W.i=0;W.scores=[];games.wed=wedGame(0);route();}
 else if(a==='wnext'){W.i++;games.wed=wedGame(W.i);tok++;render();flow();}
 else if(a==='wend'){W.i=W.n;render();$('wedboard').scrollIntoView({behavior:'smooth'});}
 else if(a==='wstop'){W.on=false;W.i=0;W.scores=[];games.wed=null;tok++;route();}
 else if(a==='wadd'){const name=$('wm-name').value.trim();if(!name)return;const sc=Array.from({length:W.n},(_,k)=>{const v=$('wm-'+k).value.trim();return v===''?null:+v;});W.extra.push({name,scores:sc});renderWed();}
 else if(a==='copy'){try{await navigator.clipboard.writeText(sheetText());b.textContent='Gekopieerd';}catch(err){b.textContent='Kopiëren lukt hier niet';}setTimeout(()=>b.textContent='Kopieer als tekst',2000);}
});
function start(d){
 if(d&&d.games){games=d.games;li=d.li||0;if(d.Q)Q=d.Q;if(d.S)S=d.S;if(d.W)W=d.W;if(d.wi!=null)wi=d.wi;if(d.WQ)WQ=d.WQ;if(d.SB)SB=d.SB;if(d.PO!=null)PO=d.PO;}
 thApply();startWorker();renderLesson();renderSheets();route();
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
function setFs(on){const el=$('playgrid');if(!el)return;el.classList.toggle('fs',on);document.body.classList.toggle('fsb',on);const b=$('fsbtn');if(b)b.textContent=on?'Sluit volledig scherm':'Volledig scherm';
 try{if(on&&!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});}catch(e){}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('playgrid').classList.contains('fs'))setFs(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('playgrid').classList.contains('fs'))setFs(false);});
addEventListener('hashchange',()=>{if($('playgrid').classList.contains('fs'))setFs(false);route();});
const hot=window.claude?.hot;
hot?.snapshot(()=>({games,li,Q,S,W,wi,WQ,SB,PO}));
if(self.__TEST__)self.__TEST__({chooseSim,LES,parse,ruleBot,winner,legal,newGame,lessonGame,freeGame,miniDeal,advice,sure,deck,K,hcp,suit,choose,infer,aucDone,contractOf,legalB,score,simInput,botCard,analyse,play,resolve,fmtM,ctx,setS:o=>Object.assign(S,o),games:()=>games,startWorker,statusHtml,WS,wsGame,renderWs,dagGame,dagDeals,renderDag,renderDagInfo,dagRecord,dagLoad,DG:()=>DG,ddTab,chanceAna,chanceHtml,mpOf,renderPuz,renderPuzDeal,pzGame,telQ,bidQ,dayKey,pzOf,PUZ,renderSamen,sbHands,sbAdvance,SB:()=>SB,setSB:o=>Object.assign(SB,o),sbDD,compAuc,ORD,fanT,renderWsDeal,setWi:x=>{wi=x},renderTable,renderLesson,renderWed,renderVrij,route,wedGame,W:()=>W,G:o=>Object.assign(games,o),loc:()=>location,openLead,stop,isBal});
else{if(self.__DBG__)self.__DBG__(()=>({view,SB,LV,g:games.live}));hot?.ready?hot.ready(start):start(hot?.data??{});}
}
