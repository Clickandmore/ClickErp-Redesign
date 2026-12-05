/* جرد المهام في الديسكتوب (v2.02) «جديد» — نفس قواعد شاشة الموقع (tcSweep) وكارت الشات:
   · مراجعة مهامي (للجميع): بداية اليوم لكل مهمة مفتوحة (ضمن خطة اليوم / تأجيل إلى الغد / خلال الأسبوع / منجزة / غير مطلوبة)،
     ونهاية اليوم لمهام اليوم (منجزة / منجزة جزئياً / لم تُنفّذ / متوقفة). أي قرار يغيّر المهمة أو يقول إنها لم تكتمل لازم معاه بيان.
   · مراجعة مهام الفريق (بالصلاحية، دور مدير الفريق): حالة كل موظف، ومهامه واحدة واحدة بإجراءات الإدارة
     (بدون إجراء / إغلاق / إلغاء / تعديل الموعد / إعادة إسناد)، وطلب تنفيذ فوري، وتذكير، والتقرير الأسبوعي.
   الجرد مشترك بين الأدوار في النموذج (DB.sw2) علشان تبعت كمدير وتستلم كمطوّر من «بدّل الدور». */
let SWP=null,SWC=null,SWSUB=null,SWW=null,SWH=[];
const SWX=[
 {id:"UPD-0790",ty:"UPD",t:"تصدير كشف الحساب PDF بالشعار",c:"مكتب نجد",st:"new",pr:"medium",due:"20 نوفمبر",late:1,b:"later",by:"omar",ex:"ahmed",est:120,m:0,d:"",ck:[],cm:[],idle:31},
 {id:"BUG-0138",ty:"BUG",t:"رسالة الخطأ بالإنجليزي في صفحة الدفع",c:"مكتب الريادة",st:"in_progress",pr:"high",due:"25 نوفمبر",late:1,b:"week",by:"sara",ex:"ahmed",est:60,m:40,d:"",ck:[["ترجمة الرسائل",1],["تجربة الدفع",1]],cm:[],idle:9},
 {id:"SUP-0271",ty:"SUP",t:"شرح إعداد الفروع لموظف جديد عند العميل",c:"مكتب الأمانة",st:"awaiting_client",pr:"low",due:"28 نوفمبر",b:"later",by:"sara",ex:"ahmed",est:15,m:15,d:"",ck:[],cm:[],idle:12,fu:6},
 {id:"UPD-0798",ty:"UPD",t:"فلتر الفرع في تقرير التحصيل (طلب قديم)",c:"مؤسسة سواعد",st:"new",pr:"medium",due:"",b:"later",by:"omar",ex:"ahmed",est:120,m:0,d:"",ck:[],cm:[],idle:24,dup:"UPD-0812"},
 {id:"DATA-0052",ty:"DATA",t:"تصحيح أرصدة عملاء بعد الاستيراد",c:"مكتب نجد",st:"internal_test",pr:"medium",due:"30 نوفمبر",late:1,b:"later",by:"mona",ex:"mona",qa:"ahmed",est:60,m:60,d:"",ck:[["التصحيح",1],["المراجعة",1]],cm:[],idle:15},
 {id:"UPD-0781",ty:"UPD",t:"زر نسخ رابط الدفع في الفاتورة",c:"مؤسسة سواعد",st:"new",pr:"low",due:"",b:"later",by:"omar",ex:"karim",est:60,m:0,d:"",ck:[],cm:[],idle:40}];
const SWIDLE={"OPS-0034":20,"BUG-0149":16,"UPD-0809":14};
const swStates=()=>Object.keys(DB).filter(k=>DB[k]&&Array.isArray(DB[k].T)).map(k=>DB[k]);
const swSeed=st=>{if(!st.swSeed&&st.T.some(t=>t.id==="UPD-0812")){SWX.forEach(x=>{if(!st.T.some(t=>t.id===x.id))st.T.push(clone(x))});st.T.forEach(t=>{if(SWIDLE[t.id]&&t.idle==null)t.idle=SWIDLE[t.id]});st.swSeed=1}
 if(!st.swDm&&st.CH){const c=st.CH.find(c=>c.k==="dm"&&c.w==="omar");if(c){c.m.push({i:st.mi++,w:"click",t:"09:00",d:0,b:"",swd:"am"});c.u=(c.u||0)+1}st.swDm=1}};
/* بيانات اليوم: منى خلصت أول اليوم، كريم خلص الاتنين، سارة لسه */
const swDB=()=>{if(!DB.sw2){const o=(k,n)=>S.T.filter(t=>t.ex===k&&t.st!=="closed").slice(0,n);DB.sw2={day:{},urg:[]};
  const d=DB.sw2.day;d.mona={am:Object.fromEntries(o("mona",4).map((t,i)=>[t.id,{k:i<2?"today":"week",at:"09:05"}])),pm:{},amAt:"09:05"};
  const K=o("karim",3);d.karim={am:Object.fromEntries(K.map(t=>[t.id,{k:"today",at:"08:52"}])),pm:Object.fromEntries(K.map((t,i)=>[t.id,i<2?{k:"done",n:i?"حقل التصنيف ماكانش من الحقول المسموح بحفظها، اتضاف واتجرب":"اتجدّدت الشهادة واتأكدت من التاريخ",at:"17:10"}:{k:"part",n:"فاضل شاشة القيود المعلّقة",at:"17:10"}])),amAt:"08:52",pmAt:"17:10"}}
 swStates().forEach(swSeed);return DB.sw2};
