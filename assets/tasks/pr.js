/* ClickERP — مركز المهام ← الاختبار ← «مراجعة الجديد بالقديم» (v1.89) «جديد».
   الفكرة: الجهاز بيقارن الأول، والبني آدم بيشوف اللي الجهاز ماقدرش يحكم فيه بس. وكل اعتماد مربوط ببصمة النقطة:
   طول ما البصمة زي ما هي الاعتماد ساري، ولو اتغيّرت النقطة دي لوحدها بترجع.
   البيانات: design/tools/parity.py ← assets/tasks/pr-data.local.js (محلي، مش بيترفع). من غيره بتظهر عينة توضيحية. */
(window.CERP_EXT=window.CERP_EXT||[]).push(()=>{
if(window.CERP_PAGE!=="tcReview")return;
const {X,HEAD,B}=window.CXH;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NEW=`<span class="tag a hm-new">جديد</span>`;
const num=n=>`<span class="num">${n}</span>`;

/* ---------- البيانات ---------- */
const DEMO=!window.PR_DATA;
const SAMPLE=()=>{const R=(id,t,a,m,u,c)=>({id,f:id,t,a,m,u,tpl:"",dir:m,lab:{delivery_note:"ملاحظات التسليم",guarantee_end:"نهاية الضمان",guarantee_days:"أيام الضمان",receipt_date:"تاريخ الاستلام"},c:{fields:["f1","ok",12,[],[]],actions:["a1","ok",5,[],[]],perms:["p1","ok",3,[],[]],logic:["l1","ok",0,["Demo@"+a]],look:["k1","eye",0,[]],...c}});
 return{meta:{ref:"عينة",sha:"demo",at:"2026-12-01",mods:[["recruitment","الاستقدام"],["finance","المالية"],["housing","الإيواء"],["crm","العملاء"]]},orphans:[{id:"demo.old.packages",t:"باقات العملاء",a:"القائمة",m:"crm",c:["Demo@index"],h:"o1"}],rows:[
 R("demo.contract.create","إضافة عقد","إضافة","recruitment","demo/contracts/create",{fields:["f2","miss",18,["delivery_note","guarantee_end"],[["guarantee_days","demo.contract.edit"]]]}),
 R("demo.contract.index","العقود","القائمة","recruitment","demo/contracts",{actions:["a2","moved",9,[],[["demo.contract.archive","demo.contract.archive"]]]}),
 R("demo.contract.show","تفاصيل العقد","تفاصيل","recruitment","demo/contracts/1",{}),
 R("demo.bond.create","سند قبض جديد","إضافة","finance","demo/bonds/create",{logic:["l9","branch",2,["BondController@create"]]}),
 R("demo.bond.index","سندات القبض","القائمة","finance","demo/bonds",{}),
 R("demo.report.income","قائمة الدخل","result","finance","demo/income",{}),
 R("demo.shelter.create","إضافة عقد إيواء","إضافة","housing","demo/shelter/create",{fields:["f3","miss",14,["receipt_date"],[]]}),
 R("demo.shelter.index","الإيواء","القائمة","housing","demo/shelter",{}),
 R("demo.client.edit","تعديل عميل","تعديل","crm","demo/clients/1/edit",{perms:["p2","moved",4,[],[["CLIENT_EDIT",""]]]})]}};
const D=DEMO?SAMPLE():window.PR_DATA,ROWS=D.rows;
D.orphans.forEach(o=>ROWS.push({id:o.id,f:o.f||o.id,t:o.t||o.id.split(".").slice(-2).join(" / "),a:o.a,m:o.m,dir:o.dir||"",u:"",tpl:"",orph:1,c:{exist:[o.h,"miss",0,[],[],o.c]}}));
const BY=Object.fromEntries(ROWS.map(r=>[r.id,r])),MODS=D.meta.mods.filter(m=>ROWS.some(r=>r.m===m[0])),MN=Object.fromEntries(MODS);
const CK={fields:["الحقول","text-cursor-input"],actions:["الأزرار والحفظ","mouse-pointer-click"],perms:["الصلاحيات","key-round"],logic:["المنطق","git-compare"],look:["تجربة سريعة","eye"],exist:["مالهاش نسخة جديدة","file-question"]};
const CKS=["fields","actions","perms","logic","look"];
const FORM=r=>/^(إضافة|تعديل|النموذج)$/.test(r.a)||/create|edit|form/.test(r.id.split(".").pop());
const REP=r=>/result|report|تقرير/.test(r.a+r.id);

/* ---------- الحفظ ---------- */
const KEY=DEMO?"pr.demo2":"pr.v1";let DB={v:{},sign:{},who:{},me:"",base:""};
try{Object.assign(DB,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(_){}
if(DEMO&&!Object.keys(DB.v).length){DB.v={"demo.contract.show":{look:{r:"pass",h:"k1",by:"آية",at:"2026-11-28"}},"demo.bond.index":{look:{r:"pass",h:"k0",by:"حسين",at:"2026-11-27"}},"demo.report.income":{look:{r:"fail",h:"k1",by:"آية",at:"2026-11-29",n:"إجمالي الفترة مختلف عن القديم",card:"cdemo"}}};DB.me="مختبِر تجريبي";DB.cards=[{id:"cdemo",no:"BUG-0152",m:"finance",title:"[التصميم الجديد] قائمة الدخل — تجربة سريعة",type:"BUG",pr:"high",dev:"أحمد سمير",items:[{id:"demo.report.income",ks:["look"],n:"إجمالي الفترة مختلف عن القديم"}],img:[],st:"fixed",by:"آية",at:"2026-11-29",sha:"demo"}]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB));return true}catch(_){flash("مساحة المتصفح خلصت — صدّر الاعتمادات وشيل صور من الكروت");return false}};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};

/* ---------- الحالة ---------- */
let TP={};
const calcTpl=()=>{TP={};ROWS.forEach(r=>{if(!r.tpl)return;const t=TP[r.tpl]=TP[r.tpl]||{n:0,ok:0,bad:0};t.n++;const v=(DB.v[r.id]||{}).look;if(v&&v.h===r.c.look[0]){v.r==="fail"?t.bad++:v.r!=="block"&&t.ok++}})};
const inherits=r=>r.tpl&&(!FORM(r)||(r.c.fields[1]==="ok"&&r.c.fields[2]<=3));
const CARD=id=>(DB.cards||[]).find(c=>c.id===id);
/* recheck: كارت المشكلة اتصلّح عند المطوّر، والنقطة رجعت للمختبِر */
const st=(r,k)=>{const c=r.c[k],v=(DB.v[r.id]||{})[k];
 if(v){if(v.r==="fail"){const cd=CARD(v.card);if(cd&&cd.st==="fixed")return"recheck"}return v.h===c[0]?v.r:"stale"}
 if(c[1]==="ok")return"auto";
 if(k==="look"&&inherits(r)){const t=TP[r.tpl];if(t&&t.ok>=2&&!t.bad)return"tpl"}
 return"todo"};
