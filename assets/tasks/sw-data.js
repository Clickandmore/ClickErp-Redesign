/* جرد المهام «جديد» (v2.00) — البيانات المشتركة بين شاشة الجرد (tcSweep) والدردشة (staffChat في برنامج المهام).
   الفكرة: المدير (أو الموظف لنفسه) يعدّي على المهام المفتوحة واحدة واحدة ويقرر: اتحلّت، مش مطلوبة، لسه مطلوبة بموعد، علّقها،
   أو يبعتها لصاحبها في الدردشة يرد عليها بزراير. الرد بيرجع للجرد ويتطبّق على المهمة.
   الحفظ هنا في localStorage علشان النموذج يربط الشاشتين؛ في النظام: جدولين task_sweeps و task_sweep_items (design/TASK-SWEEP.md). */
(function(){
if(window.SWD)return;
const KEY="tc-sweep.v1";
/* الفريق: أنا قائد الفريق (زي «كل المهام»)، ومنى هي نفس «أنا» في الدردشة */
const TEAM=[["ahmed","أحمد سمير","قائد الفريق"],["mona","منى عادل","مطوّرة"],["karim","كريم فتحي","سيرفرات ونشر"],["yousef","يوسف حسن","مطوّر"],["sara","سارة نبيل","خدمة العملاء"],["omar","عمر خالد","مطوّر"]];
const ME="ahmed";
const ST={backlog:"قادمة",new:"جديد",in_progress:"قيد التنفيذ",internal_test:"اختبار داخلي",ready_to_deploy:"جاهز للنشر",awaiting_client:"بانتظار قبول العميل",on_hold:"معلّق",closed:"مغلق"};
const STC={backlog:"n",new:"n",in_progress:"a",internal_test:"p",ready_to_deploy:"g",awaiting_client:"a",on_hold:"n",closed:"g"};
const PR={urgent:["r","طارئ"],high:["a","مهم"],medium:["n","متوسط"],low:["n","منخفض"]};
const TY={BUG:"خطأ",UPD:"تحديث",DATA:"مشكلة بيانات",OPS:"سيرفرات ونشر",MTG:"متابعة واجتماع",SUP:"استفسار ودعم"};
/* [رقم، عنوان، عميل، حالة، أولوية، المسؤول، طلبها، مفتوحة من (يوم)، آخر حركة (يوم)، إيه آخر حركة، متأخرة (يوم)، التحقق، المتابعة فاتت (يوم)، المراجِع، شبه مهمة، سبب التعليق] */
const R=(id,t,c,st,pr,who,by,open,idle,last,late,ck,fu,rv,dup,hold)=>({id,ty:id.split("-")[0],t,c,st,pr,who,by,open,idle,last,late:late||0,ck:ck||"",fu:fu||0,rv:rv||"",dup:dup||"",hold:hold||""});
const TASKS=[
 R("OPS-0016","شهادة توقيع الكود للبرنامج على ويندوز","شغل داخلي","in_progress","medium","ahmed","ahmed",4,0,"شغّلت المؤقت النهارده",1,"6/38"),
 R("UPD-0932","موديول متابعة العملاء والربط مع الحملات الإعلانية","شغل داخلي","new","medium","ahmed","omar",48,41,"اتعملت ومحدش لمسها",11,"0/18"),
 R("UPD-0834","مراجعة إصلاحات اللايف شات وشكل صفحة الدخول","مكتب الريادة","awaiting_client","medium","ahmed","sara",30,11,"اتسلّمت للعميل",11,"",11),
 R("DATA-0009","دمج العملاء المكررين (نفس الجوال أو الهوية)","مكتب نجد","new","high","ahmed","ahmed",6,3,"تعليق منك",3,"0/8"),
 R("SUP-0002","التحقق من رقم واتساب العميل بعد فك القيد","مؤسسة سواعد","new","high","ahmed","sara",4,2,"اتسندت لك",2,"0/8"),
 R("BUG-0037","نافذة «إضافة عامل» بتعرض مفاتيح ترجمة خام","مكتب الأمانة","new","high","ahmed","karim",12,8,"اتسندت لك",8,"","","","BUG-0101"),
 R("UPD-1096","كارت مجمّع لإصلاح ملاحظات مراجعة الكود قبل النشر","شغل داخلي","internal_test","high","mona","ahmed",5,3,"آخر بند في التحقق اتعلّم",3,"10/10","","ahmed"),
 R("BUG-0093","رسائل ممكن تضيع لو تجديد الجلسة فشل","شغل داخلي","internal_test","high","mona","ahmed",5,3,"اتنقلت لاختبار داخلي",3,"0/3","","ahmed"),
 R("UPD-0915","تعبئة فواتير مساند ومقارنتها بالتحويلات","مكتب نجد","awaiting_client","medium","mona","sara",34,12,"اتسلّمت للعميل",12,"",5),
 R("UPD-0857","تصميم الإيجار والنقل","شغل داخلي","in_progress","high","mona","ahmed",40,19,"تعليق من يوسف",11,"0/22"),
 R("UPD-0809","لوحة الدعم الفني في شاشة الدخول","شغل داخلي","ready_to_deploy","low","mona","omar",45,33,"اتنقلت لجاهز للنشر",11,"0/6"),
 R("BUG-0091","زر «ابدأ محادثة» بيظهر للزائر وهو بيكلم موظف تاني","شغل داخلي","new","high","mona","sara",3,3,"اتعملت من الدعم",0,"","","","BUG-0090"),
 R("BUG-0090","«ابدأ محادثة» متاح لزائر بيكلم موظف تاني","شغل داخلي","internal_test","high","mona","ahmed",5,3,"اتنقلت لاختبار داخلي",3,"0/3","","ahmed"),
 R("OPS-0029","نقل نسخة الأمانة لسيرفر جديد","مكتب الأمانة","on_hold","medium","mona","karim",38,26,"اتعلّقت",0,"","","","","مستني العميل يأكد الباقة"),
 R("UPD-1112","رقم هوية العميل تحت اسمه في مستحقات التأجير","مؤسسة سواعد","internal_test","medium","mona","sara",2,0,"اتنقلت لاختبار داخلي",0,"","","ahmed"),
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
 R("UPD-1018","مطابقة فواتير مساند وتحصيل الحوالات","شركة المدار","awaiting_client","high","sara","omar",21,5,"اتسلّمت للعميل",5,"",3),
 R("BUG-0094","عاملة حالتها «في الإيواء» من غير عقد إيواء","مكتب الريادة","new","urgent","omar","sara",3,3,"اتعملت من الدعم",3,"0/16","","ahmed"),
 R("DATA-0012","كشف حساب العميل مش مطابق لمالية عقد التأجير","مؤسسة سواعد","new","medium","omar","sara",2,2,"اتعملت من الدعم",0),
 R("UPD-1113","تجاوز وقت المغادرة والوصول في حجوزات النقل","شركة المدار","new","medium","omar","sara",1,1,"اتعملت من الدعم",0),
 R("UPD-0910","مراجعة الفلاتر والكروت في نظام العميل","شركة المدار","new","medium","omar","sara",42,30,"اتسندت له",12)];
const BY=Object.fromEntries(TASKS.map(t=>[t.id,t]));
const ckDone=t=>{const m=/^(\d+)\/(\d+)$/.exec(t.ck);return m&&+m[2]>0&&m[1]===m[2]};
/* ليه المهمة دي محتاجة جرد: أول علامة هي الأقوى، ومعاها القرار المقترح */
const flags=t=>{const f=[];
 if(ckDone(t)&&t.st!=="closed")f.push(["done","check-check","التحقق خلص كله ("+t.ck+") ولسه مفتوحة","done"]);
 if(t.dup&&BY[t.dup]&&BY[t.dup].st!=="closed")f.push(["dup","copy","شبه "+t.dup+": نفس العميل ونفس الكلام","drop"]);
 if(t.st==="awaiting_client"&&t.fu>0)f.push(["client","phone-call","بانتظار العميل، والمتابعة فاتت من "+t.fu+(t.fu>10?" يوم":" أيام"),"ask"]);
 if(t.st==="on_hold"&&t.idle>=14)f.push(["hold","pause","معلّقة من "+t.idle+" يوم: "+t.hold,"ask"]);
 if(t.idle>=14&&t.st!=="on_hold")f.push(["stale","hourglass","مفيش أي حركة من "+t.idle+" يوم","ask"]);
 if(t.late>0)f.push(["late","calendar-x","متأخرة "+(t.late===1?"يوم":t.late===2?"يومين":t.late+(t.late>10?" يوم":" أيام")),"keep"]);
 return f};
const FL={sug:["مقترح للجرد","sparkles"],all:["كل المفتوح","list"],stale:["مفيش حركة","hourglass"],late:["متأخرة","calendar-x"],client:["بانتظار العميل","phone-call"],done:["التحقق خلص","check-check"],hold:["معلّقة","pause"]};
const inF=(t,f)=>f==="all"?1:f==="sug"?flags(t).length>0:flags(t).some(x=>x[0]===f);

/* ---------- الحفظ ---------- */
const seed=()=>({v:1,dec:{},log:[],auto:{on:1,day:"الأحد",time:"09:00",idle:14,inc:{stale:1,late:1,client:1,done:1,hold:1},max:10,rem:2},
 sent:[{id:"sw1",to:"sara",by:"ahmed",at:"أمس 16:20",items:["UPD-1088","BUG-0080","UPD-1079","UPD-1067","UPD-1018"],q:{"UPD-1067":"العميل وافق على الموافقات ولا لسه؟"},
  ans:{"BUG-0080":{k:"done",note:"العميل أكد على الواتساب إن التكلفة مابقتش تتكرر",at:"أمس 17:02"},"UPD-1079":{k:"keep",due:"الخميس",note:"مستنية رابط الدومين من العميل",at:"أمس 17:05"}},rem:0}]});
let DB;try{DB=JSON.parse(localStorage.getItem(KEY)||"null")}catch(_){}
if(!DB||DB.v!==1)DB=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(_){}};
const reload=()=>{try{const n=JSON.parse(localStorage.getItem(KEY)||"null");if(n&&n.v===1)DB=n}catch(_){}return DB};
const reset=()=>{DB=seed();save();return DB};
const pad=n=>String(n).padStart(2,"0"),now=()=>{const d=new Date();return pad(d.getHours())+":"+pad(d.getMinutes())};
const nm=k=>(TEAM.find(p=>p[0]===k)||[k,k])[1],fn=k=>nm(k).split(" ")[0],role=k=>(TEAM.find(p=>p[0]===k)||[])[2]||"";
/* الحالة بعد القرار: «اتحلّت» على مهمة لها مراجِع ولسه قبل الاختبار بتروح للمراجِع مش بتتقفل */
const after=(t,k,o)=>k==="done"?(t.rv&&t.rv!==o.by&&["backlog","new","in_progress"].includes(t.st)?"internal_test":"closed"):k==="drop"?"closed":k==="hold"?"on_hold":k==="keep"&&o.due==="من غير تاريخ"?"backlog":t.st;
const sweepOf=id=>DB.sent.find(s=>s.items.includes(id)&&!s.off);
/* الحالة الفعلية: قرار الجرد، أو رد الموظف في الدردشة، أو زي ما هي */
const eff=t=>{const d=DB.dec[t.id];if(d&&d.k!=="ask")return{st:after(t,d.k,d),src:"dec",d};const s=sweepOf(t.id),a=s&&s.ans[t.id];if(a&&a.k!=="note"&&!(a.k==="drop"&&!a.ok))return{st:after(t,a.k,{by:s.to,due:a.due}),src:"ans",d:a,s};return{st:t.st,src:"",d:null,s}};
const open=t=>eff(t).st!=="closed";
/* الموظف بيرد من الدردشة */
const answer=(sid,id,a)=>{const s=DB.sent.find(x=>x.id===sid);if(!s)return;a.at=now();s.ans[id]=a;DB.log.unshift({id,k:a.k,why:a.why||"",due:a.due||"",note:a.note||"",by:s.to,at:a.at,src:"chat"});save()};
const unanswer=(sid,id)=>{const s=DB.sent.find(x=>x.id===sid);if(!s)return;delete s.ans[id];save()};
/* لو الدردشة اتفتحت قبل ما حد يبعت لمنى: جرد تجريبي من أحمد بالمهام اللي عليها علامة */
const demoFor=to=>{let s=DB.sent.find(x=>x.to===to&&!x.off);if(s)return s;const items=TASKS.filter(t=>t.who===to&&flags(t).length&&!DB.dec[t.id]&&open(t)).slice(0,5).map(t=>t.id);if(!items.length)return null;
 s={id:"sw"+Date.now().toString(36),to,by:ME,at:"النهارده 09:00",items,q:{"UPD-0857":"لسه شغالة عليه ولا يتقسم؟"},ans:{},rem:0,demo:1};DB.sent.push(s);items.forEach(id=>{DB.dec[id]={k:"ask",q:s.q[id]||"",to,at:"09:00",by:ME,sent:s.id}});save();return s};
const DUE=["بكرة","الخميس","الأسبوع الجاي","آخر الشهر","من غير تاريخ"];
const WHY=["اتعملت في مهمة تانية","مكررة","العميل لغاها","مش هنعملها"];
/* ---------- كارت الجرد في الدردشة: نفس الكارت في staffChat وفي معاينة الجرد ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const X=n=>`<i data-lucide="${n}"></i>`;
const UI={row:null,k:null,v:""};
const AK={done:["g","check-circle-2","اتحلّت"],keep:["a","calendar-clock","لسه مطلوبة"],drop:["n","circle-slash","مش مطلوبة"],note:["n","message-square-text","رد"]};
const ansH=(s,t,a)=>{const st=a.k==="done"?SWD.after(t,"done",{by:s.to}):"";
 const l=a.k==="done"?(st==="closed"?"اتحلّت، واتقفلت":"اتحلّت، وراحت للمراجعة عند "+fn(t.rv)):a.k==="keep"?"لسه مطلوبة · "+esc(a.due):a.k==="drop"?"مش مطلوبة · "+esc(a.why)+(a.ok?" · اتقفلت":" · مستنية موافقة "+fn(s.by)):"ردّيت";
 return `<div class="swc-a ${AK[a.k][0]}">${X(AK[a.k][1])}<span><b>${l}</b>${a.note?`<small>${esc(a.note)}</small>`:""}</span>${a.ok?"":`<button type="button" data-swc="undo|${s.id}|${t.id}">تراجع</button>`}</div>`};
const subH=(s,t)=>{const k=UI.k,L=k==="drop"?WHY:k==="keep"?DUE:null;
 return `<div class="swc-sub" data-swc-row="${s.id}|${t.id}">${L?`<small>${k==="drop"?"ليه مش مطلوبة؟":"هتخلص إمتى؟"}</small><div class="swc-ch">${L.map(v=>`<button type="button" class="${UI.v===v?"on":""}" data-swc="pick|${s.id}|${t.id}|${v}">${v}${v==="مكررة"&&t.dup?" مع "+t.dup:""}</button>`).join("")}</div>`:""}
 <div class="swc-in"><input data-swc-n placeholder="${k==="note"?"اكتب ردك على "+fn(s.by):"كلمة توضيح (اختياري)"}" aria-label="ملاحظة"><button type="button" class="btn btn-primary" data-swc="send|${s.id}|${t.id}">${X("send-horizontal")}ابعت</button><button type="button" class="btn btn-ghost" data-swc="x">إلغاء</button></div></div>`};
const card=(s,mode)=>{if(!s)return "";const L=s.items.map(id=>BY[id]).filter(Boolean),own=L[0]?L[0].who:s.to,n=L.filter(t=>s.ans[t.id]).length,all=n===L.length;
 return `<div class="swc ${mode||""}" data-swc-s="${s.id}"><div class="swc-h"><span class="swc-i">${X("list-checks")}</span><div><b>${own===s.to?(mode==="prev"?"جرد مهام "+fn(s.to):"جرد مهامك"):(mode==="prev"?"سؤال لـ "+fn(s.to)+" عن مهام "+fn(own):fn(s.by)+" بيسألك عن مهامه")}</b><small>من ${esc(nm(s.by))} · ${L.length===1?"مهمة واحدة":L.length+" مهام"} · ${all?"ردّ على الكل":"دوس على الرد المناسب لكل مهمة"}</small></div><span class="swc-p num">${n}/${L.length}</span></div>
 <div class="swc-bar" role="img" aria-label="اترد على ${n} من ${L.length}"><i style="width:${L.length?n/L.length*100:0}%"></i></div>
 ${L.map(t=>{const a=s.ans[t.id],f=flags(t)[0];return `<div class="swc-r ${a?"ok":""}"><div class="swc-t"><a href="tcTask.html" class="num">${t.id}</a><b>${esc(t.t)}</b><small>${f?esc(f[2]):ST[t.st]}${t.c&&t.c!=="شغل داخلي"?" · "+esc(t.c):""}</small>${s.q[t.id]?`<p class="swc-q">${X("message-circle-question")}<span>${esc(fn(s.by))} بيسأل: ${esc(s.q[t.id])}</span></p>`:""}</div>
  ${a?ansH(s,t,a):UI.row===s.id+"|"+t.id?subH(s,t):`<div class="swc-b">${["done","keep","drop","note"].map(k=>`<button type="button" class="${k==="done"?"p":""}" data-swc="a|${s.id}|${t.id}|${k}">${X(AK[k][1])}${k==="note"?"اكتب رد":AK[k][2]}</button>`).join("")}</div>`}</div>`}).join("")}
 <div class="swc-f">${all?`${X("check-check")}<span>خلصت الجرد، و${esc(fn(s.by))} وصله إشعار بالردود.</span>`:`${X("bell")}<span>فاضل ${L.length-n}. اللي مايترّدش عليه بيتفكّر بكرة 9:00${s.rem?" · اتفكّرت "+s.rem+(s.rem===1?" مرة":" مرات"):""}.</span>`}<a href="tcMy.html">مهامي كلها</a></div></div>`};
const fire=()=>{if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}});(SWD.onChange||function(){})()};
const sendRow=(sid,id)=>{const r=document.querySelector(`[data-swc-row="${sid}|${id}"]`),note=r?(r.querySelector("[data-swc-n]")||{}).value.trim():"";
 if(UI.k==="note"&&!note){const i=r&&r.querySelector("[data-swc-n]");if(i){i.focus();i.classList.add("err")}return}
 if((UI.k==="drop"||UI.k==="keep")&&!UI.v){const c=r&&r.querySelector(".swc-ch");if(c){c.classList.remove("err");void c.offsetWidth;c.classList.add("err")}return}
 answer(sid,id,{k:UI.k,why:UI.k==="drop"?UI.v:"",due:UI.k==="keep"?UI.v:"",note});UI.row=null;UI.k=null;UI.v="";fire()};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-swc]");if(!b)return;e.preventDefault();e.stopPropagation();const[k,sid,id,v]=b.dataset.swc.split("|");
 if(k==="a"){if(v==="done"){answer(sid,id,{k:"done"});UI.row=null}else{UI.row=sid+"|"+id;UI.k=v;UI.v=""}fire();if(v!=="done")setTimeout(()=>{const i=document.querySelector(`[data-swc-row="${sid}|${id}"] [data-swc-n]`);if(i&&v==="note")i.focus()},0);return}
 if(k==="pick"){UI.v=v;fire();return}if(k==="send"){sendRow(sid,id);return}if(k==="x"){UI.row=null;fire();return}if(k==="undo"){unanswer(sid,id);fire()}},true);
document.addEventListener("keydown",e=>{const i=e.target;if(i.matches&&i.matches("[data-swc-n]")){i.classList.remove("err");if(e.key==="Enter"){e.preventDefault();const[sid,id]=i.closest("[data-swc-row]").dataset.swcRow.split("|");sendRow(sid,id)}if(e.key==="Escape"){UI.row=null;fire()}}});
window.addEventListener("storage",e=>{if(e.key===KEY){reload();(SWD.onChange||function(){})()}});
window.SWD={card,UI,esc,KEY,TEAM,ME,ST,STC,PR,TY,TASKS,BY,FL,DUE,WHY,flags,inF,ckDone,after,eff,open,sweepOf,answer,unanswer,demoFor,nm,fn,role,now,save,reload,reset,get db(){return DB}};
})();