const swOn=()=>!MULTI&&hasW("tasks");
const dys=n=>n===1?"يوم واحد":n===2?"يومين":n+(n>10?" يوماً":" أيام");
const swFl=t=>{const f=[],ck=t.ck||[];
 if(ck.length&&ck.every(c=>c[1])&&t.st!=="closed")f.push(["check-check","قائمة التحقق مكتملة والمهمة مفتوحة"]);
 if(t.dup&&task(t.dup)&&task(t.dup).st!=="closed")f.push(["copy","مشابهة للمهمة "+t.dup]);
 if(t.st==="awaiting_client"&&t.fu)f.push(["phone-call","بانتظار العميل، وموعد المتابعة متأخر "+dys(t.fu)]);
 if((t.idle||0)>=14)f.push(["hourglass",(t.st==="on_hold"?"معلّقة":"لا توجد حركة")+" منذ "+dys(t.idle)]);
 if(t.late)f.push(["calendar-x","متأخرة: الاستحقاق "+(t.due||"غير محدد")]);
 return f};
const SWAM=[["today","sun","ضمن خطة اليوم","b",""],["tom","sunrise","تأجيل إلى الغد","n",""],["week","calendar-range","خلال الأسبوع","n",""],["done","check-circle-2","منجزة","g","بيان الحل: ما الذي تم؟"],["drop","circle-slash","غير مطلوبة","n","سبب عدم الحاجة إليها"]];
const SWPM=[["done","check-circle-2","منجزة","g","بيان الحل: ما الذي تم؟"],["part","loader","منجزة جزئياً","a","ما المتبقي؟"],["miss","clock-alert","لم تُنفّذ","n","سبب عدم التنفيذ"],["block","octagon-pause","متوقفة","r","سبب التوقف: بانتظار ماذا أو مَن؟"]];
const SWMG=[["keep","check","بدون إجراء","n",""],["close","check-circle-2","إغلاق","g","بيان الإغلاق"],["cancel","circle-slash","إلغاء","n","سبب الإلغاء"],["date","calendar-clock","تعديل الموعد","a","الموعد الجديد"],["move","user-round-cog","إعادة إسناد","b","إلى مَن؟"]];
const SWL=Object.fromEntries([...SWAM,...SWPM].map(o=>[o[0],o[2]]));
const swCanTeam=()=>!!(R().mgr||[]).length;
const swD=k=>{const d=swDB().day;return d[k]=d[k]||{am:{},pm:{}}};
const swOpen=k=>S.T.filter(t=>t.ex===k&&t.st!=="closed");
const swAmL=k=>swOpen(k).filter(t=>!swD(k).am[t.id]).sort((a,b)=>swFl(b).length-swFl(a).length||(b.idle||0)-(a.idle||0));
const swUrgFor=k=>swDB().urg.filter(u=>u.to===k);
const swToday=k=>[...new Set(Object.entries(swD(k).am).filter(([,d])=>d.k==="today").map(x=>x[0]).concat(swUrgFor(k).filter(u=>u.st==="go").map(u=>u.task)))];
const swPmL=k=>swToday(k).filter(id=>!swD(k).pm[id]).map(task).filter(Boolean);
const swPh=k=>swAmL(k).length||!swD(k).amAt?"am":"pm";
const swQ=k=>swPh(k)==="am"?swAmL(k):swPmL(k);
const swN=()=>swQ(me()).length+swUrgFor(me()).filter(u=>u.st==="wait").length;
const swHrs=k=>Math.round(swToday(k).map(task).filter(Boolean).reduce((n,t)=>n+(t.est||60),0)/6)/10;
const swRole=k=>Object.keys(D.R).find(r=>D.R[r].me===k&&edOk(r));
const swDm=(r,w)=>{const st=stOf(r);let c=st.CH.find(c=>c.k==="dm"&&c.w===w);if(!c){c={id:"d-"+w,k:"dm",s:"dm",w,u:0,m:[]};st.CH.push(c)}return[st,c]};
const swPost=(to,from,o)=>{const r=swRole(to);if(!r||r===ROLE&&to===from)return;const[st,c]=swDm(r,from);c.m.push(Object.assign({i:st.mi++,w:from,t:clock(),d:0,b:""},o));if(r!==ROLE)c.u=(c.u||0)+1;return st};
const swBoss=k=>k==="omar"?"":"omar";

/* أثر القرار على المهمة، في كل الأدوار (في النظام: نفس السجل) */
const swAfter=(t,k,who)=>k==="done"?(t.qa&&t.qa!==who&&["backlog","new","in_progress"].includes(t.st)?"internal_test":"closed"):k==="drop"?"closed":k==="block"?"on_hold":t.st;
const swApply=(id,ph,k,n,who)=>swStates().forEach(st=>{const t=st.T.find(x=>x.id===id);if(!t)return;const to=swAfter(t,k,who);
 if(k==="drop"){t.lb=t.lb||[];if(!t.lb.includes("اتلغت في الجرد"))t.lb.push("اتلغت في الجرد")}
 if(k==="block")t.hold=n;if(k==="today")t.b="today";if(k==="tom")t.b="later";if(k==="week")t.b="week";
 if(to!==t.st){if(st===S&&S.run&&S.run.id===id)stop();t.st=to}t.idle=0;
 (t.log=t.log||[]).unshift([who,clock(),"جرد "+(ph==="am"?"أول":"آخر")+" اليوم: "+SWL[k]+(n?" · "+n:"")]);
 if(n)(t.cm=t.cm||[]).push([who,clock(),({done:"الحل: ",drop:"اتلغت: ",part:"فاضل: ",miss:"مالحقتش: ",block:"متعطلة: "}[k]||"")+n])});
