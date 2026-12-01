/* ClickERP — مركز المهام ← الاختبار ← «مراجعة الجديد بالقديم» (v1.88) «جديد».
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
const SAMPLE=()=>{const R=(id,t,a,m,u,c)=>({id,f:id,t,a,m,u,tpl:"",dir:m,c:{fields:["f1","ok",12,[],[]],actions:["a1","ok",5,[],[]],perms:["p1","ok",3,[],[]],logic:["l1","ok",0,["Demo@"+a]],look:["k1","eye",0,[]],...c}});
 return{meta:{ref:"عينة",sha:"demo",at:"2026-12-01",mods:[["recruitment","الاستقدام"],["finance","المالية"],["housing","الإيواء"],["crm","العملاء"]]},orphans:[{id:"demo.old.packages",t:"باقات العملاء",a:"القائمة",m:"crm",c:["Demo@index"],h:"o1"}],rows:[
 R("demo.contract.create","إضافة عقد","إضافة","recruitment","demo/contracts/create",{fields:["f2","miss",18,["delivery_note"],[["guarantee_days","demo.contract.edit"]]]}),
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
const KEY=DEMO?"pr.demo":"pr.v1";let DB={v:{},sign:{},who:{},me:"",base:""};
try{Object.assign(DB,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(_){}
if(DEMO&&!Object.keys(DB.v).length){DB.v={"demo.contract.show":{look:{r:"pass",h:"k1",by:"آية",at:"2026-11-28"}},"demo.bond.index":{look:{r:"pass",h:"k0",by:"حسين",at:"2026-11-27"}}}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(_){flash("المتصفح رفض الحفظ — صدّر الاعتمادات دلوقتي")}};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};

/* ---------- الحالة ---------- */
let TP={};
const calcTpl=()=>{TP={};ROWS.forEach(r=>{if(!r.tpl)return;const t=TP[r.tpl]=TP[r.tpl]||{n:0,ok:0,bad:0};t.n++;const v=(DB.v[r.id]||{}).look;if(v&&v.h===r.c.look[0]){v.r==="fail"?t.bad++:t.ok++}})};
const inherits=r=>r.tpl&&(!FORM(r)||(r.c.fields[1]==="ok"&&r.c.fields[2]<=3));
const st=(r,k)=>{const c=r.c[k],v=(DB.v[r.id]||{})[k];
 if(v)return v.h===c[0]?v.r:"stale";
 if(c[1]==="ok")return"auto";
 if(k==="look"&&inherits(r)){const t=TP[r.tpl];if(t&&t.ok>=2&&!t.bad)return"tpl"}
 return"todo"};
const OPEN=s=>s==="todo"||s==="stale",DONE=s=>s==="pass"||s==="accept"||s==="auto"||s==="tpl";
const LBL={auto:["الفحص الآلي","cpu","n"],tpl:["عينة القالب نجحت","copy-check","n"],todo:["لسه","circle","w"],stale:["اتغيّر بعد المراجعة","rotate-ccw","a"],pass:["نجح","check","g"],accept:["مقبول بقرار","badge-check","g"],fail:["مشكلة","x","r"],block:["مش متاح","ban","a"]};
/* الأهم الأول: ناقص بيستخدمه السيرفر، وبعده الصلاحيات والمنطق، والشكل في الآخر */
const W={fields:40,perms:30,actions:25,logic:20,exist:18,look:1};
const weight=(r,k)=>{const c=r.c[k];let w=W[k]+(c[1]==="miss"?30:0)+(/finance|recruitment|rental/.test(r.m)?6:0)+Math.min(8,(c[3]||[]).length);if(st(r,k)==="stale")w+=100;return w};
let PEEK=null,Q=[],Fm="",Fk="",Fs="",Fmine=false,tab="q",cur=null,qs="",hist=[],noteOpen=false,lq="",lst="";
const build=()=>{calcTpl();Q=[];const seen={};
 ROWS.forEach(r=>{if(Fm&&r.m!==Fm)return;if(Fmine&&DB.who[r.m]!==DB.me)return;
  Object.keys(r.c).forEach(k=>{if(Fk&&k!==Fk)return;const s=st(r,k);if(Fs?s!==Fs:!OPEN(s))return;
   /* عينتين بس من كل قالب */
   if(k==="look"&&s==="todo"&&inherits(r)&&!(TP[r.tpl]||{}).bad){const n=((TP[r.tpl]||{}).ok||0)+(seen[r.tpl]=(seen[r.tpl]||0));if(n>=2)return;seen[r.tpl]++}
   Q.push([r,k,weight(r,k)])})});
 /* الشاشة الواحدة نقطها ورا بعض، والشاشات بترتيب أهم نقطة فيها */
 const top={};Q.forEach(q=>top[q[0].id]=Math.max(top[q[0].id]||0,q[2]));
 Q.sort((a,b)=>top[b[0].id]-top[a[0].id]||(a[0].id<b[0].id?-1:a[0].id>b[0].id?1:b[2]-a[2]))};
