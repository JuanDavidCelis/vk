import {ROSTER,DATA,PROFILE,TIERLIST,COMPS,DRAFT_PHASES,STEPS,ROLES,RN,ROLEAB,METAT,ITEM_MAP,SPELL_MAP} from './data.js';
import {DRAFT_ORDER_VERSION,migrateLegacyGame,flushPendingSecondPhaseBans} from './draft-order.js';
// ===== VoidKings Core Logic =====
/* Shared functions for all pages */

const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugify=name=>({"kai'sa":"kai-sa","k'sante":"k-sante","nunu & willump":"nunu-willump","lee sin":"lee-sin","master yi":"master-yi","jarvan iv":"jarvan-iv","twisted fate":"twisted-fate","miss fortune":"miss-fortune","dr. mundo":"dr-mundo","kog'maw":"kog-maw","vel'koz":"vel-koz","rek'sai":"rek-sai","wukong":"wukong"}[name.toLowerCase()]||name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));

// Champion data structures (populated from data.js)
let D={}, M={}, CH={}, VER='16.23.1', READY=false;
let COUNTER_STORE=null;
let COUNTER_META={source:'https://www.wildriftmeta.com/es-419/counters/',websitePatch:'7.3g',websiteUpdated:'2026-12-02',indexCount:137,websiteCatalogCount:143,localRosterCount:143,complete:false,catalogCoverageComplete:false,coverage:{profilesComplete:2,profilesTarget:137,mappedToLocalRoster:2,localChampionsNotInCounterIndex:null}};
window.VER=VER;

// Utility functions
const A=(g,t,s)=>g.acts.filter(a=>a.t===t&&a.s===s);
const us=()=>G().blue==='A'?'b':'r';
const opp=s=>s==='b'?'r':'b';
const teamOf=s=>s==='b'?G().blue:(G().blue==='A'?'B':'A');
const nm=s=>S.names[teamOf(s)];
const locked=()=>{const x=new Set();if(S.fear)S.games.slice(0,S.cur).forEach(g=>g.acts.filter(a=>a.t==='pick').forEach(a=>x.add(a.ch)));return x};
const avail=ch=>!!D[ch]&&!G().acts.some(a=>a.ch===ch)&&!(G().pendingSecondPhaseBans||[]).some(a=>a.ch===ch)&&!locked().has(ch);
const roleOptions=(ch,side)=>{const used=A(G(),'pick',side).map(p=>p.role),nat=D[ch]?.r||[],free=ROLES.filter(r=>!used.includes(r));return [...free.filter(r=>nat.includes(r)),...free.filter(r=>!nat.includes(r))]};
let selectedPickRole=null;
const pickRole=(ch,side)=>{const v=roleOptions(ch,side);return v.includes(selectedPickRole)?selectedPickRole:(filt!=='ALL'&&v.includes(filt)?filt:v[0])};

// Counter heuristic
const cvf=(x,e)=>{const a=D[x],b=D[e];if(!a||!b)return 0;const direct=(a.officialCounters||[]).includes(e);return Math.min(3,(direct?2:0)+(a.t.includes('antiaa')&&b.t.includes('aa')?1:0)+(a.t.includes('antitank')&&b.t.includes('tank')?1:0))};

// Win rate lookup
const wr=ch=>M[ch]?M[ch].w:50;