const swSet=(k,ph,id,c,n)=>{SWH.push({k,ph,id,T:swStates().map(st=>[st,clone(st.T.find(x=>x.id===id)||null)])});const D_=swD(k);D_[ph][id]={k:c,n:n||"",at:clock()};swApply(id,ph,c,n,k);SWSUB=null;SWC=null;
 const t=task(id);say(id+" · "+SWL[c]+(c==="done"?(t&&t.st==="internal_test"?" · أُحيلت للاختبار لدى "+nm(t.qa):" · أُغلقت"):c==="drop"?" · أُغلقت":c==="block"?" · عُلّقت":c==="part"||c==="miss"?" · تُرحّل للغد":""));
 if(ph==="am"&&!D_.amAt&&!swAmL(k).length){D_.amAt=clock();const b=swBoss(k);if(b)swPost(b,k,{b:"اكتملت مراجعة بداية اليوم: خطة اليوم "+swToday(k).length+" مهام (≈ "+swHrs(k)+" س)."})}
 if(ph==="pm"&&!D_.pmAt&&D_.amAt&&!swPmL(k).length){D_.pmAt=clock();const b=swBoss(k);if(b)swPost(b,k,{b:"تقرير نهاية اليوم:\n"+swRep(k)})}};
const swRep=k=>{const p=swD(k).pm,L=swToday(k);return L.map(id=>{const d=p[id];return d?"• "+id+": "+SWL[d.k]+(d.n?" — "+d.n:""):"• "+id+": لم تُراجع"}).join("\n")};
const swUndo=()=>{const h=SWH.pop();if(!h)return say("لا يوجد ما يمكن التراجع عنه");h.T.forEach(([st,t])=>{if(!t)return;const i=st.T.findIndex(x=>x.id===h.id);if(i>-1)st.T[i]=t});const D_=swD(h.k);delete D_[h.ph][h.id];if(h.ph==="am")delete D_.amAt;else delete D_.pmAt;SWP=h.ph;SWC=h.id;say("تم التراجع عن "+h.id)};

/* العاجل */
const swUrgSend=(id,to,note)=>{const u={id:"u"+Date.now().toString(36),task:id,to,by:me(),note,at:clock(),st:"wait"};swDB().urg.push(u);swPost(to,me(),{swu:u.id});
 const r=swRole(to);say("أُرسل طلب التنفيذ الفوري إلى "+nm(to)+"، ويظهر له فوق أي شاشة",r?"اضغط هنا للتبديل إلى دور "+fn(to)+" ومعاينته":"",r?"swrole|"+r+"|"+me():"tx")};
const swPop=()=>{if(MOD||!swOn())return 0;const u=swUrgFor(me()).find(u=>u.st==="wait"&&!u.seen);if(!u)return 0;u.seen=1;MOD={k:"swurg",id:u.id};return 1};
const swGo=uid=>{const u=swDB().urg.find(x=>x.id===uid);if(!u||u.st!=="wait")return;const was=S.run&&S.run.id!==u.task?S.run.id:"";run(u.task);u.st="go";u.goAt=clock();u.stop=was;MOD=null;SEL.tasks=u.task;goV("w:tasks");WF.tasks="mine";
 swPost(u.by,me(),{b:"بدأ تنفيذ "+u.task+(was?" (توقف المؤقت على "+was+")":"")+"."});say("بدأ المؤقت على "+u.task+(was?"، وتوقف على "+was:""))};
const swUrgH=u=>{const t=task(u.task)||{t:u.task,ty:""},mine=u.to===me(),w=u.st==="wait";
 return `<div class="dk-jdc urg"><header>${X("siren")}<div><b>${mine?"طلب تنفيذ فوري من "+nm(u.by):"طلب تنفيذ فوري إلى "+nm(u.to)}</b><small>${u.at} · ${w?"بانتظار الاستلام":u.st==="go"?"بدأ التنفيذ "+u.goAt+(u.stop?" · توقف المؤقت على "+u.stop:""):"تعذّر البدء: "+esc(u.why||"")}</small></div></header>
 <div class="r"><button class="tt" data-a="rec|${u.task}"><span class="dk-ty ${t.ty}">${u.task}</span><b>${esc(t.t)}</b></button>${u.note?`<p class="q">${X("message-circle")}${esc(u.note)}</p>`:""}
 ${mine&&w?`<div class="bs">${btn("primary red","play","بدء التنفيذ","swgo|"+u.id)}${btn("ghost","circle-x","تعذّر البدء","swno|"+u.id)}</div>`:u.st==="go"?`<div class="dk-jda done">${X("play")}<span><b>قيد التنفيذ منذ ${u.goAt}</b></span></div>`:u.st==="no"?`<div class="dk-jda drop">${X("circle-x")}<span><b>تعذّر البدء</b><small>${esc(u.why)}</small></span></div>`:""}</div>
 <footer>${X("info")}«بدء التنفيذ» يوقف المؤقت الحالي ويبدأه على هذه المهمة.</footer></div>`};