const pick=()=>{if(PEEK&&cur&&PEEK[0]===cur[0]&&PEEK[1]===cur[1])return;PEEK=null;if(!cur||!Q.some(q=>q[0].id===cur[0]&&q[1]===cur[1]))cur=Q[0]?[Q[0][0].id,Q[0][1]]:null};
const idx=()=>cur?Q.findIndex(q=>q[0].id===cur[0]&&q[1]===cur[1]):-1;
const tally=rs=>{const o={all:0,auto:0,tpl:0,todo:0,stale:0,pass:0,accept:0,fail:0,block:0};rs.forEach(r=>Object.keys(r.c).forEach(k=>{o.all++;o[st(r,k)]++}));return o};

/* ---------- أسئلة الكارت ---------- */
const open=r=>r.u?`<a class="btn btn-ghost" data-pr-open target="_blank" rel="noopener" href="${esc(DB.base?DB.base.replace(/\/+$/,"")+"/"+r.u.replace(/\{\w+\??\}/g,"1"):"#")}" ${DB.base?"":'data-pr-base'}>${X("external-link")}افتح الشاشة <kbd>O</kbd></a>`:"";
const steps=(r,k)=>{
 if(k==="exist")return["دور على وظيفة الشاشة دي في الجديد","لو موجودة في مكان تاني: «مقبول» واكتب فين","لو مالهاش لازمة (نسخة قديمة أو تجربة): «مقبول»","لو ناقصة: «مشكلة»"];
 if(k==="logic")return FORM(r)?["افتح الشاشة بالجديد واحفظ سجل تجريبي كامل","افتح نفس السجل بالتصميم القديم","قارن القيم والحالة والقيد المحاسبي لو فيه"]:["افتح نفس الصفحة بالتصميمين بنفس الفلتر","قارن عدد السجلات والإجمالي","قارن أول وآخر سجل"];
 if(k==="perms")return["ادخل بحساب ماعندوش الصلاحيات دي","الزرار ما يظهرش، والرابط المباشر يترفض"];
 if(k==="look")return FORM(r)?["احفظ سجل بالجديد وافتحه من القديم: القيم زي بعض","احفظ والفورم فاضي: رسائل الخطأ تظهر","بص على الموبايل والإنجليزي"]:REP(r)?["نفس الفترة والفلتر في القديم والجديد: الإجمالي واحد","التصدير والطباعة شغالين","بص على الموبايل والإنجليزي"]:["نفس عدد السجلات ونفس الترتيب زي القديم","جرّب فلتر وبحث وصفحة تانية","بص على الموبايل والإنجليزي"];
 return[]};
const tokList=(r,k)=>{const c=r.c[k],v=(DB.v[r.id]||{})[k]||{};const dec=(DB.d||{})[r.id+"|"+k]||{};
 const row=(x,sub,miss)=>`<li class="${miss?"miss":""}"><code>${esc(x)}</code><small>${sub}</small>${miss?`<span class="pty-dec">${[["bug","ناقص فعلاً"],["drop","اتشال قصداً"],["ren","باسم تاني"]].map(d=>`<button data-pr-dec="${esc(x)}" data-d="${d[0]}" class="${dec[x]===d[0]?"on "+d[0]:""}">${d[1]}</button>`).join("")}</span>`:""}</li>`;
 return`<ul class="pty-tok">${(c[3]||[]).map(x=>row(x,k==="fields"?"مذكور في كود الحفظ، ومش مذكور في الشاشة الجديدة":k==="actions"?"مش مذكور في أي شاشة جديدة":"مش مذكورة في الشاشة الجديدة",1)).join("")}${(c[4]||[]).map(x=>row(x[0],x[1]==="!"?"متحكم الشاشة دي مابيذكرش الحقل: غالباً عرض بس":x[1]==="~"?"غالباً موجود باسم متركّب":x[1]?`موجود في: <b>${esc(x[1])}</b>`:"الصلاحية بتتفحص على المسار مش في الشاشة",0)).join("")}</ul>`};
