/* الدردشة الداخلية على الموقع (staffChat) — نفس packages/chat اللي على /v2/chat، ومعاها إضافات الديسكتوب 0.3
   علشان الموقع والبرنامج يبقوا شاشة واحدة بنفس القواعد:
   C2 بحث في كل قنواتي · C3 التحديث اللحظي · C4 تعديل وحذف رسالتي بمهلة · C5 حالة الزملاء
   C6 محفوظ ومميّزة وإرسال لاحقاً · C7 رسائل النظام بأزرار والتحويل لمهمة · أقسام حسب الموديول وسجل حي جوّه الرسالة.
   الصفحة الكاملة: staffChat.html (و ?c=القناة). وفي باقي الصفحات: زر «الدردشة» في الشريط العلوي يفتح درج جانبي على قناة موديول الشاشة.
   الثوابت: المدير لا يقرأ الرسائل المباشرة. نص الرسائل لا يدخل سجل النشاط. قناة لست عضواً فيها = 404. المكالمات و«يكتب الآن» ليست في هذه النسخة. */
(function(){
if(window.SC)return;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const X=(n,c="")=>`<i data-lucide="${n}" class="${c}"></i>`;
const NEW=`<i class="sc-nw" title="جديد: مش موجود في الدردشة الحالية على الموقع (/v2/chat)"></i>`;
const ic=(i,t,a,c="")=>`<button type="button" class="sc-ic ${c}" data-sc="${a}" title="${t}" aria-label="${t}">${X(i)}</button>`;
const btn=(k,i,t,a,x="")=>`<button type="button" class="btn btn-${k} sc-b" data-sc="${a}" ${x}>${i?X(i):""}${t}</button>`;
const pad=n=>String(n).padStart(2,"0"),clock=()=>{const d=new Date();return pad(d.getHours())+":"+pad(d.getMinutes())};
const mnt=t=>{const[a,b]=String(t).split(":");return a*60+ +b};

/* ---------- البيانات ---------- */
const ME="mona",EDIT_MIN=15;
const P={mona:["منى عادل","مشرفة العمليات"],noura:["نورة السبيعي","الاستقدام"],fahd:["فهد الحربي","المالية"],sultan:["سلطان القرني","العمليات"],hind:["هند العتيبي","الموارد البشرية"],omar:["عمر الزهراني","المدير العام"],salma:["سلمى حسين","التأجير"],yaser:["ياسر الشهري","الإيواء"],click:["كليك","رسالة من النظام"]};
/* C5: الحالة من الحضور والبريك والمؤقت. التفاصيل لمن يملك صلاحية عرض الحضور، والباقي يرى «متصل / غير متصل» فقط */
const PS={noura:["g","حاضرة","على عقد 2240 من 10:12"],fahd:["b","في بريك","يرجع 12:30"],sultan:["g","حاضر","بدون مؤقت"],hind:["g","حاضرة","مراجعة الحضور"],omar:["o","متصل",""],salma:["n","انصرفت","انصرفت 13:05"],yaser:["g","حاضر","وصول اليوم 16:40"]};
const CAN_ATT=1; /* المستخدم الحالي معه صلاحية عرض الحضور */
const W={rec:["الاستقدام","file-text","عقد"],ren:["التأجير","key-round","عقد تأجير"],fin:["المالية","wallet","قيد أو طلب"],hr:["الموارد البشرية","user-cog","طلب موظف"]};
/* سجل جوّه الرسالة: الحالة تُجلب وقت العرض بصلاحية القارئ؛ من غير صلاحية يظهر الرقم فقط */
const RC={"عقد 2240":{w:"rec",t:"عقد استقدام 2240",s:"التفييز · متأخر 61 يوماً",tone:"r",go:"contractShow"},"عقد 2251":{w:"rec",t:"عقد استقدام 2251",s:"التذكرة",tone:"a",go:"contractShow"},
 "إيواء 91":{w:"rec",t:"إيواء 91 · Faith K.",s:"وصول اليوم 16:40",tone:"a",go:"housingShow"},"عقد تأجير 512":{w:"ren",t:"عقد تأجير 512",s:"ينتهي بعد 4 أيام",tone:"a",go:"rentalShow"},
 "قيد 10482":{w:"fin",t:"قيد 10482",s:"بانتظار الاعتماد",tone:"a",go:"finShow"},"طلب 231":{w:"fin",t:"طلب مالي 231",s:"بانتظار الاعتماد",tone:"a",go:"finRequestShow"},
 "إجازة 77":{w:"hr",t:"إجازة 77",s:"",tone:"n",go:"hrLeaves",np:1}};
let MI=100;const m=(w,t,b,x)=>Object.assign({i:MI++,w,t,d:0,b},x||{});
const CH=[
 {id:"general",k:"public",s:"co",n:"عام",de:"أخبار الشركة وقراراتها",u:0,mb:["mona","noura","fahd","sultan","hind","omar","salma","yaser"],m:[m("omar","09:00","اجتماع الإدارة الأحد 10:00. الرجاء تجهيز أرقام نوفمبر.",{d:1,pin:1}),m("hind","08:30","تم تحديث لائحة الإجازات، وهي في «لوائحي».")]},
 {id:"ann",k:"public",s:"co",n:"إعلانات-الإدارة",de:"للإدارة فقط، والردود في مواضيع",ro:1,u:0,mb:["mona","noura","fahd","sultan","hind","omar","salma","yaser"],m:[m("omar","08:00","إقفال نوفمبر يوم الخميس.",{th:[m("fahd","08:20","القيود المعلّقة تخلص الأربعاء.")]})]},
 {id:"recf",k:"private",s:"rec",n:"متابعة-العقود",de:"العقود المتأخرة والتذاكر",u:2,star:1,mb:["mona","noura","sultan"],m:[
  m("click","09:40","",{act:{i:"عقد 2240",t:"عقد 2240 تجاوز 60 يوماً بدون تذكرة",s:"العميل: بدر الحارثي · المكتب: Global Manpower",b:[["ok","سجّل متابعة"],["no","تجاهل اليوم"]]}}),
  m("noura","10:12","@منى عادل العميل طلب تغيير موعد الاستلام، والمكتب الخارجي ينتظر الرد.",{me:1,rec:"عقد 2240",th:[m("sultan","10:20","كلمت المكتب، التذكرة الأسبوع القادم."),m("noura","10:24","تمام، أبلغت العميل.")]}),
  m("sultan","10:31","تذكرة عقد 2251 وصلت، أرفقتها.",{f:["ticket-2251.pdf","212 KB","file"],rec:"عقد 2251"})]},
 {id:"arr",k:"private",s:"rec",n:"الوصول-والإيواء",de:"الوصول اليوم والسكن",u:0,mb:["mona","yaser","sultan"],m:[m("click","09:00","",{act:{i:"إيواء 91",t:"وصول اليوم 16:40",s:"Faith K. · SV 432",b:[["ok","سجّل الدخول"]]}}),m("yaser","09:12","السائق جاهز للمطار.")]},
 {id:"rent",k:"private",s:"ren",n:"التجديد-والتحصيل",de:"عقود التأجير القريبة من الانتهاء",u:1,mb:["mona","salma"],m:[m("salma","10:05","@منى عادل العقد ينتهي بعد 4 أيام والعميل لم يرد.",{me:1,rec:"عقد تأجير 512"})]},
 {id:"appr",k:"private",s:"fin",n:"الاعتمادات",de:"كل ما ينتظر الاعتماد",u:1,mb:["mona","fahd","omar"],m:[
  m("click","09:40","",{act:{i:"قيد 10482",t:"قيد 10482 ينتظر اعتمادك",s:"مصروفات كهرباء نوفمبر · 3,420.00",b:[["ok","اعتمد"],["no","أرجعه"]]}}),
  m("click","10:05","",{act:{i:"طلب 231",t:"طلب مالي 231 ينتظر اعتماد المدير",s:"مكتبة الأفق · 1,150.00",b:[],np:"يظهر الزر لمن يملك صلاحية «اعتماد الطلبات المالية» فقط"}}),
  m("fahd","10:20","القيد يحتاج مرفق الفاتورة قبل الاعتماد.",{rec:"قيد 10482"})]},
 {id:"hrc",k:"private",s:"hr",n:"شؤون-الموظفين",de:"الطلبات والإجازات",u:0,mb:["mona","hind"],m:[m("hind","11:00","إجازة سلطان معتمدة من المدير المباشر.",{rec:"إجازة 77"})]},
 {id:"d-fahd",k:"dm",s:"dm",w:"fahd",u:1,m:[m("fahd","10:58","أرسلي لي كشف عميل المدار عندما تفرغين.")]},
 {id:"d-noura",k:"dm",s:"dm",w:"noura",u:0,m:[m("mona","16:40","هل تم إبلاغ العميل؟",{d:1}),m("noura","16:52","نعم، اليوم صباحاً.",{d:1})]},
 {id:"g-1",k:"group",s:"dm",mb:["mona","sultan","yaser"],u:0,m:[m("sultan","12:10","رحلة الغد: 3 عاملات على SV 432.",{d:1})]}];
const PUB=[{id:"ideas",k:"public",s:"co",n:"أفكار",de:"اقتراحات التحسين",mb:["omar","hind"]},{id:"jed",k:"public",s:"co",n:"فرع-جدة",de:"تنسيق فرع جدة",mb:["sultan","salma"]}];
/* كل برنامج له دردشته: دردشة الاستقدام منفصلة عن دردشة المهام وعن العام. نفس الشاشة والقواعد، والقنوات والسجلات والأقسام من البرنامج نفسه */
const PRG=(()=>{let p=new URLSearchParams(location.search).get("program");try{if(!p)p=(window.name==="clickdesk"?sessionStorage:localStorage).getItem("clickerp-program")}catch(_){}return ["recruitment","general","tasks"].includes(p)?p:"recruitment"})();
const PRGN={recruitment:"نظام الاستقدام",general:"النظام العام",tasks:"نظام المهام والموارد البشرية"}[PRG];
const setAll=(o,n)=>{Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,n)},setArr=(a,n)=>{a.splice(0,a.length,...n)};
/* الموديولات في جدول الإعدادات: [الاسم، قناة جاهزة، رسائل النظام، اعتماد من الرسالة] */
let MODS=[["الاستقدام",1,1,0],["التأجير",1,1,0],["المالية",1,1,1],["الموارد البشرية",1,0,0]];
if(PRG==="tasks"){
 Object.assign(P,{mona:["منى عادل","مشرفة المشاريع"],noura:["نورة السبيعي","تصميم الواجهات"],fahd:["فهد الحربي","مطوّر"],sultan:["سلطان القرني","الاختبار"],salma:["سلمى حسين","خدمة العملاء"],yaser:["ياسر الشهري","مطوّر"]});
 Object.assign(PS,{noura:["g","حاضرة","على مهمة 418 من 10:12"],sultan:["g","حاضر","يختبر مهمة 409"],yaser:["g","حاضر","على مهمة 421"]});
 setAll(W,{tsk:["مركز المهام","list-checks","مهمة"],qa:["الاختبار والتسليم","flask-conical","مهمة اختبار"],hr:["الموارد البشرية","user-cog","طلب موظف"]});
 setAll(RC,{"مهمة 418":{w:"tsk",t:"مهمة 418 · صفحة الدفع",s:"متأخرة يومين",tone:"r",go:"tcBoard"},"مهمة 421":{w:"tsk",t:"مهمة 421 · تقرير العملاء",s:"قيد التنفيذ",tone:"a",go:"tcBoard"},
  "وقت 52":{w:"tsk",t:"تعديل وقت يدوي 52",s:"بانتظار الموافقة",tone:"a",go:"tcApprovals"},"مهمة 409":{w:"qa",t:"مهمة 409 · تسجيل الدخول",s:"بانتظار الاختبار",tone:"a",go:"tcQA"},
  "إجازة 77":{w:"hr",t:"إجازة 77",s:"",tone:"n",go:"hrLeaves",np:1}});
 setArr(CH,[CH[0],CH[1],
  {id:"tsk",k:"private",s:"tsk",n:"متابعة-المهام",de:"المهام المتأخرة والمسندة",u:2,star:1,mb:["mona","noura","fahd","yaser"],m:[
   m("click","09:40","",{act:{i:"مهمة 418",t:"مهمة 418 متأخرة يومين",s:"صفحة الدفع · المسؤولة: نورة السبيعي",b:[["ok","سجّل متابعة"],["no","تجاهل اليوم"]]}}),
   m("yaser","10:02","رفعت أول نسخة من تقرير العملاء.",{rec:"مهمة 421"}),m("noura","10:20","@منى عادل صفحة الدفع محتاجة قرار على شكل الفاتورة قبل ما أكمل.",{me:1,rec:"مهمة 418"})]},
  {id:"tm",k:"private",s:"tsk",n:"موافقات-الوقت",de:"تعديلات الوقت اليدوية",u:1,mb:["mona","omar"],m:[
   m("click","09:15","",{act:{i:"وقت 52",t:"فهد الحربي أضاف 1:30 يدوياً",s:"مهمة 421 · أمس 18:00–19:30",b:[["ok","اعتمد"],["no","أرجعه"]]}})]},
  {id:"qa",k:"private",s:"qa",n:"الاختبار",de:"المهام الجاهزة للاختبار والتسليم",u:0,mb:["mona","sultan","fahd"],m:[
   m("click","11:00","",{act:{i:"مهمة 409",t:"مهمة 409 جاهزة للاختبار",s:"تسجيل الدخول · 6 حالات اختبار",b:[["ok","ابدأ الاختبار"]]}}),m("sultan","11:06","هبدأ فيها بعد الاستراحة.")]},
  CH.find(c=>c.id==="hrc"),
  {id:"d-fahd",k:"dm",s:"dm",w:"fahd",u:1,m:[m("fahd","10:58","رفعت التعديل على فرع التقارير، راجعيه لما تفضي.")]},
  {id:"d-noura",k:"dm",s:"dm",w:"noura",u:0,m:[m("mona","16:40","العميل وافق على الألوان؟",{d:1}),m("noura","16:52","أيوه، الصبح.",{d:1})]},
  {id:"g-1",k:"group",s:"dm",mb:["mona","sultan","yaser"],u:0,m:[m("sultan","12:10","عرض النسخة للعميل الخميس 11:00.",{d:1})]}]);
 setArr(PUB,[{id:"ideas",k:"public",s:"co",n:"أفكار",de:"اقتراحات التحسين",mb:["omar","hind"]},{id:"design",k:"public",s:"tsk",n:"التصميم",de:"مراجعات التصميم",mb:["noura","fahd"]}]);
 MODS=[["مركز المهام",1,1,0],["موافقات الوقت",1,1,1],["الاختبار والتسليم",1,1,0],["الموارد البشرية",1,0,0]];
}else if(PRG==="general"){
 Object.assign(P,{noura:["نورة السبيعي","المبيعات"],sultan:["سلطان القرني","الخدمات"],salma:["سلمى حسين","الكاشير"],yaser:["ياسر الشهري","المخزن"]});
 Object.assign(PS,{noura:["g","حاضرة","فاتورة 3310"],yaser:["g","حاضر","جرد الرف B"]});
 setAll(W,{svc:["الخدمات","wrench","طلب خدمة"],com:["التجارة","shopping-cart","فاتورة أو صنف"],fin:W.fin,hr:W.hr});
 ["عقد 2240","عقد 2251","إيواء 91","عقد تأجير 512"].forEach(k=>delete RC[k]);
 RC["طلب خدمة 88"]={w:"svc",t:"طلب خدمة 88 · صيانة تكييف",s:"موعد اليوم 15:00",tone:"a",go:"dashboard"};
 RC["صنف 301"]={w:"com",t:"صنف 301 · ورق A4",s:"تحت حد الطلب",tone:"r",go:"cmItems"};
 setArr(CH,[CH[0],CH[1],
  {id:"svc",k:"private",s:"svc",n:"طلبات-الخدمة",de:"المواعيد والفنيين",u:1,star:1,mb:["mona","sultan"],m:[m("click","09:30","",{act:{i:"طلب خدمة 88",t:"طلب خدمة 88 بدون فني",s:"العميل: مكتبة الأفق · اليوم 15:00",b:[["ok","سجّل متابعة"]]}}),m("sultan","09:42","@منى عادل الفني الوحيد المتاح في جدة.",{me:1})]},
  {id:"com",k:"private",s:"com",n:"المبيعات-والمخزون",de:"النواقص والمرتجعات",u:1,mb:["mona","noura","yaser","salma"],m:[m("click","08:50","",{act:{i:"صنف 301",t:"صنف 301 تحت حد الطلب",s:"الموجود 12 · حد الطلب 40",b:[["ok","سجّل متابعة"],["no","تجاهل اليوم"]]}}),m("yaser","09:05","طلبت من المورد، يوصل الأحد.")]},
  CH.find(c=>c.id==="appr"),CH.find(c=>c.id==="hrc"),...CH.filter(c=>c.s==="dm")]);
 MODS=[["الخدمات",1,1,0],["التجارة",1,1,0],["المالية",1,1,1],["الموارد البشرية",1,0,0]];
}
/* جرد المهام (v2.02): كليك بيبعت لكل واحد مراجعة بداية اليوم ونهايته في المباشر مع مديره، والمدير يبعت «طلب تنفيذ فوري».
   كل رد بيرجع لشاشة الجرد (tcSweep) ويتطبّق على المهمة. منى هنا هي صاحبة المهام وأحمد مديرها */
const SWD=PRG==="tasks"&&window.SWD;
if(SWD){P.ahmed=["أحمد سمير","قائد الفريق"];PS.ahmed=["g","حاضر","جرد المهام"];
 const c={id:"d-ahmed",k:"dm",s:"dm",w:"ahmed",u:2,m:[m("click","09:00","",{swc:"am"}),m("ahmed","09:02","صباح الخير يا منى، برجاء إكمال مراجعة بداية اليوم.")]};
 const amDone=()=>!SWD.amLeft("mona").length;
 const sync=first=>{SWD.urgFor("mona").forEach(u=>{if(!c.m.some(x=>x.swu===u.id)){c.m.push(m("click",u.at,"",{swu:u.id}));if(!first){c.u=(c.u||0)+1;say("طلب تنفيذ فوري من "+SWD.nm(u.by)+": "+u.task)}}});
  (SWD.db.qa||[]).filter(q=>(q.to==="mona"&&q.by==="ahmed")||(q.by==="mona"&&q.to==="ahmed")).forEach(q=>{if(!c.m.some(x=>x.swq===q.id)){c.m.push(m(q.by,q.at,"",{swq:q.id}));if(!first&&q.to==="mona"){c.u=(c.u||0)+1;say("استفسار من "+SWD.nm(q.by)+" عن "+q.task)}}});
  if(amDone()&&!c.m.some(x=>x.swc==="pm")){c.m.push(m("click",SWD.db.auto.pm,"",{swc:"pm"}));if(!first)c.u=(c.u||0)+1}};
 sync(1);CH.splice(CH.findIndex(x=>x.k==="dm"),0,c);
 SWD.onChange=()=>{sync();paint()}}
/* الرسالة اللي كتبتها أنا من دقايق (للتعديل) واللي فاتت مهلتها */
CH[2].m.push(m("mona","10:40",PRG==="tasks"?"هراجعها مع نورة بعد الظهر.":"سأتابع مع العميل بعد الظهر.",{at:Date.now()-4*60000}));
CH.find(c=>c.id==="general").m.push(m("mona","08:45","صباح الخير، تقرير الأمس في القناة.",{at:Date.now()-140*60000}));

const S={cur:(new URLSearchParams(location.search).get("c"))||CH[2].id,view:"ch",tab:"msg",thr:null,info:0,q:"",cq:"",edit:null,dr:{},sch:[],sv:[],col:{},mod:null,toast:"",dockOpen:0,dockC:null,ls:0};
if(!CH.some(c=>c.id===S.cur))S.cur=CH[2].id;

/* ---------- مساعدات ---------- */
const nm=k=>(P[k]||[k])[0],fn=k=>nm(k).split(" ")[0];
const chan=id=>CH.find(c=>c.id===id);
const chName=c=>c.k==="dm"?nm(c.w):c.k==="group"?c.mb.filter(k=>k!==ME).map(fn).join("، "):c.n;
const members=c=>c.k==="dm"?[ME,c.w]:c.mb;
const msgBy=(c,i)=>{for(const x of c.m){if(x.i===+i)return x;const t=(x.th||[]).find(y=>y.i===+i);if(t)return t}return null};
const badge=c=>c.nt==="none"?0:c.k==="dm"||c.k==="group"?c.u:c.m.filter(x=>x.me).length&&c.u?c.m.filter(x=>x.me).length:0;
const unread=()=>CH.reduce((n,c)=>n+badge(c),0);
const prev=x=>x.del?"رسالة محذوفة":x.b||(x.swq?"استفسار عن مهمة":x.swu?"طلب تنفيذ فوري":x.swc?(x.swc==="am"?"مراجعة بداية اليوم":"مراجعة نهاية اليوم"):x.act?x.act.t:x.f?x.f[0]:"");
const pst=k=>{const p=PS[k];if(!p)return["o","متصل",""];return CAN_ATT?p:[p[0]==="n"?"n":"o",p[0]==="n"?"غير متصل":"متصل",""]};
const av=(k,s="")=>k==="click"?`<span class="sc-av ${s} sys">${X("zap")}</span>`:`<span class="sc-av ${s}" style="--h:${[...k].reduce((a,c)=>a+c.charCodeAt(0),0)%360}">${esc(nm(k).slice(0,1))}${k===ME?"":`<i class="sc-dot ${pst(k)[0]}"></i>`}</span>`;
const rich=s=>esc(s).replace(/@(\S+ \S+)/g,(q,n)=>Object.values(P).some(p=>p[0]===n)?`<mark class="${n===nm(ME)?"me":""}">@${n}</mark>`:q).replace(/\n/g,"<br>");
const canEdit=x=>x.w===ME&&!x.del&&x.at&&Date.now()-x.at<EDIT_MIN*60000;
const leftMin=x=>Math.max(0,EDIT_MIN-Math.floor((Date.now()-x.at)/60000));
const chip=id=>{const r=RC[id];if(!r)return `<span class="sc-rec">${X("hash")}${esc(id)}</span>`;
 if(r.np)return `<span class="sc-rec np" title="ليس لديك صلاحية على هذا السجل، فيظهر الرقم فقط">${X("lock")}<b>${esc(r.t)}</b></span>`;
 return `<a href="#" class="sc-rec" data-go="${r.go}" title="افتح ${esc(r.t)}">${X(W[r.w][1])}<b>${esc(r.t)}</b><span class="tag ${r.tone}">${esc(r.s)}</span></a>`};
const empty=(i,t,s="")=>`<div class="sc-empty">${X(i)}<b>${t}</b>${s?`<small>${s}</small>`:""}</div>`;
const say=t=>{S.toast=t;clearTimeout(S._tt);S._tt=setTimeout(()=>{S.toast="";paint()},2600)};
const canPost=c=>!c.ro; /* قناة الإعلانات للإدارة؛ الباقي يرد في موضوع */

/* ---------- الرسائل ---------- */
const actMsg=(c,x)=>{const a=x.act;return `<div class="sc-m act" data-m="${x.i}">${av("click")}<div class="b"><b class="sc-who">كليك <small class="num">${x.t}</small></b><div class="sc-act ${a.done||""}">${chip(a.i)}<p><b>${esc(a.t)}</b><small>${esc(a.s)}</small></p>
 ${a.done?`<em>${X(a.done==="ok"?"check-circle-2":"undo-2")}${esc(a.by)}</em>`:a.np?`<em class="np">${X("lock")}${esc(a.np)}</em>`:`<div class="row">${a.b.map((b,k)=>btn(k?"ghost":"primary","",b[1],`cact|${c.id}|${x.i}|${b[0]}`)).join("")}</div>`}</div></div></div>`};
const swMsg=(c,x)=>{if(x.swq){const q=SWD.db.qa.find(y=>y.id===x.swq);if(!q)return "";return `<div class="sc-m act" data-m="${x.i}">${av(q.by)}<div class="b"><b class="sc-who">${esc(nm(q.by))} <small class="num">${x.t}</small></b>${SWD.qaCard(q,"mona")}</div></div>`}const u=x.swu&&SWD.db.urg.find(y=>y.id===x.swu);return `<div class="sc-m act" data-m="${x.i}">${av(x.swu?u.by:"click")}<div class="b"><b class="sc-who">${x.swu?esc(nm(u.by)):"كليك"} <small class="num">${x.t}</small></b>${x.swu?SWD.urgCard(u):SWD.card("mona",x.swc)}</div></div>`};
const msgH=(c,x,o={})=>{if(x.sys)return `<div class="sc-sys">${esc(x.b)}</div>`;if(SWD&&(x.swc||x.swu||x.swq))return swMsg(c,x);if(x.act)return actMsg(c,x);
 const g=o.g,mine=x.w===ME;
 return `<div class="sc-m ${g?"g":""} ${x.me?"men":""} ${S.jump===x.i?"jump":""}" data-m="${x.i}">${g?`<time class="num gt">${x.t}</time>`:av(x.w)}<div class="b">${g?"":`<b class="sc-who"><button type="button" data-sc="prof|${x.w}">${esc(nm(x.w))}</button> <small class="num">${x.d?"أمس ":""}${x.t}</small></b>`}
 ${x.pin?`<span class="pn">${X("pin")}مثبّتة</span>`:""}${x.fw?`<span class="pn">${X("forward")}محوّلة من ${esc(x.fw)}</span>`:""}
 ${x.del?`<p class="del">${X("ban")}حُذفت هذه الرسالة.</p>`:S.edit===x.i?`<form class="sc-edit" data-scf="edit|${c.id}|${x.i}"><textarea name="b" rows="2" aria-label="عدّل الرسالة">${esc(x.b)}</textarea><div><button type="submit" class="btn btn-primary sc-b">حفظ</button>${btn("ghost","","إلغاء","cedit|")}<small>يبقى ${leftMin(x)} دقيقة على انتهاء مهلة التعديل · Esc للإلغاء</small></div></form>`
  :`${x.b?`<div class="mp">${rich(x.b)}${x.ed?` <small class="ed" title="عُدّلت ${x.ed}">(معدّلة)</small>`:""}</div>`:""}${x.f?`<button type="button" class="sc-file" data-sc="noop">${X(x.f[2]==="image"?"image":"file-text")}<span><b>${esc(x.f[0])}</b><small class="num">${x.f[1]}</small></span>${X("download")}</button>`:""}${x.rec?chip(x.rec):""}${x.task?`<a href="#" class="sc-rec" data-go="tcTask">${X("square-check-big")}<b>${esc(x.task)}</b><span class="tag n">مهمة من الرسالة</span></a>`:""}`}
 <div class="mf">${Object.entries(x.re||{}).map(([e,u])=>`<button type="button" class="sc-re ${u.includes(ME)?"on":""}" data-sc="re|${c.id}|${x.i}|${e}" title="${u.map(nm).join("، ")}">${e} <span class="num">${u.length}</span></button>`).join("")}
 ${(x.th||[]).length&&!o.ro?`<button type="button" class="sc-tl" data-sc="thr|${c.id}|${x.i}">${[...new Set(x.th.map(t=>t.w))].slice(0,3).map(k=>av(k,"xs")).join("")}<b>${x.th.length===1?"رد واحد":x.th.length===2?"ردّان":x.th.length+" ردود"}</b><small>آخر رد ${x.th[x.th.length-1].t}</small></button>`:""}</div></div>
 ${o.ro||x.del||S.edit===x.i?"":`<span class="sc-ma">${["✅","👀","👍"].map(e=>`<button type="button" class="sc-ic em" data-sc="re|${c.id}|${x.i}|${e}" aria-label="تفاعل ${e}">${e}</button>`).join("")}<button type="button" class="sc-ic tx rp" data-sc="thr|${c.id}|${x.i}" title="رد في موضوع (أو اضغط الرسالة مرتين)">${X("reply")}<span>رد</span></button>${ic(S.sv.includes(x.i)?"bookmark-check":"bookmark","احفظها لاحقاً","save|"+x.i,S.sv.includes(x.i)?"on":"")}${mine&&canEdit(x)?ic("pencil","تعديل (يبقى "+leftMin(x)+" د)","cedit|"+x.i):""}${ic("ellipsis","المزيد","more|"+c.id+"|"+x.i)}</span>`}</div>`};
const list=(c,ro)=>{let p=null,d=null,o="";const L=S.cq&&!ro?c.m.filter(x=>prev(x).includes(S.cq)||nm(x.w).includes(S.cq)):c.m;
 if(!S.cq)o+=`<div class="sc-intro">${c.k==="dm"?av(c.w,"lg"):`<span class="sc-hash">${X(c.k==="private"?"lock":c.k==="group"?"users":"hash")}</span>`}<b>${c.k==="dm"?esc(nm(c.w)):c.k==="group"?"مجموعة "+esc(chName(c)):"#"+esc(c.n)}</b><small>${c.k==="dm"?"هذه بداية رسائلكما المباشرة. لا يراها غيركما، ولا يقرؤها مدير الدردشة.":c.k==="group"?"لا يراها إلا أعضاؤها.":esc(c.de||"")}</small></div>`;
 L.forEach((x,k)=>{if(x.d!==d){d=x.d;o+=`<div class="sc-day"><span>${d?"أمس":"اليوم"}</span></div>`;p=null}
  if(!ro&&c.nl!=null&&k===c.nl&&k>0&&!S.cq){o+=`<div class="sc-nl"><span>رسائل جديدة</span></div>`;p=null}
  o+=msgH(c,x,{g:p&&p.w===x.w&&!x.me&&!p.act&&!x.act&&!p.sys&&mnt(x.t)-mnt(p.t)<=5,ro});p=x});
 return S.cq&&!L.length?empty("search","لا نتائج في هذه القناة"):o};
const modOf=c=>W[c.s]?c.s:Object.keys(W)[0];
const composer=(c,k="")=>{const key=c.id+k,d=S.dr[key]||{},w=modOf(c);
 if(!k&&!canPost(c))return `<p class="sc-ro">${X("lock")}النشر هنا للإدارة. يمكنك الرد في موضوع على أي رسالة.</p>`;
 if(c.arch)return `<p class="sc-ro">${X("archive")}هذه القناة مؤرشفة.</p>`;
 return `<form class="sc-cmp" data-scf="msg|${c.id}|${k}"><div class="sc-sug" data-sug hidden></div><div class="bx">
 ${d.rec||d.f?`<div class="sc-att">${d.rec?chip(d.rec):""}${d.f?`<span class="sc-file">${X(d.f[2]==="image"?"image":"file-text")}<span><b>${esc(d.f[0])}</b><small>${d.f[1]}</small></span></span>`:""}${ic("x","إزالة","unatt|"+key)}</div>`:""}
 <textarea name="b" rows="1" data-key="${key}" placeholder="${k==="t"?"اكتب رداً…":"اكتب في "+(c.k==="dm"?esc(nm(c.w)):"#"+esc(chName(c)))}" aria-label="رسالة">${esc(d.b||"")}</textarea>
 <div class="tb">${ic("paperclip","إرفاق ملف","att|"+key)}${ic("smile","إيموجي","emo|"+key)}${ic("at-sign","الإشارة إلى زميل","ins|"+key+"|@")}<button type="button" class="sc-ic tx" data-sc="crec|${key}|${w}" title="أرفق ${W[w][2]} من ${W[w][0]}">${X(W[w][1])}${k?"":`<span>${W[w][2]}</span>`}</button>${k?`<label class="als"><input type="checkbox" name="also">للقناة أيضاً</label>`:""}
 <span class="fx"></span>${k?"":`<small class="hint">Enter للإرسال · Shift+Enter لسطر جديد</small>`}${k?"":ic("clock","إرسال لاحقاً","sch|"+c.id)}<button class="btn btn-primary sc-b sn" aria-label="إرسال">${X("send")}</button></div></div>
 ${!k&&c.k==="dm"&&pst(c.w)[0]==="n"&&(d.b||"").trim()?`<p class="sc-late">${X("moon")}${esc(fn(c.w))} انصرفت. <button type="button" class="lk" data-sc="schgo2|${c.id}|غداً 09:00">أرسلها غداً 09:00</button></p>`:""}</form>`};

/* ---------- القائمة الجانبية ---------- */
const row=c=>`<button type="button" class="sc-cr ${S.view==="ch"&&!S.q&&c.id===S.cur?"on":""} ${c.u&&c.nt!=="none"?"un":""} ${c.nt==="none"?"mu":""}" data-sc="chan|${c.id}">${c.k==="dm"?av(c.w,"sm"):X(c.k==="group"?"users":c.k==="private"?"lock":"hash")}<span>${esc(chName(c))}</span>${(S.dr[c.id]||{}).b&&c.id!==S.cur?X("pencil","dr"):""}${c.nt==="none"?X("bell-off","mu"):badge(c)?`<em class="num">${badge(c)}</em>`:c.u?`<i class="ud"></i>`:""}</button>`;
const sec=(k,t,L,add,nw)=>L.length||add?`<div class="sc-gh"><button type="button" data-sc="col|${k}" aria-expanded="${!S.col[k]}">${X(S.col[k]?"chevron-left":"chevron-down")}${t}${nw||""}</button>${add||""}</div>${(S.col[k]?L.filter(c=>c.u):L).map(row).join("")}`:"";
const lastT=c=>{const x=c.m[c.m.length-1];return x?mnt(x.t)-x.d*1440:-9999};
const side=()=>{const men=CH.reduce((n,c)=>n+(c.u?c.m.filter(x=>x.me).length:0),0),dr=Object.keys(S.dr).filter(k=>(S.dr[k].b||"").trim()).length+S.sch.length,th=CH.reduce((n,c)=>n+c.m.filter(x=>(x.th||[]).length).length,0),
 qk=(v,i,t,n,r,nw)=>`<button type="button" class="sc-cr q ${S.view===v&&!S.q?"on":""}" data-sc="view|${v}">${X(i)}<span>${t}${nw?" "+NEW:""}</span>${n?`<em class="num ${r?"":"n"}">${n}</em>`:""}</button>`;
 return `<aside class="sc-side"><div class="sc-sh"><b>الدردشة<small class="sc-prg">${PRGN}</small></b>${ic("settings-2","إعدادات الدردشة","settings")}${ic("square-pen","رسالة جديدة","newmsg")}</div>
 <label class="sc-gs">${X("search")}<input data-scq placeholder="ابحث في كل الرسائل" value="${esc(S.q)}" aria-label="ابحث في كل الرسائل"></label>
 <div class="sc-scroll">${qk("th","messages-square","المواضيع",th)}${qk("men","at-sign","الإشارات",men,1)}${qk("un","mail","غير مقروء",CH.filter(c=>c.u&&c.nt!=="none").length,0,1)}${qk("sv","bookmark","المحفوظ",S.sv.length,0,1)}${qk("dr","pencil","المسودات والمجدولة",dr,0,1)}${qk("dir","users","الزملاء",0,0,1)}
 ${sec("star","المميّزة",CH.filter(c=>c.star),"",NEW)}
 ${Object.keys(W).map(s=>sec(s,W[s][0],CH.filter(c=>c.s===s&&!c.star),ic("plus","قناة جديدة في "+W[s][0],"newch|"+s),s===Object.keys(W)[0]?`<small class="sc-why" title="القنوات مجمّعة حسب الموديول (chat_channels.module)">${NEW}</small>`:"")).join("")}
 ${sec("co","الشركة",CH.filter(c=>c.s==="co"&&!c.star),ic("compass","تصفّح القنوات","browse")+ic("plus","قناة جديدة","newch|co"))}
 ${sec("dm","الرسائل المباشرة",CH.filter(c=>c.s==="dm"&&!c.star).sort((a,b)=>lastT(b)-lastT(a)),ic("plus","مراسلة زميل","newmsg"))}</div>
 <div class="sc-sf">${X("shield-check")}<small>الرسائل المباشرة خاصة: لا يقرأ مدير الدردشة محادثات ليس طرفاً فيها.</small></div></aside>`};

/* ---------- العروض البديلة ---------- */
const hit=(c,x)=>`<button type="button" class="sc-hit" data-sc="jump|${c.id}|${x.i}">${av(x.act?"click":x.w,"sm")}<span><b>${esc(nm(x.act?"click":x.w))} <small>${c.k==="dm"?"رسالة مباشرة":c.k==="group"?"مجموعة":"#"+esc(c.n)} · ${x.d?"أمس":x.t}</small></b><em>${S.q?esc(prev(x)).split(esc(S.q)).join(`<mark>${esc(S.q)}</mark>`):esc(prev(x))}</em></span></button>`;
const box=(t,s,h,x="")=>`<section class="sc-main"><div class="sc-cvh">${ic("arrow-right","القنوات","side","sc-bk")}<div class="tt"><b>${t}</b><small>${s}</small></div>${x}</div><div class="sc-hits">${h}</div></section>`;
const all=()=>CH.flatMap(c=>c.m.flatMap(x=>[[c,x],...(x.th||[]).map(t=>[c,t])]));
const dirV=()=>box(`الزملاء ${NEW}`,CAN_ATT?"الحالة من الحضور والبريك والمؤقت (لديك صلاحية عرض الحضور)":"متصل أو غير متصل",
 `<div class="sc-dir">${Object.keys(P).filter(k=>k!==ME&&k!=="click").map(k=>{const p=pst(k);return `<div class="sc-pc">${av(k,"lg")}<span><b>${esc(nm(k))}</b><small>${esc(P[k][1])}</small><span class="sc-st ${p[0]}"><i></i>${esc(p[1])}${p[2]?" · "+esc(p[2]):""}</span></span>${ic("message-circle","مراسلة","dmto|"+k)}</div>`}).join("")}</div>
 <p class="sc-note">${X("info")}من لا يملك صلاحية عرض الحضور يرى «متصل / غير متصل» فقط. التفاصيل من <code>chat/presence</code> (C5).</p>`);
const altV=()=>{
 if(S.q){const r=all().filter(([c,x])=>!x.sys&&(prev(x).includes(S.q)||nm(x.w).includes(S.q)||(x.f&&x.f[0].includes(S.q))));
  return box(`نتائج «${esc(S.q)}»`,`${r.length} نتيجة · في القنوات التي أنت عضو فيها فقط ${NEW}`,r.map(([c,x])=>hit(c,x)).join("")||empty("search","لا نتائج","جرّب كلمة أخرى، أو اسم زميل، أو اسم ملف"),ic("x","مسح البحث","q|"))}
 if(S.view==="dir")return dirV();
 if(S.view==="un")return box("غير مقروء","افتح القناة لتُعلَّم مقروءة",CH.filter(c=>c.u&&c.nt!=="none").map(c=>`<div class="sc-hg"><button type="button" class="hd" data-sc="chan|${c.id}">${esc(c.k==="dm"?nm(c.w):"#"+chName(c))} <span class="num">${c.u}</span></button>${c.m.slice(-c.u).map(x=>hit(c,x)).join("")}</div>`).join("")||empty("check-check","كل شيء مقروء"),btn("ghost","check-check","تعليم الكل مقروءاً","readall"));
 if(S.view==="men")return box("الإشارات","الرسائل التي أشار فيها أحد إليك",all().filter(([c,x])=>x.me||(x.b||"").includes("@"+nm(ME))).map(([c,x])=>hit(c,x)).join("")||empty("at-sign","لم يُشر إليك أحد بعد"));
 if(S.view==="th")return box("المواضيع","المحادثات التي بدأتها أو رددت فيها",CH.flatMap(c=>c.m.filter(x=>(x.th||[]).length).map(x=>`<div class="sc-hg">${hit(c,x)}${x.th.slice(-2).map(t=>`<p>${av(t.w,"xs")}<b>${esc(fn(t.w))}</b> ${esc(prev(t))}</p>`).join("")}${btn("ghost","reply","رد","thr|"+c.id+"|"+x.i)}</div>`)).join("")||empty("messages-square","لا توجد مواضيع بعد"));
 if(S.view==="sv")return box(`المحفوظ ${NEW}`,"رسائل حفظتها لترجع لها",all().filter(([c,x])=>S.sv.includes(x.i)).map(([c,x])=>`<div class="sc-hg f">${hit(c,x)}${ic("check","انتهيت منها","save|"+x.i)}</div>`).join("")||empty("bookmark","لا يوجد محفوظ","احفظ أي رسالة من العلامة التي تظهر عند المرور عليها"));
 if(S.view==="dr"){const d=Object.entries(S.dr).filter(([k,v])=>(v.b||"").trim());return box(`المسودات والمجدولة ${NEW}`,"المسودة تُحفظ على هذا الجهاز، والمجدولة تُرسل في موعدها من الخادم",
  d.map(([k,v])=>{const c=CH.find(c=>k.startsWith(c.id));return c?`<button type="button" class="sc-hit" data-sc="chan|${c.id}">${X("pencil")}<span><b>${esc(c.k==="dm"?nm(c.w):"#"+chName(c))} <small>مسودة</small></b><em>${esc(v.b)}</em></span></button>`:""}).join("")+
  S.sch.map((s,k)=>`<div class="sc-hg f"><div class="sc-hit">${X("clock")}<span><b>${esc(chName(chan(s.c)))} <small>تُرسل ${esc(s.at)}</small></b><em>${esc(s.b)}</em></span></div>${btn("ghost","send","أرسل الآن","schnow|"+k)}${ic("trash-2","إلغاء","schx|"+k)}</div>`).join("")||empty("pencil","لا مسودات ولا رسائل مجدولة"))}
 return ""};

/* ---------- المحادثة ---------- */
const files=c=>c.m.filter(x=>x.f&&!x.del),pins=c=>c.m.filter(x=>x.pin&&!x.del),recs=c=>[...new Set(c.m.map(x=>x.rec||(x.act&&x.act.i)).filter(Boolean))];
const conv=(c,dock)=>{const w=modOf(c),tabs=[["msg","الرسائل",0],["file","الملفات",files(c).length],["pin","المثبّتة",pins(c).length],["rec","السجلات",recs(c).length]],p=c.k==="dm"?pst(c.w):null;
 return `<section class="sc-main"><div class="sc-cvh">${dock?`<select class="sc-sel" data-scdock aria-label="القناة">${CH.filter(x=>x.s===c.s||x.k!=="public"&&x.k!=="private").map(x=>`<option value="${x.id}" ${x.id===c.id?"selected":""}>${esc(x.k==="dm"?nm(x.w):x.k==="group"?chName(x):"#"+x.n)}</option>`).join("")}</select>`
  :`${ic("arrow-right","القنوات","side","sc-bk")}${c.k==="dm"?"":`<button type="button" class="sc-ic ${c.star?"y":""}" data-sc="star|${c.id}" title="${c.star?"إزالة من المميّزة":"إضافة إلى المميّزة"}">${X("star")}</button>`}<div class="tt"><b>${c.k==="dm"?esc(nm(c.w)):(c.k==="private"?X("lock"):c.k==="group"?X("users"):"# ")+esc(chName(c))}</b><small>${c.k==="dm"?`<span class="sc-st ${p[0]}"><i></i>${esc(p[1])}${p[2]?" · "+esc(p[2]):""}</span>`:esc(c.de||"")}</small></div>
  ${c.k==="dm"?"":`<button type="button" class="sc-mbs" data-sc="info" title="الأعضاء">${members(c).slice(0,3).map(k=>av(k,"xs")).join("")}<span class="num">${members(c).length}</span></button>`}
  <label class="sc-cs">${X("search")}<input data-sccq placeholder="ابحث في هذه القناة" value="${esc(S.cq)}" aria-label="ابحث في هذه القناة"></label>${ic("panel-left","التفاصيل","info",S.info?"on":"")}`}
  ${dock?ic("maximize-2","افتح في الدردشة","full|"+c.id)+ic("x","إغلاق","dock"):""}</div>
 ${dock?"":`<div class="sc-tabs">${tabs.map(t=>`<button type="button" class="${S.tab===t[0]?"on":""}" data-sc="tab|${t[0]}">${t[1]}${t[2]?` <span class="num">${t[2]}</span>`:""}</button>`).join("")}</div>`}
 ${S.tab==="msg"||dock?`<div class="sc-msgs" data-msgs>${list(c)}</div>${composer(c)}`:`<div class="sc-hits">${S.tab==="file"?files(c).map(x=>`<div class="sc-hg f">${hit(c,x)}<button type="button" class="sc-file sm" data-sc="noop">${X("download")}</button></div>`).join("")||empty("paperclip","لا توجد ملفات بعد","تظهر هنا الصور والملفات والمذكرات الصوتية المرسلة في القناة")
  :S.tab==="pin"?pins(c).map(x=>`<div class="sc-hg f">${hit(c,x)}${ic("pin-off","إلغاء التثبيت","pin|"+c.id+"|"+x.i)}</div>`).join("")||empty("pin","لا توجد رسائل مثبّتة","ثبّت القرارات والروابط من «المزيد» على الرسالة")
  :`<p class="sc-note">${X("info")}السجلات المذكورة في القناة بحالتها الآن، بصلاحيتك. السجل الذي لا تملك صلاحيته يظهر برقمه فقط.</p>`+recs(c).map(id=>`<div class="sc-rrow">${chip(id)}</div>`).join("")||empty(W[w][1],"لا توجد سجلات في هذه القناة")}</div>`}</section>`};
const thrP=c=>{const x=msgBy(c,S.thr);return x?`<aside class="sc-pan th"><div class="sc-cvh">${ic("arrow-right","رجوع للقناة","thr||","sc-bk")}<div class="tt"><b>موضوع</b><small>${esc(c.k==="dm"?nm(c.w):"#"+chName(c))}</small></div>${ic("x","إغلاق","thr||")}</div><div class="sc-msgs"><div class="sc-par">${msgH(c,x,{ro:1})}</div>${(x.th||[]).length?`<div class="sc-day"><span>${x.th.length===1?"رد واحد":x.th.length===2?"ردّان":x.th.length+" ردود"}</span></div>`:""}${(x.th||[]).map(t=>msgH(c,t,{ro:0})).join("")}</div>${composer(c,"t")}</aside>`:""};
const infoP=c=>`<aside class="sc-pan"><div class="sc-cvh">${ic("arrow-right","رجوع","info","sc-bk")}<div class="tt"><b>${c.k==="dm"?"تفاصيل المحادثة":"تفاصيل القناة"}</b></div>${ic("x","إغلاق","info")}</div><div class="sc-pb">
 ${c.k==="dm"?`<p class="sc-note">${X("shield-check")}الرسائل لكما فقط، ولا يقرؤها مدير الدردشة.</p>`:`<h4>الوصف</h4><p>${esc(c.de||"لا يوجد وصف بعد.")}</p>${W[c.s]?`<h4>القسم ${NEW}</h4><p>${X(W[c.s][1])} ${W[c.s][0]} · تظهر هنا رسائل النظام وسجلات ${W[c.s][0]}</p>`:""}`}
 <h4>إشعاراتك</h4><select class="sc-sel" data-scnt="${c.id}">${[["all","كل رسالة"],["men","الإشارات فقط"],["none","لا شيء (مكتومة)"]].map(o=>`<option value="${o[0]}" ${(c.nt||"all")===o[0]?"selected":""}>${o[1]}</option>`).join("")}</select>
 <h4>${c.k==="dm"?"الزميل":"الأعضاء "+members(c).length}</h4>${(c.k==="dm"?[c.w]:members(c)).map(k=>{const p=pst(k);return `<div class="sc-mini">${av(k,"sm")}<span><b>${esc(nm(k))}${k===ME?" (أنت)":""}</b><small class="sc-st ${k===ME?"g":p[0]}"><i></i>${k===ME?"متصلة":esc(p[1])+(p[2]?" · "+esc(p[2]):"")}</small></span>${k===ME||c.k==="dm"?"":ic("message-circle","مراسلة","dmto|"+k)}</div>`}).join("")}
 <div class="sc-pf">${c.k==="dm"?btn("ghost","user-plus","أضف زميلاً للمحادثة","grp|"+c.id):c.s==="co"&&c.id==="general"?"":btn("ghost","user-plus","إضافة أعضاء","cadd|"+c.id)+btn("ghost","log-out","مغادرة","leave|"+c.id)}</div></div></aside>`;

/* ---------- النوافذ ---------- */
const MOD=()=>{const o=S.mod;if(!o)return"";const dlg=(t,b,f,w)=>`<div class="ov sc-ov" data-scov><div class="modal sc-dlg ${w||""}" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="modal-h"><b>${t}</b>${ic("x","إغلاق","mx")}</div><div class="sc-db">${b}</div>${f?`<div class="modal-f">${f}</div>`:""}</div></div>`;
 if(o.k==="more"){const c=chan(o.c),x=msgBy(c,o.i),mine=x.w===ME,ce=canEdit(x),it=(i,t,a,s="",d="")=>`<button type="button" class="sc-mi ${d}" data-sc="${a}" ${d?"disabled":""}>${X(i)}<span><b>${t}</b>${s?`<small>${s}</small>`:""}</span></button>`;
  return dlg("الرسالة",`<blockquote class="sc-q">${esc(prev(x)).slice(0,140)}</blockquote>
  ${mine?it("pencil","تعديل",ce?"cedit|"+x.i:"noop",ce?`يبقى ${leftMin(x)} دقيقة من مهلة ${EDIT_MIN} دقيقة`:`انتهت مهلة التعديل (${EDIT_MIN} دقيقة)`,ce?"":"off")+it("trash-2","حذف","cdel|"+o.c+"|"+x.i,"تظهر للجميع «حُذفت هذه الرسالة»","")+`<small class="sc-why">${NEW} التعديل والحذف لصاحب الرسالة فقط وخلال المهلة (C4)</small>`:""}
  ${it("square-check-big","تحويل إلى مهمة","totask|"+o.c+"|"+x.i,"تُنشأ مهمة في مركز المهام ويُحفظ رابط الرسالة")}${it("forward","تحويل إلى قناة","fwd|"+o.c+"|"+x.i)}${it(x.pin?"pin-off":"pin",x.pin?"إلغاء التثبيت":"تثبيت في القناة","pin|"+o.c+"|"+x.i)}${it("mail","تعليم كغير مقروءة","unr|"+o.c+"|"+x.i)}${it("link","نسخ الرابط","copy")}${it("copy","نسخ النص","copyt")}`,"","sm")}
 if(o.k==="del")return dlg("حذف الرسالة؟",`<p>تظهر للجميع «حُذفت هذه الرسالة»، وتبقى الردود في موضوعها. لا يمكن التراجع.</p><blockquote class="sc-q">${esc(prev(msgBy(chan(o.c),o.i)))}</blockquote>`,btn("danger","trash-2","حذف","cdelgo|"+o.c+"|"+o.i)+btn("ghost","","إلغاء","mx"));
 if(o.k==="emo")return dlg("إيموجي",`<div class="sc-emo">${["👍","✅","👀","🙏","❤️","😄","🎉","🔥","👏","💯","🤝","⏰"].map(e=>`<button type="button" data-sc="${o.key?"emoin|"+o.key+"|"+e:"re|"+o.c+"|"+o.i+"|"+e}">${e}</button>`).join("")}</div>`,"","sm");
 if(o.k==="crec"){const L=Object.entries(RC).filter(([k,r])=>r.w===o.w&&!r.np);return dlg(`أرفق ${W[o.w][2]} ${NEW}`,`<p class="sc-note">${X("info")}يظهر السجل بحالته الآن لكل من يقرأ الرسالة، وبصلاحيته.</p>${L.map(([k,r])=>`<button type="button" class="sc-mi" data-sc="crecp|${o.key}|${k}">${X(W[r.w][1])}<span><b>${esc(r.t)}</b><small>${esc(r.s)}</small></span></button>`).join("")||empty("search","لا توجد سجلات")}`,"","sm")}
 if(o.k==="sch")return dlg(`إرسال لاحقاً ${NEW}`,`<blockquote class="sc-q">${esc((S.dr[o.c]||{}).b||"")}</blockquote>${["بعد ساعة","اليوم 16:00","غداً 09:00","الأحد 09:00"].map(t=>`<button type="button" class="sc-mi" data-sc="schgo2|${o.c}|${t}">${X("clock")}<span><b>${t}</b></span></button>`).join("")}<p class="sc-note">${X("info")}تُرسل من الخادم في موعدها حتى لو أغلقت المتصفح (chat_scheduled).</p>`,"","sm");
 if(o.k==="task"){const c=chan(o.c),x=msgBy(c,o.i);return dlg(`تحويل الرسالة إلى مهمة ${NEW}`,`<div class="sc-fl"><label>العنوان<input class="sc-inp" data-sct value="${esc(prev(x).replace(/@\S+ \S+\s*/,""))}"></label><label>اللوحة<select class="sc-sel" data-sctb><option>مهام ${W[modOf(c)][0]}</option><option>مهامي</option></select></label><label>المسؤول<select class="sc-sel" data-scta>${members(c).filter(k=>k!=="click").map(k=>`<option value="${k}">${esc(nm(k))}</option>`).join("")}</select></label></div><p class="sc-note">${X("link")}يُحفظ رابط الرسالة في المهمة${x.rec?"، ومعها "+esc(x.rec):""}.</p>`,btn("primary","check","إنشاء المهمة","taskgo|"+o.c+"|"+o.i)+btn("ghost","","إلغاء","mx"))}
 if(o.k==="fwd")return dlg("تحويل إلى",`${CH.filter(c=>c.id!==o.c&&canPost(c)).map(c=>`<button type="button" class="sc-mi" data-sc="fwdgo|${o.c}|${o.i}|${c.id}">${c.k==="dm"?av(c.w,"sm"):X(c.k==="private"?"lock":c.k==="group"?"users":"hash")}<span><b>${esc(c.k==="dm"?nm(c.w):chName(c))}</b></span></button>`).join("")}`,"","sm");
 if(o.k==="newmsg"){const q=o.q||"";return dlg("رسالة جديدة",`<p class="sc-note">زميل واحد لرسالة مباشرة، أو حتى 8 لمجموعة.</p><input class="sc-inp" data-scpq placeholder="ابحث عن زميل" value="${esc(q)}"><div class="sc-pk">${Object.keys(P).filter(k=>k!==ME&&k!=="click"&&nm(k).includes(q)).map(k=>`<button type="button" class="sc-mi ${o.sel.includes(k)?"on":""}" data-sc="nmt|${k}">${av(k,"sm")}<span><b>${esc(nm(k))}</b><small>${esc(P[k][1])} · ${esc(pst(k)[1])}</small></span>${o.sel.includes(k)?X("check"):""}</button>`).join("")}</div>`,btn("primary","","ابدأ","nmgo",o.sel.length?"":"disabled")+btn("ghost","","إلغاء","mx"),"sm")}
 if(o.k==="newch")return dlg("قناة جديدة",`<div class="sc-fl"><label>الاسم<input class="sc-inp" data-scn placeholder="مثال: مبيعات-جدة"></label><label>عن ماذا هي؟ (اختياري)<input class="sc-inp" data-scd></label><label>القسم ${NEW}<select class="sc-sel" data-scs>${[["co","الشركة"],...Object.entries(W).map(([k,v])=>[k,v[0]])].map(x=>`<option value="${x[0]}" ${x[0]===o.s?"selected":""}>${x[1]}</option>`).join("")}</select></label>
  <div class="sc-rad"><label><input type="radio" name="sck" value="public" checked><span><b>عامة</b><small>يجدها وينضم إليها أي موظف.</small></span></label><label><input type="radio" name="sck" value="private"><span><b>خاصة</b><small>لا يراها إلا من تضيفهم.</small></span></label></div></div>${o.err?`<p class="sc-err">${esc(o.err)}</p>`:""}`,btn("primary","","إنشاء","newchgo")+btn("ghost","","إلغاء","mx"),"sm");
 if(o.k==="browse"){const L=PUB.filter(p=>!CH.some(c=>c.id===p.id));return dlg("تصفّح القنوات",L.map(p=>`<div class="sc-mi">${X("hash")}<span><b>${esc(p.n)}</b><small>${esc(p.de)} · ${p.mb.length} أعضاء</small></span>${btn("ghost","","انضمام","join|"+p.id)}</div>`).join("")||empty("check","أنت في كل القنوات العامة"),"","sm")}
 if(o.k==="cadd"){const c=chan(o.c);return dlg("إضافة أعضاء",Object.keys(P).filter(k=>k!=="click"&&!members(c).includes(k)).map(k=>`<div class="sc-mi">${av(k,"sm")}<span><b>${esc(nm(k))}</b><small>${esc(P[k][1])}</small></span>${btn("ghost","","إضافة","caddgo|"+o.c+"|"+k)}</div>`).join("")||empty("users","الكل أعضاء"),"","sm")}
 if(o.k==="leave")return dlg("مغادرة القناة؟",`<p>لن تصلك رسائلها، ويمكنك الانضمام مرة أخرى إن كانت عامة.</p>`,btn("danger","log-out","مغادرة","leavego|"+o.c)+btn("ghost","","إلغاء","mx"),"sm");
 if(o.k==="prof"){const k=o.w,p=pst(k);return dlg(esc(nm(k)),`<div class="sc-prof">${av(k,"xl")}<b>${esc(nm(k))}</b><small>${esc(P[k][1])}</small>${k==="click"?"":`<span class="sc-st ${p[0]}"><i></i>${esc(p[1])}${p[2]?" · "+esc(p[2]):""}</span>`}</div>`,k===ME||k==="click"?"":btn("primary","message-circle","مراسلة","dmto|"+k)+btn("ghost","user-round","الملف","noop",'data-go="hrEmployeeShow"'),"sm")}
 if(o.k==="settings"){const R=(t,h,c,nw)=>`<div class="sx-rule sc-rule"><div><b>${t}${nw?NEW:""}</b>${h?`<small>${h}</small>`:""}</div>${c}</div>`,T=on=>`<button type="button" class="sw ${on?"on":""}" data-sc="swt" role="switch" aria-checked="${on?"true":"false"}"></button>`,SL=(L,v)=>`<select class="sc-sel sc-ss">${L.map(x=>`<option ${x===v?"selected":""}>${x}</option>`).join("")}</select>`,
   C=(i,t,d,b,nw)=>`<section class="sc-card"><header>${X(i)}<div><b>${t}${nw?NEW:""}</b>${d?`<small>${d}</small>`:""}</div></header>${b}</section>`;
  return dlg("إعدادات الدردشة",`<div class="sc-scope">${X("layers")}<div><b>دردشة ${PRGN}</b><small>منفصلة عن دردشة البرامج التانية: القنوات والرسائل وقنوات الموديولات هنا خاصة بالبرنامج ده بس.</small></div></div>
  ${C("hash","القنوات","مين يعمل قنوات، وإيه اللي يحصل للقديمة.",R("الموظفون ينشئون قنوات","عند الإيقاف، مديرو الدردشة فقط.",T(1))+R("الأرشفة","مدير القناة أو مدير الدردشة. الرسائل تبقى للقراءة.",T(1)))}
  ${C("blocks","قنوات الموديولات","قناة جاهزة لكل موديول في "+PRGN+"، ورسائل النظام فيها.",`<div class="sc-mt"><table><thead><tr><th>الموديول</th><th>قناة جاهزة</th><th>رسائل النظام</th><th>اعتماد من الرسالة</th></tr></thead><tbody>${MODS.map(r=>`<tr><td><b>${r[0]}</b></td><td>${T(r[1])}</td><td>${T(r[2])}</td><td>${T(r[3])}</td></tr>`).join("")}</tbody></table></div><p class="sc-note">${X("key-round")}زر الاعتماد يظهر لمن يملك الصلاحية فقط، ويمر على نفس مسار الاعتماد في الشاشة.</p>`,1)}
  ${C("message-square-text","الرسائل","التعديل والحذف والملفات والاحتفاظ.",R("تعديل الرسالة وحذفها","لصاحب الرسالة فقط.",SL(["أول 15 دقيقة","أول ساعة","أي وقت","ممنوع"],"أول 15 دقيقة"),1)+R("المذكرات الصوتية","",T(1))+R("كتابة نص المذكرة","تحتاج خدمة تفريغ، ولها تكلفة.",T(0))+R("أقصى حجم للملف","",`<span class="sx-num"><input class="num" value="25"><em>ميجا</em></span>`)+R("الاحتفاظ بالرسائل","",SL(["دائماً","سنتان","سنة"],"دائماً")))}
  ${C("user-round-check","حالة الزملاء","من الحضور والبريك والمؤقت.",R("تفاصيل الحضور للجميع","عند الإيقاف يراها من يملك صلاحية عرض الحضور، والباقي يرى «متصل / غير متصل».",T(0)),1)}
  <p class="sc-note">${X("lock")}الرسائل المباشرة لا يقرؤها إلا أصحابها، ومدير الدردشة لا يقرأ محادثات ليس طرفاً فيها.</p>`,btn("primary","check","حفظ","setok")+btn("ghost","","إلغاء","mx"),"wd")}
 return ""};

/* ---------- الرسم ---------- */
const full=()=>{const c=chan(S.cur);return `<div class="sc ${S.ls?"ls":""}">${side()}${S.q||S.view!=="ch"?altV():conv(c)+(S.thr!=null?thrP(c):S.info?infoP(c):"")}</div>`};
const shell=()=>`<div id="sc-root">${full()}${MOD()}${S.toast?`<div class="sc-toast" role="status">${X("check")}${esc(S.toast)}</div>`:""}</div>`;
const dockC=()=>{const w=modFor(window.CERP_PAGE);let c=chan(S.dockC)||CH.find(c=>c.s===w)||CH.find(c=>c.k==="dm");return c};
const dockH=()=>{const c=dockC();return `<aside class="sc-dock ${S.dockOpen?"open":""}" id="sc-dock" aria-label="الدردشة">${S.dockOpen?(S.thr!=null&&S.dockT===c.id?thrP(c).replace("sc-pan","sc-pan in"):conv(c,1)):""}${S.dockOpen?MOD():""}${S.toast&&S.dockOpen?`<div class="sc-toast" role="status">${X("check")}${esc(S.toast)}</div>`:""}</aside>`};
const keepScroll=fn=>{const m=document.querySelector("[data-msgs]"),near=m?m.scrollHeight-m.scrollTop-m.clientHeight<80:1,st=m?m.scrollTop:0;fn();const n=document.querySelector("[data-msgs]");if(n)n.scrollTop=near||S._bottom?n.scrollHeight:st;S._bottom=0};
const focusKey=key=>setTimeout(()=>{const t=document.querySelector(`textarea[data-key="${key}"]`);if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}},0);
function paint(){const fo=document.activeElement,fk=fo&&(fo.dataset||{}).key,fq=fo&&fo.hasAttribute&&(fo.hasAttribute("data-scq")?"[data-scq]":fo.hasAttribute("data-sccq")?"[data-sccq]":fo.hasAttribute("data-scpq")?"[data-scpq]":null),sel=fo&&fo.selectionStart;
 keepScroll(()=>{const r=document.getElementById("sc-root");if(r)r.outerHTML=shell();const d=document.getElementById("sc-dock");if(d)d.outerHTML=dockH();});
 updBadge();if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}});
 const back=fk?document.querySelector(`textarea[data-key="${fk}"]`):fq?document.querySelector(fq):null;if(back){back.focus();const q=S._end?back.value.length:sel;S._end=0;try{back.setSelectionRange(q,q)}catch(_){}}
 if(S.jump!=null){const e=document.querySelector(`[data-m="${S.jump}"]`);if(e)e.scrollIntoView({block:"center"});setTimeout(()=>{S.jump=null},1600)}}