/* ---------- كروت الشات ---------- */
const swH=(c,x)=>{if(x.swu){const u=swDB().urg.find(y=>y.id===x.swu);return u?`<div class="dk-m act" data-m="${x.i}">${av(u.by)}<div class="b">${swUrgH(u)}</div></div>`:""}
 if(x.swd){const k=me(),ph=swPh(k),D_=swD(k),tot=ph==="am"?swOpen(k).length+Object.keys(D_.am).filter(id=>!swOpen(k).some(t=>t.id===id)).length:swToday(k).length,left=swQ(k).length,dn=Math.max(0,tot-left);
  return `<div class="dk-m act" data-m="${x.i}">${av("click")}<div class="b"><div class="dk-jdc"><header>${X(ph==="am"?"sun":"moon")}<div><b>${ph==="am"?"مراجعة بداية اليوم":"مراجعة نهاية اليوم"}</b><small>${left?"المتبقي "+left+" · كل قرار يغيّر المهمة يتطلب بياناً":ph==="pm"&&D_.pmAt?"اكتملت "+D_.pmAt+"، وأُرسل التقرير إلى "+nm(swBoss(k)||"omar"):"اكتملت "+(D_.amAt||"")}</small></div>${num(dn+"/"+tot)}</header><i class="pg"><i style="width:${tot?dn/tot*100:0}%"></i></i>
  <footer>${left?btn("primary","list-checks","بدء المراجعة","swopen|"+ph):`${X("check-check")}${ph==="am"?"خطة اليوم: "+swToday(k).length+" مهام ≈ "+swHrs(k)+" س":"اكتملت مراجعة اليوم"}`}</footer></div></div></div>`}
 return `<div class="dk-sys">${X("history")}جرد سابق (قبل المراجعة اليومية)</div>`};

/* ---------- إجراءات الإدارة على مهام الفريق ---------- */
const swMg=()=>{const d=swDB();return d.mg=d.mg||{}};
const swMgQ=k=>swOpen(k).filter(t=>!swMg()[t.id]).sort((a,b)=>swFl(b).length-swFl(a).length||(b.idle||0)-(a.idle||0));
const swMgSet=(id,c,n)=>{SWH.push({mg:1,id,T:swStates().map(st=>[st,clone(st.T.find(x=>x.id===id)||null)])});swMg()[id]={k:c,n:n||"",by:me(),at:clock()};
 const o=SWMG.find(x=>x[0]===c);if(c!=="keep")swStates().forEach(st=>{const t=st.T.find(x=>x.id===id);if(!t)return;
  if(c==="close"||c==="cancel"){if(st===S&&S.run&&S.run.id===id)stop();t.st="closed";if(c==="cancel"){t.lb=t.lb||[];if(!t.lb.includes("أُلغيت في الجرد"))t.lb.push("أُلغيت في الجرد")}}
  if(c==="date"){t.due=n;t.late=0}if(c==="move")t.ex=n;t.idle=0;
  (t.log=t.log||[]).unshift([me(),clock(),"الإدارة: "+o[2]+(n?" · "+(c==="move"?nm(n):n):"")]);if(n&&c!=="move"&&c!=="date")(t.cm=t.cm||[]).push([me(),clock(),o[2]+": "+n])});
 SWSUB=null;SWC=null;if(c!=="keep")say(id+" · "+o[2]+(c==="move"?" إلى "+nm(n):c==="date"?": "+n:""))};
const swUndo2=h=>{h.T.forEach(([st,t])=>{if(!t)return;const i=st.T.findIndex(x=>x.id===h.id);if(i>-1)st.T[i]=t});delete swMg()[h.id];SWC=h.id;say("تم التراجع عن "+h.id)};