const ask=(r,k)=>{const c=r.c[k];
 if(k==="exist")return`<p class="pty-ask">الشاشة القديمة دي لسه بيفتحها <code>${esc((c[5]||[]).join("، "))}</code> ومالهاش نسخة جديدة جنبها.</p>`;
 if(k==="fields"||k==="actions"||k==="perms")return`<p class="pty-ask">${c[1]==="miss"?`من ${num(c[2])} في القديم، ${num(c[3].length)} الفحص ما لقاهمش في الجديد. قول كل واحد فيهم إيه:`:"مفيش ناقص صريح، بس فيه حاجات مكانها أو طريقتها اتغيّرت. بصّ عليها:"}</p>${tokList(r,k)}`;
 if(k==="logic")return`<p class="pty-ask">${c[1]==="branch"?`الدالة دي فيها كود خاص بالتصميم الجديد (${num(c[2])} مكان)، فالنتيجة ممكن تختلف.`:"الفحص ماعرفش مين بيعرض الشاشة دي، فمحتاجة تجربة."} <code>${esc((c[3]||[]).join("، "))}</code></p>`;
 const t=r.tpl&&inherits(r)?TP[r.tpl]:null;
 return`<p class="pty-ask">الحقول والأزرار والصلاحيات والمنطق ليهم نقطهم. هنا بتجرّب الشاشة بعينك.</p>${t?`<div class="pty-tpl">${X("copy-check")}<span>${num(t.n)} شاشة على نفس القالب <code>${esc(r.tpl)}</code>. لو عينتين نجحوا الباقي بيتقفل لوحده.</span></div>`:""}`};

const ico=()=>{try{lucide.createIcons({attrs:{"stroke-width":1.8}})}catch(_){}};
const flash=(t,undo)=>{document.querySelectorAll(".pty-toast").forEach(e=>e.remove());document.body.insertAdjacentHTML("beforeend",`<div class="pty-toast" role="status"><span>${t}</span>${undo?`<button data-pr-undo>تراجع <kbd>Z</kbd></button>`:""}</div>`);clearTimeout(flash.t);flash.t=setTimeout(()=>document.querySelectorAll(".pty-toast").forEach(e=>e.remove()),5000)};

/* ---------- الكارت ---------- */
const card=()=>{if(!cur)return`<div class="card pty-empty">${X("party-popper")}<h3>${Fm||Fk||Fs||Fmine?"مفيش حاجة مستنياك بالفلتر ده":"كل النقط اتراجعت"}</h3><p>أي نقطة تتغيّر في الكود بعد كده هترجع هنا لوحدها.</p>${Fm||Fk||Fs||Fmine?B("ghost","x","شيل الفلاتر","data-pr-clear"):""}</div>`;
 const r=BY[cur[0]],k=cur[1],s=st(r,k),v=(DB.v[r.id]||{})[k],i=idx(),dec=(DB.d||{})[r.id+"|"+k]||{},miss=r.c[k][3]||[],left=miss.filter(x=>!dec[x]).length,bugs=miss.filter(x=>dec[x]==="bug");
 return`<div class="card pty-card">
 <div class="pty-ch"><div><small>${esc(MN[r.m]||r.m)} · ${esc(r.a)}</small><h2>${esc(r.t)}</h2><code class="pty-path">${esc(r.id)}</code></div><div class="pty-nav">${(i<0?"مراجعة سابقة":`<span>${num(i+1)} من ${num(Q.length)}</span>`)}<button class="icon-btn" data-pr-go="-1" aria-label="السابق">${X("chevron-right")}</button><button class="icon-btn" data-pr-go="1" aria-label="التالي">${X("chevron-left")}</button></div></div>
 <div class="pty-cks">${Object.keys(r.c).map(x=>{const z=st(r,x),l=LBL[z];return`<button class="pty-ck ${l[2]}${x===k?" on":""}" data-pr-ck="${x}" title="${l[0]}">${X(l[1])}<span>${CK[x][0]}</span></button>`}).join("")}</div>
 ${s==="stale"?`<div class="pty-st">${X("rotate-ccw")}<span>${v.r==="fail"?`كانت مشكلة: «${esc(v.n)}»، والكود اتغيّر بعدها. اتأكد إنها اتصلّحت.`:`اعتمدها ${esc(v.by||"—")} يوم ${num(v.at)}، والنقطة دي بس اتغيّرت بعدها. باقي نقط الشاشة زي ما هي.`}</span></div>`:""}
 ${v&&s!=="stale"?`<div class="pty-st ok">${X(LBL[s][1])}<span>${LBL[s][0]} · ${esc(v.by||"—")} · ${num(v.at)}${v.n?` · ${esc(v.n)}`:""}</span></div>`:!v&&DONE(s)?`<div class="pty-st ok">${X(LBL[s][1])}<span>${k==="logic"?"نفس الدالة بتخدم التصميمين، ومفيهاش كود خاص بالجديد.":k==="look"?"عينات القالب نجحت.":`${num(r.c[k][2])} في القديم، وكلهم مذكورين في الجديد.`}</span></div>`:""}
 ${DONE(s)&&!v?"":ask(r,k)}
 ${steps(r,k).length&&!(DONE(s)&&!v)?`<ol class="pty-steps">${steps(r,k).map(x=>`<li>${x}</li>`).join("")}</ol>`:""}
 <div class="pty-open">${open(r)}</div>
 ${noteOpen?`<div class="pty-note"><label>${noteOpen==="fail"?"إيه المشكلة؟":noteOpen==="accept"?"ليه مقبول؟":"ليه مش متاح؟"}</label><textarea data-pr-note rows="2">${esc(noteOpen==="fail"&&bugs.length?"ناقص: "+bugs.join("، "):noteOpen==="accept"&&miss.length?miss.map(x=>x+" ("+(dec[x]==="ren"?"باسم تاني":"اتشال قصداً")+")").join("، "):"")}</textarea><div>${B("primary","check","سجّل",`data-pr-do="${noteOpen}"`)}${B("ghost","","إلغاء","data-pr-nx")}</div></div>`
 :miss.length&&k!=="exist"?`<div class="pty-btns two"><button class="pty-b g" data-pr-dec-done ${left?"disabled":""}>${X("check")}${left?`لسه ${num(left)} من غير قرار`:bugs.length?`سجّل ${num(bugs.length)} ناقص مشكلة`:"اعتمد القرارات"}<kbd>1</kbd></button><button class="pty-b n" data-pr-all>${X("check-check")}كل الناقص اتشال قصداً</button><button class="pty-b a" data-pr-res="block">${X("ban")}مش متاح<kbd>3</kbd></button></div>`
 :`<div class="pty-btns"><button class="pty-b g" data-pr-res="${k==="exist"?"accept":"pass"}">${X("check")}${k==="exist"?"مقبول":"تمام"}<kbd>1</kbd></button><button class="pty-b r" data-pr-res="fail">${X("x")}مشكلة<kbd>2</kbd></button><button class="pty-b a" data-pr-res="block">${X("ban")}مش متاح<kbd>3</kbd></button></div>`}
 </div>`};