const updBadge=()=>{const n=unread(),b=document.querySelector("[data-scbtn] .sc-bd");if(b){b.textContent=n;b.hidden=!n}const r=document.querySelector(".rail .rl-chat");if(r){let e=r.querySelector(".rl-bd");if(!n){if(e)e.remove()}else{if(!e){e=document.createElement("em");e.className="rl-bd num";r.appendChild(e)}e.textContent=n}}};

/* ---------- الإرسال ---------- */
const send=(c,k,b,also)=>{const key=c.id+k,d=S.dr[key]||{};if(!(b||"").trim()&&!d.f&&!d.rec)return;
 const x=m(ME,clock(),b.trim(),{at:Date.now(),...(d.f?{f:d.f}:{}),...(d.rec?{rec:d.rec}:{})});delete S.dr[key];
 if(k==="t"){const r=msgBy(c,S.thr);(r.th=r.th||[]).push(x);if(also)c.m.push(m(ME,x.t,x.b,{at:x.at,th0:1}))}else{c.m.push(x);c.nl=null}S._bottom=1};
const live=()=>{if(S._live)return;S._live=1; /* C3: بدل السؤال كل 10 ثوانٍ، الرسالة توصل لحظياً من CxRealtime موضوع chat */
 setTimeout(()=>{const c=chan("d-fahd");c.m.push(m("fahd",clock(),"وصلت الفاتورة، أرفقتها على القيد 10482. ممكن تعتمديه؟",{rec:"قيد 10482"}));if(!(S.view==="ch"&&S.cur===c.id&&(window.CERP_PAGE==="staffChat"||S.dockOpen&&S.dockC===c.id)))c.u++;say("رسالة جديدة من فهد الحربي");paint()},25000)};