/* ---------- قسم «جرد» في المهام ---------- */
const swInp=(o,t)=>o[0]==="date"?`<select name="n" aria-label="${o[4]}">${["غداً","الخميس 10 ديسمبر","الأحد 13 ديسمبر","نهاية الشهر"].map(v=>`<option>${v}</option>`).join("")}</select>`:o[0]==="move"?`<select name="n" aria-label="${o[4]}">${(R().mgr||[]).filter(k=>k!==SWW).map(k=>`<option value="${k}">${nm(k)}</option>`).join("")}</select>`:`<input name="n" required placeholder="${o[0]==="done"?"مثال: تم تصحيح شرط الفلتر واختباره على بيانات العميل":o[0]==="block"?"مثال: بانتظار صلاحية الدخول من العميل":o[0]==="close"?"مثال: تم التأكد من الحل مع العميل":o[0]==="cancel"?"مثال: مكررة مع "+(t.dup||"مهمة أخرى"):"اكتب البيان"}" aria-label="${o[4]}" autocomplete="off">`;
const swSub=(t,o)=>SWSUB&&o[4]?`<form class="dk-jdsub" data-f="swok|${t.id}|${SWSUB}"><b>${o[4]}</b><div class="in">${swInp(o,t)}<button class="btn btn-primary dk-b">${X("check")}حفظ</button>${btn("ghost","","إلغاء","swx")}</div><small>${X("message-square-text")}مطلوب: يُسجَّل تعليقاً على المهمة وفي تقرير اليوم.</small></form>`:"";
const swHint=o=>({today:"تُضاف إلى خطة اليوم",tom:"تظهر في مراجعة الغد",week:"تظهر يوم الأحد",keep:"الانتقال للمهمة التالية",date:"اختيار موعد جديد",move:"لموظف آخر"})[o[0]]||"مع "+o[4].split(":")[0].split("؟")[0];
const swHead=t=>`<div class="dk-tdh"><div><span class="dk-ty ${t.ty}">${t.id}</span><em class="st ${t.st}">${D.ST[t.st]}</em><em class="pr ${t.pr}">${D.PR[t.pr]}</em>${swUrgFor(t.ex).some(u=>u.task===t.id&&u.st!=="no")?`<em class="pr urgent">تنفيذ فوري</em>`:""}</div><h1>${esc(t.t)}<small>${esc(t.c)}${t.by?" · طلبها "+nm(t.by):""} · ≈ ${Math.round((t.est||60)/6)/10} س</small></h1></div>`;
const swWhy=t=>{const f=swFl(t);return f.length?`<div class="dk-jdy">${X("info")}<div><b>للانتباه</b>${f.map(x=>`<p>${X(x[0])}${esc(x[1])}</p>`).join("")}</div></div>`:""};
const swBtns=O=>`<div class="dk-jdk ${O.length===4?"c4":""}">${O.map((o,i)=>`<button class="${o[3]} ${SWSUB===o[0]?"on":""}" data-a="swd|${o[0]}">${X(o[1])}<b>${o[2]}</b><small>${swHint(o)}</small><kbd>${i+1}</kbd></button>`).join("")}</div>`;
/* قايمة مهام المراجعة: اللي اتراجع بقراره وبيانه («تعديل» يرجّعه)، واللي فاضل (دوس عليه يبقى الحالي) */
const swRow=(t,o,n)=>`<div class="dk-jdr ${SWC===t.id?"cur":""}"><div><button class="dk-jdq" data-a="${o?"swedit":"swpick"}|${t.id}"><span class="dk-ty ${t.ty}">${t.id}</span> <b>${esc(t.t)}</b></button>${n?`<small>${esc(n)}</small>`:""}</div>${o?`<span class="ap"><em class="${o[3]==="g"?"g":o[3]==="b"?"b":o[3]==="a"?"a":o[3]==="r"?"late":"w"}">${o[2]}</em>${btn("ghost","pencil","تعديل","swedit|"+t.id)}</span>`:SWC===t.id?`<em class="b">الحالية</em>`:`<em class="w">لم تُراجع</em>`}</div>`;
const swList=(title,L,get)=>{const ok=L.filter(t=>get(t));return `<div class="dk-jdl"><div class="dk-gh">${X("list-checks")}${title} · ${ok.length}/${L.length}</div>${[...L.filter(t=>!get(t)),...ok].map(t=>{const g=get(t);return swRow(t,g&&g[0],g&&g[1])}).join("")}</div>`};
const swMyList=ph=>{const k=me(),L=(ph==="am"?swOpen(k).concat(Object.keys(swD(k).am).map(task).filter(t=>t&&t.st==="closed")):swToday(k).map(task).filter(Boolean)),O=ph==="am"?SWAM:SWPM;return swList(ph==="am"?"مهام مراجعة بداية اليوم":"مهام مراجعة نهاية اليوم",L,t=>{const e=swD(k)[ph][t.id];return e&&[O.find(o=>o[0]===e.k),e.n]})};
const swCard=(t,ph)=>{const O=ph==="am"?SWAM:SWPM,O1=O.find(o=>o[0]===SWSUB);
 return `<div class="dk-td">${swHead(t)}<div class="dk-jdb">${ph==="am"?swWhy(t):""}${ph==="pm"&&t.m?`<p class="dk-hint">${X("timer")}الوقت المسجل: ${hm(liveM(t))}</p>`:""}
 ${swBtns(O)}${O1?swSub(t,O1):""}<div class="dk-jdn">${btn("ghost","","تخطّي","swskip")}<span>المتبقي ${num(swQ(me()).length)} · <kbd>Z</kbd> تراجع</span></div>${swMyList(ph)}</div></div>`};
const swDoneV=ph=>{const k=me(),L=swToday(k).map(task).filter(Boolean),D_=swD(k);
 if(ph==="am")return `<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty">${X("sun")}</span><em class="st">${D_.amAt||""}</em></div><h1>خطة اليوم<small>${L.length} مهام ≈ ${swHrs(k)} س من 8 ساعات حضور</small></h1></div><div class="dk-jdb"><i class="dk-jdcap"><i style="width:${Math.min(100,swHrs(k)/8*100)}%"></i></i>
  ${L.map(t=>`<div class="dk-jdr"><div><span class="dk-ty ${t.ty}">${t.id}</span> <b>${esc(t.t)}</b></div>${S.run&&S.run.id===t.id?`<em class="g">${X("play")}قيد التنفيذ</em>`:btn("ghost","play","بدء","run|"+t.id)}</div>`).join("")||`<p class="dk-hint">لا توجد مهام ضمن خطة اليوم.</p>`}
  <div class="dk-jdn"><span>مراجعة نهاية اليوم 17:30 في الدردشة</span>${btn("ghost","moon","مراجعة نهاية اليوم","swph|pm")}</div></div></div>`;
 return `<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty">${X("moon")}</span><em class="st">${D_.pmAt||""}</em></div><h1>تقرير اليوم<small>أُرسل إلى ${nm(swBoss(k)||"omar")} في الدردشة</small></h1></div><div class="dk-jdb">
  ${L.map(t=>{const d=D_.pm[t.id]||{};return `<div class="dk-jdr"><div><span class="dk-ty ${t.ty}">${t.id}</span> <b>${esc(t.t)}</b>${d.n?`<small>${esc(d.n)}</small>`:""}</div><em class="${d.k==="done"?"g":d.k==="block"?"late":"a"}">${SWL[d.k]||"لم تُراجع"}</em></div>`}).join("")}
  <div class="dk-jdn"><span>يظهر المتبقي في مراجعة الغد</span>${btn("primary","log-out","تسجيل الانصراف","tx")}</div></div></div>`};