const side=()=>{const i=Math.max(0,idx()),from=Math.max(0,i-3),L=Q.slice(from,from+12);return`<aside class="pty-side card"><div class="pty-sh"><b>الطابور</b>${num(Q.length)}</div>${L.map(q=>`<button data-pr-sel="${esc(q[0].id)}|${q[1]}" class="${cur&&q[0].id===cur[0]&&q[1]===cur[1]?"on":""}"><b>${esc(q[0].t)}</b><small>${esc(MN[q[0].m]||"")} · ${CK[q[1]][0]}</small>${q[0].c[q[1]][1]==="miss"&&q[1]!=="exist"?`<em class="r num">${q[0].c[q[1]][3].length}</em>`:st(q[0],q[1])==="stale"?`<em class="a">اتغيّر</em>`:""}</button>`).join("")||`<p class="pty-no">فاضي</p>`}</aside>`};
const sel=(k,v,opts)=>`<select data-pr-f="${k}">${opts.map(o=>`<option value="${esc(o[0])}"${o[0]===v?" selected":""}>${esc(o[1])}</option>`).join("")}</select>`;
const vQ=()=>`<div class="pty-fl">${sel("m",Fm,[["","كل الموديولات"],...MODS])}${sel("k",Fk,[["","كل النقط"],...Object.entries(CK).map(([a,b])=>[a,b[0]])])}${sel("s",Fs,[["","لسه + اتغيّر"],["stale","اتغيّر بعد المراجعة"],["fail","مشاكل"],["block","مش متاح"]])}<label class="pty-mine"><input type="checkbox" data-pr-mine ${Fmine?"checked":""}> الموديولات المسندة ليا</label><span class="pty-kb"><kbd>1</kbd> تمام <kbd>2</kbd> مشكلة <kbd>3</kbd> مش متاح <kbd>O</kbd> افتح <kbd>←</kbd><kbd>→</kbd> تنقّل</span></div><div class="pty-lay">${card()}${side()}</div>`;

