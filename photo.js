/* 寫真進度：調色・精修出圖與輸出品進度（資料在 Firestore photos，預約從日曆連結同步） */
(function(){
const css=`
.ph-page{display:grid;gap:14px}
summary.ph{list-style:none;cursor:pointer}
summary.ph::-webkit-details-marker{display:none}
.ph-board{display:block}
.ph-imp{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;border:1.5px dashed var(--mustard);background:var(--gold-soft)}
.ph-imp>div{display:grid;gap:2px;flex:1;min-width:220px}

.ph-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ph-bar .tin{flex:1;min-width:160px;padding:8px 12px}
.ph-sync{font-size:12.5px;color:var(--ink-3)}.ph-sync.err{color:var(--accent)}
.ph-pipes{display:flex;flex-wrap:wrap;gap:6px}
.ph-pipes .chip em{font-style:normal;font-weight:700;margin-left:6px}
.ph-pipes .chip.warm{border-color:var(--mustard);background:var(--gold-soft);color:var(--wine)}
.ph-pipes .chip.hot{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,var(--paper));color:var(--accent)}
.ph-pipes .chip.zero{opacity:.55}
.ph-mh{font-family:var(--f-display);font-weight:700;letter-spacing:.06em;margin:10px 2px 4px;color:var(--ink-2);font-size:14px}
.ph-l{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.ph-r{display:grid;grid-template-columns:54px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) minmax(0,.8fr) minmax(0,.9fr) auto;gap:6px 12px;align-items:center;background:var(--paper);border:1px solid var(--rule);border-left:4px solid var(--bc,var(--rule));border-radius:12px;padding:10px 12px}
.ph-r.closed{opacity:.55}.ph-r.due{box-shadow:inset 0 0 0 1px var(--mustard)}.ph-r.late{box-shadow:inset 0 0 0 1px var(--accent)}
.ph-d{display:grid;justify-items:center;line-height:1.15}.ph-d b{font-size:16px;font-variant-numeric:tabular-nums}.ph-d small{font-size:11px;color:var(--ink-3)}
.ph-n{min-width:0}.ph-n b{font-size:15px}.ph-n small{display:block;font-size:12px;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-n .bo{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;border:1.5px solid var(--accent);color:var(--accent);font-size:11px;font-weight:700;margin-right:4px;vertical-align:1px}
.ph-st{font-size:12px;color:var(--ink-2)}.ph-st i{font-style:normal;color:var(--accent);font-size:10px;font-weight:700;vertical-align:super;margin-left:1px}
.ph-v{display:grid;gap:2px;font-size:12.5px;min-width:0}
.ph-v label{display:flex;align-items:center;gap:6px;font-weight:600;cursor:pointer}
.ph-v input{width:18px;height:18px;accent-color:var(--jade)}
.ph-v span{color:var(--ink-3);font-variant-numeric:tabular-nums}
.ph-v span.soon{color:#b07a12;font-weight:700}.ph-v span.late{color:var(--accent);font-weight:700}.ph-v span.ok{color:var(--jade)}
.ph-o select{font:inherit;font-size:13px;border:1px solid var(--rule);border-radius:8px;padding:4px 6px;background:var(--paper);color:var(--ink);max-width:100%}
.ph-o .na{font-size:12px;color:var(--ink-3)}
.ph-r .ibtn{white-space:nowrap}
.ph-empty{padding:26px;text-align:center;color:var(--ink-3)}
.ph-due{display:grid;gap:6px}
.ph-due ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.ph-due li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:6px 0;border-top:1px dashed var(--rule);font-size:14px}
.ph-due li:first-child{border-top:0}
.ph-due li small{color:var(--ink-3);margin-left:6px;font-size:12px}
.ph-due li em{font-style:normal;font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:700;color:#b07a12}
.ph-due li.late em{color:var(--accent)}
.ph-due h4{margin:6px 0 0;font-size:12px;letter-spacing:.12em;color:var(--ink-3)}
dialog.ph-dlg{overflow:auto;border:0;border-radius:18px;padding:0;width:min(640px,calc(100vw - 24px));max-height:calc(100vh - 40px);background:var(--paper);color:var(--ink);box-shadow:0 24px 70px rgba(0,0,0,.3)}
dialog.ph-dlg::backdrop{background:rgba(51,28,24,.5)}
.ph-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;padding:20px 22px}
.ph-f h3{grid-column:1/-1;margin:0;font-family:var(--f-display);letter-spacing:.08em}
.ph-f label{display:grid;gap:4px;font-size:12.5px;color:var(--ink-2);min-width:0}
.ph-f label.full{grid-column:1/-1}
.ph-f input:not([type=checkbox]),.ph-f select,.ph-f textarea{font:inherit;font-size:15px;border:1px solid var(--rule);border-radius:10px;padding:8px 10px;background:var(--paper);color:var(--ink);width:100%;min-width:0}
.ph-f .row{display:flex;gap:8px;align-items:center}
.ph-f .row label{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--ink)}
.ph-f .hint{grid-column:1/-1;margin:-4px 0 0}
.ph-acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;padding:14px 22px 20px;border-top:1px solid var(--rule)}
.ph-acts .l{margin-right:auto;display:flex;gap:8px}
@media (max-width:760px){
 .ph-r{grid-template-columns:46px minmax(0,1fr) auto;row-gap:6px}
 .ph-r>.ph-v,.ph-r>.ph-st,.ph-r>.ph-o{grid-column:1/-1}
 .ph-r>.ph-v{display:flex;align-items:center;gap:10px;border-top:1px dashed var(--rule);padding-top:6px}
 .ph-r>.ph-st:empty,.ph-r>.ph-st:has(>br){display:none}
 .ph-r .ibtn{grid-row:1;grid-column:3}
 .ph-f{grid-template-columns:minmax(0,1fr)}
}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');

const BR={qp:'旗跑',yl:'旗時'}, BRANCHES=['旗跑','旗時'], BCOL={'旗跑':'--qp','旗時':'--yl'};
const TYPES=['雙套寫真','沙龍寫真','單套寫真'];
const STAGES={'雙套寫真':['待排版','待送件','待寄出','已寄出'],'沙龍寫真':['待影印','待寄出','已寄出']};
const PHOTOGRAPHERS=['M','叔','金','格'], STYLISTS=['美','汶','春','凱','于','嘉'];
const ALIAS=[['慕斯','M'],['moos','M'],['大叔','叔'],['小金','金'],['格理','格'],['格里','格'],['汶潔','汶'],['陳美','美'],['于晏','于'],['嘉儀','嘉']];
const PH=window.PH={rows:{},loaded:false,err:'',branch:'',pipe:'',q:'',closed:false,holidays:new Set(),syncing:false,syncMsg:'',syncErr:false};
const today=()=>todayStr();
const isISO=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'');

/* ---------- rules (same as the old 寫真進度板) ---------- */
function isWorkday(iso){ const d=new Date(iso+'T00:00:00').getDay(); return d!==0&&d!==6&&!PH.holidays.has(iso); }
function calcPhotoDate(shoot){ if(!isISO(shoot)) return ''; let d=shoot,n=0; while(n<20){ d=addDays(d,1); if(isWorkday(d)) n++; } return d; }
function custFrom(p){ if(!p) return ''; let d=addDays(p,1); if(new Date(d+'T00:00:00').getDay()===3) d=addDays(d,1); return d; }
function autoColor(shoot){ const p=calcPhotoDate(shoot); return {colorPhotoDate:p,colorPhotoAuto:true,colorDate:custFrom(p),colorAuto:true}; }
const stagesOf=r=>STAGES[r.type]||null;
const curStage=r=>{ const st=stagesOf(r); return st?(r.outputStatus||st[0]):''; };
const outputDone=r=>{ const st=stagesOf(r); return !st||r.outputStatus===st[st.length-1]; };
const isClosed=r=>r.closed===true||(!!r.colorDone&&!!r.retouchDone&&outputDone(r));
const shotYet=r=>r.shootDate&&r.shootDate<=today();
const waitingPick=r=>!!r.colorDone&&!r.retouchDate&&!r.retouchDone;
const DUEK=[['colorPhotoDate','colorDone','調色・攝影師'],['colorDate','colorDone','調色・客人'],['retouchDate','retouchDone','精修']];
const dueSoon=(r,k,dk)=>!r[dk]&&isISO(r[k])&&r[k]>=today()&&r[k]<=addDays(today(),2);
const anyDue=r=>DUEK.some(([k,dk])=>dueSoon(r,k,dk));
const anyLate=r=>DUEK.some(([k,dk])=>!r[dk]&&isISO(r[k])&&r[k]<today());
const PIPES=[
  {k:'due',l:'2 天內要出圖',alert:1,t:anyDue},{k:'late',l:'出圖已逾期',alert:1,t:anyLate},
  {k:'color',l:'待調色出圖',t:r=>shotYet(r)&&!r.colorDone},{k:'pick',l:'尚未挑精修',t:waitingPick},
  {k:'retouch',l:'待精修出圖',t:r=>!!r.retouchDate&&!r.retouchDone},
  {k:'待排版',l:'待排版',t:r=>shotYet(r)&&r.retouchDone&&curStage(r)==='待排版'},{k:'待送件',l:'待送件',t:r=>curStage(r)==='待送件'},
  {k:'待影印',l:'待影印',t:r=>shotYet(r)&&r.retouchDone&&curStage(r)==='待影印'},{k:'待寄出',l:'待寄出',t:r=>curStage(r)==='待寄出'},
  {k:'upcoming',l:'即將拍攝',t:r=>r.shootDate&&r.shootDate>today()}
];
function dueItems(){
  const t=today(), lim=addDays(t,2), out=[];
  rows().filter(r=>!isClosed(r)).forEach(r=>DUEK.forEach(([k,dk,lb])=>{ const d=r[k]; if(r[dk]||!isISO(d)||d>lim) return;
    out.push({r,lb,d,n:Math.round((new Date(d+'T00:00:00')-new Date(t+'T00:00:00'))/864e5)}); }));
  return out.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
}
const rows=()=>Object.values(PH.rows);
const dueText=n=>n<0?`逾期 ${-n} 天`:n===0?'今天到期':`剩 ${n} 天`;

/* ---------- data ---------- */
window.photoStart=function(db){
  FB.unsubs.push(db.collection('photos').onSnapshot(snap=>{
    const o={}; snap.docs.forEach(d=>{ if(d.id==='_holidays'){ const v=d.data(); PH.holidays=new Set(Array.isArray(v.dates)?v.dates:[]); return; } if(d.id==='_deleted'){ PH.deleted=d.data()||{}; return; } if(d.id.charAt(0)==='_') return; o[d.id]={id:d.id,...d.data()}; });
    const first=!PH.loaded; PH.rows=o; PH.loaded=true; PH.err='';
    photoRedraw(); if(first&&S.mode==='photo') maybeSync();
  },e=>{ PH.loaded=true; PH.err=(e&&e.code)||'error'; photoRedraw(); }));
};
window.photoStop=function(){ PH.rows={}; PH.loaded=false; photoBoardReset(); };
function upd(id,patch){
  if(!FB.fs) return Promise.resolve();
  const p={...patch,updatedAt:Date.now(),by:W.name||''};
  if(PH.rows[id]) PH.rows[id]={...PH.rows[id],...p};
  photoRedraw();
  return FB.fs.doc('photos/'+id).update(p).catch(e=>toast(e&&e.code==='permission-denied'?'沒有修改權限':'儲存失敗，請稍後再試'));
}

/* ---------- calendar sync (uses the 預約 calendar link) ---------- */
function staffCode(v,list){
  v=(v||'').trim(); if(!v||list.includes(v)) return v;
  if(/[、,，\/]/.test(v)) return v.split(/[、,，\/]/).map(x=>staffCode(x,list)).filter(Boolean).join('、');
  const al=ALIAS.find(([k,c])=>list.includes(c)&&v.toLowerCase().includes(k)); if(al) return al[1];
  return list.filter(c=>c!=='M').find(c=>v.includes(c))||(list.includes('M')&&/^m/i.test(v)?'M':'')||v;
}
const cleanPerson=v=>!v||/不指定/.test(v)?'':v.replace(/\s*\(NT\$[\d,]+\)\s*/g,'').trim();
const isReq=v=>!!v&&!/不指定/.test(v);
function cleanSpace(v){ if(!v) return ''; const m=v.match(/《(.+?)》/); if(m) return m[1]; if(/不指定/.test(v)) return /安平/.test(v)?'安平':''; return v.replace(/\s*\(NT\$[\d,]+\)\s*/g,'').trim(); }
const cleanPlan=s=>(s||'').replace(/\[推薦項目\]\s*/g,'').replace(/(^|\s)(旗時|旗跑)\s+/g,'$1').replace(/^\s*\d{1,2}:\d{2}\s*/,'').replace(/\s+/g,' ').trim();
const detectType=t=>/雙套/.test(t)?'雙套寫真':/單套/.test(t)?'單套寫真':/沙龍/.test(t)?'沙龍寫真':'單套寫真';
const normName=s=>String(s||'').replace(/\s+/g,'').toLowerCase();
function fromFeed(e){
  const det=e.details||[], f=k=>{ const x=det.find(([a])=>a.indexOf(k)===0); return x?String(x[1]).split('\n')[0].trim():''; };
  const text=[e.title,e.item,det.map(x=>x.join(':')).join('\n')].join('\n');
  if(!/寫真/.test(text)) return null;
  if(/證件照/.test(text)&&!/寫真/.test((e.item||'')+' '+(e.title||''))) return null;
  if(/取消/.test(e.status||'')||/預約狀態[:：]\s*取消/.test(text)) return null;
  const branch=BR[e.branch]; if(!branch) return null;
  let name=e.name||''; if(!name){ name=(e.title||'').replace(/^\s*\d{1,2}:\d{2}\s*/,'').split(/[|｜]/)[0].replace(/\(.*?\)|（.*?）/g,'').replace(/-?(旗時|旗跑)$/,'').trim(); }
  const ph=f('指定攝影師'), st=f('指定造型師');
  return { branch, name, phone:e.phone||f('聯絡電話'), shootDate:bkDay(e.start), shootTime:e.allDay?'':bkTime(e.start),
    plan:cleanPlan(e.item||f('項目')||f('Service')||(e.title||'').split(/[|｜]/).slice(-1)[0]), type:detectType(text),
    photographer:staffCode(cleanPerson(ph),PHOTOGRAPHERS), stylist:staffCode(cleanPerson(st),STYLISTS), photographerReq:isReq(ph), stylistReq:isReq(st),
    space:cleanSpace(f('指定主題空間')), calTitle:e.title||'', eventId:String(e.id||'').replace(/@google\.com$/,'') };
}
async function feed(from,days){
  const url=bkURL(); if(!url) throw new Error('還沒設定預約日曆連結');
  const r=await fetch(url+(url.includes('?')?'&':'?')+`from=${from}&days=${days}`,{cache:'no-store'}); const j=await r.json();
  if(j.error) throw new Error(j.error==='unauthorized'?'預約日曆的通關密碼不對':j.error); return j.events||[];
}
async function sync(manual){
  if(PH.syncing||!FB.fs||!PH.loaded) return; PH.syncing=true; PH.syncErr=false; PH.syncMsg='正在和日曆同步…'; photoRedraw();
  try{
    const t=today(), wins=[[addDays(t,-60),62],[addDays(t,2),62],[addDays(t,64),58]], found=new Map();
    for(const [f,d] of wins) (await feed(f,d)).forEach(e=>{ const r=fromFeed(e); if(r) found.set(r.eventId||r.branch+r.shootDate+r.name,r); });
    const ex=rows(), byEv=new Map(ex.filter(r=>r.eventId).map(r=>[r.eventId,r]));
    let added=0, updated=0; const batch=FB.fs.batch(); let ops=0;
    const gone=PH.deleted||{}, delKey=r=>'k:'+(r.branch||'')+'|'+(r.shootDate||'')+'|'+String(r.name||'').replace(/\s+/g,'').toLowerCase();
    for(const r of found.values()){
      if((r.eventId&&gone['ev:'+r.eventId])||gone[delKey(r)]) continue;
      let cur=byEv.get(r.eventId)||ex.find(x=>x.branch===r.branch&&x.shootDate===r.shootDate&&normName(x.name)&&normName(x.name)===normName(r.name));
      if(!cur){
        const id=('ev-'+r.eventId).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,190);
        if(PH.rows[id]) cur=PH.rows[id];
        else { batch.set(FB.fs.doc('photos/'+id),{...r,source:'calendar',...autoColor(r.shootDate),colorDone:false,retouchDate:'',retouchDone:false,buyout:null,outputStatus:(STAGES[r.type]||[''])[0],note:'',createdAt:Date.now(),updatedAt:Date.now(),by:'日曆同步'}); added++; ops++; continue; }
      }
      const p={};
      ['shootDate','shootTime','calTitle','eventId'].forEach(k=>{ if(r[k]&&r[k]!==cur[k]) p[k]=r[k]; });
      let photo=cur.colorPhotoDate;
      if(cur.colorPhotoAuto!==false&&(p.shootDate||!cur.colorPhotoDate)){ photo=calcPhotoDate(r.shootDate); if(photo!==cur.colorPhotoDate){ p.colorPhotoDate=photo; p.colorPhotoAuto=true; } }
      if(cur.colorAuto!==false&&(p.colorPhotoDate||!cur.colorDate)){ const c=custFrom(photo); if(c!==cur.colorDate){ p.colorDate=c; p.colorAuto=true; } }
      ['name','phone','photographer','stylist','plan','space'].forEach(k=>{ if(r[k]&&!cur[k]) p[k]=r[k]; });
      ['photographerReq','stylistReq'].forEach(k=>{ if(r[k]&&cur[k]===undefined) p[k]=true; });
      if(Object.keys(p).length){ batch.update(FB.fs.doc('photos/'+cur.id),{...p,updatedAt:Date.now()}); updated++; ops++; }
      if(ops>=450) break;
    }
    if(ops) await batch.commit();
    const d=new Date(); PH.syncMsg=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} 已和日曆同步`+(added?`，新增 ${added} 筆`:'，沒有新的寫真預約')+(updated?`，更新 ${updated} 筆`:'');
    try{ localStorage.setItem('photo-sync',String(Date.now())); }catch(e){}
  }catch(e){ PH.syncErr=true; PH.syncMsg='日曆同步失敗：'+((e&&e.code==='permission-denied')?'沒有寫入權限':(e&&e.message)||'請稍後再試'); }
  finally{ PH.syncing=false; photoRedraw(); }
}
function maybeSync(){ let l=0; try{ l=+localStorage.getItem('photo-sync')||0; }catch(e){} if(Date.now()-l>10*60e3) sync(false); }