/* ---------- الأفعال ---------- */
const A={noop:()=>{},
 chan:id=>{const c=chan(id);S.q="";S.cq="";S.view="ch";S.tab="msg";if(id!==S.cur)S.thr=null;S.cur=id;S.ls=0;CH.forEach(x=>{if(x.id!==id)x.nl=null});if(c.u){c.nl=c.m.length-c.u;c.u=0}c.m.forEach(x=>{x.me=x.me?2:0});S._bottom=1;if(S.dockOpen&&window.CERP_PAGE!=="staffChat"){S.dockC=id}else history.replaceState(null,"","?c="+id)},
 view:v=>{S.view=v;S.q="";S.thr=null;S.ls=0},tab:t=>{S.tab=t},col:k=>{S.col[k]=!S.col[k]},info:()=>{S.info=S.info?0:1;S.thr=null},star:id=>{const c=chan(id);c.star=c.star?0:1;say(c.star?"أُضيفت إلى المميّزة":"أُزيلت من المميّزة")},
 q:v=>{S.q=v||""},
 jump:(c,i)=>{const ch=chan(c),root=ch.m.find(x=>x.i===+i||(x.th||[]).some(t=>t.i===+i));A.chan(c);if(root&&root.i!==+i){S.thr=root.i}S.jump=root?root.i:+i;S._bottom=0},
 thr:(c,i)=>{S.thr=i?+i:null;S.info=0;if(i&&S.dockOpen&&window.CERP_PAGE!=="staffChat")S.dockT=c},
 re:(c,i,e)=>{const x=msgBy(chan(c),i);x.re=x.re||{};const u=x.re[e]=x.re[e]||[],k=u.indexOf(ME);k>-1?u.splice(k,1):u.push(ME);if(!u.length)delete x.re[e];S.mod=null},
 save:i=>{i=+i;const k=S.sv.indexOf(i);k>-1?S.sv.splice(k,1):S.sv.push(i);say(k>-1?"أُزيلت من المحفوظ":"حُفظت في «المحفوظ»")},
 more:(c,i)=>{S.mod={k:"more",c,i:+i}},mx:()=>{S.mod=null},
 cedit:i=>{S.mod=null;S.edit=i?+i:null},cdel:(c,i)=>{S.mod={k:"del",c,i:+i}},cdelgo:(c,i)=>{const x=msgBy(chan(c),i);x.del=1;S.mod=null;say("حُذفت الرسالة")},
 pin:(c,i)=>{const ch=chan(c),x=msgBy(ch,i);x.pin=x.pin?0:1;S.mod=null;if(x.pin)ch.m.push({i:MI++,sys:1,d:0,w:ME,b:fn(ME)+" ثبّتت رسالة في هذه القناة"});say(x.pin?"ثُبّتت في القناة":"أُلغي التثبيت")},
 unr:(c,i)=>{const ch=chan(c),k=ch.m.findIndex(x=>x.i===+i);ch.u=Math.max(1,ch.m.slice(k).filter(x=>x.w!==ME).length);ch.nl=k;S.mod=null;S.view="un";say("عُلّمت غير مقروءة")},
 copy:()=>{S.mod=null;say("نُسخ رابط الرسالة")},copyt:()=>{S.mod=null;say("نُسخ النص")},
 totask:(c,i)=>{S.mod={k:"task",c,i:+i}},taskgo:(c,i)=>{const x=msgBy(chan(c),i),t=document.querySelector("[data-sct]");x.task="GEN-0"+(212+MI%40)+" · "+(t?t.value:prev(x)).slice(0,40);S.mod=null;say("أُنشئت المهمة وحُفظ رابط الرسالة")},
 fwd:(c,i)=>{S.mod={k:"fwd",c,i:+i}},fwdgo:(c,i,to)=>{const x=msgBy(chan(c),i),t=chan(to),f=chan(c);t.m.push(m(ME,clock(),x.b||"",{at:Date.now(),fw:nm(x.w)+(f.k==="dm"?"":" في #"+chName(f)),...(x.f?{f:x.f}:{}),...(x.rec?{rec:x.rec}:{})}));S.mod=null;say("حُوّلت إلى "+(t.k==="dm"?nm(t.w):chName(t)))},
 cact:(c,i,k)=>{const x=msgBy(chan(c),i),a=x.act,b=a.b.find(b=>b[0]===k);a.done=k;a.by=b[1]+" · "+nm(ME)+" "+clock();const r=RC[a.i];if(r&&k==="ok"){r.s=b[1]==="اعتمد"?"معتمد":b[1]==="سجّل الدخول"?"دخلت الإيواء "+clock():"متابعة مسجّلة اليوم";r.tone="g"}else if(r&&b[1]==="أرجعه"){r.s="أُرجع للمنشئ";r.tone="r"}say(a.i+": "+b[1]+" — بنفس القيد والسجل كما في شاشته")},
 att:key=>{const f=document.createElement("input");f.type="file";f.onchange=()=>{const x=f.files[0];if(!x)return;if(x.size>25*1048576){say("أقصى حجم للملف 25 ميجابايت");paint();return}if(/\.(html?|svg|php|exe|js)$/i.test(x.name)){say("هذا النوع من الملفات غير مسموح");paint();return}(S.dr[key]=S.dr[key]||{}).f=[x.name,x.size>1048576?(x.size/1048576).toFixed(1)+" MB":Math.max(1,Math.round(x.size/1024))+" KB",/^image/.test(x.type)?"image":"file"];paint();focusKey(key)};f.click();return"no"},
 unatt:key=>{delete S.dr[key].rec;delete S.dr[key].f},
 emo:key=>{S.mod={k:"emo",key}},emoin:(key,e)=>{const d=S.dr[key]=S.dr[key]||{};d.b=(d.b||"")+e;S.mod=null;focusKey(key)},
 ins:(key,ch)=>{const d=S.dr[key]=S.dr[key]||{};d.b=(d.b||"")+(d.b&&!/\s$/.test(d.b)?" ":"")+ch;focusKey(key);setTimeout(()=>sug(document.querySelector(`textarea[data-key="${key}"]`)),5)},
 crec:(key,w)=>{S.mod={k:"crec",key,w}},crecp:(key,id)=>{(S.dr[key]=S.dr[key]||{}).rec=id;S.mod=null;focusKey(key)},
 sch:c=>{if(!((S.dr[c]||{}).b||"").trim())return say("اكتب الرسالة أولاً");S.mod={k:"sch",c}},
 schgo2:(c,at)=>{S.sch.push({c,b:S.dr[c].b,at});delete S.dr[c];S.mod=null;say("ستُرسل "+at)},schnow:k=>{const s=S.sch.splice(+k,1)[0];chan(s.c).m.push(m(ME,clock(),s.b,{at:Date.now()}));say("أُرسلت")},schx:k=>{S.sch.splice(+k,1);say("أُلغيت الرسالة المجدولة")},
 newmsg:()=>{S.mod={k:"newmsg",sel:[]}},nmt:k=>{const i=S.mod.sel.indexOf(k);i>-1?S.mod.sel.splice(i,1):S.mod.sel.length<8&&S.mod.sel.push(k)},
 nmgo:()=>{const L=S.mod.sel.slice();S.mod=null;if(!L.length)return;if(L.length===1)return A.dmto(L[0]);const mb=[...L,ME].sort(),id="g-"+mb.join("-");if(!chan(id))CH.push({id,k:"group",s:"dm",mb,u:0,m:[]});A.chan(id)},
 dmto:k=>{S.mod=null;let c=CH.find(c=>c.k==="dm"&&c.w===k);if(!c){c={id:"d-"+k,k:"dm",s:"dm",w:k,u:0,m:[]};CH.push(c)}A.chan(c.id)},grp:id=>{S.mod={k:"newmsg",sel:[chan(id).w]}},
 newch:s=>{S.mod={k:"newch",s}},newchgo:()=>{const n=(document.querySelector("[data-scn]").value||"").trim().replace(/\s+/g,"-"),de=document.querySelector("[data-scd]").value,s=document.querySelector("[data-scs]").value,k=(document.querySelector('[name="sck"]:checked')||{}).value||"public";
  if(!n){S.mod.err="اكتب اسم القناة.";return}if(CH.some(c=>c.n===n)){S.mod.err="يوجد قناة بهذا الاسم.";return}const id="c"+MI++;CH.push({id,k,s,n,de,u:0,mb:[ME],m:[{i:MI++,sys:1,d:0,w:ME,b:"أنشأت "+nm(ME)+" هذه القناة"}]});S.mod=null;A.chan(id);say("أُنشئت #"+n)},
 browse:()=>{S.mod={k:"browse"}},join:id=>{const p=PUB.find(x=>x.id===id);CH.push({...p,mb:[...p.mb,ME],u:0,m:[{i:MI++,sys:1,d:0,w:ME,b:"انضمت "+nm(ME)}]});S.mod=null;A.chan(id)},
 cadd:c=>{S.mod={k:"cadd",c}},caddgo:(c,k)=>{const x=chan(c);x.mb.push(k);x.m.push({i:MI++,sys:1,d:0,w:ME,b:"أضافت "+fn(ME)+": "+nm(k)});say("أُضيف "+nm(k))},
 leave:c=>{S.mod={k:"leave",c}},leavego:id=>{const k=CH.findIndex(c=>c.id===id);CH.splice(k,1);S.mod=null;S.info=0;S.cur="general";say("غادرت القناة")},
 prof:k=>{S.mod={k:"prof",w:k}},settings:()=>{S.mod={k:"settings"}},setok:()=>{S.mod=null;say("حُفظت إعدادات الدردشة")},
 swt:()=>"no", readall:()=>{CH.forEach(c=>{c.u=0});say("عُلّم الكل مقروءاً")},
 full:id=>{location.href="staffChat.html?c="+id;return"no"},dock:()=>{S.dockOpen=0;S.thr=null},
 side:()=>{S.ls=S.ls?0:1}};