/* ---------- الموديولات ---------- */
const vM=()=>`<div class="card flush pty-mx"><div class="tw"><table><thead><tr><th>الموديول</th><th>الشاشات</th>${CKS.map(k=>`<th>${CK[k][0]}</th>`).join("")}<th>المختبِر</th><th>الاعتماد النهائي</th></tr></thead><tbody>${MODS.map(([m,n])=>{const rs=ROWS.filter(r=>r.m===m),t=tally(rs),opn=t.todo+t.stale+t.fail+t.block,sg=DB.sign[m];
 return`<tr><td><button class="pty-lk" data-pr-mod="${m}"><b>${esc(n)}</b></button><div class="pty-bar" title="${t.all-opn} من ${t.all}"><i style="width:${Math.round((t.all-opn)/t.all*100)}%"></i></div></td><td class="num">${rs.length}</td>${CKS.map(k=>{const o={d:0,w:0,r:0,a:0};rs.forEach(r=>{if(!r.c[k])return;const s=st(r,k);DONE(s)?o.d++:s==="fail"?o.r++:s==="stale"?o.a++:o.w++});return`<td><button class="pty-cell" data-pr-cell="${m}|${k}">${o.r?`<em class="r num" title="مشاكل">${o.r}</em>`:""}${o.a?`<em class="a num" title="اتغيّر">${o.a}</em>`:""}${o.w?`<em class="w num" title="لسه">${o.w}</em>`:""}${!o.r&&!o.a&&!o.w?`<span class="ok">${X("check")}</span>`:""}</button></td>`}).join("")}<td><input class="pty-who" data-pr-who="${m}" value="${esc(DB.who[m]||"")}" placeholder="اسم" aria-label="مختبِر ${esc(n)}"></td><td>${sg&&!opn?`<span class="tag g">${X("badge-check")}${esc(sg.by)} · ${num(sg.at)}</span>`:sg?`<span class="tag a">الاعتماد اتوقف: ${num(opn)} نقطة مفتوحة</span>`:opn?`<small class="pty-mut">فاضل ${num(opn)} نقطة</small>`:B("primary","badge-check","اعتمد الموديول",`data-pr-sign="${m}"`)}</td></tr>`}).join("")}</tbody></table></div></div>`;

/* ---------- كل الشاشات ---------- */
const vL=()=>{const L=ROWS.filter(r=>(!lq||(r.t+" "+r.id+" "+r.u).toLowerCase().includes(lq.toLowerCase()))&&(!Fm||r.m===Fm)&&(!lst||Object.keys(r.c).some(k=>st(r,k)===lst)));
 return`<div class="pty-fl"><div class="inp">${X("search")}<input data-pr-lq value="${esc(lq)}" placeholder="اسم الشاشة أو الرابط أو الملف"></div>${sel("m",Fm,[["","كل الموديولات"],...MODS])}${sel("lst",lst,[["","كل الحالات"],...Object.entries(LBL).map(([a,b])=>[a,b[0]])])}<span class="pty-mut">${num(L.length)} شاشة</span></div><div class="card flush pty-mx"><div class="tw"><table><thead><tr><th>الشاشة</th><th>الموديول</th>${CKS.map(k=>`<th>${CK[k][0]}</th>`).join("")}</tr></thead><tbody>${L.slice(0,80).map(r=>`<tr><td><b>${esc(r.t)}</b><br><code class="pty-path">${esc(r.u||r.id)}</code></td><td>${esc(MN[r.m]||"")}</td>${r.orph?`<td colspan="5"><button class="pty-ck ${LBL[st(r,"exist")][2]}" data-pr-sel="${esc(r.id)}|exist">${X(LBL[st(r,"exist")][1])}<span>${CK.exist[0]}</span></button></td>`:CKS.map(k=>{const l=LBL[st(r,k)];return`<td><button class="pty-dot ${l[2]}" data-pr-sel="${esc(r.id)}|${k}" title="${l[0]}" aria-label="${CK[k][0]}: ${l[0]}">${X(l[1])}</button></td>`}).join("")}</tr>`).join("")||`<tr><td colspan="7" class="pty-no">مفيش شاشات بالفلتر ده</td></tr>`}</tbody></table></div>${L.length>80?`<p class="pty-no">ظاهر أول ${num(80)}. ضيّق البحث عشان تشوف الباقي.</p>`:""}</div>`};

/* ---------- المشاكل ---------- */
const bugsOf=()=>{const o=[];ROWS.forEach(r=>Object.keys(r.c).forEach(k=>{if(st(r,k)==="fail")o.push([r,k,DB.v[r.id][k]])}));return o};
const bugTxt=(r,k,v)=>`[التصميم الجديد] ${r.t} — ${CK[k][0]}\nالموديول: ${MN[r.m]}\nالشاشة: ${r.u||"—"}\nالملف: ${r.f.replace(".blade.php",r.orph?".blade.php":".v2.blade.php")}\nالمشكلة: ${v.n}\nسجّلها: ${v.by||"—"} · ${v.at}\nحالة الاختبار: ${steps(r,k==="fields"||k==="actions"?"look":k).join(" ← ")}`;
const vX=()=>{const L=bugsOf(),g={};L.forEach(b=>(g[b[0].m]=g[b[0].m]||[]).push(b));return L.length?Object.entries(g).map(([m,a])=>`<div class="card pty-bugs"><div class="card-h"><div><h3>${esc(MN[m])}</h3><p>${num(a.length)} مشكلة — كارت واحد للموديول بدل كارت لكل نقطة</p></div>${B("ghost","copy","انسخ كمهمة واحدة",`data-pr-copy="${m}"`)}</div>${a.map(([r,k,v])=>`<div class="pty-bug"><span class="tag r">${CK[k][0]}</span><div><b>${esc(r.t)}</b><small>${esc(v.n)} · ${esc(v.by||"—")} · ${num(v.at)}</small></div><button class="btn btn-ghost" data-pr-sel="${esc(r.id)}|${k}">راجع تاني</button></div>`).join("")}</div>`).join(""):`<div class="card pty-empty">${X("check-circle-2")}<h3>مفيش مشاكل مسجّلة</h3><p>لما تسجّل «مشكلة» على نقطة هتظهر هنا جاهزة تتنسخ لمهمة.</p></div>`};