const OPEN=s=>s==="todo"||s==="stale"||s==="recheck",DONE=s=>s==="pass"||s==="accept"||s==="auto"||s==="tpl";
const LBL={recheck:["اتصلّحت — جرّب تاني","wrench","a"],todo:["لسه","circle","w"],stale:["اتغيّر بعد المراجعة","rotate-ccw","a"],fail:["مشكلة","x","r"],block:["مش متاح","ban","a"],pass:["نجح","check","g"],accept:["مقبول بقرار","badge-check","g"],auto:["الفحص الآلي","cpu","n"],tpl:["عينة القالب نجحت","copy-check","n"]};
const W={fields:40,perms:30,actions:25,logic:20,exist:18,look:1};
const weight=(r,k)=>{const c=r.c[k],s=st(r,k);let w=W[k]+(c[1]==="miss"?30:0)+(/finance|recruitment|rental/.test(r.m)?6:0)+Math.min(8,(c[3]||[]).length);if(s==="recheck")w+=200;if(s==="stale")w+=100;return w};
let Q=[],Fm="",Fk="",Fs="",Fmine=false,tab="q",cur=null,lq="",lst="",hist=[],C=null,PEEK=null,sess={n:0,t:Date.now()};
/* الطابور بالشاشة: كل نقطها المفتوحة في كارت واحد */
const build=()=>{calcTpl();Q=[];const seen={};
 ROWS.forEach(r=>{if(Fm&&r.m!==Fm)return;if(Fmine&&DB.who[r.m]!==DB.me)return;let ks=[],w=0;
  Object.keys(r.c).forEach(k=>{if(Fk&&k!==Fk)return;const s=st(r,k);if(Fs?s!==Fs:!OPEN(s))return;
   if(k==="look"&&s==="todo"&&inherits(r)&&!(TP[r.tpl]||{}).bad){const n=((TP[r.tpl]||{}).ok||0)+(seen[r.tpl]||0);if(n>=2)return;seen[r.tpl]=(seen[r.tpl]||0)+1}
   ks.push(k);w=Math.max(w,weight(r,k))});
  if(ks.length)Q.push({id:r.id,ks,w})});
 Q.sort((a,b)=>b.w-a.w||(a.id<b.id?-1:1))};
const idx=()=>Q.findIndex(q=>q.id===cur);
const pick=()=>{if(PEEK&&PEEK===cur)return;PEEK=null;if(idx()<0)cur=Q[0]?Q[0].id:null};
const tally=rs=>{const o={all:0};Object.keys(LBL).forEach(k=>o[k]=0);rs.forEach(r=>Object.keys(r.c).forEach(k=>{o.all++;o[st(r,k)]++}));return o};
const nm=(r,x)=>(r.lab||{})[x]||"";

/* ---------- خطوات التجربة ---------- */
const steps=(r,k)=>{
 if(k==="exist")return["دور على وظيفتها في الجديد: موجودة في مكان تاني أو مالهاش لازمة = تمام، ناقصة = مشكلة"];
 if(k==="logic")return FORM(r)?["احفظ سجل بالجديد، وافتحه بالقديم: القيم والحالة والقيد المحاسبي زي بعض"]:["نفس الفلتر في التصميمين: العدد والإجمالي وأول سجل وآخر سجل زي بعض"];
 if(k==="perms")return["بحساب ماعندوش الصلاحية: الزرار مايظهرش والرابط يترفض"];
 if(k==="look")return FORM(r)?["احفظ سجل بالجديد وافتحه من القديم: القيم زي بعض","احفظ والفورم فاضي: رسائل الخطأ تظهر","بص على الموبايل والإنجليزي"]:REP(r)?["نفس الفترة في التصميمين: الإجمالي واحد","التصدير والطباعة شغالين","بص على الموبايل والإنجليزي"]:["نفس عدد السجلات والترتيب زي القديم","جرّب فلتر وبحث وصفحة تانية","بص على الموبايل والإنجليزي"];
 return["الحاجة دي موجودة وشغالة في الشاشة الجديدة"]};
const decOf=(id,k)=>(DB.d||{})[id+"|"+k]||{};
const missOf=(r,k)=>/^(fields|actions|perms)$/.test(k)?(r.c[k][3]||[]):[];
const leftOf=(r,k)=>missOf(r,k).filter(x=>!decOf(r.id,k)[x]);
const tokList=(r,k)=>{const c=r.c[k],dec=decOf(r.id,k);
 return`<ul class="pty-tok">${missOf(r,k).length>1?`<li class="bulk"><span>الكل:</span><span class="pty-dec">${[["bug","ناقص"],["drop","اتشال قصداً"],["ren","باسم تاني"]].map(d=>`<button data-pr-bulk="${d[0]}" data-k="${k}">${d[1]}</button>`).join("")}</span></li>`:""}${missOf(r,k).map(x=>`<li class="miss"><div><b>${esc(nm(r,x)||x)}</b>${nm(r,x)?`<code>${esc(x)}</code>`:""}</div><span class="pty-dec">${[["bug","ناقص"],["drop","اتشال قصداً"],["ren","باسم تاني"]].map(d=>`<button data-pr-dec="${esc(x)}" data-k="${k}" data-d="${d[0]}" aria-pressed="${dec[x]===d[0]}" class="${dec[x]===d[0]?"on "+d[0]:""}">${d[1]}</button>`).join("")}</span></li>`).join("")}${(c[4]||[]).length?`<li class="mv"><details><summary>${num(c[4].length)} مكانهم أو طريقتهم اتغيّرت</summary>${c[4].map(x=>`<p><b>${esc(nm(r,x[0])||x[0])}</b> <small>${x[1]==="!"?"متحكم الشاشة مابيذكرهوش: غالباً عرض بس":x[1]==="~"?"غالباً باسم متركّب":x[1]?`موجود في <code>${esc(x[1])}</code>`:"بتتفحص على المسار"}</small></p>`).join("")}</details></li>`:""}</ul>`};
const why=(r,k)=>{const c=r.c[k];
 if(k==="exist")return`لسه بيفتحها <code>${esc((c[5]||[]).join("، "))}</code> ومالهاش نسخة جديدة جنبها`;
 if(k==="logic")return c[1]==="branch"?`فيها كود خاص بالجديد في ${num(c[2])} مكان، فالنتيجة ممكن تختلف`:"الفحص ماعرفش مين بيعرضها";
 if(k==="look"){const t=r.tpl&&inherits(r)?TP[r.tpl]:null;return t?`عينة من ${num(t.n)} شاشة على نفس القالب: عينتين ينجحوا والباقي يتقفل`:""}
 return c[1]==="miss"?`${num(missOf(r,k).length)} من ${num(c[2])} محتمل ناقصين`:"مفيش ناقص صريح، بس فيه حاجات اتنقلت"};

const ico=()=>{try{lucide.createIcons({attrs:{"stroke-width":1.8}})}catch(_){}};
const flash=(t,undo)=>{document.querySelectorAll(".pty-toast").forEach(e=>e.remove());document.body.insertAdjacentHTML("beforeend",`<div class="pty-toast" role="status"><span>${t}</span>${undo?`<button data-pr-undo>تراجع <kbd>Z</kbd></button>`:""}</div>`);clearTimeout(flash.t);flash.t=setTimeout(()=>document.querySelectorAll(".pty-toast").forEach(e=>e.remove()),5000)};
const urlOf=r=>DB.base&&r.u?DB.base.replace(/\/+$/,"")+"/"+r.u.replace(/\{\w+\??\}/g,"1"):"";