const swSt=k=>{const D_=swD(k),u=swUrgFor(k).filter(u=>u.st==="wait").length;return `<span class="${D_.amAt?"":"late"}">${X("sun")}${D_.amAt||"لم تبدأ"}</span><span>${X("moon")}${D_.pmAt||"—"}</span>${u?`<span class="late">${X("siren")}بانتظار الاستلام</span>`:""}`};
const swEnt=(k,t)=>{const a=swD(k).am[t.id],p=swD(k).pm[t.id];return `<div class="dk-jdemp"><b>${X("user")}مراجعة ${nm(k)} اليوم</b><p>${X("sun")}${a?`<em class="${a.k==="today"?"b":a.k==="done"?"g":"w"}">${SWL[a.k]}</em>${esc(a.n||"")}`:"لم يراجعها الموظف اليوم"}</p>${p?`<p>${X("moon")}<em class="${p.k==="done"?"g":p.k==="block"?"late":"a"}">${SWL[p.k]}</em>${esc(p.n||"")}</p>`:""}</div>`};
const swTeamV=k=>{const D_=swD(k),Q=swMgQ(k);if(!Q.some(t=>t.id===SWC))SWC=Q[0]?Q[0].id:null;const t=SWC&&task(SWC),O1=SWMG.find(o=>o[0]===SWSUB),U=swUrgFor(k).slice().reverse();
 const hd=`<div class="dk-tdh"><div>${av(k)}<em class="st">خطة اليوم ${swToday(k).length} مهام ≈ ${swHrs(k)} س</em></div><h1>${nm(k)}<small>بداية اليوم ${D_.amAt||"لم تبدأ"} · نهاية اليوم ${D_.pmAt||"—"} · ${swOpen(k).length} مهام مفتوحة</small></h1><div class="dk-acts">${btn("primary red","siren","طلب تنفيذ فوري","swum|"+k)}${btn("ghost","bell-ring","تذكير","swrm|"+k)}${btn("ghost","message-circle","المحادثة","chdm|"+k)}</div></div>`;
 return `<div class="dk-td">${hd}<div class="dk-jdb">${U.filter(u=>u.st!=="go").map(swUrgH).join("")}
 ${t?`<div class="dk-jdtk"><div class="h"><span class="dk-ty ${t.ty}">${t.id}</span><em class="st ${t.st}">${D.ST[t.st]}</em><b>${esc(t.t)}</b></div>${swEnt(k,t)}${swWhy(t)}${swBtns(SWMG)}${O1?swSub(t,O1):""}
  <div class="dk-jdn">${btn("ghost","siren","طلب تنفيذ فوري","swum|"+k+"|"+t.id)}${btn("ghost","","تخطّي","swskip")}<span>المتبقي ${num(Q.length)}</span></div></div>${swTeamList(k)}`
 :`<p class="dk-jdok">${X("check-check")}تمت مراجعة مهام ${fn(k)} اليوم.</p>${swTeamList(k)}`}</div></div>`};
const swTeamList=k=>swList("مهام "+nm(k),S.T.filter(t=>(t.ex===k||(swMg()[t.id]&&swMg()[t.id].by&&swMg()[t.id].k!=="move"&&t.ex===k))&&(t.st!=="closed"||swMg()[t.id])),t=>{const g=swMg()[t.id];return g&&[SWMG.find(o=>o[0]===g.k),g.k==="move"?"إلى "+nm(g.n):g.n]});
const SWWK=[["ahmed",6,6,2,"41:20","33:05",80,"5/5","4/5",""],["mona",4,8,3,"38:40","35:10",91,"5/5","5/5","3 مهام متأخرة"],["karim",5,4,1,"40:00","36:30",91,"5/5","4/5",""],["sara",7,4,0,"36:00","22:30",63,"2/5","1/5","وقت المهام 63% من الحضور"]];
const swWkV=()=>`<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty">${X("calendar-check")}</span><em class="st">الخميس 16:00</em></div><h1>التقرير الأسبوعي<small>من الأحد 29 نوفمبر إلى الخميس 3 ديسمبر · لكل موظف تقريره، ولصاحب الصلاحية تقرير فريقه</small></h1></div><div class="dk-jdb"><table class="dk-jdwk"><thead><tr><th>الموظف</th><th>أُغلق</th><th>متبقٍ</th><th>متأخر</th><th>الحضور ← وقت المهام</th><th>الالتزام بالمراجعة</th><th>ملاحظة</th></tr></thead><tbody>
 ${SWWK.map(r=>`<tr><td>${nm(r[0])}</td><td class="g">${r[1]}</td><td>${r[2]}</td><td class="${r[3]?"late":""}">${r[3]}</td><td><span class="num">${r[4]} ← ${r[5]}</span> <i class="dk-jdcap s"><i class="${r[6]<75?"a":""}" style="width:${r[6]}%"></i></i> ${r[6]}%</td><td>${X("sun")}${r[7]} ${X("moon")}${r[8]}</td><td>${r[9]?`<em class="late">${r[9]}</em>`:"—"}</td></tr>`).join("")}</tbody></table>
 <p class="dk-hint">${X("info")}الحضور من البصمة أو البرنامج، ووقت المهام من المؤقت.</p></div></div>`;
