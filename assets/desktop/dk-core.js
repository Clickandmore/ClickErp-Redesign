/* برنامج Click للديسكتوب — الأساس (v1.91): الحالة والمكوّنات والأوامر المشتركة. الملفات: dk-data · dk-core · dk-chat · dk-time · dk-work · dk. */
const Q=new URLSearchParams(location.search),APP=Q.get("app")==="1",T0=Date.now();
const X=(n,c="")=>`<i data-lucide="${n}" class="${c}"></i>`,esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=n=>`<span class="num">${n}</span>`,clone=o=>JSON.parse(JSON.stringify(o));
const hm=n=>{n=Math.max(0,Math.round(n));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")},hms=s=>Math.floor(s/3600)+":"+String(Math.floor(s/60)%60).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
const NOW=()=>800+(Date.now()-T0)/60000,clock=()=>{const n=Math.floor(NOW());return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")};
/* في المساحات: نفس الشخص له حساب في كل شركة */
/* v1.98: المكالمات ميزة لبعدين (قرار 2026-12-01). الكود موجود ورا المفتاح: ?call=1 */
const FEAT={call:Q.get("call")==="1"};
const MULTI=!!window.DK_MULTI,OWN="خالد منصور";
const nm=k=>MULTI&&k===me()?OWN:(D.P[k]||[k])[0],fn=k=>nm(k).split(" ")[0],pst=k=>k===me()?[S.out||S.noin?"n":S.brk?"a":"g",S.noin?"لسه ماحضرتش":S.out?"انصرفت":S.brk?"في بريك":"حاضر"]:D.PS[k]||["n",""];
const av=(k,c="")=>k==="click"?`<span class="dk-av ${c} sys"><img src="../assets/desktop/mark-light.svg" alt=""></span>`:`<span class="dk-av ${c} c${MULTI&&k===me()?0:Object.keys(D.P).indexOf(k)%6}" data-p="${k}">${nm(k)[0]}</span>`;
const avs=k=>`<span class="dk-pr">${av(k,"sm")}<i class="${pst(k)[0]}"></i></span>`;
const KEY="dk.v6";let DB={};try{DB=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(_){}
const fresh=r=>{const R=D.R[r],I={};[...R.w,"hr"].forEach(w=>{if(D.W[w].r)I[w]=clone(D.W[w].r)});const CH=clone(D.CHT[R.ch]).filter(c=>c.k==="dm"?c.w!==R.me:c.k!=="private"||c.s==="hr"||R.w.includes(c.s)||r==="pos");{const g=CH.find(c=>c.id==="general");if(g&&r!=="pos"){g.m.unshift({w:R.mgr?R.me:g.m[0].w,t:"08:00",d:1,pin:1,b:"*قواعد الكلام*\n• أي شغل له تسليم يتحول لمهمة.\n• الرد في موضوع الرسالة.\n• الفويس أقل من دقيقة، والأطول اتكلموا وجهاً لوجه أو اكتبوه.\n• مفيش رسائل شغل بعد الدوام إلا مجدولة."});g.de="إعلانات الشركة. الإدارة تكتب، والكل يرد في موضوع";const i=CH.indexOf(g);CH.splice(i+1,0,{id:"chat0",k:"public",s:"co",n:"دردشة",de:"كلام عادي وتهاني واقتراحات",u:0,nt:"none",mb:g.mb,m:[{w:g.mb.find(k=>k!==R.me)||g.mb[0],t:"09:30",d:0,b:"صباح الفل على الكل"}]})}}CH.filter(c=>c.k==="private").forEach(c=>{if(!c.nt)c.nt="men"});if(r!=="pos"&&!CH.some(c=>c.s==="hr"))CH.push({id:"hrch",k:"public",s:"hr",n:"الموارد-البشرية",de:"أسئلة الحضور والإجازات",u:0,mb:CH[0].mb||[R.me],m:[]});let n=1;CH.forEach(c=>c.m.forEach(x=>x.i=n++));
 return{T:clone(D.T),I,CH,mi:n,ws:R.w.map(w=>({w,on:1})),home:R.home,run:R.run?{id:R.run,at:Date.now()-72*60000}:null,brk:0,out:0,seg:clone(D.DAYSEG[r]||D.DAYSEG.def),vip:[],dnd:"",foc:0,hid:0,snd:1,np:{},q:{on:0,f:"18:00",t:"08:00",d:[5]},note:"",inb:clone(D.INB),ho:clone(D.HO),ann:clone(D.HR.ann),tr:R.mgr?clone(D.HR.team):[],inm:542,noin:0,plc:"site",dr:{},sv:[],sch:[],col:{},dock:0,nt:{task:"app",chat:"app",mod:"site"},bar:1,rem:1,auto:1,wk:[["الأحد",29,478,455,""],["الاثنين",30,612,540,"عدّى نص الليل"]],rep:"",fix:0,ask12:0}};
/* المسار: من رابط المجلد (desktop/recruitment/) أو ?e= */
const ED=D.E[window.DK_EDITION]?window.DK_EDITION:D.E[Q.get("e")]?Q.get("e"):null;
const edOk=r=>D.R[r]&&(!ED||D.E[ED].roles.includes(r));
if(MULTI&&!Array.isArray(DB.ws))DB.ws=["acc","rec","dev"];
let ROLE=MULTI?[Q.get("role"),DB["r:m"],DB.ws[0]].find(r=>DB.ws.includes(r)):[Q.get("role"),DB["r:"+(ED||"")],ED&&D.E[ED].roles[0],"dev"].find(edOk),S;
const stOf=r=>{const k=MULTI?"m:"+r:r;if(!DB[k]){let s=fresh(r);if(MULTI){s=JSON.parse(JSON.stringify(s).split(D.P[D.R[r].me][0]).join(OWN));if(r!==DB.ws[0])s.run=null}DB[k]=s}return DB[k]};
const load=()=>{S=stOf(ROLE);if(S.run&&Date.now()-S.run.at>6*36e5)S.run.at=Date.now()-72*60000};load();
const save=()=>{DB["r:"+(MULTI?"m":ED||"")]=ROLE;try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(_){}};
const R=()=>D.R[ROLE],me=()=>R().me;
let V="",STAGE="app",MOD=null,TOAST=[],PAL=null,NET=1,PRES=0,SOLO=0,BARPOP=0,TAB={},SEL={},WT={},WF={},SETT="ws",TMT="day";
const EDN=()=>D.E[R().e];
const hasW=w=>(w==="hr"&&!R().kiosk)||S.ws.some(x=>x.w===w),task=id=>hasW("tasks")?S.T.find(t=>t.id===id):null;
const item=id=>{for(const w in S.I){const r=S.I[w].find(x=>x.id===id);if(r)return Object.assign(r,{w})}return null};
const rec=id=>task(id)||item(id),wOf=id=>{const t=task(id);if(t)return"tasks";const r=item(id);return r?r.w:null};
const GEN={"GEN-0001":"اجتماع داخلي","GEN-0002":"إيميلات ومكالمات","GEN-0003":"دعم عام"};
const runName=()=>S.run?(GEN[S.run.id]||(rec(S.run.id)||{}).t||S.run.id):"";
const sec=()=>S.run?Math.max(0,Math.floor((Date.now()-S.run.at)/1000)):0;
const chip=id=>{const t=rec(id);if(!t)return"";return `<button class="dk-chip" data-a="rec|${id}"><span class="dk-ty ${t.ty||""}">${id}</span><span>${esc(t.t)}${t.ty?"":" · "+esc(t.c)}</span><em class="st ${t.ty?t.st:"t-"+t.tone}">${t.ty?D.ST[t.st]:t.st}</em></button>`};
const btn=(c,i,t,a,x="")=>`<button type="button" class="btn btn-${c} dk-b" data-a="${a}" ${x}>${i?X(i):""}${t}</button>`;
const ic=(i,t,a,c="")=>`<button type="button" class="dk-ic ${c}" data-a="${a}" title="${t}" aria-label="${t}">${X(i)}</button>`;
const sw=(on,a)=>`<button type="button" class="sw ${on?"on":""}" data-a="${a}" role="switch" aria-checked="${!!on}"></button>`;
const row=(t,s,c)=>`<div class="dk-row"><div><b>${t}</b>${s?`<small>${s}</small>`:""}</div>${c}</div>`;
const empty=(i,t,s)=>`<div class="dk-empty">${X(i)}<b>${t}</b>${s?`<span>${s}</span>`:""}</div>`;
const pick=L=>`<div class="dk-pick">${L.join("")}</div>`;
const opt=(k,v,L)=>`<select data-c="${k}" aria-label="${k}">${L.map(o=>`<option value="${o[0]}" ${String(v)===String(o[0])?"selected":""}>${o[1]}</option>`).join("")}</select>`;
const say=(t,n,a)=>{const o={t,n,a};TOAST.push(o);if(TOAST.length>3)TOAST.shift();setTimeout(()=>{const i=TOAST.indexOf(o);if(i>-1){TOAST.splice(i,1);const e=document.querySelector(".dk-ts");if(e){e.outerHTML=toasts();icons()}}},n?7000:3600)};
const icons=()=>{if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}})};
/* المؤقت: واحد شغال، وكل توقف بيتحول لفترة في شريط اليوم */
const addSeg=(id,t,a,b,k)=>{if(b-a>=1)S.seg.push([id,t,a,b,k])};
const stop=()=>{if(!S.run)return;const b=NOW(),a=b-(Date.now()-S.run.at)/60000,t=rec(S.run.id);if(t)t.m=(t.m||0)+(b-a);addSeg(S.run.id,runName(),a,b,GEN[S.run.id]?"n":"g");S.run=null};
const run=id=>{stop();if(MULTI&&DB.one!==0)DB.ws.filter(r=>r!==ROLE).forEach(r=>inWs(r,()=>{if(S.run){const n=S.run.id;stop();say("مؤقت "+n+" في «"+wsN(r)+"» وقف")}}));if(S.brk)endBrk();S.out=0;const t=task(id);S.run={id,at:Date.now()};if(t){t.nw=0;if(t.b==="inbox")t.b="today";if((t.st==="new"||t.st==="on_hold")&&t.ex===me()){t.st="in_progress";t.hold=""}}};
const endBrk=()=>{addSeg("","بريك",S.brkAt||NOW(),NOW(),"b");S.brk=0};
const goV=v=>{V=v;STAGE="app"};
const openS=(w,p)=>{if(!hasW(w))w=S.ws[0].w;goV("w:"+w);TAB[w]=TAB[w]||[];if(!TAB[w].includes(p))TAB[w].push(p);if(TAB[w].length>5)TAB[w].shift();TAB[w+"On"]=p};
const A={},F={},MODS={},EV={},HOOKS=[];