/* ---------- views ---------- */
const mdx=d=>isISO(d)?`${+d.slice(5,7)}/${+d.slice(8)}`:'—';
function vCell(r,kind){
  const done=kind==='color'?r.colorDone:r.retouchDone, lab=kind==='color'?'調色':'精修';
  const ds=(d)=>{ if(!isISO(d)) return ''; const c=done?'ok':d<today()?'late':d<=addDays(today(),2)?'soon':''; return `<span class="${c}">${mdx(d)}</span>`; };
  let info;
  if(done) info='<span class="ok">已出圖</span>';
  else if(kind==='color') info=`<span>攝 ${ds(r.colorPhotoDate)||'—'}・客 ${ds(r.colorDate)||'—'}</span>`;
  else info=r.retouchDate?`<span>客 ${ds(r.retouchDate)}</span>`:waitingPick(r)?'<span class="soon">尚未挑精修</span>':'<span>—</span>';
  return `<div class="ph-v"><label><input type="checkbox" data-phdone="${kind}" data-id="${esc(r.id)}"${done?' checked':''}>${lab}</label>${info}</div>`;
}
function oCell(r){
  const st=stagesOf(r);
  if(!st) return '<div class="ph-o"><span class="na">無輸出品</span></div>';
  if(!r.retouchDone&&curStage(r)===st[0]) return '<div class="ph-o"><span class="na">輸出品：等精修完成</span></div>';
  return `<div class="ph-o"><select data-phstage="${esc(r.id)}" aria-label="輸出品進度">${st.map(s=>`<option${s===curStage(r)?' selected':''}>${s}</option>`).join('')}</select></div>`;
}
function rowHTML(r){
  const sd=r.shootDate, cls=isClosed(r)?' closed':anyLate(r)?' late':anyDue(r)?' due':'';
  const staff=[r.photographer?`攝 ${esc(r.photographer)}${r.photographerReq?'<i>指</i>':''}`:'',r.stylist?`造 ${esc(r.stylist)}${r.stylistReq?'<i>指</i>':''}`:'',r.space?esc(r.space):''].filter(Boolean).join('・');
  return `<li class="ph-r${cls}" style="--bc:var(${BCOL[r.branch]||'--rule'})">
    <div class="ph-d"><b>${isISO(sd)?mdx(sd):'—'}</b><small>${esc(r.branch||'')}${isISO(sd)?'・'+wk(sd):''}</small></div>
    <div class="ph-n">${r.buyout===true?'<span class="bo" title="買斷">斷</span>':''}<b>${esc(r.name||'（未填姓名）')}</b><small>${esc([r.type,r.plan].filter(Boolean).join('｜'))}</small></div>
    ${vCell(r,'color')}${vCell(r,'retouch')}
    <div class="ph-st">${staff||'&nbsp;'}</div>
    ${oCell(r)}
    <button class="ibtn" data-phedit="${esc(r.id)}">編輯</button>
  </li>`;
}
function filtered(ignorePipe){
  const q=PH.q.trim().toLowerCase(), pipe=PIPES.find(p=>p.k===PH.pipe);
  return rows().filter(r=>{
    if(PH.branch&&r.branch!==PH.branch) return false;
    if(!ignorePipe&&pipe&&!pipe.t(r)) return false;
    if(!PH.closed&&(r.closed===true||(!pipe&&isClosed(r)))) return false;
    if(q&&![r.name,r.phone,r.plan,r.type,r.photographer,r.stylist,r.space,r.note].join(' ').toLowerCase().includes(q)) return false;
    return true;
  }).sort((a,b)=>(a.shootDate||'').localeCompare(b.shootDate||'')||(a.shootTime||'').localeCompare(b.shootTime||''));
}
function importBar(){
  if(!PH.loaded||PH.err) return '';
  const done=rows().some(r=>r.importedAt);
  return done?'':`<div class="panel ph-imp"><div><b>還沒匯入舊進度板的資料</b><span class="hint">選「寫真進度板-匯出.json」，舊進度板的所有寫真紀錄就會搬進來（已存在的會跳過）。</span></div><button class="btn primary" data-phimport="1">匯入舊進度板資料</button><input type="file" id="phFile" accept=".json,application/json" hidden></div>`;
}
/* 原本的寫真進度板直接畫在分頁裡（Shadow DOM 隔開樣式，不是內嵌網頁） */
let BOARD=null, boardLoading=null;
const BOARD_CSS=`
:host{display:block;background:var(--bg);color:var(--fg);font-family:var(--body);font-size:14px;line-height:1.5;border-radius:14px}
.wrap{padding:0 0 24px;max-width:none}
header.top{position:static;background:none;color:var(--fg);padding:0 0 12px;margin:0;border:0;gap:10px 14px}
header.top::after,header.top::before,.brand{display:none!important}
header.top .tabs{background:var(--surface-2)}
header.top .tabs button{color:var(--muted)}
header.top .tabs button[aria-pressed="true"]{background:var(--surface);color:var(--fg)}
header.top .btn{display:inline-flex!important;background:var(--surface);color:var(--fg);border-color:var(--line)}
.main{padding:0!important;margin:0!important}
.mnav,#importBtn{display:none!important}
table{min-width:0!important}
th{padding:12px 3px!important;letter-spacing:0!important}
td{padding:8px 3px!important}
td.name{min-width:90px!important}
td.plancell{min-width:104px!important;max-width:160px!important}
td.notecell{min-width:56px!important}
td:nth-child(7){width:64px}
.acts{flex-wrap:wrap;width:78px;gap:0 2px!important;row-gap:0}
td input.extra{width:2.8em!important}
.pdetail{font-size:12.5px}
@media (max-width:820px){.wrap{padding-bottom:12px}header.top{padding:0 0 10px}}
`;
function boardDoc(root){
  const pick={querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),getElementById:i=>root.getElementById(i)};
  return new Proxy(document,{get(t,k){ if(k in pick) return pick[k]; const v=t[k]; return typeof v==='function'?v.bind(t):v; }});
}
function boardDB(){
  const fs=FB.fs, who=()=>W.name||'', subs=[];
  const map=p=>p==='config/holidays'?'photos/_holidays':String(p).replace(/^bookings\//,'photos/');
  const keep=u=>{ subs.push(u); (FB.unsubs||[]).push(u); return u; };
  const doc=p=>{ const ref=fs.doc(map(p)); return {
    set:(d,o)=>o?ref.set(d,o):ref.set(d), update:d=>ref.update({...d,by:who()}), delete:()=>ref.delete(),
    onSnapshot:(f,e)=>keep(ref.onSnapshot(f,e)) }; };
  const collection=c=>{ const col=fs.collection(c==='bookings'?'photos':c); return {
    add:d=>col.add({...d,by:who()}),
    onSnapshot:(f,e)=>keep(col.onSnapshot(s=>f({docs:s.docs.filter(d=>d.id.charAt(0)!=='_')}),e)) }; };
  return {db:{doc,collection},subs};
}
async function mountBoard(){
  if(BOARD) return BOARD;
  if(boardLoading) return boardLoading;
  boardLoading=(async()=>{
    const html=await (await fetch('photo-board.html',{cache:'no-cache'})).text();
    const d=new DOMParser().parseFromString(html,'text/html');
    let css=[...d.querySelectorAll('style')].slice(1).map(x=>x.textContent).join('\n');
    css=css.replace(/@media \(prefers-color-scheme: dark\)\{:root:not\(\[data-theme="light"\]\)/g,'@media (min-width:99999px){:host')
           .replace(/:root\[data-theme="dark"\]/g,':host([data-never])').replace(/:root/g,':host').replace(/(^|\})\s*body\{/g,'$1:host{');
    const code=d.querySelector('script').textContent.replace(/window\.claude/g,'claude');
    const em=d.querySelector('#empty'); if(em) em.innerHTML='<b>還沒有預約資料</b>按上面的「匯入舊進度板資料」把舊資料搬進來；新的寫真預約會從預約日曆自動帶進來，也可以手動新增。';
    d.querySelectorAll('script,style,title,link,meta').forEach(x=>x.remove());
    if(!document.getElementById('phFonts')){ const l=document.createElement('link'); l.id='phFonts'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@700&family=Noto+Sans+TC:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500&display=swap'; document.head.appendChild(l); }
    const host=document.createElement('div'); host.className='ph-board';
    const root=host.attachShadow({mode:'open'});
    root.innerHTML=`<style>${css}${BOARD_CSS}</style>`+d.body.innerHTML;
    const {db,subs}=boardDB();
    const claude={use:k=>Promise.resolve(k==='db'?db:k==='user'?{can:()=>Promise.resolve(true)}:null)};
    const tail=`
;refresh=async function(){ syncLine('正在檢查預約日曆有沒有新的寫真預約…'); await __sync(); syncLine(__PH.syncMsg,__PH.syncErr); };
maybeAutoRefresh=function(){ if(__PH.syncMsg) syncLine(__PH.syncMsg,__PH.syncErr); };`;
    new Function('document','claude','__sync','__PH',code+tail)(boardDoc(root),claude,()=>sync(true),PH);
    BOARD={host,subs};
    return BOARD;
  })();
  try{ return await boardLoading; } finally{ boardLoading=null; }
}
window.photoBoardReset=function(){ if(BOARD){ BOARD.subs.forEach(u=>{try{u();}catch(e){}}); BOARD=null; } };
window.drawPhoto=function(){
  if(!W.name){ renderLogin(); return; }
  const main=$('#main');
  if(PH.err){ main.innerHTML=`<div class="panel emptyb">讀不到寫真進度資料（${esc(PH.err)}）。${PH.err==='permission-denied'?'資料庫還沒開放 photos 的讀寫權限。':''}</div>`; return; }
  if(!PH.loaded){ main.innerHTML='<div class="panel emptyb">正在讀取寫真進度…</div>'; return; }
  const bar=$('#phBar');
  if(bar&&$('#phSlot')){ bar.innerHTML=importBar(); if(BOARD&&!BOARD.host.isConnected) $('#phSlot').appendChild(BOARD.host); return; }
  main.innerHTML=`<div id="phBar">${importBar()}</div><div id="phSlot" class="ph-slot"><div class="panel emptyb">正在打開寫真進度…</div></div>`;
  mountBoard().then(b=>{ const slot=$('#phSlot'); if(slot&&S.mode==='photo'){ slot.innerHTML=''; slot.appendChild(b.host); } })
    .catch(e=>{ const slot=$('#phSlot'); if(slot) slot.innerHTML=`<div class="panel emptyb">寫真進度打不開（${esc(e&&e.message||e)}），請重新整理。</div>`; });
};
window.photoSync=()=>sync(true);
window.photoHomeHTML=function(){
  if(!PH.loaded||PH.err) return '<span id="phHome" hidden></span>';
  const it=dueItems(); if(!it.length) return '<span id="phHome" hidden></span>';
  const late=it.filter(x=>x.n<0).length;
  return `<details class="panel ph-due" id="phHome"><summary class="ph"><h2>出圖提醒</h2><span class="hint">2 天內 ${it.length-late} 項・逾期 ${late} 項・點開看</span><button class="btn" data-home="photo" style="margin-left:auto">寫真進度 →</button></summary>
    ${BRANCHES.map(b=>{ const l=it.filter(x=>x.r.branch===b); return l.length?`<h4>${b}</h4><ul>${l.map(x=>`<li class="${x.n<0?'late':''}"><span><b>${esc(x.r.name)}</b><small>${esc(x.lb)}</small></span><em>${mdx(x.d)}　${dueText(x.n)}</em></li>`).join('')}</ul>`:''; }).join('')}</details>`;
};
function photoRedraw(){
  if(document.querySelector('dialog.ph-dlg[open]')) return;
  if(S.mode==='photo') drawPhoto();
  else if(S.mode==='home'){ const el=$('#phHome'), h=photoHomeHTML(); if(el) el.outerHTML=h; }
}
window.photoRedraw=photoRedraw;
window.photoEnter=function(){ if(PH.loaded) maybeSync(); };

/* ---------- edit dialog ---------- */
function opt(list,cur,blank){ const l=[...list]; if(cur&&!l.includes(cur)) l.push(cur); return (blank?`<option value="">${blank}</option>`:'')+l.map(x=>`<option${x===cur?' selected':''}>${esc(x)}</option>`).join(''); }
function openEdit(id){
  const r=id?PH.rows[id]:{branch:PH.branch||'旗跑',type:'雙套寫真',shootDate:today()}; if(!r) return;
  let dlg=$('#phDlg'); if(!dlg){ dlg=document.createElement('dialog'); dlg.id='phDlg'; dlg.className='ph-dlg'; document.body.appendChild(dlg); }
  const types=[...new Set([...TYPES,...rows().map(x=>x.type).filter(Boolean)])];
  const st=stagesOf(r);
  dlg.innerHTML=`<form method="dialog" id="phForm"><div class="ph-f">
    <h3>${id?'編輯寫真進度':'新增寫真預約'}</h3>
    <label>分店<select name="branch">${opt(BRANCHES,r.branch)}</select></label>
    <label>拍攝日期<input type="date" name="shootDate" value="${esc(r.shootDate||'')}" required></label>
    <label>姓名<input name="name" value="${esc(r.name||'')}" required></label>
    <label>電話<input name="phone" type="tel" value="${esc(r.phone||'')}"></label>
    <label>方案分類<input name="type" list="phTypes" value="${esc(r.type||'')}"><datalist id="phTypes">${types.map(t=>`<option value="${esc(t)}">`).join('')}</datalist></label>
    <label>方案內容<input name="plan" value="${esc(r.plan||'')}"></label>
    <label>攝影師<select name="photographer">${opt(PHOTOGRAPHERS,r.photographer,'—')}</select></label>
    <label>造型師（兩位用「、」分開）<input name="stylist" value="${esc(r.stylist||'')}" placeholder="例 美、汶"></label>
    <div class="row"><label><input type="checkbox" name="photographerReq"${r.photographerReq?' checked':''}>指定攝影師</label><label><input type="checkbox" name="stylistReq"${r.stylistReq?' checked':''}>指定造型師</label></div>
    <label>空間<input name="space" value="${esc(r.space||'')}"></label>
    <label>調色・攝影師出圖日<input type="date" name="colorPhotoDate" value="${esc(r.colorPhotoAuto===false?r.colorPhotoDate||'':'')}"></label>
    <label>調色・客人出圖日<input type="date" name="colorDate" value="${esc(r.colorAuto===false?r.colorDate||'':'')}"></label>
    <p class="hint">調色日期留空＝自動計算（目前 ${mdx(r.colorPhotoDate||calcPhotoDate(r.shootDate))}・${mdx(r.colorDate||custFrom(calcPhotoDate(r.shootDate)))}）。</p>
    <label>精修出圖日<input type="date" name="retouchDate" value="${esc(r.retouchDate||'')}"></label>
    <label>精修加挑（張）<input type="number" min="0" step="1" name="extraPicks" value="${r.extraPicks>0?r.extraPicks:''}"></label>
    <div class="row"><label><input type="checkbox" name="colorDone"${r.colorDone?' checked':''}>調色已出圖</label><label><input type="checkbox" name="retouchDone"${r.retouchDone?' checked':''}>精修已出圖</label></div>
    <div class="row"><label><input type="checkbox" name="buyout"${r.buyout===true?' checked':''}>買斷</label><label><input type="checkbox" name="allIn"${r.allIn===true?' checked':''}>全包</label></div>
    ${st?`<label>輸出品<select name="outputStatus">${opt(st,curStage(r))}</select></label>`:''}
    <label class="full">備註<input name="note" value="${esc(r.note||'')}"></label>
  </div>
  <div class="ph-acts">${id?`<span class="l"><button type="button" class="btn" data-phclose="${esc(id)}">${r.closed?'取消結案':'結案'}</button><button type="button" class="btn" data-phdel="${esc(id)}">刪除</button></span>`:''}
    <button type="button" class="btn" data-phcancel="1">取消</button><button class="btn primary" value="save">${id?'儲存':'新增'}</button></div></form>`;
  dlg.dataset.id=id||'';
  dlg.showModal();
}
async function saveEdit(){
  const dlg=$('#phDlg'), f=$('#phForm'), id=dlg.dataset.id, g=n=>f.elements[n], v=n=>(g(n)&&g(n).value||'').trim(), c=n=>!!(g(n)&&g(n).checked);
  const r=id?PH.rows[id]:{};
  const p={branch:v('branch'),shootDate:v('shootDate'),name:v('name'),phone:v('phone'),type:v('type')||'單套寫真',plan:v('plan'),photographer:v('photographer'),stylist:staffCode(v('stylist'),STYLISTS),
    photographerReq:c('photographerReq'),stylistReq:c('stylistReq'),space:v('space'),retouchDate:v('retouchDate'),extraPicks:Math.max(0,Math.floor(+v('extraPicks')||0)),
    colorDone:c('colorDone'),retouchDone:c('retouchDone'),buyout:c('buyout')?true:(r.buyout===null?null:false),allIn:c('allIn'),note:v('note')};
  const photo=v('colorPhotoDate')||calcPhotoDate(p.shootDate); p.colorPhotoDate=photo; p.colorPhotoAuto=!v('colorPhotoDate');
  p.colorDate=v('colorDate')||custFrom(photo); p.colorAuto=!v('colorDate');
  const st=STAGES[p.type]; p.outputStatus=st?(g('outputStatus')&&st.includes(v('outputStatus'))?v('outputStatus'):(st.includes(r.outputStatus)?r.outputStatus:st[0])):'';
  if(!p.name||!isISO(p.shootDate)){ toast('請填姓名和拍攝日期'); return; }
  dlg.close();
  try{
    if(id) await upd(id,p);
    else { await FB.fs.collection('photos').add({...p,source:'manual',closed:false,createdAt:Date.now(),updatedAt:Date.now(),by:W.name||''}); toast('已新增'); }
  }catch(e){ toast('儲存失敗'); }
}

/* ---------- import from the old board (JSON) ---------- */
async function importFile(file){
  try{
    const j=JSON.parse(await file.text()), list=Array.isArray(j)?j:(j.bookings||[]);
    if(!list.length){ toast('檔案裡沒有資料'); return; }
    let n=0, skip=0, b=FB.fs.batch(), ops=0;
    for(const x of list){
      const id=String(x.id||'').replace(/[^A-Za-z0-9_-]/g,'_').slice(0,190); if(!id||id[0]==='_') continue;
      if(PH.rows[id]){ skip++; continue; }
      const d={...x}; delete d.id; d.importedAt=Date.now();
      b.set(FB.fs.doc('photos/'+id),d); n++; ops++;
      if(ops>=400){ await b.commit(); b=FB.fs.batch(); ops=0; }
    }
    if(Array.isArray(j.holidays)&&j.holidays.length){ b.set(FB.fs.doc('photos/_holidays'),{dates:[...new Set([...PH.holidays,...j.holidays])].sort(),updatedAt:Date.now()}); ops++; }
    if(ops) await b.commit();
    toast(`已匯入 ${n} 筆`+(skip?`，${skip} 筆已存在略過`:''));
  }catch(e){ toast('匯入失敗：'+((e&&e.code==='permission-denied')?'沒有寫入權限':(e&&e.message)||'檔案格式不對')); }
}

/* ---------- events ---------- */
document.addEventListener('click',ev=>{
  const t=ev.target.closest('[data-phsync],[data-phnew],[data-phbr],[data-phpipe],[data-phedit],[data-phcancel],[data-phclose],[data-phdel],[data-phimport]'); if(!t) return;
  const d=t.dataset;
  if(d.phsync) sync(true);
  else if(d.phnew) openEdit('');
  else if(d.phbr!==undefined){ PH.branch=d.phbr; drawPhoto(); }
  else if(d.phpipe){ PH.pipe=PH.pipe===d.phpipe?'':d.phpipe; drawPhoto(); }
  else if(d.phedit) openEdit(d.phedit);
  else if(d.phcancel) $('#phDlg').close();
  else if(d.phclose){ const r=PH.rows[d.phclose]; $('#phDlg').close(); upd(d.phclose,{closed:!(r&&r.closed)}); }
  else if(d.phdel){ if(t.dataset.armed){ $('#phDlg').close(); FB.fs.doc('photos/'+d.phdel).delete().then(()=>toast('已刪除')).catch(()=>toast('刪除失敗')); } else { t.dataset.armed='1'; t.textContent='確定刪除？'; t.classList.add('danger'); } }
  else if(d.phimport){ const f=$('#phFile'); f.value=''; f.click(); }
});
document.addEventListener('change',ev=>{
  const t=ev.target;
  if(t.dataset&&t.dataset.phdone){ upd(t.dataset.id,{[t.dataset.phdone==='color'?'colorDone':'retouchDone']:t.checked}); }
  else if(t.dataset&&t.dataset.phstage){ upd(t.dataset.phstage,{outputStatus:t.value}); }
  else if(t.id==='phClosed'){ PH.closed=t.checked; drawPhoto(); }
  else if(t.id==='phFile'&&t.files&&t.files[0]) importFile(t.files[0]);
});
document.addEventListener('input',ev=>{ if(ev.target.id==='phQ'){ PH.q=ev.target.value; drawPhoto(); } });
document.addEventListener('submit',ev=>{ if(ev.target.id==='phForm'){ ev.preventDefault(); saveEdit(); } },true);
})();