/* اقتراح الإشارة عند كتابة @ */
const sug=t=>{if(!t)return;const f=t.closest("form"),box=f&&f.querySelector("[data-sug]");if(!box)return;const v=t.value.slice(0,t.selectionStart),mm=v.match(/@([^\s@]*)$/);
 if(!mm){box.hidden=true;return}const L=Object.keys(P).filter(k=>k!=="click"&&k!==ME&&nm(k).includes(mm[1])).slice(0,6);if(!L.length){box.hidden=true;return}
 box.innerHTML=L.map((k,i)=>`<button type="button" class="${i?"":"on"}" data-scm="${k}">${av(k,"xs")}<b>${esc(nm(k))}</b><small>${esc(P[k][1])}</small></button>`).join("");box.hidden=false;if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}})};
const pickSug=(t,k)=>{const key=t.dataset.key,v=t.value,p=t.selectionStart,b=v.slice(0,p).replace(/@([^\s@]*)$/,"@"+nm(k)+" ");(S.dr[key]=S.dr[key]||{}).b=b+v.slice(p);S._end=1;paint();focusKey(key)};

/* ---------- الأحداث ---------- */
const inSc=e=>e.target.closest&&(e.target.closest("#sc-root")||e.target.closest("#sc-dock"));
document.addEventListener("dblclick",e=>{const m=e.target.closest&&e.target.closest(".sc-main .sc-m[data-m]");if(!m||e.target.closest("button,a,textarea,input,form"))return;const c=chan(S.cur);if(!c||!msgBy(c,+m.dataset.m))return;getSelection&&getSelection().removeAllRanges();A.thr(c.id,m.dataset.m);paint()});
document.addEventListener("click",e=>{const m=e.target.closest&&e.target.closest(".sc-m[data-m]");if(m&&matchMedia("(hover:none)").matches&&!e.target.closest("button,a,textarea,input,form")){document.querySelectorAll(".sc-m.tap").forEach(x=>x!==m&&x.classList.remove("tap"));m.classList.toggle("tap")}},true);
document.addEventListener("click",e=>{
 const tb=e.target.closest&&e.target.closest("[data-scbtn]");if(tb){e.preventDefault();if(window.CERP_PAGE==="staffChat"){A.view("ch");paint();return}S.dockOpen=S.dockOpen?0:1;S.thr=null;S._bottom=1;if(S.dockOpen){S.view="ch";A.chan(dockC().id)}paint();return}
 if(!inSc(e))return;
 const sm=e.target.closest("[data-scm]");if(sm){const t=sm.closest("form").querySelector("textarea");pickSug(t,sm.dataset.scm);return}
 if(e.target.matches("[data-scov]")){S.mod=null;paint();return}
 const sw=e.target.closest(".sw[data-sc]");if(sw){sw.classList.toggle("on");sw.setAttribute("aria-checked",sw.classList.contains("on"));return}const b=e.target.closest("[data-sc]");if(!b||b.disabled)return;if(b.closest("a[data-go]")||b.hasAttribute("data-go"))return;
 e.preventDefault();const[k,...v]=b.dataset.sc.split("|");if(!A[k])return;if(A[k](...v)!=="no")paint()});