const vSw=seg=>{swDB();const k=me(),mg=swCanTeam()?R().mgr:[];if(!SWP){SWP=swPh(k);if(mg.length&&!swOpen(k).length&&!SWW)SWW=mg[0]}if(SWW&&SWW!=="wk"&&!mg.includes(SWW))SWW=null;
 const L=SWP==="am"?swAmL(k):swPmL(k);if(!SWW&&!L.some(t=>t.id===SWC))SWC=L[0]?L[0].id:null;const D_=swD(k);
 const body=`${swUrgFor(k).filter(u=>u.st==="wait").map(u=>`<div class="dk-jdo urg"><b>${X("siren")}طلب تنفيذ فوري: ${u.task}</b>${btn("primary red","play","بدء التنفيذ","swgo|"+u.id)}</div>`).join("")}
 <div class="dk-gh">${X("user")}مراجعة مهامي</div>${[["am","بداية اليوم",swAmL(k).length,D_.amAt],["pm","نهاية اليوم",D_.amAt?swPmL(k).length:"",D_.pmAt]].map(p=>`<div class="dk-t ${!SWW&&SWP===p[0]?"on":""}"><button class="b" data-a="swph|${p[0]}"><b>${p[1]}</b><small>${p[3]?`<span>${X("check")}اكتملت ${p[3]}</span>`:p[2]!==""?(p[2]?`<span class="late">المتبقي ${p[2]}</span>`:`<span>لا توجد مهام</span>`):`<span>بعد مراجعة البداية</span>`}</small></button></div>`).join("")}
 ${mg.length?`<div class="dk-gh">${X("users")}مراجعة مهام الفريق</div>${mg.map(p=>`<div class="dk-t ${SWW===p?"on":""}"><button class="b" data-a="sww|${p}"><b>${nm(p)}</b><small>${swSt(p)}${swMgQ(p).length?`<span>${swMgQ(p).length} للمراجعة</span>`:""}</small></button></div>`).join("")}<div class="dk-t ${SWW==="wk"?"on":""}"><button class="b" data-a="sww|wk"><b>التقرير الأسبوعي</b><small><span>الخميس 16:00</span></small></button></div>`:""}`;
 const main=SWW==="wk"?swWkV():SWW?swTeamV(SWW):SWC?swCard(task(SWC),SWP):(SWP==="am"?D_.amAt:D_.pmAt)?swDoneV(SWP):`<div class="dk-empty">${X("moon")}<b>تبدأ مراجعة نهاية اليوم بعد مراجعة البداية</b><span>أكمل مراجعة بداية اليوم لتحديد خطة اليوم.</span>${btn("primary","sun","مراجعة بداية اليوم","swph|am")}</div>`;
 return `<div class="dk-split">${colH("جرد المهام",seg,body,"")}<div class="dk-main">${main}</div></div>`};

Object.assign(A,{
 swph:p=>{SWP=p;SWW=null;SWC=null;SWSUB=null;WF.tasks="sw"},sww:k=>{SWW=k;SWC=null;SWSUB=null},swopen:p=>{goV("w:tasks");WF.tasks="sw";A.swph(p)},
 swd:c=>{if(!SWC)return"no";const team=SWW&&SWW!=="wk",O=(team?SWMG:SWP==="am"?SWAM:SWPM).find(o=>o[0]===c);if(!O)return"no";if(!O[4]){team?swMgSet(SWC,c,""):swSet(me(),SWP,SWC,c,"");return}SWSUB=SWSUB===c?null:c;setTimeout(()=>{const i=document.querySelector(".dk-jdsub input,.dk-jdsub select");i&&i.focus()},30)},
 swx:()=>{SWSUB=null},swpick:id=>{SWC=id;SWSUB=null},
 swedit:id=>{const tm=SWW&&SWW!=="wk",h=SWH.slice().reverse().find(x=>x.id===id&&!!x.mg===!!tm);if(h)h.T.forEach(([st,t])=>{if(!t)return;const i=st.T.findIndex(x=>x.id===id);if(i>-1)st.T[i]=t});if(tm)delete swMg()[id];else{const D_=swD(me());delete D_[SWP][id];if(SWP==="am")delete D_.amAt;else delete D_.pmAt}SWC=id;SWSUB=null;say(id+" رجعت للمراجعة: اختر القرار من جديد")},
 swskip:()=>{const L=SWW&&SWW!=="wk"?swMgQ(SWW):swQ(me()),i=L.findIndex(t=>t.id===SWC);if(L.length>1){SWC=L[(i+1)%L.length].id;SWSUB=null}},
 swgo:id=>swGo(id),swno:id=>{MOD={k:"swno",id}},
 swum:(k,id)=>{MOD={k:"swum",to:k,id:id||""}},swrm:k=>{MOD={k:"swrm",to:k}},
 swrole:(r,by)=>{save();ROLE=r;load();clearUI();if(!swPop()){const c=S.CH.find(c=>c.k==="dm"&&c.w===by);goV("chat");if(c)A.chan(c.id)}},
 chdm:k=>{const c=S.CH.find(c=>c.k==="dm"&&c.w===k);if(c&&A.chan){goV("chat");A.chan(c.id)}else say("تُفتح المحادثة مع "+nm(k)+" على الموقع")}});