/* ---------- كارت الشاشة ---------- */
const point=(r,k,solo)=>{const s=st(r,k),v=(DB.v[r.id]||{})[k],cd=v&&CARD(v.card),l=LBL[s],y=why(r,k);
 return`<section class="pty-pt ${l[2]}"><header>${X(CK[k][1])}<b>${CK[k][0]}</b>${y?`<span>${y}</span>`:""}${s!=="todo"?`<em class="${l[2]}">${l[0]}</em>`:""}${solo?"":`<span class="pty-mini"><button class="g" data-pr-ok="${k}" aria-label="${CK[k][0]} تمام" title="النقطة دي تمام">${X("check")}</button><button class="r" data-pr-bug="${k}" aria-label="مشكلة في ${CK[k][0]}" title="مشكلة في النقطة دي">${X("x")}</button></span>`}</header>
 ${s==="stale"?`<p class="pty-hint">${v.r==="fail"?`كانت مشكلة: «${esc(v.n)}» والكود اتغيّر بعدها`:`اعتمدها ${esc(v.by||"—")} يوم ${num(v.at)} واتغيّرت بعدها`}</p>`:""}
 ${s==="recheck"?`<p class="pty-hint">«${esc(v.n)}» — ${esc(cd.no||"الكارت")} اتصلّح عند ${esc(cd.dev||"المطوّر")}</p>`:""}
 ${v&&!OPEN(s)?`<p class="pty-hint">${esc(v.by||"—")} · ${num(v.at)}${v.n?" · "+esc(v.n):""}${cd?` · <button class="pty-lk" data-pr-card="${cd.id}">${esc(cd.no||"كارت مستني الإرسال")}</button>`:""}</p>`:""}
 ${OPEN(s)||v?(/fields|actions|perms/.test(k)?tokList(r,k):`<ul class="pty-steps">${steps(r,k).map(x=>`<li>${x}</li>`).join("")}</ul>`):""}</section>`};
const card=()=>{if(!cur)return`<div class="card pty-empty">${X("party-popper")}<h3>${Fm||Fk||Fs||Fmine?"مفيش حاجة مستنياك بالفلتر ده":"كل الشاشات اتراجعت"}</h3><p>أي نقطة تتغيّر في الكود هترجع هنا لوحدها.</p>${Fm||Fk||Fs||Fmine?B("ghost","x","شيل الفلاتر","data-pr-clear"):""}</div>`;
 const r=BY[cur],i=idx(),q=Q[i],ks=q?q.ks:Object.keys(r.c),rest=Object.keys(r.c).filter(k=>!ks.includes(k)),left=ks.reduce((n,k)=>n+leftOf(r,k).length,0),bugs=ks.reduce((n,k)=>n+missOf(r,k).filter(x=>decOf(r.id,k)[x]==="bug").length,0);
 return`<div class="card pty-card"><div class="pty-ch"><div><small>${esc(MN[r.m]||r.m)} · ${esc(r.a)}</small><h2>${esc(r.t)}</h2></div><div class="pty-nav">${r.u?`<button class="btn btn-ghost" data-pr-open>${X("external-link")}افتح الشاشة <kbd>O</kbd></button>`:""}<button class="icon-btn" data-pr-go="-1" aria-label="السابقة">${X("chevron-right")}</button><button class="icon-btn" data-pr-go="1" aria-label="التالية">${X("chevron-left")}</button></div></div>
 ${ks.map(k=>point(r,k,ks.length===1)).join("")}
 <details class="pty-more"><summary>${rest.length?`${num(rest.length)} نقطة متقفلة: ${rest.map(k=>`${CK[k][0]} (${LBL[st(r,k)][0]})`).join("، ")}`:"تفاصيل للمطوّر"}</summary><p><code>${esc(r.f)}</code>${r.u?`<code>${esc(r.u)}</code>`:""}</p>${rest.length?`<div>${rest.map(k=>`<button class="btn btn-ghost sm" data-pr-re="${k}">${X("rotate-ccw")}افتح ${CK[k][0]}</button>`).join("")}</div>`:""}</details>
 <div class="pty-btns">${left?`<button class="pty-b n" data-pr-need>${X("list-checks")}<span>فاضل ${num(left)} من غير قرار</span><kbd>1</kbd></button>`:bugs?`<button class="pty-b r" data-pr-bug="">${X("ticket-plus")}<span>اعمل كارت بالـ${num(bugs)} ناقص</span><kbd>1</kbd></button>`:`<button class="pty-b g" data-pr-allgood>${X("check")}<span>${ks.length>1?"الشاشة كلها تمام":"تمام"}</span><kbd>1</kbd></button>`}<button class="pty-b r" data-pr-bug="">${X("ticket-plus")}<span>مشكلة + كارت</span><kbd>2</kbd></button><button class="pty-b a" data-pr-skip>${X("skip-forward")}<span>بعدين</span><kbd>3</kbd></button></div></div>`};
const side=()=>{const i=Math.max(0,idx()),from=Math.max(0,i-2);return`<aside class="pty-side card"><div class="pty-sh"><b>${esc(Fm?MN[Fm]:"الطابور")}</b><span>${num(Q.length)} شاشة</span></div>${Q.slice(from,from+10).map(q=>{const r=BY[q.id],m=q.ks.reduce((n,k)=>n+missOf(r,k).length,0),s=q.ks.map(k=>st(r,k));return`<button data-pr-sel="${esc(q.id)}" class="${cur===q.id?"on":""}"><b>${esc(r.t)}</b><small>${Fm?"":esc(MN[r.m]||"")+" · "}${q.ks.map(k=>CK[k][0]).join("، ")}</small>${s.includes("recheck")?`<em class="a">جرّب تاني</em>`:s.includes("stale")?`<em class="a">اتغيّر</em>`:m?`<em class="r num">${m}</em>`:""}</button>`}).join("")||`<p class="pty-no">فاضي</p>`}</aside>`};
const sel=(k,v,opts,l)=>`<select data-pr-f="${k}" aria-label="${l||k}">${opts.map(o=>`<option value="${esc(o[0])}"${o[0]===v?" selected":""}>${esc(o[1])}</option>`).join("")}</select>`;
const vQ=()=>`<div class="pty-fl">${sel("m",Fm,[["","كل الموديولات"],...MODS],"الموديول")}${sel("k",Fk,[["","كل النقط"],...Object.entries(CK).map(([a,b])=>[a,b[0]])],"النقطة")}${sel("s",Fs,[["","المفتوح"],["recheck","جرّب تاني"],["stale","اتغيّر"],["fail","مشاكل"],["block","مؤجّل"]],"الحالة")}<label class="pty-mine"><input type="checkbox" data-pr-mine ${Fmine?"checked":""}> المسندة ليا</label><label class="pty-mine"><input type="checkbox" data-pr-auto ${DB.auto?"checked":""}> افتح الشاشة التالية لوحدها</label></div><div class="pty-lay">${card()}${side()}</div>`;