/* ---------- الصفحة ---------- */
const page=()=>{build();pick();const t=tally(ROWS),main=ROWS.filter(r=>!r.orph),opn=Q.length,tot=t.auto+t.tpl;const nb=bugsOf().length;
 const allOpen=(()=>{const s=[Fm,Fk,Fs,Fmine];Fm=Fk=Fs="";Fmine=false;const keep=Q;build();const n=Q.length;Q=keep;[Fm,Fk,Fs,Fmine]=s;return n})();
 return`${HEAD(`مراجعة الجديد بالقديم ${NEW}`,`الجهاز قارن ${num(main.length)} شاشة وقفل ${num(tot)} نقطة من ${num(t.all)}. فاضل ليك <b>${num(allOpen)}</b> نقطة، واللي تعتمده مابيرجعش إلا لو هو نفسه اتغيّر.`,B("ghost","settings-2","الإعدادات","data-pr-set")+B("ghost","download","صدّر الاعتمادات","data-pr-exp")+B("ghost","upload","استورد","data-pr-imp"),["tcQA","الاختبار"])}
 ${DEMO?`<div class="pty-demo">${X("info")}<span>بيانات توضيحية. البيانات الحقيقية بتتولّد على جهازك بـ <code>python3 design/tools/parity.py</code> ومابتترفعش على الموقع.</span></div>`:""}
 <div class="pty-kp"><div><small>فحص آلي</small><b class="num">${t.auto}</b></div><div><small>عينة القالب</small><b class="num">${t.tpl}</b></div><div><small>اعتمدها الفريق</small><b class="num">${t.pass+t.accept}</b></div><div class="${t.stale?"a":""}"><small>اتغيّر بعد المراجعة</small><b class="num">${t.stale}</b></div><div class="${t.fail?"r":""}"><small>مشاكل</small><b class="num">${t.fail}</b></div><div><small>كود المقارنة</small><b class="num">${esc(D.meta.sha)}</b><i class="num">${esc(D.meta.at)}</i></div></div>
 <div class="pty-tabs" role="tablist">${[["q","راجع",opn],["m","الموديولات",MODS.length],["l","كل الشاشات",ROWS.length],["x","المشاكل",nb]].map(x=>`<button role="tab" aria-selected="${tab===x[0]}" class="${tab===x[0]?"on":""}" data-pr-tab="${x[0]}">${x[1]} <em class="num">${x[2]}</em></button>`).join("")}</div>
 <div class="pty-body">${{q:vQ,m:vM,l:vL,x:vX}[tab]()}</div>`};
const host=()=>document.querySelector("#app .page");
const re=()=>{const h=host();if(!h)return;h.innerHTML=page();ico();if(noteOpen){const n=h.querySelector("[data-pr-note]");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}};

/* ---------- الأفعال ---------- */
const needMe=()=>{if(DB.me)return true;setM();flash("اكتب اسمك الأول عشان يتسجّل مع الاعتماد");return false};
const put=(r2,n)=>{if(!cur||!needMe())return;const [id,k]=cur,r=BY[id],i=idx();hist.push([id,k,JSON.stringify((DB.v[id]||{})[k]||null)]);
 (DB.v[id]=DB.v[id]||{})[k]={r:r2,h:r.c[k][0],by:DB.me,at:today(),...(n?{n}:{})};save();noteOpen=false;
 build();const nx=Q[Math.min(Math.max(i,0),Q.length-1)];if(i>=0&&nx)cur=[nx[0].id,nx[1]];re();flash(`${LBL[r2][0]}: ${esc(r.t)} — ${CK[k][0]}`,1)};