document.addEventListener("submit",e=>{const f=e.target.closest&&e.target.closest("[data-scf]");if(!f)return;e.preventDefault();const[k,c,x]=f.dataset.scf.split("|"),ch=chan(c);
 if(k==="msg"){send(ch,x||"",f.querySelector("textarea").value,f.also&&f.also.checked);paint();focusKey(c+(x||""))}
 if(k==="edit"){const mm=msgBy(ch,x),v=f.querySelector("textarea").value.trim();if(!canEdit(mm)){S.edit=null;say("انتهت مهلة التعديل");paint();return}if(v&&v!==mm.b){mm.b=v;mm.ed=clock()}S.edit=null;paint()}});
document.addEventListener("input",e=>{const t=e.target;if(!inSc(e))return;
 if(t.dataset.key){(S.dr[t.dataset.key]=S.dr[t.dataset.key]||{}).b=t.value;t.style.height="auto";t.style.height=Math.min(t.scrollHeight,180)+"px";sug(t);const late=t.closest("form").querySelector(".sc-late");if(/^d-/.test(t.dataset.key)&&!late!==!t.value.trim())paint();return}
 if(t.hasAttribute("data-scq")){S.q=t.value.trim();paint();return}if(t.hasAttribute("data-sccq")){S.cq=t.value.trim();paint();return}if(t.hasAttribute("data-scpq")){S.mod.q=t.value;paint()}});