// Phase calculation
const EARLYS=new Set(["Lee Sin","Nocturne","Jarvan IV","Rek'Sai","Xin Zhao","Pantheon","Renekton","Darius","Riven","Olaf","Graves","Kha'Zix","Rengar","Evelynn","Nidalee","Wukong","Vi","Hecarim","Talon","Zed","Katarina","Fizz","Leona","Blitzcrank","Nautilus","Pyke","Alistar","Draven","Lucian","Caitlyn","Kalista","Samira","Rammus","Diana","Ambessa","Aatrox","Camille","Warwick"]);
const LATES=new Set(["Kog'Maw","Vayne","Smolder","Jinx","Twitch","Kayle","Nasus","Veigar","Kassadin","Ryze","Aurelion Sol","Yunara","Zeri","Master Yi","Vladimir","Kindred","Hwei","Viktor","Senna","Jax","Gwen","Kai'Sa","Tristana","Corki","Soraka","Yuumi","Cho'Gath","Sion","Tryndamere"]);
function phaseOf(ch){const t=D[ch]?.t||[];let v=[5,5,5];const add=a=>{v=v.map((x,i)=>x+a[i])};
  if(t.includes('scale'))add([-2,0,3]);if(t.includes('dive'))add([1.5,1,-.5]);if(t.includes('pick')||t.includes('engage'))add([1,1,0]);if(t.includes('poke'))add([0,1,0]);if(t.includes('tank'))add([0,.5,.5]);if(t.includes('aa'))add([-.5,0,1]);if(t.includes('peel'))add([0,0,.5]);
  if(EARLYS.has(ch))add([2,.5,-1.5]);if(LATES.has(ch))add([-2,0,2.5]);return v.map(x=>Math.max(1,Math.min(10,x)))}