const undo=()=>{const h=hist.pop();if(!h)return;const o=JSON.parse(h[2]);if(o)DB.v[h[0]][h[1]]=o;else{delete DB.v[h[0]][h[1]];if(!Object.keys(DB.v[h[0]]).length)delete DB.v[h[0]]}save();cur=[h[0],h[1]];noteOpen=false;tab="q";re();flash("رجعت زي ما كانت")};
const result=x=>{if(x==="pass")return put("pass");noteOpen=x;re()};
const decDone=()=>{const [id,k]=cur,miss=BY[id].c[k][3],dec=(DB.d||{})[id+"|"+k]||{};if(miss.some(x=>!dec[x]))return;noteOpen=miss.some(x=>dec[x]==="bug")?"fail":"accept";re()};
const go=d=>{const i=idx();if(!Q.length)return;const n=Q[Math.min(Q.length-1,Math.max(0,i+d))];cur=[n[0].id,n[1]];noteOpen=false;re()};
const closeM=()=>document.querySelectorAll("[data-pr-m]").forEach(e=>e.remove());
const setM=()=>{closeM();document.body.insertAdjacentHTML("beforeend",`<div class="drawer-ov" data-pr-m><div class="drawer pty-modal"><div class="modal-h"><h3>إعدادات المراجعة</h3><button class="icon-btn" data-pr-mx aria-label="إغلاق">${X("x")}</button></div><label>اسمك<input data-pr-me value="${esc(DB.me)}" placeholder="بيتسجّل مع كل اعتماد"></label><label>رابط السيرفر التجريبي<input dir="ltr" data-pr-bs value="${esc(DB.base)}" placeholder="https://…"><small>عشان زرار «افتح الشاشة» يفتحها على طول.</small></label><div class="pty-mf">${B("primary","check","حفظ","data-pr-ms")}</div></div></div>`);ico();const e=document.querySelector("[data-pr-me]");e&&e.focus()};
const copy=t=>{const ok=()=>flash("اتنسخ — الصقه في مهمة جديدة"),old=()=>{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();ok()};navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t).then(ok,old):old()};
const exp=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({kind:"click-parity",sha:D.meta.sha,at:today(),by:DB.me,v:DB.v,d:DB.d||{},sign:DB.sign,who:DB.who})],{type:"application/json"}));a.download=`parity-${DB.me||"review"}-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
/* الدمج: اللي بصمته زي الحالية أقوى، وبعدها المشكلة أقوى من الاعتماد، وبعدها الأحدث */
const merge=j=>{let n=0;const sc=(id,k,x)=>(x.h===BY[id].c[k][0]?4:0)+(x.r==="fail"?2:0);Object.entries(j.v||{}).forEach(([id,o])=>{if(!BY[id]||!o)return;Object.entries(o).forEach(([k,x])=>{if(!BY[id].c[k]||!x||!/^(pass|fail|accept|block)$/.test(x.r)||typeof x.h!=="string")return;const m=(DB.v[id]||{})[k];if(m&&(sc(id,k,m)>sc(id,k,x)||(sc(id,k,m)===sc(id,k,x)&&m.at>=x.at)))return;(DB.v[id]=DB.v[id]||{})[k]={r:x.r,h:x.h,by:String(x.by||""),at:String(x.at||""),...(x.n?{n:String(x.n)}:{})};n++})});
 DB.d=Object.assign({},j.d,DB.d);Object.entries(j.sign||{}).forEach(([m,s])=>{if(!DB.sign[m])DB.sign[m]={by:String(s.by),at:String(s.at)}});Object.entries(j.who||{}).forEach(([m,s])=>{if(!DB.who[m])DB.who[m]=String(s)});save();re();flash(`اتدمج ${num(n)} نقطة`)};
const imp=()=>{const i=document.createElement("input");i.type="file";i.accept=".json";i.onchange=()=>{const f=i.files[0];if(!f)return;f.text().then(t=>{let j;try{j=JSON.parse(t)}catch(_){}if(!j||j.kind!=="click-parity")return flash("الملف ده مش ملف اعتمادات");merge(j)})};i.click()};

if(!window.__PR){window.__PR=1;
 document.addEventListener("click",e=>{if(window.CERP_PAGE!=="tcReview")return;const c=s=>e.target.closest(s);let x;
  if(c("[data-pr-base]")){e.preventDefault();setM();return}
  if(x=c("[data-pr-tab]")){tab=x.dataset.prTab;noteOpen=false;re();return}
  if(x=c("[data-pr-res]")){result(x.dataset.prRes);return}
  if(x=c("[data-pr-do]")){const n=document.querySelector("[data-pr-note]");if(!n.value.trim()){n.classList.add("err");n.focus();return}put(x.dataset.prDo,n.value.trim());return}
  if(c("[data-pr-nx]")){noteOpen=false;re();return}
  if(x=c("[data-pr-dec]")){const key=cur[0]+"|"+cur[1];DB.d=DB.d||{};(DB.d[key]=DB.d[key]||{})[x.dataset.prDec]=x.dataset.d;save();re();return}
  if(c("[data-pr-all]")){const key=cur[0]+"|"+cur[1];DB.d=DB.d||{};DB.d[key]=DB.d[key]||{};BY[cur[0]].c[cur[1]][3].forEach(t=>{if(!DB.d[key][t])DB.d[key][t]="drop"});save();decDone();return}
  if(c("[data-pr-dec-done]")){decDone();return}
  if(x=c("[data-pr-go]")){go(+x.dataset.prGo);return}
  if(x=c("[data-pr-ck]")){cur=[cur[0],x.dataset.prCk];noteOpen=false;peek();return}
  if(x=c("[data-pr-sel]")){const [a,b]=x.dataset.prSel.split("|");cur=[a,b];noteOpen=false;tab="q";peek();return}
  if(x=c("[data-pr-mod]")){Fm=x.dataset.prMod;Fk=Fs="";Fmine=false;tab="q";cur=null;re();return}
  if(x=c("[data-pr-cell]")){const [m,k]=x.dataset.prCell.split("|");Fm=m;Fk=k;Fmine=false;Fs="";build();if(!Q.length&&ROWS.some(r=>r.m===m&&r.c[k]&&st(r,k)==="fail"))Fs="fail";tab="q";cur=null;re();return}
  if(x=c("[data-pr-sign]")){if(!needMe())return;DB.sign[x.dataset.prSign]={by:DB.me,at:today(),sha:D.meta.sha};save();re();flash("اتعتمد الموديول");return}
  if(x=c("[data-pr-copy]")){copy(bugsOf().filter(b=>b[0].m===x.dataset.prCopy).map(b=>bugTxt(...b)).join("\n\n———\n\n"));return}
  if(c("[data-pr-clear]")){Fm=Fk=Fs="";Fmine=false;cur=null;re();return}
  if(c("[data-pr-undo]")){undo();return}
  if(c("[data-pr-exp]")){exp();return}
  if(c("[data-pr-imp]")){imp();return}
  if(c("[data-pr-set]")){setM();return}
  if(c("[data-pr-mx]")||e.target.matches("[data-pr-m]")){closeM();return}
  if(c("[data-pr-ms]")){const bs=document.querySelector("[data-pr-bs]").value.trim();if(bs&&!/^https?:\/\//.test(bs)){flash("الرابط لازم يبدأ بـ https://");return}DB.me=document.querySelector("[data-pr-me]").value.trim();DB.base=bs;save();closeM();re();return}});
 document.addEventListener("change",e=>{if(window.CERP_PAGE!=="tcReview")return;const x=e.target;
  if(x.matches("[data-pr-f]")){const k=x.dataset.prF;if(k==="m")Fm=x.value;if(k==="k")Fk=x.value;if(k==="s")Fs=x.value;if(k==="lst")lst=x.value;if(tab==="q")cur=null;noteOpen=false;re();return}
  if(x.matches("[data-pr-mine]")){if(!needMe()){x.checked=false;return}Fmine=x.checked;cur=null;re();return}
  if(x.matches("[data-pr-who]")){DB.who[x.dataset.prWho]=x.value.trim();save()}});
 document.addEventListener("input",e=>{if(e.target.matches("[data-pr-lq]")){lq=e.target.value;const p=e.target.selectionStart;re();const n=document.querySelector("[data-pr-lq]");n.focus();n.setSelectionRange(p,p)}});
 document.addEventListener("keydown",e=>{if(window.CERP_PAGE!=="tcReview")return;
  if(e.key==="Escape"){closeM();if(noteOpen){noteOpen=false;re()}return}
  if(e.target.matches("[data-pr-note]")&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();document.querySelector("[data-pr-do]").click();return}
  if(e.target.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey||document.querySelector("[data-pr-m]"))return;
  if(e.code==="KeyZ"){undo();return}
  if(tab!=="q"||!cur||noteOpen)return;
  const ex=document.querySelector("[data-pr-dec-done]"),hit=n=>{const b=document.querySelectorAll(".pty-btns .pty-b")[n];b&&!b.disabled&&b.click()};
  if(e.code==="Digit1"||e.code==="Numpad1"){e.preventDefault();hit(0)}
  else if((e.code==="Digit2"||e.code==="Numpad2")&&!ex){e.preventDefault();hit(1)}
  else if(e.code==="Digit3"||e.code==="Numpad3"){e.preventDefault();hit(2)}
  else if(e.code==="KeyO"){const a=document.querySelector("[data-pr-open]");a&&a.click()}
  else if(e.key==="ArrowLeft"){e.preventDefault();go(1)}else if(e.key==="ArrowRight"){e.preventDefault();go(-1)}});
}
/* فتح نقطة مش في الطابور (متقفلة): بتتعرض من غير ما الفلتر يتغيّر */
const peek=()=>{PEEK=cur;re()};
try{const q=new URLSearchParams(location.search);if(q.get("m"))Fm=q.get("m");if(q.get("k"))Fk=q.get("k");if(q.get("s"))Fs=q.get("s");if(q.get("t"))tab=q.get("t")}catch(_){}
Object.assign(T,{tcReview:{ar:"مراجعة الجديد بالقديم",en:"Parity review"}});screens.tcReview=page;
window.PR={page};
});