document.addEventListener("change",e=>{const t=e.target;if(!inSc(e))return;if(t.dataset.scnt){chan(t.dataset.scnt).nt=t.value;say(t.value==="none"?"كُتمت القناة":"حُفظ إعداد الإشعارات");paint()}if(t.hasAttribute("data-scdock")){S.dockC=t.value;A.chan(t.value);paint()}});
document.addEventListener("keydown",e=>{const t=e.target;
 if(e.key==="Escape"){if(S.mod){S.mod=null;paint();return}if(S.edit!=null){S.edit=null;paint();return}if(S.thr!=null&&inSc(e)){S.thr=null;paint();return}}
 if(!t.dataset||!inSc(e))return;
 const box=t.dataset.key&&t.closest("form").querySelector("[data-sug]");
 if(box&&!box.hidden&&(e.key==="Enter"||e.key==="Tab")){e.preventDefault();const on=box.querySelector(".on");if(on)pickSug(t,on.dataset.scm);return}
 if(box&&!box.hidden&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();const L=[...box.children],k=L.findIndex(x=>x.classList.contains("on"));L[k].classList.remove("on");L[(k+(e.key==="ArrowDown"?1:L.length-1))%L.length].classList.add("on");return}
 if(t.dataset.key&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();t.closest("form").requestSubmit();return}
 if(t.closest(".sc-edit")&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();t.closest("form").requestSubmit();return}
 if(t.dataset.key&&e.key==="ArrowUp"&&!t.value){const c=CH.find(c=>t.dataset.key===c.id),x=c&&[...c.m].reverse().find(x=>x.w===ME&&!x.del);if(x&&canEdit(x)){e.preventDefault();S.edit=x.i;paint()}}});