const swUndoAny=()=>{const h=SWH[SWH.length-1];if(h&&h.mg){SWH.pop();swUndo2(h)}else swUndo()};
Object.assign(F,{
 swok:(f,id,c)=>{const n=f.elements.n.value.trim();if(!n)return say("البيان مطلوب");if(SWW&&SWW!=="wk")swMgSet(id,c,n);else swSet(me(),SWP,id,c,n)},
 swno:(f,id)=>{const u=swDB().urg.find(x=>x.id===id),n=f.elements.n.value.trim();if(!n)return;u.st="no";u.why=n;MOD=null;swPost(u.by,me(),{b:"تعذّر بدء تنفيذ "+u.task+": "+n});say("أُبلغ "+nm(u.by)+" بتعذّر البدء والسبب")},
 swum:(f,k)=>{const id=f.elements.t.value,n=f.elements.n.value.trim();if(!n)return;MOD=null;swUrgSend(id,k,n)},
 swrm:(f,k)=>{const id=f.elements.t.value,w=f.elements.w.value,n=f.elements.n.value.trim();MOD=null;swPost(k,me(),{b:"تذكير ("+w+"): "+id+(n?" — "+n:""),rec:id});say("يصل التذكير إلى "+nm(k)+" "+w)}});
const swTsel=(k,id)=>`<label>المهمة<select name="t">${swOpen(k).map(t=>`<option value="${t.id}" ${t.id===id?"selected":""}>${t.id} · ${esc(t.t)}</option>`).join("")}</select></label>`;
Object.assign(MODS,{
 swurg:m=>{const u=swDB().urg.find(x=>x.id===m.id),t=task(u.task)||{t:""};return["طلب تنفيذ فوري من "+nm(u.by),`<div class="dk-jdpop"><div class="h">${X("siren")}<div><b>${u.task} · ${esc(t.t)}</b><small>${u.at} · مطلوب البدء الآن</small></div></div>${u.note?`<p class="q">${X("message-circle")}${esc(u.note)}</p>`:""}${S.run&&S.run.id!==u.task?`<p class="dk-hint">${X("square")}يتوقف المؤقت على ${S.run.id} ويُسجَّل وقته.</p>`:""}<div class="dk-mf">${btn("primary red","play","بدء التنفيذ","swgo|"+u.id)}${btn("ghost","circle-x","تعذّر البدء","swno|"+u.id)}</div></div>`]},
 swno:m=>["تعذّر البدء",`<form data-f="swno|${m.id}" class="dk-fm"><label>السبب (يُبلَّغ ${nm(swDB().urg.find(x=>x.id===m.id).by)} فوراً)<textarea name="n" rows="3" required placeholder="مثال: في اجتماع مع عميل حتى 12:00"></textarea></label><div class="dk-mf"><button class="btn btn-primary dk-b">${X("send")}إرسال</button>${btn("ghost","","إلغاء","mx")}</div></form>`],
 swum:m=>["طلب تنفيذ فوري إلى "+nm(m.to),`<form data-f="swum|${m.to}" class="dk-fm">${swTsel(m.to,m.id)}<label>سبب الاستعجال (يظهر للموظف)<textarea name="n" rows="3" required placeholder="مثال: العميل متوقف عن العمل"></textarea></label><p class="dk-hint">${X("siren")}يظهر للموظف فوق أي شاشة ويتجاوز «عدم الإزعاج». «بدء التنفيذ» يوقف مؤقته الحالي ويبدأه على المهمة.</p><div class="dk-mf"><button class="btn btn-primary red dk-b">${X("siren")}إرسال الطلب</button>${btn("ghost","","إلغاء","mx")}</div></form>`],
 swrm:m=>["تذكير إلى "+nm(m.to),`<form data-f="swrm|${m.to}" class="dk-fm">${swTsel(m.to,"")}<div class="g"><label>الموعد<select name="w"><option>الآن</option><option>بعد ساعة</option><option>الساعة 14:00</option><option>غداً 09:00</option></select></label></div><label>الرسالة (اختياري)<textarea name="n" rows="2"></textarea></label><div class="dk-mf"><button class="btn btn-primary dk-b">${X("bell-ring")}إرسال التذكير</button>${btn("ghost","","إلغاء","mx")}</div></form>`]});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.c==="role")setTimeout(()=>{if(swPop())render()},0)});
/* الكيبورد: 1–5 والتخطّي S والتراجع Z */
document.addEventListener("keydown",e=>{if(V!=="w:tasks"||WF.tasks!=="sw"||MOD||SWW==="wk")return;const t=e.target;if(t.matches&&t.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey)return;
 const d=/^(Digit|Numpad)([1-5])$/.exec(e.code);if(d){e.preventDefault();const O=SWW?SWMG:SWP==="am"?SWAM:SWPM,o=O[+d[2]-1];if(o&&A.swd(o[0])!=="no")render()}else if(e.code==="KeyS"){A.swskip();render()}else if(e.code==="KeyZ"){swUndoAny();render()}});