// Image helpers
function itemImg(name){const key=name.trim();if(SPELL_MAP[key])return `https://ddragon.leagueoflegends.com/cdn/${VER}/img/spell/${SPELL_MAP[key]}.png`;const id=ITEM_MAP[key]||key.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');return `https://ddragon.leagueoflegends.com/cdn/${VER}/img/item/${id}.png`}
function runeImg(name){const key=name.trim();const id=key.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');return `https://ddragon.leagueoflegends.com/cdn/${VER}/img/rune/${id}.png`}
const FIX={"Aurelion Sol":'AurelionSol',"Cho'Gath":'Chogath',"Dr. Mundo":'DrMundo',"Jarvan IV":'JarvanIV',"Kai'Sa":'Kaisa',"K'Sante":'KSante',"Kha'Zix":'Khazix',"Kog'Maw":'KogMaw',"Lee Sin":'LeeSin',"Master Yi":'MasterYi',"Miss Fortune":'MissFortune',"Nunu & Willump":'Nunu',"Rek'Sai":'RekSai',"Twisted Fate":'TwistedFate',"Vel'Koz":'Velkoz',Wukong:'MonkeyKing'};
const info=c=>CH[c.toLowerCase().replace(/[^a-z]/g,'')];
const iid=c=>info(c)?info(c).id:(FIX[c]||c.replace(/[^A-Za-z]/g,''));
const art=c=>`https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${iid(c)}_0.jpg`;
const splash=c=>`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${iid(c)}_0.jpg`;
const pic=c=>`<span class="champion-icon" data-fallback="${esc(c.slice(0,2))}"><img src="https://ddragon.leagueoflegends.com/cdn/${VER}/img/champion/${info(c)?info(c).image.full:iid(c)+'.png'}" alt="${esc(c)}" loading="lazy" decoding="async" onerror="this.parentElement.classList.add('broken');this.remove()"></span>`;

// Load DDragon data
async function fetchJsonWithTimeout(url,timeout=3500){
  const response=await fetch(url,{signal:AbortSignal.timeout(timeout),cache:'force-cache'});
  if(!response.ok)throw new Error(`Data Dragon respondió HTTP ${response.status}`);
  return response.json();
}
async function loadData(){
  try{
    const versions=await fetchJsonWithTimeout('https://ddragon.leagueoflegends.com/api/versions.json');
    const v=Array.isArray(versions)?versions[0]:null;
    if(!v)throw new Error('Data Dragon no informó una versión disponible.');
    VER=v;window.VER=v;
    const j=await fetchJsonWithTimeout(`https://ddragon.leagueoflegends.com/cdn/${v}/data/en_US/champion.json`);
    if(!j?.data)throw new Error('El catálogo de campeones de Data Dragon llegó incompleto.');
    Object.values(j.data).forEach(c=>{CH[c.name.toLowerCase().replace(/[^a-z]/g,'')]=c;CH[c.id.toLowerCase().replace(/[^a-z]/g,'')]=c});
  }catch(e){console.warn('Data Dragon no disponible; se usará el roster local y las rutas de imagen de respaldo.',e)}
  // Draft data is local, so both modes must become usable even if Data Dragon is offline.
  READY=true;
  initData();
  await loadCounterData();
}

// Initialize D from ROSTER/DATA/PROFILE
function initData(){
  D={};
  ROSTER.split('\n').forEach(l=>{const[n,r]=l.split('|');if(!n)return;D[n]={n,r:r.split(''),t:[],c:[],legacyCounters:[],officialCounters:[],officialCounteredBy:[],counterProfile:null}});
  DATA.split('\n').forEach(l=>{const[n,r,t,c]=l.split('|');if(!D[n])return;D[n].t=t?t.split(','):[];D[n].legacyCounters=c?c.split(','):[]});
  Object.entries(PROFILE).forEach(([n,t])=>{if(D[n])D[n].t=[...new Set([...D[n].t,...t])]});
  Object.defineProperty(D,"Rek'Sai",{value:{n:"Rek'Sai",r:['J'],t:['ad','engage','pick'],c:[],legacyCounters:[],officialCounters:[],officialCounteredBy:[],counterProfile:null},enumerable:false,configurable:true});
  // Parse historical local win rates. These are not treated as live Wild Rift Meta statistics.
  M={};METAT.split('\n').forEach(l=>{const[n,w,b]=l.split('|');M[n]={w:+w,b:+b}});
  if(COUNTER_STORE)applyCounterStore(COUNTER_STORE);
  if(typeof onDataReady==='function')onDataReady();
}

function localChampionName(entry){
  const direct=entry?.name&&D[entry.name]?entry.name:null;
  if(direct)return direct;
  const slug=String(entry?.slug||'').toLowerCase();
  if(!slug)return null;
  const names=Object.getOwnPropertyNames(D);
  return names.find(name=>slugify(name)===slug) || names.find(name=>slugify(name).replace(/-/g,'')===slug.replace(/-/g,'')) || null;
}
function applyCounterStore(store){
  if(!store||typeof store!=='object')return;
  COUNTER_STORE=store;
  COUNTER_META={
    source:store.indexUrl||'https://www.wildriftmeta.com/es-419/counters/',
    websitePatch:store.websitePatch||store.patch||null,
    websiteUpdated:store.websiteUpdated||null,
    indexCount:store.indexCount||store.directoryCount||0,
    websiteCatalogCount:store.websiteCatalogCount||store.siteRosterCount||store.localRosterCount||0,
    localRosterCount:store.localRosterCount||Object.keys(D).length,
    complete:!!store.complete,
    catalogCoverageComplete:!!store.catalogCoverageComplete,
    syncedAt:store.syncedAt||null,
    coverage:store.coverage||{profilesComplete:0,profilesTarget:store.directoryCount||0,mappedToLocalRoster:0}
  };
  Object.getOwnPropertyNames(D).forEach(name=>{const ch=D[name];if(ch){ch.officialCounters=[];ch.officialCounteredBy=[];ch.counterProfile=null}});
  const pending=[];
  Object.entries(store.champions||{}).forEach(([slug,record])=>{
    const name=localChampionName({name:record?.name,slug:record?.slug||slug});
    if(!name||!record)return;
    const source=D[name];
    source.counterProfile={
      patch:record.counteredByMeta?.patch||record.countersMeta?.patch||null,
      counteredByMeta:record.counteredByMeta||null,
      countersMeta:record.countersMeta||null,
      status:record.status||'cached',
      urls:record.urls||{}
    };
    for(const item of record.counters||[]){const target=localChampionName(item);if(target&&target!==name)pending.push({from:name,to:target,kind:'counter'})}
    for(const item of record.counteredBy||[]){const sourceName=localChampionName(item);if(sourceName&&sourceName!==name)pending.push({from:sourceName,to:name,kind:'counter'})}
  });
  pending.forEach(edge=>{
    if(edge.kind==='counter'){
      const from=D[edge.from],to=D[edge.to];
      if(from&&!from.officialCounters.includes(edge.to))from.officialCounters.push(edge.to);
      if(to&&!to.officialCounteredBy.includes(edge.from))to.officialCounteredBy.push(edge.from);
    }
  });
}
async function loadCounterData(){
  try{
    const response=await fetch('/api/counters',{signal:AbortSignal.timeout(6500),cache:'no-store'});
    if(!response.ok)throw new Error(`API counters HTTP ${response.status}`);
    const store=await response.json();
    applyCounterStore(store);
  }catch(error){
    console.warn('No se pudo cargar la caché de counters de Wild Rift Meta; se conservan respuestas de composición.',error);
  }
}

// State management
const KEY='wr-draft-v1';
const freshState=()=>({fmt:3,orderVersion:DRAFT_ORDER_VERSION,fear:true,names:{A:'Nosotros',B:'Rival'},cur:0,games:[{blue:'A',acts:[],win:null,pendingSecondPhaseBans:[]}]});
function normalizeDraftOrder(state){
  if(!state||state.orderVersion===DRAFT_ORDER_VERSION)return state;
  let migrated=false;
  state.games=(state.games||[]).map(game=>{
    const next=migrateLegacyGame(game);
    if(next.migratedFromLegacyOrder)migrated=true;
    flushPendingSecondPhaseBans(next);
    return next;
  });
  state.orderVersion=DRAFT_ORDER_VERSION;
  if(migrated)state.__draftOrderMigrated=true;
  return state;
}
function readState(){
  try{
    const o=JSON.parse(localStorage.getItem(KEY)||'null');
    if(o&&[1,3,5].includes(+o.fmt)&&o.names&&Array.isArray(o.games)&&o.games.length&&Number.isInteger(o.cur)&&o.cur>=0&&o.cur<o.games.length){
      o.games.forEach(g=>(g.acts||[]).forEach(a=>{if(a.ch==='Nunu')a.ch='Nunu & Willump'}));
      const normalized=normalizeDraftOrder(o);
      try{localStorage.setItem(KEY,JSON.stringify(normalized))}catch(storageError){console.warn('No se pudo persistir la migración del draft.',storageError)}
      return normalized;
    }
  }catch(e){console.warn('No se pudo leer el draft guardado.',e)}
  return freshState();
}
let S=readState();
let sel=null,filt='ALL',actionFlash=null,advancing=false,toastT=null;
const save=()=>{try{S.orderVersion=DRAFT_ORDER_VERSION;const autoBans=flushPendingSecondPhaseBans(G());localStorage.setItem(KEY,JSON.stringify(S));return autoBans}catch(e){console.warn('Save failed',e);return []}};
// Mutable state is kept inside this module; consumers update it through setters.
function setSelection(value){sel=value??null}
function setFilter(value){filt=value||'ALL'}
function setSelectedPickRole(value){selectedPickRole=value??null}
function setActionFlash(value){actionFlash=value??null}
function replaceState(next){S=normalizeDraftOrder(next);sel=null;selectedPickRole=null;actionFlash=null;save()}
const G=()=>S.games[S.cur];
const step=()=>STEPS[G().acts.length];
const need=()=>Math.ceil(S.fmt/2);
const winsOf=t=>S.games.filter(g=>g.win===t).length;

// Toast notifications
function toast(msg){const el=$('#toast');if(!el)return;el.textContent=msg;el.className='show';clearTimeout(toastT);toastT=setTimeout(()=>{el.className=''},5600)}

// Announcement animations
let anTimer=null;
function hideAn(){clearTimeout(anTimer);const el=$('#announce');if(el){el.className='announce';el.innerHTML='';el.setAttribute('aria-hidden','true')}}
function announce(a){const el=$('#announce');if(!el)return;clearTimeout(anTimer);const ban=a.t==='ban';
  el.className='announce show '+a.s+' '+a.t;
  el.setAttribute('aria-hidden','false');
  el.innerHTML=`<div class="an-bg"></div><div class="an-band" style="--art:url(${splash(a.ch)})"><div class="an-txt"><small>${ban?'BANEADO':'PICK CONFIRMADO'} · ${esc(nm(a.s))}</small><h2>${esc(a.ch)}</h2>${a.role?`<span>${RN[a.role]}</span>`:''}</div><div class="an-slash"></div></div>`;
  anTimer=setTimeout(hideAn,ban?1700:2200)}

// Timer sync
let tLeft=30,tId=null,tStep=-1;
function syncTimer(){const n=G().acts.length,el=$('#clock');if(!el)return;if(tStep!==n){tStep=n;tLeft=30}clearInterval(tId);
  if(n>=20){el.innerHTML='<div class="clk done"><span>DRAFT COMPLETO</span></div>';return}
  const draw=()=>{const st=step(),k=A(G(),st.t,st.s).length+1;el.innerHTML=`<div class="clk ${st.s} ${S.timer&&tLeft<=5?'low':''}"><span class="who">TURNO · ${esc(nm(st.s))}</span><span class="what">${esc(st.phaseLabel||'DRAFT')} · ${k}/5</span>${S.timer?`<b>${tLeft}</b><i style="width:${tLeft/30*100}%"></i>`:''}</div>`};
  draw();if(S.timer)tId=setInterval(()=>{tLeft=Math.max(0,tLeft-1);draw();if(!tLeft)clearInterval(tId)},1000)}

// Result handling
function resultOverlay(win,a,b){const el=$('#announce');clearTimeout(anTimer);el.className='announce show res '+(win?'win':'loss');el.setAttribute('aria-hidden','false');
  el.innerHTML=`<div class="an-bg"></div><div class="rs-card"><small>${esc(a)}</small><h2>${win?'VICTORIA':'DERROTA'}</h2><span>${esc(b)}</span></div>`;anTimer=setTimeout(hideAn,1900)}
function setResult(t){if(advancing)return;const g=G(),last=S.cur===S.games.length-1;g.win=t;save();
  const wa=winsOf('A'),wb=winsOf('B'),over=wa>=need()||wb>=need()||S.cur>=S.fmt-1,loser=t==='A'?'B':'A';
  resultOverlay(t==='A',over?'SERIE FINALIZADA':`GAME ${S.cur+1}`,`${S.names.A} ${wa} - ${wb} ${S.names.B}`);
  if(last&&!over){advancing=true;render();setTimeout(()=>{S.games.push({blue:loser,acts:[],win:null});S.cur=S.games.length-1;sel=null;selectedPickRole=null;advancing=false;save();render();
    toast(`Game ${S.cur+1} listo. ${S.names[loser]} (perdedor) elige lado y quedó en azul; puedes cambiarlo en Opciones.`)},1800)}else render()}

// Custom compositions
const CUSTOM_COMPS_KEY='vk-custom-comps';
function loadCustomComps(){try{return JSON.parse(localStorage.getItem(CUSTOM_COMPS_KEY)||'[]')}catch{return[]}}
function saveCustomComps(c){try{localStorage.setItem(CUSTOM_COMPS_KEY,JSON.stringify(c))}catch(e){console.error('Save failed',e)}}

// Composition analysis
function analyzeCustomComp(c){const picks=ROLES.flatMap(r=>c.roles[r]||[]);if(!picks.length)return null;
  const tags={};picks.forEach(ch=>{const d=D[ch];if(!d)return;(d.t||[]).forEach(t=>tags[t]=(tags[t]||0)+1)});
  const styleScores={peel:(tags.peel||0)+(tags.disengage||0)*0.8+(tags.aa||0)*0.5,
    dive:(tags.dive||0)*1.2+(tags.pick||0)*1.1+(tags.engage||0)*0.7,
    scale:(tags.scale||0)*1.3+(tags.aa||0)*0.7,
    poke:(tags.poke||0)*1.2+(tags.ap||0)*0.6,
    engage:(tags.engage||0)+(tags.tank||0)*0.5};
  const style=Object.entries(styleScores).sort((a,b)=>b[1]-a[1])[0][0];
  const ad=tags.ad||0,ap=tags.ap||0,damage=ad>ap*1.5?'Físico':ap>ad*1.5?'Mágico':'Mixto';
  const front=tags.tank||0,engage=tags.engage||0,peel=tags.peel||0,disengage=tags.disengage||0;
  const wr=picks.reduce((s,ch)=>s+(M[ch]?.w||50),0)/picks.length;
  const phase={early:0,mid:0,late:0};picks.forEach(ch=>{const p=phaseOf(ch);phase.early+=p[0];phase.mid+=p[1];phase.late+=p[2]});
  const n=picks.length||1;phase.early/=n;phase.mid/=n;phase.late/=n;
  const strongPhase=Object.entries(phase).sort((a,b)=>b[1]-a[1])[0][0];
  const warns=[];if(front<1.5)warns.push('Poca frontline');if(engage<1)warns.push('Poca iniciación');if(peel+disengage<1.5)warns.push('Poco peel/disengage');if(!ad&&!ap)warns.push('Sin daño definido');
  return {style,damage,wr:Math.round(wr*10)/10,phase,strongPhase,frontline:front,engage,peel:peel+disengage,warns,tags}};

// Build images renderer
function renderBuildImages(build){if(!build)return '';
  const sections=[{title:'Inicio',items:build.starter},{title:'Objetos principales',items:build.items},{title:'Encantamiento',items:build.enchantments},{title:'Hechizos',items:build.spells},{title:'Runas',items:build.runes},{title:'Orden de habilidades',items:build.skillOrder}];
  return sections.map(s=>s.items?.length?`<article class="meta-section"><h3>${s.title}</h3><div class="meta-images">${s.items.map(item=>`<div class="meta-image-item" title="${esc(item)}"><img src="${itemImg(item)}" alt="${esc(item)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><span class="label">${esc(item)}</span></div>`).join('')}</div></article>`:'').join('')}

// Browser ES-module API. State values remain live bindings; mutations use the setters above.
export {$,$$,esc,slugify,A,us,opp,teamOf,nm,locked,avail,roleOptions,pickRole,cvf,wr,phaseOf,EARLYS,LATES,itemImg,runeImg,art,splash,pic,loadData,initData,KEY,freshState,readState,save,G,step,need,winsOf,toast,announce,hideAn,syncTimer,resultOverlay,setResult,CUSTOM_COMPS_KEY,loadCustomComps,saveCustomComps,analyzeCustomComp,renderBuildImages,D,M,CH,VER,READY,COUNTER_META,COUNTER_STORE,loadCounterData,applyCounterStore,S,sel,filt,selectedPickRole,actionFlash,advancing,toastT,anTimer,tLeft,tId,tStep,ROLES,RN,ROLEAB,DRAFT_PHASES,STEPS,COMPS,TIERLIST,ITEM_MAP,SPELL_MAP,setSelection,setFilter,setSelectedPickRole,setActionFlash,replaceState};
if(typeof module!=='undefined'){
  module.exports={$,$$,esc,slugify,A,us,opp,teamOf,nm,locked,avail,roleOptions,pickRole,cvf,wr,phaseOf,EARLYS,LATES,itemImg,runeImg,art,splash,pic,loadData,initData,KEY,freshState,readState,save,G,step,need,winsOf,toast,announce,hideAn,syncTimer,resultOverlay,setResult,CUSTOM_COMPS_KEY,loadCustomComps,saveCustomComps,analyzeCustomComp,renderBuildImages,D,M,CH,VER,READY,COUNTER_META,COUNTER_STORE,loadCounterData,applyCounterStore,S,sel,filt,selectedPickRole,actionFlash,advancing,toastT,anTimer,tLeft,tId,tStep,ROLES,RN,ROLEAB,DRAFT_PHASES,STEPS,COMPS,TIERLIST,ITEM_MAP,SPELL_MAP,setSelection,setFilter,setSelectedPickRole,setActionFlash,replaceState};
}