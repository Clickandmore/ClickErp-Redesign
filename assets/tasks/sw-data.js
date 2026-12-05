/* جرد المهام «جديد» (v2.02) — البيانات المشتركة بين شاشة الجرد (tcSweep) والدردشة (staffChat في برنامج المهام).
   قسمين بالصلاحية:
   · مراجعة مهامي (للجميع): بداية اليوم لكل مهمة مفتوحة (ضمن خطة اليوم / تأجيل إلى الغد / خلال الأسبوع / منجزة / غير مطلوبة)،
     ونهاية اليوم لمهام اليوم (منجزة / منجزة جزئياً / لم تُنفّذ / متوقفة). أي قرار يغيّر المهمة أو يقول إنها لم تكتمل لازم معاه بيان.
   · مراجعة مهام الفريق (بالصلاحية): حالة مراجعة كل موظف، ومهامه واحدة واحدة بإجراءات الإدارة (إغلاق، إلغاء، تعديل الموعد، إعادة إسناد)،
     وطلب تنفيذ فوري، وتذكير، والتقرير الأسبوعي.
   الحفظ هنا في localStorage علشان النموذج يربط الشاشتين؛ في النظام: design/TASK-SWEEP.md */
(function(){
if(window.SWD)return;
const KEY="tc-sweep.v2";
const TEAM=[["ahmed","أحمد سمير","قائد الفريق"],["mona","منى عادل","مطوّرة"],["karim","كريم فتحي","سيرفرات ونشر"],["yousef","يوسف حسن","مطوّر"],["sara","سارة نبيل","خدمة العملاء"],["omar","عمر خالد","مطوّر"]];
const ME="ahmed",MGR="ahmed";
const ST={backlog:"قادمة",new:"جديد",in_progress:"قيد التنفيذ",internal_test:"اختبار داخلي",ready_to_deploy:"جاهز للنشر",awaiting_client:"بانتظار قبول العميل",on_hold:"معلّق",closed:"مغلق"};
const STC={backlog:"n",new:"n",in_progress:"a",internal_test:"p",ready_to_deploy:"g",awaiting_client:"a",on_hold:"n",closed:"g"};
const PR={urgent:["r","طارئ"],high:["a","مهم"],medium:["n","متوسط"],low:["n","منخفض"]};
const TY={BUG:"خطأ",UPD:"تحديث",DATA:"مشكلة بيانات",OPS:"سيرفرات ونشر",MTG:"متابعة واجتماع",SUP:"استفسار ودعم"};
const EST={BUG:2,UPD:3,DATA:2,OPS:2,MTG:1,SUP:1};
/* [رقم، عنوان، عميل، حالة، أولوية، المسؤول، طلبها، مفتوحة من (يوم)، آخر حركة (يوم)، إيه آخر حركة، متأخرة (يوم)، التحقق، المتابعة فاتت (يوم)، المراجِع، شبه مهمة، سبب التعليق] */
const R=(id,t,c,st,pr,who,by,open,idle,last,late,ck,fu,rv,dup,hold)=>({id,ty:id.split("-")[0],t,c,st,pr,who,by,open,idle,last,late:late||0,ck:ck||"",fu:fu||0,rv:rv||"",dup:dup||"",hold:hold||"",est:EST[id.split("-")[0]]||2});
const TASKS=[
 R("OPS-0016","شهادة توقيع الكود للبرنامج على ويندوز","شغل داخلي","in_progress","medium","ahmed","ahmed",4,0,"شغّلت المؤقت النهارده",1,"6/38"),
 R("DATA-0009","دمج العملاء المكررين (نفس الجوال أو الهوية)","مكتب نجد","new","high","ahmed","ahmed",6,3,"تعليق منك",3,"0/8"),
 R("SUP-0002","التحقق من رقم واتساب العميل بعد فك القيد","مؤسسة سواعد","new","high","ahmed","sara",4,2,"اتسندت لك",2,"0/8"),
 R("BUG-0037","نافذة «إضافة عامل» بتعرض مفاتيح ترجمة خام","مكتب الأمانة","new","high","ahmed","karim",12,8,"اتسندت لك",8),
 R("UPD-0932","موديول متابعة العملاء والربط مع الحملات الإعلانية","شغل داخلي","new","medium","ahmed","omar",48,41,"اتعملت ومحدش لمسها",11,"0/18"),
 R("UPD-0834","مراجعة إصلاحات اللايف شات وشكل صفحة الدخول","مكتب الريادة","awaiting_client","medium","ahmed","sara",30,11,"اتسلّمت للعميل",11,"",11),
 R("BUG-0093","رسائل ممكن تضيع لو تجديد الجلسة فشل","شغل داخلي","internal_test","high","mona","ahmed",5,3,"اتنقلت لاختبار داخلي",3,"0/3","","ahmed"),
 R("UPD-1096","كارت مجمّع لإصلاح ملاحظات مراجعة الكود قبل النشر","شغل داخلي","internal_test","high","mona","ahmed",5,3,"آخر بند في التحقق اتعلّم",3,"10/10","","ahmed"),
 R("UPD-0857","تصميم الإيجار والنقل","شغل داخلي","in_progress","high","mona","ahmed",40,19,"تعليق من يوسف",11,"0/22"),
 R("UPD-0915","تعبئة فواتير مساند ومقارنتها بالتحويلات","مكتب نجد","awaiting_client","medium","mona","sara",34,12,"اتسلّمت للعميل",12,"",5),
 R("BUG-0091","زر «ابدأ محادثة» بيظهر للزائر وهو بيكلم موظف تاني","شغل داخلي","new","high","mona","sara",3,3,"اتعملت من الدعم",0,"","","","BUG-0090"),
 R("UPD-0809","لوحة الدعم الفني في شاشة الدخول","شغل داخلي","ready_to_deploy","low","mona","omar",45,33,"اتنقلت لجاهز للنشر",11,"0/6"),
 R("UPD-0879","تصميم موديول المالية","شغل داخلي","ready_to_deploy","high","karim","ahmed",41,11,"تعليق من منى",11,"1/36"),
 R("BUG-0067","التسوية بتفضل «مسدد جزئياً» بعد إعادة الفتح","مكتب الريادة","ready_to_deploy","medium","karim","sara",9,2,"اتنقلت لجاهز للنشر",2),
 R("OPS-0034","تحديث شهادة SSL لنسخة الأمانة","مكتب الأمانة","on_hold","medium","karim","karim",24,20,"اتعلّقت",0,"","","","","مستني بيانات الدخول من العميل"),
 R("BUG-0079","تصنيف العميل مش بيتحفظ","مكتب نجد","ready_to_deploy","medium","karim","sara",6,2,"اتنقلت لجاهز للنشر",2),
 R("UPD-0927","الموارد البشرية: الشاشات الباقية","شغل داخلي","in_progress","high","yousef","ahmed",42,11,"تعليق منك",11,"0/15"),
 R("BUG-0077","نافذة إغلاق عقد التأجير: التاريخ والرسالة والاسترداد","مكتب الريادة","in_progress","urgent","yousef","sara",6,1,"شغّل المؤقت",2,"4/11"),
 R("UPD-1048","طلب سريع من كارت السيرة المتاحة","شغل داخلي","new","medium","yousef","ahmed",7,3,"اتسندت له",3,"0/20"),
 R("UPD-1080","إعدادات النظام المحاسبي: قسم واحد في المرة","شغل داخلي","internal_test","high","yousef","ahmed",9,5,"اتنقلت لاختبار داخلي",5,"38/38","","ahmed"),
 R("UPD-1088","تجهيز واجهة الموقع وروابط التطبيقات","شركة المدار","awaiting_client","high","sara","ahmed",10,4,"اتسلّمت للعميل",4,"10/18",1),
 R("BUG-0080","تكرار التكلفة على العميل في نقل الخدمات","مكتب نجد","awaiting_client","urgent","sara","sara",6,1,"اتسلّمت للعميل",0,"",1),
 R("UPD-1079","إضافة خريطة الموقع لموقع العميل","مكتب الأمانة","awaiting_client","high","sara","sara",8,2,"اتسلّمت للعميل",2,"",1),
 R("UPD-1067","موافقات الحجوزات في النقل","شركة المدار","awaiting_client","urgent","sara","omar",12,2,"اتسلّمت للعميل",2,"",2),
 R("BUG-0094","عاملة حالتها «في الإيواء» من غير عقد إيواء","مكتب الريادة","new","urgent","omar","sara",3,3,"اتعملت من الدعم",3,"0/16","","ahmed"),
 R("DATA-0012","كشف حساب العميل مش مطابق لمالية عقد التأجير","مؤسسة سواعد","new","medium","omar","sara",2,2,"اتعملت من الدعم",0),
 R("UPD-1113","تجاوز وقت المغادرة والوصول في حجوزات النقل","شركة المدار","new","medium","omar","sara",1,1,"اتعملت من الدعم",0),
 R("UPD-0910","مراجعة الفلاتر والكروت في نظام العميل","شركة المدار","new","medium","omar","sara",42,30,"اتسندت له",12)];
const BY=Object.fromEntries(TASKS.map(t=>[t.id,t]));
const ckDone=t=>{const m=/^(\d+)\/(\d+)$/.exec(t.ck);return m&&+m[2]>0&&m[1]===m[2]};
/* تنبيه على المهمة وقت الجرد: بيساعد صاحبها يقرر، ومش بيقرر عنه */
const flags=t=>{const f=[];
 if(ckDone(t))f.push(["done","check-check","قائمة التحقق مكتملة ("+t.ck+") والمهمة مفتوحة"]);
 if(t.dup&&BY[t.dup])f.push(["dup","copy","مشابهة للمهمة "+t.dup]);
 if(t.st==="awaiting_client"&&t.fu>0)f.push(["client","phone-call","بانتظار العميل، وموعد المتابعة متأخر "+t.fu+(t.fu>10?" يوماً":" أيام")]);
 if(t.st==="on_hold"&&t.idle>=14)f.push(["hold","pause","معلّقة منذ "+t.idle+" يوماً: "+t.hold]);
 if(t.idle>=14&&t.st!=="on_hold")f.push(["stale","hourglass","لا توجد حركة منذ "+t.idle+" يوماً"]);
 if(t.late>0)f.push(["late","calendar-x","متأخرة "+(t.late===1?"يوماً واحداً":t.late===2?"يومين":t.late+(t.late>10?" يوماً":" أيام"))]);
 return f};
/* الاختيارات: [مفتاح، أيقونة، الاسم، اللون، البيان المطلوب (فاضي = بدون بيان)] */
const AM=[["today","sun","ضمن خطة اليوم","b",""],["tom","sunrise","تأجيل إلى الغد","n",""],["week","calendar-range","خلال الأسبوع","n",""],["done","check-circle-2","منجزة","g","بيان الحل: ما الذي تم؟"],["drop","circle-slash","غير مطلوبة","n","سبب عدم الحاجة إليها"]];
const PM=[["done","check-circle-2","منجزة","g","بيان الحل: ما الذي تم؟"],["part","loader","منجزة جزئياً","a","ما المتبقي؟"],["miss","clock-alert","لم تُنفّذ","n","سبب عدم التنفيذ"],["block","octagon-pause","متوقفة","r","سبب التوقف: بانتظار ماذا أو مَن؟"]];
/* إجراءات الإدارة على مهام الفريق */
const MG=[["keep","check","بدون إجراء","n",""],["close","check-circle-2","إغلاق","g","بيان الإغلاق"],["cancel","circle-slash","إلغاء","n","سبب الإلغاء"],["date","calendar-clock","تعديل الموعد","a","الموعد الجديد"],["move","user-round-cog","إعادة إسناد","b","إلى مَن؟"]];
/* الصلاحيات: [مفتاح، الاسم، الوصف] — والأدوار: [مفتاح، الاسم، النطاق، الصلاحيات] */
const PERM=[["own","مراجعة مهامي","بداية اليوم ونهايته لمهامه هو"],["team_view","عرض مراجعات الفريق","حالة مراجعة كل موظف وخطته وبياناته"],["team_manage","إدارة مهام الفريق","إغلاق، إلغاء، تعديل الموعد، إعادة الإسناد"],["urgent","طلب تنفيذ فوري","يظهر للموظف فوق أي شاشة، والبدء يوقف مؤقته الحالي"],["remind","إرسال تذكير","رسالة على مهمة في وقت محدد"],["report","التقرير الأسبوعي","المنجز والمتبقي والحضور مقابل وقت المهام"],["settings","إعدادات المراجعة","المواعيد ومهلة الاستجابة والإلزام قبل الانصراف"]];
const ROLES=[["emp","موظف","مهامه فقط",["own"]],["lead","قائد فريق","فريقه المباشر",["own","team_view","team_manage","urgent","remind","report"]],["dept","مدير إدارة","موظفو إدارته",["own","team_view","team_manage","urgent","remind","report"]],["admin","مدير النظام","كل الشركة",PERM.map(p=>p[0])]];
const OPT={am:AM,pm:PM},OBY=ph=>Object.fromEntries(OPT[ph].map(o=>[o[0],o]));

/* ---------- الحفظ ---------- */
const pad=n=>String(n).padStart(2,"0"),now=()=>{const d=new Date();return pad(d.getHours())+":"+pad(d.getMinutes())};
const seed=()=>({v:3,as:"lead",mg:{},auto:{on:1,am:"09:00",pm:"17:30",wk:"الخميس",wkt:"16:00",late:30},log:[],rem:[],
 day:{
  ahmed:{am:{at:"09:05",it:{"OPS-0016":{k:"today"},"DATA-0009":{k:"today"},"SUP-0002":{k:"today"},"BUG-0037":{k:"tom"}}}},
  karim:{am:{at:"08:52",it:{"UPD-0879":{k:"today"},"BUG-0067":{k:"today"},"OPS-0034":{k:"week"},"BUG-0079":{k:"today"}}},
   pm:{at:"17:10",it:{"BUG-0067":{k:"done",txt:"شرط إعادة فتح التسوية كان بيرجّعها «مسدد جزئياً». اتصلح واترفع على الاختبار"},"BUG-0079":{k:"done",txt:"حقل التصنيف ماكانش من الحقول المسموح بحفظها. اتضاف واتجرب"},"UPD-0879":{k:"part",txt:"فاضل شاشة القيود المعلّقة والطباعة"}}}},
  yousef:{am:{at:"09:20",it:{"UPD-0927":{k:"today"},"BUG-0077":{k:"today"},"UPD-1048":{k:"tom"},"UPD-1080":{k:"done",txt:"اتختبرت كلها امبارح مع أحمد، والناقص كان النقل بس"}}}},
  omar:{am:{at:"10:40",it:{"BUG-0094":{k:"today"},"DATA-0012":{k:"today"},"UPD-1113":{k:"week"},"UPD-0910":{k:"drop",txt:"اتعملت ضمن مراجعة نظام العميل الشهر اللي فات"}}}}},
 urg:[{id:"u1",task:"BUG-0094",to:"omar",by:"ahmed",at:"11:05",note:"العميل متوقف عن العمل، والمطلوب إنجازها قبل الظهر",st:"start",ack:"11:08",stop:"DATA-0012"},
  {id:"u2",task:"BUG-0093",to:"mona",by:"ahmed",at:"11:20",note:"عميل أبلغ عن فقد رسائل. يُرجى البدء فوراً",st:"wait"}]});
let DB;try{DB=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
if(!DB||DB.v!==3)DB=seed();
const QA0=()=>[{id:"q1",task:"UPD-0857",kind:"ask",to:"mona",by:"ahmed",at:"10:15",txt:"هل شاشة الإيجار هتتسلّم قبل نقل الخدمات ولا مع بعض؟",st:"wait"},{id:"q0",task:"SUP-0002",kind:"ask",to:"sara",by:"ahmed",at:"09:30",txt:"الرقم الصحيح هو المسجل في العقد ولا في بيانات العميل؟",st:"ans",ans:"المسجل في العقد، والعميل أكّد بالتليفون.",ansAt:"09:48"}];
if(!DB.qa)DB.qa=QA0();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(_){}};
const reload=()=>{try{const n=JSON.parse(localStorage.getItem(KEY)||"null");if(n&&n.v===3)DB=n}catch(_){}return DB};
const reset=()=>{DB=seed();DB.qa=QA0();save();return DB};
const nm=k=>(TEAM.find(p=>p[0]===k)||[k,k])[1],fn=k=>nm(k).split(" ")[0],role=k=>(TEAM.find(p=>p[0]===k)||[])[2]||"";

/* ---------- الحالة ---------- */
const dayOf=p=>DB.day[p]=DB.day[p]||{};
const ent=(p,ph,id)=>((dayOf(p)[ph]||{}).it||{})[id];
/* «اتحلّت» على مهمة ليها مراجِع ولسه ماوصلتش للاختبار بتروح للمراجِع؛ غير كده بتتقفل. والحل بيتكتب تعليق في المهمة */
const after=(t,k)=>k==="done"?(t.rv&&t.rv!==t.who&&["backlog","new","in_progress"].includes(t.st)?"internal_test":"closed"):k==="drop"?"closed":k==="block"?"on_hold":t.st;
const mgOf=id=>DB.mg[id];
const owner=t=>{const m=DB.mg[t.id];return m&&m.k==="move"?m.to:t.who};
const eff=t=>{const g=DB.mg[t.id];if(g&&(g.k==="close"||g.k==="cancel"))return "closed";const p=ent(t.who,"pm",t.id),a=ent(t.who,"am",t.id);if(p&&(p.k==="done"||p.k==="block"))return after(t,p.k);if(a&&(a.k==="done"||a.k==="drop"))return after(t,a.k);return t.st};
const open=t=>eff(t)!=="closed";
/* أول اليوم: كل المهام المفتوحة أول ما اليوم بدأ، اللي عليها تنبيه الأول */
const amList=p=>TASKS.filter(t=>owner(t)===p&&t.st!=="closed"&&!(DB.mg[t.id]&&["close","cancel"].includes(DB.mg[t.id].k))).sort((a,b)=>flags(b).length-flags(a).length||b.idle-a.idle);
const amLeft=p=>amList(p).filter(t=>!ent(p,"am",t.id));
const today=p=>amList(p).filter(t=>{const a=ent(p,"am",t.id);return a&&a.k==="today"});
/* آخر اليوم: اللي اتحط «النهارده» + العاجل اللي اتبدأ */
const pmList=p=>{const L=today(p);DB.urg.filter(u=>u.to===p&&u.st==="start"&&!L.some(t=>t.id===u.task)).forEach(u=>L.push(BY[u.task]));return L};
const pmLeft=p=>pmList(p).filter(t=>!ent(p,"pm",t.id));
const hrs=L=>L.reduce((n,t)=>n+t.est,0);
const set=(p,ph,id,k,txt,by)=>{const d=dayOf(p);d[ph]=d[ph]||{it:{}};if(!d[ph].at)d[ph].at=now();d[ph].it[id]={k,txt:txt||""};DB.log.unshift({id,ph,k,txt:txt||"",by:by||p,at:now()});save()};
const unset=(p,ph,id)=>{const d=dayOf(p);if(d[ph]&&d[ph].it)delete d[ph].it[id];save()};
const urgFor=p=>DB.urg.filter(u=>u.to===p);
const urgSend=(task,to,note,by)=>{const u={id:"u"+Date.now().toString(36),task,to,by:by||ME,at:now(),note:note||"",st:"wait"};DB.urg.push(u);DB.log.unshift({id:task,ph:"urg",k:"sent",txt:note||"",by:by||ME,at:u.at});save();return u};
const urgAck=(id,st,why,stop)=>{const u=DB.urg.find(x=>x.id===id);if(!u)return;u.st=st;u.ack=now();if(why)u.why=why;if(stop)u.stop=stop;DB.log.unshift({id:u.task,ph:"urg",k:st,txt:why||"",by:u.to,at:u.ack});save()};
const mgSet=(id,k,txt,to,by)=>{DB.mg[id]={k,txt:txt||"",to:to||"",by:by||ME,at:now()};DB.log.unshift({id,ph:"mg",k,txt:(txt||"")+(to?" → "+nm(to):""),by:by||ME,at:now()});save()};
const mgUnset=id=>{delete DB.mg[id];save()};
const remSend=(task,to,when,note,by)=>{DB.rem.push({id:"r"+Date.now().toString(36),task,to,by:by||ME,at:now(),when,note:note||""});DB.log.unshift({id:task,ph:"rem",k:"sent",txt:when+(note?" · "+note:""),by:by||ME,at:now()});save()};
/* ---------- تفاصيل المهمة للمعاينة (v2.04): في النظام من TcTask وقايمة التحقق والتعليقات والمرفقات و TcTimeEntry ---------- */
const hsh=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);
const CKN={BUG:["إعادة إنتاج المشكلة","تحديد السبب","الإصلاح","اختبار على بيانات العميل","مراجعة الكود","النشر","إبلاغ العميل","إغلاق البلاغ"],UPD:["تحليل المطلوب","التصميم","الواجهة","الربط بالخلفية","الصلاحيات","الاختبار","مراجعة الكود","النشر"],DATA:["أخذ نسخة احتياطية","استخراج البيانات","المطابقة","التصحيح","مراجعة العينة","التطبيق","إبلاغ العميل","الإغلاق"],OPS:["التجهيز","التنفيذ","التحقق","التوثيق","المتابعة","الإغلاق"],SUP:["التواصل مع العميل","التحقق","الحل","تأكيد العميل","الإغلاق","التوثيق","المتابعة","التقييم"]};
const DSC={BUG:(t)=>`بلاغ من ${t.c}: ${t.t}. المطلوب تحديد السبب وإصلاحه واختباره على بيانات العميل قبل الإغلاق.`,UPD:(t)=>`تطوير: ${t.t}. يُنفّذ حسب التصميم المعتمد، ويُراجع الكود ويُختبر قبل النشر لـ ${t.c}.`,DATA:(t)=>`تصحيح بيانات لـ ${t.c}: ${t.t}. تؤخذ نسخة احتياطية أولاً، ويُراجع العميل عينة قبل التطبيق الكامل.`,OPS:(t)=>`مهمة تشغيل: ${t.t}. تُوثّق الخطوات في المهمة بعد التنفيذ.`,SUP:(t)=>`طلب دعم من ${t.c}: ${t.t}. يُبلَّغ العميل بالنتيجة ويُسجّل الحل.`};
const ATT={BUG:["لقطة-الشاشة.png","سجل-الأخطاء.txt"],UPD:["التصميم-المعتمد.pdf"],DATA:["كشف-المطابقة.xlsx"],OPS:[],SUP:["محادثة-العميل.png"]};
const det=t=>{const h=hsh(t.id),m=/^(\d+)\/(\d+)$/.exec(t.ck),tot=m?+m[2]:0,dn=m?+m[1]:0,N=CKN[t.ty]||CKN.UPD;
 const ck=tot?Array.from({length:Math.min(tot,8)},(_,i)=>[N[i%N.length]+(tot>8&&i===7?` (+${tot-8})`:""),i<Math.min(dn,8)]):[];
 const sp=Math.round((t.est*(0.3+(h%90)/100))*10)/10;
 const due=t.late?`متأخرة ${t.late} ${t.late>10?"يوماً":t.late>2?"أيام":"يوم"}`:["الأحد 6 ديسمبر","الإثنين 7 ديسمبر","الخميس 10 ديسمبر","بدون موعد"][h%4];
 const cm=[{by:t.by,at:`منذ ${t.open} ${t.open>10?"يوماً":"أيام"}`,txt:t.by===t.who?"أنشأتها لنفسك.":"برجاء البدء فيها، التفاصيل في الوصف."}];
 if(t.last&&!/اتسندت|المؤقت/.test(t.last))cm.push({by:"",at:t.idle?`منذ ${t.idle} ${t.idle>10?"يوماً":"أيام"}`:"اليوم",txt:t.last});
 if(t.hold)cm.push({by:t.who,at:"عند التعليق",txt:t.hold});
 return {desc:(DSC[t.ty]||DSC.UPD)(t),ck,ckDone:dn,ckTot:tot,sp,due,cm,att:(ATT[t.ty]||[]).slice(0,1+h%2)}};
/* الاستفسار والمشاركة (v2.04): بيوصل كارت في المباشر، والرد بيرجع للمهمة كتعليق */
const qaOf=id=>(DB.qa||[]).filter(q=>q.task===id);
const qaSend=(task,kind,to,txt,by)=>{DB.qa=DB.qa||[];const q={id:"q"+Date.now().toString(36),task,kind,to,by:by||ME,at:now(),txt:txt||"",st:kind==="ask"?"wait":"sent"};DB.qa.push(q);DB.log.unshift({id:task,ph:kind==="ask"?"ask":"share",k:"sent",txt:(to==="team"?"قناة الفريق":nm(to))+(txt?" · "+txt:""),by:q.by,at:q.at});save();return q};
const qaAns=(id,txt)=>{const q=(DB.qa||[]).find(x=>x.id===id);if(!q)return;q.st="ans";q.ans=txt;q.ansAt=now();DB.log.unshift({id:q.task,ph:"ask",k:"ans",txt,by:q.to,at:q.ansAt});save()};
const qaCard=(q,me)=>{const t=BY[q.task];if(!t)return "";const ask=q.kind==="ask";
 return `<div class="swc qa ${q.st}"><div class="swc-h"><span class="swc-i">${X(ask?"message-circle-question":"share-2")}</span><div><b>${ask?"استفسار عن مهمة":"مشاركة مهمة"}</b><small>${esc(nm(q.by))} ← ${q.to==="team"?"قناة الفريق":esc(nm(q.to))} · ${esc(q.at)}</small></div></div>
 <div class="swc-r"><div class="swc-t"><a href="tcTask.html" class="num">${t.id}</a><b>${esc(t.t)}</b><small>${esc(t.c)} · ${ST[t.st]} · ${esc(nm(t.who))}</small></div>${q.txt?`<p class="swc-q">${X(ask?"help-circle":"message-square")}<span>${esc(q.txt)}</span></p>`:""}</div>
 ${ask?(q.st==="ans"?`<div class="swc-a g">${X("corner-down-left")}<span><b>ردّ ${esc(nm(q.to))} · ${esc(q.ansAt)}</b><small>${esc(q.ans)}</small></span></div>`
  :q.to===me?`<div class="swc-sub" data-swc-row="q|${q.id}"><small>${X("corner-down-left")}الرد (يُسجَّل تعليقاً على المهمة)</small><div class="swc-in"><input data-swc-n placeholder="اكتب الرد"><button type="button" class="btn btn-primary sm" data-swc="qans|${q.id}">إرسال</button></div></div>`
  :`<div class="swc-f">${X("clock")}<span>بانتظار رد ${esc(nm(q.to))}</span></div>`):""}</div>`};
const mins=(a,b)=>{const m=s=>{const[h,mm]=String(s).split(":");return h*60+ +mm};return Math.max(0,m(b)-m(a))};

/* ---------- الكروت في الدردشة: نفس الكارت في staffChat وفي معاينة الشاشة ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const X=n=>`<i data-lucide="${n}"></i>`;
const UI={row:null,k:null};
const chosen=(ph,e,t)=>{const o=OBY(ph)[e.k],rv=e.k==="done"&&after(t,"done")==="internal_test";return `<div class="swc-a ${o[3]}">${X(o[1])}<span><b>${o[2]}${rv?" · أُحيلت للمراجعة لدى "+esc(fn(t.rv)):e.k==="done"||e.k==="drop"?" · أُغلقت":e.k==="block"?" · عُلّقت":e.k==="miss"||e.k==="part"?" · تُرحّل للغد":""}</b>${e.txt?`<small>${esc(e.txt)}</small>`:""}</span></div>`};
const sub2=(key,ph,o)=>`<div class="swc-sub" data-swc-row="${key}"><small>${X(o[1])}${o[4]}</small><div class="swc-in"><input data-swc-n placeholder="${o[0]==="done"?"مثال: تم تصحيح شرط الفلتر واختباره على بيانات العميل":"اكتب البيان"}" aria-label="${o[4]}"><button type="button" class="btn btn-primary" data-swc="send|${key}">${X("send-horizontal")}إرسال</button><button type="button" class="btn btn-ghost" data-swc="x">إلغاء</button></div></div>`;
const card=(p,ph,mode)=>{const L=ph==="am"?amList(p):pmList(p),n=L.filter(t=>ent(p,ph,t.id)).length,all=L.length&&n===L.length,td=today(p),A=DB.auto;
 const head=(ph==="am"?"مراجعة بداية اليوم":"مراجعة نهاية اليوم")+(mode==="prev"?" · "+nm(p):"");
 const sub=ph==="am"?"حدّد لكل مهمة مفتوحة: ضمن خطة اليوم، أو تأجيل، أو منجزة، أو غير مطلوبة":"حدّد ما تم في مهام اليوم، مع بيان لكل مهمة";
 return `<div class="swc ${ph}"><div class="swc-h"><span class="swc-i">${X(ph==="am"?"sun":"moon")}</span><div><b>${head}</b><small>${sub}</small></div><span class="swc-p num">${n}/${L.length}</span></div>
 <div class="swc-bar" role="img" aria-label="اترد على ${n} من ${L.length}"><i style="width:${L.length?n/L.length*100:0}%"></i></div>
 ${L.map(t=>{const e=ent(p,ph,t.id),f=flags(t)[0],key=p+"|"+ph+"|"+t.id;return `<div class="swc-r ${e?"ok":""}"><div class="swc-t"><a href="tcTask.html" class="num">${t.id}</a><b>${esc(t.t)}</b><small>${f?esc(f[2]):ST[t.st]}${t.c&&t.c!=="شغل داخلي"?" · "+esc(t.c):""}</small></div>
  ${e?`<div class="swc-ok">${chosen(ph,e,t)}<button type="button" class="swc-u" data-swc="undo|${key}">تعديل</button></div>`:UI.row===key?sub2(key,ph,OBY(ph)[UI.k]):`<div class="swc-b">${OPT[ph].map(o=>`<button type="button" class="${o[3]}" data-swc="a|${key}|${o[0]}">${X(o[1])}${o[2]}</button>`).join("")}</div>`}</div>`}).join("")||`<p class="swc-e">${ph==="pm"?"لا توجد مهام ضمن خطة اليوم.":"لا توجد مهام مفتوحة."}</p>`}
 <div class="swc-f">${ph==="am"?(all?`${X("check-check")}<span>خطة اليوم: ${td.length} مهام · ≈ ${hrs(td)} ساعات. أُرسلت إلى ${esc(nm(MGR))}.</span>`:`${X("clock")}<span>المتبقي ${L.length-n}. إذا لم تكتمل المراجعة حتى ${addM(A.am,A.late)} يُبلَّغ ${esc(nm(MGR))}.</span>`)
  :(all?`${X("check-check")}<span>أُرسل تقرير اليوم إلى ${esc(nm(MGR))}، ويُرحَّل المتبقي إلى الغد.</span>`:`${X("clock")}<span>المتبقي ${L.length-n} قبل تسجيل الانصراف.</span>`)}</div></div>`};
const addM=(t,m)=>{const[h,mm]=t.split(":").map(Number),x=h*60+mm+m;return pad(Math.floor(x/60))+":"+pad(x%60)};
/* كارت «عاجل» */
const urgCard=(u,mode)=>{const t=BY[u.task];if(!t)return "";const mine=mode!=="prev";
 return `<div class="swc urg ${u.st}"><div class="swc-h"><span class="swc-i">${X("siren")}</span><div><b>طلب تنفيذ فوري من ${esc(nm(u.by))}</b><small>${mode==="prev"?"إلى "+esc(nm(u.to))+" · ":""}${esc(u.at)}${u.st==="wait"?" · بانتظار الاستلام":""}</small></div></div>
 <div class="swc-r"><div class="swc-t"><a href="tcTask.html" class="num">${t.id}</a><b>${esc(t.t)}</b><small>${esc(t.c)} · ${PR[t.pr][1]}</small></div>${u.note?`<p class="swc-q">${X("message-circle")}<span>${esc(u.note)}</span></p>`:""}
 ${u.st==="start"?`<div class="swc-a g">${X("play")}<span><b>بدأ التنفيذ ${esc(u.ack)} · بعد ${mins(u.at,u.ack)} دقيقة</b><small>انتقل المؤقت إليها${u.stop?"، وتوقف على "+esc(u.stop):""}.</small></span></div>`
  :u.st==="cant"?`<div class="swc-a r">${X("x-circle")}<span><b>تعذّر البدء · ${esc(u.ack)}</b><small>${esc(u.why)}</small></span></div>`
  :UI.row==="u|"+u.id?`<div class="swc-sub" data-swc-row="u|${u.id}"><small>${X("x-circle")}سبب تعذّر البدء (يُبلَّغ ${esc(nm(u.by))} فوراً)</small><div class="swc-in"><input data-swc-n placeholder="مثال: في اجتماع مع عميل حتى 12:00" aria-label="السبب"><button type="button" class="btn btn-primary" data-swc="ucant|${u.id}">إرسال</button><button type="button" class="btn btn-ghost" data-swc="x">إلغاء</button></div></div>`
  :`<div class="swc-b"><button type="button" class="r" data-swc="ustart|${u.id}">${X("play")}بدء التنفيذ</button><button type="button" class="n" data-swc="uno|${u.id}">${X("x-circle")}تعذّر البدء</button></div>`}</div>
 <div class="swc-f">${X("info")}<span>${u.st==="wait"?"«بدء التنفيذ» يوقف المؤقت الحالي ويبدأه على هذه المهمة. يتجاوز هذا التنبيه وضع «عدم الإزعاج».":u.st==="start"?"يُسجَّل وقت الاستلام في التقرير الأسبوعي.":"أُبلغ "+esc(nm(u.by))+" بالسبب."}</span></div></div>`};
const fire=()=>{if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}});(SWD.onChange||function(){})()};
const rowTxt=key=>{const r=document.querySelector(`[data-swc-row="${key}"]`),i=r&&r.querySelector("[data-swc-n]"),txt=i?i.value.trim():"";if(!txt){if(i){i.classList.add("err");i.focus()}return null}return txt};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-swc]");if(!b)return;e.preventDefault();e.stopPropagation();const v=b.dataset.swc.split("|"),k=v[0];
 if(k==="a"){const[,p,ph,id,o]=v,key=p+"|"+ph+"|"+id;if(!OBY(ph)[o][4]){set(p,ph,id,o);UI.row=null}else{UI.row=key;UI.k=o}fire();setTimeout(()=>{const i=document.querySelector(`[data-swc-row="${key}"] [data-swc-n]`);if(i)i.focus()},0);return}
 if(k==="send"){const[,p,ph,id]=v,txt=rowTxt(p+"|"+ph+"|"+id);if(txt==null)return;set(p,ph,id,UI.k,txt);UI.row=null;fire();return}
 if(k==="undo"){unset(v[1],v[2],v[3]);fire();return}if(k==="x"){UI.row=null;fire();return}
 if(k==="ustart"){const u=DB.urg.find(x=>x.id===v[1]);urgAck(v[1],"start","",(SWD.running&&SWD.running(u.to))||"");fire();return}
 if(k==="uno"){UI.row="u|"+v[1];fire();setTimeout(()=>{const i=document.querySelector(`[data-swc-row="u|${v[1]}"] [data-swc-n]`);if(i)i.focus()},0);return}
 if(k==="qans"){const txt=rowTxt("q|"+v[1]);if(txt==null)return;qaAns(v[1],txt);fire();return}
 if(k==="ucant"){const txt=rowTxt("u|"+v[1]);if(txt==null)return;urgAck(v[1],"cant",txt);UI.row=null;fire()}},true);