/* ---------- الموديولات ---------- */
const vM=()=>`<div class="card flush pty-mx"><div class="tw"><table><thead><tr><th>الموديول</th><th>الشاشات</th>${CKS.map(k=>`<th>${CK[k][0]}</th>`).join("")}<th>المختبِر</th><th>الاعتماد النهائي</th></tr></thead><tbody>${MODS.map(([m,n])=>{const rs=ROWS.filter(r=>r.m===m),t=tally(rs),opn=t.todo+t.stale+t.fail+t.block+t.recheck,sg=DB.sign[m];
 return`<tr><td><button class="pty-lk" data-pr-mod="${m}"><b>${esc(n)}</b></button><div class="pty-bar" title="${t.all-opn} من ${t.all}"><i style="width:${Math.round((t.all-opn)/t.all*100)}%"></i></div></td><td class="num">${rs.length}</td>${CKS.map(k=>{const o={d:0,w:0,r:0,a:0};rs.forEach(r=>{if(!r.c[k])return;const s=st(r,k);DONE(s)?o.d++:s==="fail"?o.r++:s==="stale"||s==="recheck"?o.a++:o.w++});return`<td><button class="pty-cell" data-pr-cell="${m}|${k}">${o.r?`<em class="r num" title="مشاكل">${o.r}</em>`:""}${o.a?`<em class="a num" title="اتغيّر">${o.a}</em>`:""}${o.w?`<em class="w num" title="لسه">${o.w}</em>`:""}${!o.r&&!o.a&&!o.w?`<span class="ok">${X("check")}</span>`:""}</button></td>`}).join("")}<td><input class="pty-who" data-pr-who="${m}" value="${esc(DB.who[m]||"")}" placeholder="اسم" aria-label="مختبِر ${esc(n)}"></td><td>${sg&&!opn?`<span class="tag g">${X("badge-check")}${esc(sg.by)} · ${num(sg.at)}</span>`:sg?`<span class="tag a">الاعتماد اتوقف: ${num(opn)} نقطة مفتوحة</span>`:opn?`<small class="pty-mut">فاضل ${num(opn)} نقطة</small>`:B("primary","badge-check","اعتمد الموديول",`data-pr-sign="${m}"`)}</td></tr>`}).join("")}</tbody></table></div></div>`;

/* ---------- كل الشاشات ---------- */
const vL=()=>{const L=ROWS.filter(r=>(!lq||(r.t+" "+r.id+" "+r.u).toLowerCase().includes(lq.toLowerCase()))&&(!Fm||r.m===Fm)&&(!lst||Object.keys(r.c).some(k=>st(r,k)===lst)));
 return`<div class="pty-fl"><div class="inp">${X("search")}<input data-pr-lq value="${esc(lq)}" placeholder="اسم الشاشة أو الرابط أو الملف"></div>${sel("m",Fm,[["","كل الموديولات"],...MODS])}${sel("lst",lst,[["","كل الحالات"],...Object.entries(LBL).map(([a,b])=>[a,b[0]])])}<span class="pty-mut">${num(L.length)} شاشة</span></div><div class="card flush pty-mx"><div class="tw"><table><thead><tr><th>الشاشة</th><th>الموديول</th>${CKS.map(k=>`<th>${CK[k][0]}</th>`).join("")}</tr></thead><tbody>${L.slice(0,80).map(r=>`<tr><td><b>${esc(r.t)}</b><br><code class="pty-path">${esc(r.u||r.id)}</code></td><td>${esc(MN[r.m]||"")}</td>${r.orph?`<td colspan="5"><button class="pty-ck ${LBL[st(r,"exist")][2]}" data-pr-sel="${esc(r.id)}">${X(LBL[st(r,"exist")][1])}<span>${CK.exist[0]}</span></button></td>`:CKS.map(k=>{const l=LBL[st(r,k)];return`<td><button class="pty-dot ${l[2]}" data-pr-sel="${esc(r.id)}" title="${l[0]}" aria-label="${CK[k][0]}: ${l[0]}">${X(l[1])}</button></td>`}).join("")}</tr>`).join("")||`<tr><td colspan="7" class="pty-no">مفيش شاشات بالفلتر ده</td></tr>`}</tbody></table></div>${L.length>80?`<p class="pty-no">ظاهر أول ${num(80)}. ضيّق البحث عشان تشوف الباقي.</p>`:""}</div>`};

/* ---------- الكروت ---------- */
const COLS=[["draft","مستني الإرسال","inbox"],["open","عند المطوّر","code"],["fixed","جرّب تاني","wrench"],["closed","اتقفل","check-circle-2"]];
const PR={urgent:"طارئ",high:"مهم",medium:"متوسط",low:"منخفض"},TY={BUG:"خطأ",UPD:"تحديث",DATA:"مشكلة بيانات"};
const prOf=(r,ks)=>ks.some(k=>k==="perms"||k==="logic"||(k==="fields"&&missOf(r,k).length))?"high":"medium";
const itemsOf=c=>c.items.filter(i=>BY[i.id]);
const desc=c=>itemsOf(c).map((i,n)=>{const r=BY[i.id];return`${c.items.length>1?(n+1)+") ":""}${r.t} — ${i.ks.map(k=>CK[k][0]).join("، ")}\n${i.n}\nالشاشة: ${urlOf(r)||r.u||"—"}\nالملف: ${r.f.replace(".blade.php",r.orph?".blade.php":".v2.blade.php")}`}).join("\n\n");
const tests=c=>[...new Set(itemsOf(c).flatMap(i=>i.t||i.ks.flatMap(k=>{const r=BY[i.id],b=missOf(r,k).filter(x=>decOf(r.id,k)[x]==="bug");return b.length?b.map(x=>`${r.t}: «${nm(r,x)||x}» موجود وشغال`):steps(r,k).map(x=>r.t+": "+x)})))].slice(0,30);
const cardTxt=c=>`${c.title}\nالنوع: ${TY[c.type]} · الأولوية: ${PR[c.pr]} · المطوّر: ${c.dev||"—"} · المختبِر: ${c.by}\n\n${desc(c)}\n\nحالات الاختبار:\n${tests(c).map(x=>"- "+x).join("\n")}\n\nكود المقارنة: ${c.sha}`;
const bugsOf=()=>(DB.cards||[]).filter(c=>c.st!=="closed");
const vX=()=>{const A=DB.cards||[],dr=A.filter(c=>c.st==="draft");if(!A.length)return`<div class="card pty-empty">${X("ticket")}<h3>مفيش كروت لسه</h3><p>دوس <kbd>2</kbd> على أي شاشة، والكارت يتعمل بالرابط والملف وحالات الاختبار.</p></div>`;
 return`${dr.length&&!DEMO?`<div class="pty-demo">${X("info")}<span>${num(dr.length)} كارت محفوظين عندك ولسه ما وصلوش مركز المهام.</span>${B("ghost","download","صدّرهم","data-pr-exp")}</div>`:""}<div class="pty-bd">${COLS.map(([k,n,i])=>{const L=A.filter(c=>c.st===k);return`<div class="pty-col"><h3>${X(i)}${n}<em class="num">${L.length}</em></h3>${L.map(c=>`<article class="card" id="c-${c.id}"><div class="pty-ct"><span class="tag ${c.type==="BUG"?"r":"n"}">${esc(c.no||TY[c.type])}</span><span class="tag ${c.pr==="high"||c.pr==="urgent"?"a":"n"}">${PR[c.pr]}</span></div><b>${esc(c.title)}</b><small>${esc(MN[c.m])} · ${esc(c.dev||"من غير مطوّر")} · ${num(c.items.length)} شاشة${c.img&&c.img.length?` · ${num(c.img.length)} صورة`:""}</small>
 ${c.img&&c.img.length?`<div class="pty-im">${c.img.map(x=>`<img src="${x}" alt="">`).join("")}</div>`:""}<div class="pty-ca">${k==="draft"?(DEMO?B("primary","send","ابعت",`data-pr-mv="${c.id}|open"`):`<input data-pr-no="${c.id}" dir="ltr" placeholder="BUG-0000" aria-label="رقم الكارت">${B("ghost","check","اتبعت",`data-pr-sent="${c.id}"`)}`):k==="open"?B("ghost","wrench","اتصلّح",`data-pr-mv="${c.id}|fixed"`):k==="fixed"?B("primary","play","جرّب",`data-pr-try="${c.id}"`):""}<button class="icon-btn" data-pr-copy="${c.id}" aria-label="نسخ" title="نسخ">${X("copy")}</button>${k==="draft"?`<button class="icon-btn" data-pr-edit="${c.id}" aria-label="تعديل" title="تعديل">${X("pencil")}</button>`:""}</div></article>`).join("")||`<p class="pty-no">—</p>`}</div>`}).join("")}</div>`};