/* الشاشة ← قناة الموديول للدرج الجانبي */
const modFor=p=>{p=p||"";if(PRG==="tasks")return /^tcQA/.test(p)?"qa":/^(hr|my)/.test(p)?"hr":"tsk";if(PRG==="general")return /^cm/.test(p)?"com":/^fin/.test(p)?"fin":/^(hr|my)/.test(p)?"hr":"svc";if(/^(rental|hb)/.test(p))return "ren";if(/^(fin|invoices|supplier|musaned)/.test(p))return "fin";if(/^(hr|my)/.test(p))return "hr";return "rec"};

window.SC={paint,unread,
 page:()=>shell(),
 boot:()=>{if(innerWidth<=760&&!new URLSearchParams(location.search).get("c"))S.ls=1;try{if(sessionStorage.getItem("sc-set")||location.hash==="#settings"){sessionStorage.removeItem("sc-set");S.mod={k:"settings"}}}catch(_){}const c=chan(S.cur);if(c.u){c.nl=c.m.length-c.u;c.u=0}S._bottom=1;live();setTimeout(paint,0)},
 dock:()=>{if(!document.getElementById("sc-dock")){const d=document.createElement("div");d.innerHTML=dockH();document.body.appendChild(d.firstChild)}live()}};
/* صفحة staffChat: تتسجل في شاشات الباندل وتتحمّل قبله */
(window.CERP_EXT=window.CERP_EXT||[]).push(()=>{if(window.CERP_PAGE!=="staffChat")return;
 screens.staffChat=()=>window.SC.page();const ap=document.getElementById("app");if(ap&&innerWidth>900)ap.classList.add("collapsed");Object.assign(T,{staffChat:{ar:"الدردشة الداخلية",en:"Team chat"}});setTimeout(window.SC.boot,0)});
})();