document.addEventListener("keydown",e=>{const i=e.target;if(i.matches&&i.matches("[data-swc-n]")){i.classList.remove("err");if(e.key==="Enter"){e.preventDefault();const r=i.closest("[data-swc-row]"),b=r&&r.querySelector(".btn-primary[data-swc]");if(b)b.click()}if(e.key==="Escape"){UI.row=null;fire()}}});
window.addEventListener("storage",e=>{if(e.key===KEY){reload();(SWD.onChange||function(){})()}});
/* المؤقت الشغال دلوقتي عند كل واحد (في النظام من TcTimeEntry المفتوح) */
const running=p=>({mona:"UPD-0857",ahmed:"OPS-0016",yousef:"BUG-0077",karim:"UPD-0879"})[p]||"";
window.SWD={det,qaOf,qaSend,qaAns,qaCard,MG,PERM,ROLES,mgOf,mgSet,mgUnset,owner,running,KEY,TEAM,ME,MGR,ST,STC,PR,TY,TASKS,BY,AM,PM,OPT,OBY,flags,ckDone,after,eff,open,ent,amList,amLeft,today,pmList,pmLeft,hrs,set,unset,urgFor,urgSend,urgAck,remSend,mins,addM,card,urgCard,UI,esc,nm,fn,role,now,save,reload,reset,dayOf,get db(){return DB}};
})();