/* نافذة الكارت: بتتملى لوحدها، والمختبِر بيكتب جملة ويكمّل */
const autoTitle=(r,ks)=>`[التصميم الجديد] ${r.t} — ${ks.map(k=>CK[k][0]).join("، ")||"مشكلة"}`.slice(0,250);
const autoNote=(r,ks)=>ks.map(k=>{const b=missOf(r,k).filter(x=>decOf(r.id,k)[x]==="bug");return b.length?`${CK[k][0]} ناقصة: ${b.map(x=>nm(r,x)?`${nm(r,x)} (${x})`:x).join("، ")}`:""}).filter(Boolean).join("\n");
const openC=(k,edit)=>{if(edit){const c=CARD(edit),i=c.items[c.items.length-1];C={...JSON.parse(JSON.stringify(c)),edit,sid:i.id,ks:i.ks,n:i.n,to:""}}
 else{const r=BY[cur],q=Q[idx()],all=q?q.ks:Object.keys(r.c);let ks=k?[k]:all.filter(x=>missOf(r,x).some(t=>decOf(r.id,x)[t]==="bug"));if(!ks.length)ks=[all.includes("look")?"look":all[0]];
  const back=ks.map(x=>CARD(((DB.v[r.id]||{})[x]||{}).card)).find(c=>c&&c.st==="fixed"),same=back||bugsOf().find(c=>c.st==="draft"&&c.items.some(i=>i.id===r.id));
  C={sid:r.id,m:r.m,ks,n:autoNote(r,ks),type:"BUG",pr:prOf(r,ks),dev:(DB.dev||{})[r.m]||"",title:autoTitle(r,ks),img:[],to:same?same.id:""}}
 drawC()};
const drawC=()=>{document.querySelectorAll("[data-pr-c]").forEach(e=>e.remove());if(!C)return;const r=BY[C.sid],near=(DB.cards||[]).filter(c=>c.m===C.m&&c.id!==C.edit&&(c.st==="draft"||(DEMO&&c.st==="open")||(c.st==="fixed"&&c.id===C.to)));
 const t=tests({items:[{id:C.sid,ks:C.ks,n:C.n}]});
 document.body.insertAdjacentHTML("beforeend",`<div class="drawer-ov" data-pr-c><div class="drawer pty-dr" role="dialog" aria-modal="true" aria-label="كارت مشكلة"><div class="modal-h"><div><h3>${C.edit?"تعديل الكارت":"كارت مشكلة"}</h3><small class="pty-mut">${esc(r.t)} · ${esc(MN[C.m])}</small></div><button class="icon-btn" data-pr-cx aria-label="إغلاق">${X("x")}</button></div><div class="pty-db">
 ${C.edit?"":`<div class="pty-chips" role="group" aria-label="المشكلة في">${Object.keys(r.c).map(k=>`<button data-pr-ck="${k}" aria-pressed="${C.ks.includes(k)}" class="${C.ks.includes(k)?"on":""}">${CK[k][0]}</button>`).join("")}</div>`}
 <label>إيه اللي حصل؟<textarea data-pr-n rows="4" placeholder="جملة واحدة كفاية. الصق صورة بـ Ctrl+V">${esc(C.n)}</textarea></label>
 <div class="pty-im">${C.img.map((x,i)=>`<span><img src="${x}" alt="صورة ${i+1}"><button data-pr-ix="${i}" aria-label="شيل الصورة">${X("x")}</button></span>`).join("")}<button class="pty-add" data-pr-img>${X("image-plus")}صورة</button></div>
 ${near.length?`<label>الكارت<select data-pr-to><option value="">كارت جديد</option>${near.map(c=>`<option value="${c.id}"${C.to===c.id?" selected":""}>${c.st==="fixed"?"رجّعه للمطوّر":"ضيفها على"}: ${esc(c.no?c.no+" · ":"")}${esc(c.title.slice(0,60))}</option>`).join("")}</select></label>`:""}
 ${C.to?"":`<label>العنوان<input data-pr-t value="${esc(C.title)}"></label><div class="pty-g3"><label>النوع<select data-pr-ty>${Object.entries(TY).map(([a,b])=>`<option value="${a}"${C.type===a?" selected":""}>${b}</option>`).join("")}</select></label><label>الأولوية<select data-pr-p>${Object.entries(PR).map(([a,b])=>`<option value="${a}"${C.pr===a?" selected":""}>${b}</option>`).join("")}</select></label><label>المطوّر<input data-pr-dv value="${esc(C.dev)}" placeholder="بيتحفظ للموديول"></label></div>`}
 <details class="pty-more"><summary>بيتضاف لوحده: الرابط، والملف، و${num(t.length)} حالة اختبار، وأنت مختبِر</summary><p><code>${esc(r.f)}</code></p><ul>${t.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details></div>
 <div class="pty-df">${B("primary","ticket-plus",C.edit?"احفظ":C.to?"ضيف وكمّل":"اعمل الكارت وكمّل","data-pr-cs")}<span class="pty-mut"><kbd>Ctrl</kbd> <kbd>Enter</kbd></span></div></div></div>`);ico();const n=document.querySelector("[data-pr-n]");n.focus();n.setSelectionRange(n.value.length,n.value.length)};
const readC=()=>{const g=a=>document.querySelector(`[data-pr-${a}]`),x=g("n");if(x)C.n=x.value;if(g("t"))C.title=g("t").value;if(g("ty"))C.type=g("ty").value;if(g("p"))C.pr=g("p").value;if(g("dv"))C.dev=g("dv").value.trim();if(g("to"))C.to=g("to").value};
const addImg=f=>{if(!f||!/^image\//.test(f.type))return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,1100/i.width),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);if(!C)return;readC();C.img.push(c.toDataURL("image/jpeg",.65));drawC()};i.src=u};
const saveC=()=>{readC();if(!C.n.trim()||!C.ks.length){const n=document.querySelector("[data-pr-n]");n.classList.add("err");n.focus();return}if(!needMe())return;
 const before=snap();DB.cards=DB.cards||[];
 if(C.edit){const c=CARD(C.edit);Object.assign(c,{title:C.title,type:C.type,pr:C.pr,dev:C.dev,img:C.img});c.items[c.items.length-1].n=C.n.trim();c.items[c.items.length-1].ks.forEach(k=>{const v=(DB.v[C.sid]||{})[k];if(v)v.n=C.n.trim()});if(!save()){restore(before);return}C=null;drawC();re();flash("اتحفظ الكارت");return}
 const it={id:C.sid,ks:C.ks,n:C.n.trim()};it.t=tests({items:[it]});let c=C.to&&CARD(C.to);
 if(c){const o=c.items.find(i=>i.id===it.id);if(o){o.ks=[...new Set([...o.ks,...it.ks])];o.n+="\n"+it.n;o.t=[...new Set([...(o.t||[]),...it.t])]}else c.items.push(it);if(c.st==="fixed")c.st=DEMO?"open":"draft";c.img=(c.img||[]).concat(C.img)}else{c={id:"c"+Date.now().toString(36),no:"",m:C.m,title:C.title.trim()||autoTitle(BY[C.sid],C.ks),type:C.type,pr:C.pr,dev:C.dev,items:[it],img:C.img,st:"draft",by:DB.me,at:today(),sha:D.meta.sha};
  if(DEMO){c.no="BUG-"+String(153+DB.cards.length).padStart(4,"0");c.st="open"}DB.cards.push(c)}
 if(C.dev)(DB.dev=DB.dev||{})[C.m]=C.dev;
 const added=!!C.to;const r=BY[C.sid];C.ks.forEach(k=>{(DB.v[r.id]=DB.v[r.id]||{})[k]={r:"fail",h:r.c[k][0],by:DB.me,at:today(),n:it.n,card:c.id}});
 /* قرارات «ناقص» اتحوّلت لكارت؛ في إعادة التجربة القرار بيتاخد من جديد */
 C.ks.forEach(k=>{const d=(DB.d||{})[r.id+"|"+k];if(d)Object.keys(d).forEach(x=>{if(d[x]==="bug")delete d[x]})});
 if(!save()){restore(before);return}hist.push(before);const i=idx();C=null;drawC();after(i);flash(DEMO?`${esc(c.no)} ${added?"اتحدّث":"اتعمل"}${c.dev?" عند "+esc(c.dev):""}`:`الكارت اتحفظ. ${num(DB.cards.filter(x=>x.st==="draft").length)} مستنيين الإرسال`,1)};

/* ---------- الصفحة ---------- */
const page=()=>{build();pick();const t=tally(ROWS),nb=bugsOf().length,done=t.auto+t.tpl+t.pass+t.accept,pc=n=>(n/t.all*100).toFixed(2)+"%";
 const mr=Fm?tally(ROWS.filter(r=>r.m===Fm)):t,mopen=mr.todo+mr.stale+mr.recheck;
 return`<div class="pty-hd"><div><a class="back" href="#" data-go="tcQA">${X("arrow-right")}<span>الاختبار</span></a><h1>مراجعة الجديد بالقديم ${NEW}</h1></div><div class="pty-pg"><div class="pty-bar2" role="img" aria-label="اتقفل ${done} من ${t.all}"><i class="n" style="width:${pc(t.auto+t.tpl)}"></i><i class="g" style="width:${pc(t.pass+t.accept)}"></i><i class="r" style="width:${pc(t.fail)}"></i><i class="a" style="width:${pc(t.stale+t.recheck)}"></i></div><small><span><i class="n"></i>الجهاز ${num(t.auto+t.tpl)}</span><span><i class="g"></i>الفريق ${num(t.pass+t.accept)}</span><span><i class="r"></i>مشاكل ${num(t.fail)}</span><span><i class="a"></i>راجعة ليك ${num(t.stale+t.recheck)}</span><span>من ${num(t.all)} نقطة</span></small></div><div class="pty-ha"><button class="icon-btn" data-pr-set aria-label="الإعدادات" title="الإعدادات">${X("settings-2")}</button><button class="icon-btn" data-pr-exp aria-label="تصدير" title="صدّر الاعتمادات والكروت">${X("download")}</button><button class="icon-btn" data-pr-imp aria-label="استيراد" title="استورد">${X("upload")}</button></div></div>
 ${DEMO?`<div class="pty-demo">${X("info")}<span>بيانات توضيحية وأرقام كروت تجريبية. البيانات الحقيقية بتتولّد على جهازك بـ <code>python3 design/tools/parity.py</code>.</span></div>`:""}
 <div class="pty-tabs" role="tablist">${[["q","راجع",Q.length],["x","الكروت",nb],["m","الموديولات",MODS.length],["l","كل الشاشات",ROWS.length]].map(x=>`<button role="tab" aria-selected="${tab===x[0]}" class="${tab===x[0]?"on":""}" data-pr-tab="${x[0]}">${x[1]} <em class="num">${x[2]}</em></button>`).join("")}${sess.n?`<span class="pty-ss">راجعت ${num(sess.n)} شاشة في ${num(Math.max(1,Math.round((Date.now()-sess.t)/60000)))} دقيقة</span>`:""}</div>
 <div class="pty-body">${{q:vQ,m:vM,l:vL,x:vX}[tab]()}</div>`};
const host=()=>document.querySelector("#app .page");
const re=()=>{const h=host();if(!h)return;h.innerHTML=page();ico()};

/* ---------- الأفعال ---------- */
const snap=()=>JSON.stringify({v:DB.v,d:DB.d||{},cards:DB.cards||[],cur,n:sess.n});
const restore=j=>{const o=JSON.parse(j);DB.v=o.v;DB.d=o.d;DB.cards=o.cards;cur=o.cur;sess.n=o.n;return save()};
const needMe=()=>{if(DB.me)return true;setM();flash("اكتب اسمك الأول عشان يتسجّل مع الاعتماد");return false};
const openWin=id=>{const r=BY[id];if(!r||!r.u)return;const u=urlOf(r);if(!u){setM();return}window.open(u,"pr-screen")};
/* بعد القرار: الشاشة اللي بعدها في نفس المكان */
const after=i=>{const was=cur;build();const still=Q.some(q=>q.id===was);if(!still){sess.n++;const nx=Q[Math.min(Math.max(i,0),Q.length-1)];cur=nx?nx.id:null;PEEK=null;if(DB.auto&&DB.base&&cur)openWin(cur)}closeCards();re()};
const closeCards=()=>{let ch=0;(DB.cards||[]).forEach(c=>{if(c.st==="closed"||c.st==="draft")return;if(itemsOf(c).length&&itemsOf(c).every(i=>i.ks.every(k=>{const v=(DB.v[i.id]||{})[k];return v&&(v.r==="pass"||v.r==="accept")}))){c.st="closed";ch=1}});if(ch)save()};
const setOk=(r,k)=>{const dec=decOf(r.id,k),m=missOf(r,k),n=k==="exist"?"مقبول":m.length?m.map(x=>`${x}: ${dec[x]==="ren"?"باسم تاني":"اتشال قصداً"}`).join("، "):"";(DB.v[r.id]=DB.v[r.id]||{})[k]={r:n?"accept":"pass",h:r.c[k][0],by:DB.me,at:today(),...(n?{n}:{})}};
const hasBug=(r,k)=>missOf(r,k).some(x=>decOf(r.id,k)[x]==="bug");
const ok=ks=>{if(!cur||!needMe())return;const r=BY[cur],i=idx(),b=snap();if(ks.some(k=>leftOf(r,k).length)){flash("فيه ناقص لسه من غير قرار");return}if(ks.some(k=>hasBug(r,k))){openC();return}ks.forEach(k=>setOk(r,k));hist.push(b);save();after(i);flash(`تمام: ${esc(r.t)}`,1)};
const curKs=()=>{const q=Q[idx()];return q?q.ks:[]};
const undo=()=>{const h=hist.pop();if(!h)return;restore(h);PEEK=cur;tab="q";C=null;drawC();re();flash("رجعت زي ما كانت")};
const skip=()=>{const i=idx();if(i<0||Q.length<2)return;const n=Q[(i+1)%Q.length];cur=n.id;PEEK=null;re()};
const go=d=>{const i=idx();if(!Q.length)return;cur=Q[Math.min(Q.length-1,Math.max(0,i+d))].id;PEEK=null;re()};
const peek=id=>{cur=id;PEEK=id;tab="q";re()};
const closeM=()=>document.querySelectorAll("[data-pr-m]").forEach(e=>e.remove());
const setM=()=>{closeM();document.body.insertAdjacentHTML("beforeend",`<div class="drawer-ov" data-pr-m><div class="drawer pty-modal"><div class="modal-h"><h3>إعدادات المراجعة</h3><button class="icon-btn" data-pr-mx aria-label="إغلاق">${X("x")}</button></div><label>اسمك<input data-pr-me value="${esc(DB.me)}" placeholder="بيتسجّل مع كل اعتماد"></label><label>رابط السيرفر التجريبي<input dir="ltr" data-pr-bs value="${esc(DB.base)}" placeholder="https://…"><small>عشان زرار «افتح الشاشة» يفتحها على طول.</small></label><div class="pty-mf">${B("primary","check","حفظ","data-pr-ms")}</div></div></div>`);ico();const e=document.querySelector("[data-pr-me]");e&&e.focus()};
const copy=t=>{const ok=()=>flash("اتنسخ — الصقه في مهمة جديدة"),old=()=>{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();ok()};navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t).then(ok,old):old()};
const exp=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({kind:"click-parity",sha:D.meta.sha,at:today(),by:DB.me,v:DB.v,d:DB.d||{},sign:DB.sign,who:DB.who,cards:(DB.cards||[]).map(c=>({...c,desc:desc(c),tests:tests(c)}))})],{type:"application/json"}));a.download=`parity-${DB.me||"review"}-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
/* الدمج: اللي بصمته زي الحالية أقوى، وبعدها المشكلة أقوى من الاعتماد، وبعدها الأحدث */
const merge=j=>{let n=0;const sc=(id,k,x)=>(x.h===BY[id].c[k][0]?4:0)+(x.r==="fail"?2:0);Object.entries(j.v||{}).forEach(([id,o])=>{if(!BY[id]||!o)return;Object.entries(o).forEach(([k,x])=>{if(!BY[id].c[k]||!x||!/^(pass|fail|accept|block)$/.test(x.r)||typeof x.h!=="string")return;const m=(DB.v[id]||{})[k];if(m&&(sc(id,k,m)>sc(id,k,x)||(sc(id,k,m)===sc(id,k,x)&&m.at>=x.at)))return;(DB.v[id]=DB.v[id]||{})[k]={r:x.r,h:x.h,by:String(x.by||""),at:String(x.at||""),...(x.n?{n:String(x.n)}:{}),...(x.card?{card:String(x.card)}:{})};n++})});
 DB.d=Object.assign({},j.d,DB.d);DB.cards=DB.cards||[];(Array.isArray(j.cards)?j.cards:[]).forEach(c=>{if(!c||!/^c[a-z0-9]+$/.test(c.id)||!MN[c.m]||!TY[c.type]||!PR[c.pr]||!COLS.some(x=>x[0]===c.st))return;const m=CARD(c.id),its=(c.items||[]).filter(i=>i&&BY[i.id]&&Array.isArray(i.ks)).map(i=>({id:i.id,ks:i.ks.filter(k=>CK[k]),n:String(i.n||""),t:(Array.isArray(i.t)?i.t:[]).map(String)}));const img=(c.img||[]).filter(x=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x));const o={id:c.id,no:/^[A-Z]+-\d+$/.test(c.no)?c.no:"",m:c.m,title:String(c.title),type:c.type,pr:c.pr,dev:String(c.dev||""),items:its,img,st:c.st,by:String(c.by||""),at:String(c.at||""),sha:String(c.sha||"")};if(!m)DB.cards.push(o);else if(COLS.findIndex(x=>x[0]===o.st)>=COLS.findIndex(x=>x[0]===m.st))Object.assign(m,o)});Object.entries(j.sign||{}).forEach(([m,s])=>{if(!DB.sign[m])DB.sign[m]={by:String(s.by),at:String(s.at)}});Object.entries(j.who||{}).forEach(([m,s])=>{if(!DB.who[m])DB.who[m]=String(s)});save();re();flash(`اتدمج ${num(n)} نقطة`)};
const imp=()=>{const i=document.createElement("input");i.type="file";i.accept=".json";i.onchange=()=>{const f=i.files[0];if(!f)return;f.text().then(t=>{let j;try{j=JSON.parse(t)}catch(_){}if(!j||j.kind!=="click-parity")return flash("الملف ده مش ملف اعتمادات");merge(j)})};i.click()};

if(!window.__PR){window.__PR=1;
 document.addEventListener("click",e=>{if(window.CERP_PAGE!=="tcReview")return;const c=s=>e.target.closest(s);let x;
  if(x=c("[data-pr-tab]")){tab=x.dataset.prTab;re();return}
  if(c("[data-pr-open]")){openWin(cur);return}
  if(c("[data-pr-allgood]")){ok(curKs().length?curKs():Object.keys(BY[cur].c));return}
  if(c("[data-pr-need]")){const n=[...document.querySelectorAll(".pty-tok .miss")].find(l=>!l.querySelector(".on"));if(n){n.scrollIntoView({block:"center"});n.classList.remove("need");void n.offsetWidth;n.classList.add("need");n.querySelector("button").focus({preventScroll:true})}return}
  if(x=c("[data-pr-bulk]")){hist.push(snap());const key=cur+"|"+x.dataset.k,o=(DB.d=DB.d||{})[key]=DB.d[key]||{};missOf(BY[cur],x.dataset.k).forEach(t=>o[t]=x.dataset.prBulk);save();re();return}
  if(x=c("[data-pr-ok]")){ok([x.dataset.prOk]);return}
  if(x=c("[data-pr-bug]")){openC(x.dataset.prBug);return}
  if(c("[data-pr-skip]")){skip();return}
  if(x=c("[data-pr-re]")){if(!needMe())return;const k=x.dataset.prRe,r=BY[cur];hist.push(snap());(DB.v[r.id]=DB.v[r.id]||{})[k]={r:"pass",h:"reopen",by:DB.me,at:today()};save();PEEK=null;re();return}
  if(x=c("[data-pr-dec]")){const key=cur+"|"+x.dataset.k,o=(DB.d=DB.d||{})[key]=DB.d[key]||{},t=x.dataset.prDec;if(o[t]===x.dataset.d)delete o[t];else o[t]=x.dataset.d;save();re();return}
  if(x=c("[data-pr-go]")){go(+x.dataset.prGo);return}
  if(x=c("[data-pr-card]")){tab="x";re();const e2=document.getElementById("c-"+x.dataset.prCard);e2&&e2.scrollIntoView({block:"center"});return}
  if(x=c("[data-pr-mv]")){const [id,to]=x.dataset.prMv.split("|");CARD(id).st=to;save();re();return}
  if(x=c("[data-pr-sent]")){const i=document.querySelector(`[data-pr-no="${x.dataset.prSent}"]`),v=i.value.trim().toUpperCase();if(!/^[A-Z]+-\d+$/.test(v)){i.focus();flash("اكتب رقم الكارت زي BUG-0123");return}Object.assign(CARD(x.dataset.prSent),{no:v,st:"open"});save();re();return}
  if(x=c("[data-pr-try]")){Fm=Fk=Fs="";Fmine=false;peek(CARD(x.dataset.prTry).items[0].id);PEEK=null;return}
  if(x=c("[data-pr-edit]")){openC("",x.dataset.prEdit);return}
  if(x=c("[data-pr-copy]")){copy(cardTxt(CARD(x.dataset.prCopy)));return}
  if(c("[data-pr-cx]")||e.target.matches("[data-pr-c]")){readC();if(!e.target.matches("[data-pr-c]")||C.n===""){C=null;drawC()}return}
  if(x=c("[data-pr-ck]")){readC();const k=x.dataset.prCk,r=BY[C.sid],ot=autoTitle(r,C.ks),on=autoNote(r,C.ks),i=C.ks.indexOf(k);i<0?C.ks.push(k):C.ks.splice(i,1);if(C.title===ot)C.title=autoTitle(r,C.ks);if(C.n===on)C.n=autoNote(r,C.ks);drawC();return}
  if(c("[data-pr-cs]")){saveC();return}
  if(x=c("[data-pr-ix]")){readC();C.img.splice(+x.dataset.prIx,1);drawC();return}
  if(c("[data-pr-img]")){const i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=()=>addImg(i.files[0]);i.click();return}
  if(x=c("[data-pr-sel]")){peek(x.dataset.prSel);return}
  if(x=c("[data-pr-mod]")){Fm=x.dataset.prMod;Fk=Fs="";Fmine=false;tab="q";cur=null;re();return}
  if(x=c("[data-pr-cell]")){const [m,k]=x.dataset.prCell.split("|");Fm=m;Fk=k;Fmine=false;Fs="";build();if(!Q.length&&ROWS.some(r=>r.m===m&&r.c[k]&&st(r,k)==="fail"))Fs="fail";tab="q";cur=null;re();return}
  if(x=c("[data-pr-sign]")){if(!needMe())return;DB.sign[x.dataset.prSign]={by:DB.me,at:today(),sha:D.meta.sha};save();re();flash("اتعتمد الموديول");return}
  if(c("[data-pr-clear]")){Fm=Fk=Fs="";Fmine=false;cur=null;re();return}
  if(c("[data-pr-undo]")){undo();return}
  if(c("[data-pr-exp]")){exp();return}
  if(c("[data-pr-imp]")){imp();return}
  if(c("[data-pr-set]")){setM();return}
  if(c("[data-pr-mx]")||e.target.matches("[data-pr-m]")){closeM();return}
  if(c("[data-pr-ms]")){const bs=document.querySelector("[data-pr-bs]").value.trim();if(bs&&!/^https?:\/\//.test(bs)){flash("الرابط لازم يبدأ بـ https://");return}DB.me=document.querySelector("[data-pr-me]").value.trim();DB.base=bs;save();closeM();re();return}});
 document.addEventListener("change",e=>{if(window.CERP_PAGE!=="tcReview")return;const x=e.target;
  if(x.matches("[data-pr-f]")){const k=x.dataset.prF;if(k==="m")Fm=x.value;if(k==="k")Fk=x.value;if(k==="s")Fs=x.value;if(k==="lst")lst=x.value;if(tab==="q")cur=null;re();return}
  if(x.matches("[data-pr-auto]")){DB.auto=x.checked;save();if(DB.auto&&!DB.base)setM();return}
  if(x.matches("[data-pr-to]")){readC();drawC();return}
  if(x.matches("[data-pr-mine]")){if(!needMe()){x.checked=false;return}Fmine=x.checked;cur=null;re();return}
  if(x.matches("[data-pr-who]")){DB.who[x.dataset.prWho]=x.value.trim();save()}});
 document.addEventListener("input",e=>{if(e.target.matches("[data-pr-lq]")){lq=e.target.value;const p=e.target.selectionStart;re();const n=document.querySelector("[data-pr-lq]");n.focus();n.setSelectionRange(p,p)}});
 document.addEventListener("paste",e=>{if(!C||window.CERP_PAGE!=="tcReview")return;const f=[...(e.clipboardData||{}).items||[]].find(i=>/^image\//.test(i.type));if(f){e.preventDefault();addImg(f.getAsFile())}});
 document.addEventListener("keydown",e=>{if(window.CERP_PAGE!=="tcReview")return;
  if(e.key==="Escape"){closeM();if(C){C=null;drawC()}return}
  if(C){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();saveC()}return}
  if(e.target.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey||document.querySelector("[data-pr-m]"))return;
  if(e.code==="KeyZ"){undo();return}
  if(tab!=="q"||!cur)return;const hit=n=>{const b=document.querySelectorAll(".pty-btns .pty-b")[n];b&&b.click()};
  if(/^(Digit|Numpad)[123]$/.test(e.code)){e.preventDefault();hit(+e.code.slice(-1)-1)}
  else if(e.code==="KeyO")openWin(cur);else if(e.key==="ArrowLeft"){e.preventDefault();go(1)}else if(e.key==="ArrowRight"){e.preventDefault();go(-1)}});
}
try{const q=new URLSearchParams(location.search);if(q.get("m"))Fm=q.get("m");if(q.get("k"))Fk=q.get("k");if(q.get("s"))Fs=q.get("s");if(q.get("t"))tab=q.get("t")}catch(_){}
Object.assign(T,{tcReview:{ar:"مراجعة الجديد بالقديم",en:"Parity review"}});screens.tcReview=page;
window.PR={page};
});
