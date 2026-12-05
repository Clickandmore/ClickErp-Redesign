/* جرد المهام في الديسكتوب (v2.01) «جديد» — نفس قواعد شاشة الموقع (tcSweep) وكارت الشات:
   كل واحد بيجرد مهامه هو، مرتين في اليوم. أول اليوم: كل مهمة مفتوحة النهارده / بكرة / الأسبوع ده / اتحلّت / مش مطلوبة.
   آخر اليوم: مهام النهارده اتحلّت / اشتغلت وفاضل / مالحقتش / اتعطلت. أي قرار بيغيّر المهمة لازم سطر: الحل، الفاضل، أو السبب.
   المدير يتابع الفريق، ويبعت «عاجل» (الموظف يسيب اللي في إيده: المؤقت يقف ويشتغل على العاجل) أو «تذكير». والتقرير الأسبوعي مختصر.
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
const dys=n=>n===1?"يوم":n===2?"يومين":n+(n>10?" يوم":" أيام");
const swFl=t=>{const f=[],ck=t.ck||[];
 if(ck.length&&ck.every(c=>c[1])&&t.st!=="closed")f.push(["check-check","التحقق خلص كله ولسه مفتوحة"]);
 if(t.dup&&task(t.dup)&&task(t.dup).st!=="closed")f.push(["copy","شبه "+t.dup+": نفس العميل ونفس الطلب"]);
 if(t.st==="awaiting_client"&&t.fu)f.push(["phone-call","بانتظار العميل، والمتابعة فاتت من "+dys(t.fu)]);
 if((t.idle||0)>=14)f.push(["hourglass",(t.st==="on_hold"?"معلّقة":"مفيش أي حركة")+" من "+dys(t.idle)]);
 if(t.late)f.push(["calendar-x","متأخرة: كانت "+(t.due||"من غير تاريخ")]);
 return f};
const SWAM=[["today","sun","النهارده","b",""],["tom","sunrise","بكرة","n",""],["week","calendar-range","الأسبوع ده","n",""],["done","check-circle-2","اتحلّت","g","الحل إيه؟ اتحلّت إزاي"],["drop","circle-slash","مش مطلوبة","n","ليه مش مطلوبة؟"]];
const SWPM=[["done","check-circle-2","اتحلّت","g","الحل إيه؟ اتعمل إيه بالظبط"],["part","loader","اشتغلت وفاضل","a","فاضل إيه؟"],["miss","clock-alert","مالحقتش","n","ليه؟"],["block","octagon-pause","اتعطلت","r","مستني إيه أو مين؟"]];
const SWL=Object.fromEntries([...SWAM,...SWPM].map(o=>[o[0],o[2]]));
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
 const t=task(id);say(id+" · "+SWL[c]+(c==="done"?(t&&t.st==="internal_test"?"، وراحت للاختبار عند "+fn(t.qa):"، واتقفلت"):c==="block"?"، واتعلّقت":""));
 if(ph==="am"&&!D_.amAt&&!swAmL(k).length){D_.amAt=clock();const b=swBoss(k);if(b)swPost(b,k,{b:"خلصت جرد أول اليوم: النهارده "+swToday(k).length+" مهام (≈ "+swHrs(k)+" س)."})}
 if(ph==="pm"&&!D_.pmAt&&D_.amAt&&!swPmL(k).length){D_.pmAt=clock();const b=swBoss(k);if(b)swPost(b,k,{b:"جرد آخر اليوم:\n"+swRep(k)})}};
const swRep=k=>{const p=swD(k).pm,L=swToday(k);return L.map(id=>{const d=p[id];return d?"• "+id+": "+SWL[d.k]+(d.n?" — "+d.n:""):"• "+id+": لسه"}).join("\n")};
const swUndo=()=>{const h=SWH.pop();if(!h)return say("مفيش حاجة ترجعها");h.T.forEach(([st,t])=>{if(!t)return;const i=st.T.findIndex(x=>x.id===h.id);if(i>-1)st.T[i]=t});const D_=swD(h.k);delete D_[h.ph][h.id];if(h.ph==="am")delete D_.amAt;else delete D_.pmAt;SWP=h.ph;SWC=h.id;say("رجعت "+h.id)};

/* العاجل */
const swUrgSend=(id,to,note)=>{const u={id:"u"+Date.now().toString(36),task:id,to,by:me(),note,at:clock(),st:"wait"};swDB().urg.push(u);swPost(to,me(),{swu:u.id});
 const r=swRole(to);say("العاجل وصل لـ "+fn(to)+": هيظهرله فوق أي شاشة",r?"دوس هنا وبدّل لدور "+fn(to)+" علشان تشوفه زيه":"",r?"swrole|"+r+"|"+me():"tx")};
const swPop=()=>{if(MOD||!swOn())return 0;const u=swUrgFor(me()).find(u=>u.st==="wait"&&!u.seen);if(!u)return 0;u.seen=1;MOD={k:"swurg",id:u.id};return 1};
const swGo=uid=>{const u=swDB().urg.find(x=>x.id===uid);if(!u||u.st!=="wait")return;const was=S.run&&S.run.id!==u.task?S.run.id:"";run(u.task);u.st="go";u.goAt=clock();u.stop=was;MOD=null;SEL.tasks=u.task;goV("w:tasks");WF.tasks="mine";
 swPost(u.by,me(),{b:"بدأت العاجل "+u.task+(was?" (وقّفت "+was+")":"")+"."});say("المؤقت شغال على "+u.task+(was?"، و"+was+" وقف":""))};
const swUrgH=u=>{const t=task(u.task)||{t:u.task,ty:""},mine=u.to===me(),w=u.st==="wait";
 return `<div class="dk-jdc urg"><header>${X("siren")}<div><b>${mine?"عاجل من "+fn(u.by)+": سيب اللي في إيدك":"عاجل لـ "+fn(u.to)}</b><small>${u.at} · ${w?"مستني يستلم":u.st==="go"?"بدأ "+u.goAt+(u.stop?" · وقّف "+u.stop:""):"مش قادر: "+esc(u.why||"")}</small></div></header>
 <div class="r"><button class="tt" data-a="rec|${u.task}"><span class="dk-ty ${t.ty}">${u.task}</span><b>${esc(t.t)}</b></button>${u.note?`<p class="q">${X("message-circle")}${esc(u.note)}</p>`:""}
 ${mine&&w?`<div class="bs">${btn("primary red","play","ببدأ دلوقتي","swgo|"+u.id)}${btn("ghost","circle-x","مش قادر دلوقتي","swno|"+u.id)}</div>`:u.st==="go"?`<div class="dk-jda done">${X("play")}<span><b>شغال عليها من ${u.goAt}</b></span></div>`:u.st==="no"?`<div class="dk-jda drop">${X("circle-x")}<span><b>مش قادر</b><small>${esc(u.why)}</small></span></div>`:""}</div>
 <footer>${X("info")}«ببدأ دلوقتي» بيوقّف المؤقت اللي شغال ويشغّله على العاجل.</footer></div>`};

/* ---------- كروت الشات ---------- */
const swH=(c,x)=>{if(x.swu){const u=swDB().urg.find(y=>y.id===x.swu);return u?`<div class="dk-m act" data-m="${x.i}">${av(u.by)}<div class="b">${swUrgH(u)}</div></div>`:""}
 if(x.swd){const k=me(),ph=swPh(k),D_=swD(k),tot=ph==="am"?swOpen(k).length+Object.keys(D_.am).filter(id=>!swOpen(k).some(t=>t.id===id)).length:swToday(k).length,left=swQ(k).length,dn=Math.max(0,tot-left);
  return `<div class="dk-m act" data-m="${x.i}">${av("click")}<div class="b"><div class="dk-jdc"><header>${X(ph==="am"?"sun":"moon")}<div><b>${ph==="am"?"جرد أول اليوم: معاك إيه النهارده؟":"جرد آخر اليوم: اتعمل إيه وفاضل إيه؟"}</b><small>${left?"فاضل "+left+" · كل رد بيغيّر المهمة معاه سطر":ph==="pm"&&D_.pmAt?"خلص "+D_.pmAt+"، وتقريرك وصل لـ "+fn(swBoss(k)||"omar"):"خلص "+(D_.amAt||"")}</small></div>${num(dn+"/"+tot)}</header><i class="pg"><i style="width:${tot?dn/tot*100:0}%"></i></i>
  <footer>${left?btn("primary","list-checks","جرّد دلوقتي","swopen|"+ph):`${X("check-check")}${ph==="am"?"خطتك: "+swToday(k).length+" مهام ≈ "+swHrs(k)+" س":"يومك اتقفل جرده"}`}</footer></div></div></div>`}
 return `<div class="dk-sys">${X("history")}جرد قديم (قبل الجرد اليومي)</div>`};

/* ---------- قسم «جرد» في المهام ---------- */
const swSub=(t,o)=>SWSUB?`<form class="dk-jdsub" data-f="swok|${t.id}|${SWSUB}"><b>${o[4]}</b><div class="in"><input name="n" required placeholder="${SWSUB==="done"?"مثلاً: اتصلّح الفلتر واتجرب على بيانات العميل":SWSUB==="drop"?"مثلاً: اتعملت في "+(t.dup||"مهمة تانية")+" / العميل لغاها":SWSUB==="block"?"مثلاً: مستني صلاحية من العميل":"سطر واحد"}" aria-label="${o[4]}" autocomplete="off"><button class="btn btn-primary dk-b">${X("check")}تمام</button>${btn("ghost","","إلغاء","swx")}</div><small>${X("message-square-text")}السطر بيتسجل تعليق على المهمة وفي تقرير اليوم.</small></form>`:"";
const swCard=(t,ph)=>{const f=ph==="am"?swFl(t):[],O=ph==="am"?SWAM:SWPM,a=swD(me()).am[t.id],u=swUrgFor(me()).find(u=>u.task===t.id),O1=O.find(o=>o[0]===SWSUB);
 return `<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty ${t.ty}">${t.id}</span><em class="st ${t.st}">${D.ST[t.st]}</em><em class="pr ${t.pr}">${D.PR[t.pr]}</em>${u?`<em class="pr urgent">عاجل</em>`:""}</div><h1>${esc(t.t)}<small>${esc(t.c)}${t.by?" · طلبها "+fn(t.by):""} · ≈ ${Math.round((t.est||60)/6)/10} س${ph==="pm"&&S.run&&S.run.id===t.id?" · المؤقت شغال":""}</small></h1></div>
 <div class="dk-jdb">${f.length?`<div class="dk-jdy">${X("sparkles")}<div><b>خد بالك</b>${f.map(x=>`<p>${X(x[0])}${esc(x[1])}</p>`).join("")}</div></div>`:""}${ph==="pm"&&t.m?`<p class="dk-hint">${X("timer")}اتسجّل عليها ${hm(liveM(t))} من المؤقت</p>`:""}
 <div class="dk-jdk ${O.length===4?"c4":""}">${O.map((o,i)=>`<button class="${o[3]} ${SWSUB===o[0]?"on":""}" data-a="swd|${o[0]}">${X(o[1])}<b>${o[2]}</b><small>${o[4]?"بسطر: "+o[4].split("؟")[0]+"؟":o[0]==="today"?"تدخل خطة النهارده":o[0]==="tom"?"تظهر بكرة أول اليوم":"تظهر الأحد"}</small><kbd>${i+1}</kbd></button>`).join("")}</div>${O1?swSub(t,O1):""}
 <div class="dk-jdn">${btn("ghost","","تخطّي","swskip")}<span>${num(swQ(me()).length)} فاضلين · <kbd>Z</kbd> تراجع</span></div></div></div>`};
const swDoneV=ph=>{const k=me(),L=swToday(k).map(task).filter(Boolean),D_=swD(k);
 if(ph==="am")return `<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty">${X("sun")}</span><em class="st">${D_.amAt||""}</em></div><h1>خطتك النهارده<small>${L.length} مهام ≈ ${swHrs(k)} س من 8 ساعات حضور</small></h1></div><div class="dk-jdb"><i class="dk-jdcap"><i style="width:${Math.min(100,swHrs(k)/8*100)}%"></i></i>
  ${L.map(t=>`<div class="dk-jdr"><div><span class="dk-ty ${t.ty}">${t.id}</span> <b>${esc(t.t)}</b></div>${S.run&&S.run.id===t.id?`<em class="w">${X("play")}شغال</em>`:btn("ghost","play","ابدأ","run|"+t.id)}</div>`).join("")||`<p class="dk-hint">مفيش مهام للنهارده.</p>`}
  <div class="dk-jdn"><span>جرد آخر اليوم ${(swDB().auto||{}).pm||"17:30"} في الشات</span>${btn("ghost","moon","جرّد آخر اليوم دلوقتي","swph|pm")}</div></div></div>`;
 return `<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty">${X("moon")}</span><em class="st">${D_.pmAt||""}</em></div><h1>تقرير اليوم<small>اتبعت لـ ${fn(swBoss(k)||"omar")} في الشات</small></h1></div><div class="dk-jdb">
  ${L.map(t=>{const d=D_.pm[t.id]||{};return `<div class="dk-jdr"><div><span class="dk-ty ${t.ty}">${t.id}</span> <b>${esc(t.t)}</b>${d.n?`<small>“${esc(d.n)}”</small>`:""}</div><em class="${d.k==="done"?"g":d.k==="block"?"late":"w"}">${SWL[d.k]||"لسه"}</em></div>`}).join("")}
  <div class="dk-jdn"><span>اللي فاضل بيرجع في جرد بكرة أول اليوم</span>${btn("primary","log-out","قفّل يومك","tx")}</div></div></div>`};
/* فريق المدير */
const swSt=k=>{const D_=swD(k),u=swUrgFor(k).filter(u=>u.st==="wait").length;return `<span class="${D_.amAt?"":"late"}">${X("sun")}${D_.amAt||"لسه"}</span><span class="${D_.pmAt?"":D_.amAt?"":"late"}">${X("moon")}${D_.pmAt||"لسه"}</span>${u?`<span class="late">${X("siren")}مستني يستلم</span>`:""}`};
const swTeamV=k=>{const D_=swD(k),L=swOpen(k).concat(Object.keys(D_.am).map(task).filter(t=>t&&t.st==="closed"&&t.ex===k));
 return `<div class="dk-td"><div class="dk-tdh"><div>${av(k)}<em class="st">${swToday(k).length} النهارده ≈ ${swHrs(k)} س</em></div><h1>${nm(k)}<small>أول اليوم ${D_.amAt||"لسه ماجردش"} · آخر اليوم ${D_.pmAt||"لسه"}</small></h1><div class="dk-acts">${btn("primary red","siren","عاجل","swum|"+k)}${btn("ghost","bell-ring","تذكير","swrm|"+k)}${btn("ghost","message-circle","المباشر","chdm|"+k)}</div></div><div class="dk-jdb">
 ${swUrgFor(k).slice().reverse().map(swUrgH).join("")}
 ${L.map(t=>{const a=D_.am[t.id],p=D_.pm[t.id];return `<div class="dk-jdr"><div><span class="dk-ty ${t.ty}">${t.id}</span> <b>${esc(t.t)}</b>${a&&a.n?`<small>أول اليوم: “${esc(a.n)}”</small>`:""}${p&&p.n?`<small>آخر اليوم: “${esc(p.n)}”</small>`:""}</div><span class="ap">${a?`<em class="${a.k==="today"?"b":a.k==="done"?"g":"w"}">${SWL[a.k]}</em>`:`<em class="w">ماتجردتش</em>`}${p?`<em class="${p.k==="done"?"g":p.k==="block"?"late":"a"}">${SWL[p.k]}</em>`:""}${t.st!=="closed"?ic("siren","عاجل","swum|"+k+"|"+t.id,"r"):""}</span></div>`}).join("")}</div></div>`};
const SWWK=[["ahmed",6,6,2,"41:20","33:05",80,"5/5","4/5",""],["mona",4,8,3,"38:40","35:10",91,"5/5","5/5","3 مهام متأخرة"],["karim",5,4,1,"40:00","36:30",91,"5/5","4/5",""],["sara",7,4,0,"36:00","22:30",63,"2/5","1/5","وقت المهام 63% من الحضور"]];
const swWkV=()=>`<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty">${X("calendar-check")}</span><em class="st">الخميس 16:00</em></div><h1>التقرير الأسبوعي<small>الأحد 29 نوفمبر – الخميس 3 ديسمبر · بيتبعت لكل موظف تقريره، وليك الكل</small></h1></div><div class="dk-jdb"><table class="dk-jdwk"><thead><tr><th>الموظف</th><th>اتقفل</th><th>فاضل</th><th>متأخر</th><th>الحضور ← على المهام</th><th>الجرد</th><th>ملاحظة</th></tr></thead><tbody>
 ${SWWK.map(r=>`<tr><td>${nm(r[0])}</td><td class="g">${r[1]}</td><td>${r[2]}</td><td class="${r[3]?"late":""}">${r[3]}</td><td><span class="num">${r[4]} ← ${r[5]}</span> <i class="dk-jdcap s"><i class="${r[6]<75?"a":""}" style="width:${r[6]}%"></i></i> ${r[6]}%</td><td>${X("sun")}${r[7]} ${X("moon")}${r[8]}</td><td>${r[9]?`<em class="late">${r[9]}</em>`:"—"}</td></tr>`).join("")}</tbody></table>
 <p class="dk-hint">${X("info")}الحضور من البصمة أو البرنامج، ووقت المهام من المؤقت. الحلول بتتجمع من سطور «اتحلّت».</p></div></div>`;
const vSw=seg=>{swDB();const k=me(),mg=R().mgr||[];if(!SWP){SWP=swPh(k);if(mg.length&&!swOpen(k).length&&!SWW)SWW=mg[0]}if(SWW&&SWW!=="wk"&&!mg.includes(SWW))SWW=null;
 const L=SWP==="am"?swAmL(k):swPmL(k);if(!L.some(t=>t.id===SWC))SWC=L[0]?L[0].id:null;const D_=swD(k);
 const body=`<div class="dk-gh">${X("user")}جردي</div>${[["am","sun","أول اليوم",swAmL(k).length,D_.amAt],["pm","moon","آخر اليوم",D_.amAt?swPmL(k).length:"",D_.pmAt]].map(p=>`<div class="dk-t ${!SWW&&SWP===p[0]?"on":""}"><button class="b" data-a="swph|${p[0]}"><b>${p[2]}</b><small>${p[4]?`<span>${X("check")}${p[4]}</span>`:p[3]!==""?(p[3]?`<span class="late">${p[3]} فاضلين</span>`:`<span>مفيش مهام عليك</span>`):`<span>بعد أول اليوم</span>`}</small></button></div>`).join("")}
 ${swUrgFor(k).filter(u=>u.st==="wait").map(u=>`<div class="dk-jdo urg"><b>${X("siren")}عاجل من ${fn(u.by)}: ${u.task}</b>${btn("primary red","play","ببدأ دلوقتي","swgo|"+u.id)}</div>`).join("")}
 ${mg.length?`<div class="dk-gh">${X("users")}الفريق النهارده</div>${mg.map(p=>`<div class="dk-t ${SWW===p?"on":""}"><button class="b" data-a="sww|${p}"><b>${nm(p)}</b><small>${swSt(p)}</small></button></div>`).join("")}<div class="dk-t ${SWW==="wk"?"on":""}"><button class="b" data-a="sww|wk"><b>التقرير الأسبوعي</b><small><span>الخميس 16:00</span></small></button></div>`:""}`;
 const main=SWW==="wk"?swWkV():SWW?swTeamV(SWW):SWC?swCard(task(SWC),SWP):(SWP==="am"?D_.amAt:D_.pmAt)?swDoneV(SWP):`<div class="dk-empty">${X("moon")}<b>جرد آخر اليوم بيبدأ بعد أول اليوم</b><span>خلّص أول اليوم الأول علشان يبقى فيه «النهارده».</span>${btn("primary","sun","أول اليوم","swph|am")}</div>`;
 return `<div class="dk-split">${colH("جرد المهام",seg,body,"")}<div class="dk-main">${main}</div></div>`};

Object.assign(A,{
 swph:p=>{SWP=p;SWW=null;SWC=null;SWSUB=null;WF.tasks="sw"},sww:k=>{SWW=k},swopen:p=>{goV("w:tasks");WF.tasks="sw";A.swph(p)},
 swd:c=>{if(!SWC||SWW)return"no";const O=(SWP==="am"?SWAM:SWPM).find(o=>o[0]===c);if(!O)return"no";if(!O[4]){swSet(me(),SWP,SWC,c,"");return}SWSUB=SWSUB===c?null:c;setTimeout(()=>{const i=document.querySelector(".dk-jdsub input");i&&i.focus()},30)},
 swx:()=>{SWSUB=null},swz:()=>swUndo(),
 swskip:()=>{const L=swQ(me()),i=L.findIndex(t=>t.id===SWC);if(L.length>1){SWC=L[(i+1)%L.length].id;SWSUB=null}},
 swgo:id=>swGo(id),swno:id=>{MOD={k:"swno",id}},
 swum:(k,id)=>{MOD={k:"swum",to:k,id:id||""}},swrm:k=>{MOD={k:"swrm",to:k}},
 swrole:(r,by)=>{save();ROLE=r;load();clearUI();if(!swPop()){const c=S.CH.find(c=>c.k==="dm"&&c.w===by);goV("chat");if(c)A.chan(c.id)}},
 chdm:k=>{const c=S.CH.find(c=>c.k==="dm"&&c.w===k);if(c&&A.chan){goV("chat");A.chan(c.id)}else say("المباشر مع "+fn(k)+" هيتفتح على الموقع")}});
Object.assign(F,{
 swok:(f,id,c)=>{const n=f.elements.n.value.trim();if(!n)return say("اكتب السطر الأول");swSet(me(),SWP,id,c,n)},
 swno:(f,id)=>{const u=swDB().urg.find(x=>x.id===id),n=f.elements.n.value.trim();if(!n)return;u.st="no";u.why=n;MOD=null;swPost(u.by,me(),{b:"مش قادر أبدأ "+u.task+" دلوقتي: "+n});say("وصل لـ "+fn(u.by)+" إنك مش قادر، والسبب")},
 swum:(f,k)=>{const id=f.elements.t.value,n=f.elements.n.value.trim();if(!n)return;MOD=null;swUrgSend(id,k,n)},
 swrm:(f,k)=>{const id=f.elements.t.value,w=f.elements.w.value,n=f.elements.n.value.trim();MOD=null;swPost(k,me(),{b:"تذكير ("+w+"): "+id+(n?" — "+n:""),rec:id});say("التذكير هيوصل لـ "+fn(k)+" "+w)}});
const swTsel=(k,id)=>`<label>المهمة<select name="t">${swOpen(k).map(t=>`<option value="${t.id}" ${t.id===id?"selected":""}>${t.id} · ${esc(t.t)}</option>`).join("")}</select></label>`;
Object.assign(MODS,{
 swurg:m=>{const u=swDB().urg.find(x=>x.id===m.id),t=task(u.task)||{t:""};return["عاجل من "+nm(u.by),`<div class="dk-jdpop"><div class="h">${X("siren")}<div><b>${u.task} · ${esc(t.t)}</b><small>${u.at} · سيب اللي في إيدك وابدأ فيها</small></div></div>${u.note?`<p class="q">${X("message-circle")}${esc(u.note)}</p>`:""}${S.run&&S.run.id!==u.task?`<p class="dk-hint">${X("square")}المؤقت على ${S.run.id} هيقف، ويتسجل وقته.</p>`:""}<div class="dk-mf">${btn("primary red","play","ببدأ دلوقتي","swgo|"+u.id)}${btn("ghost","circle-x","مش قادر دلوقتي","swno|"+u.id)}</div></div>`]},
 swno:m=>["مش قادر دلوقتي",`<form data-f="swno|${m.id}" class="dk-fm"><label>ليه؟ (بيوصل لـ ${fn(swDB().urg.find(x=>x.id===m.id).by)})<textarea name="n" rows="3" required placeholder="مثلاً: في اجتماع مع العميل لحد 12"></textarea></label><div class="dk-mf"><button class="btn btn-primary dk-b">${X("send")}ابعت</button>${btn("ghost","","إلغاء","mx")}</div></form>`],
 swum:m=>["عاجل لـ "+nm(m.to),`<form data-f="swum|${m.to}" class="dk-fm">${swTsel(m.to,m.id)}<label>ليه عاجل؟<textarea name="n" rows="3" required placeholder="مثلاً: العميل واقف عنده الشغل"></textarea></label><p class="dk-hint">${X("siren")}بيظهر فوق أي شاشة عنده، و«ببدأ دلوقتي» يوقّف مؤقته ويشغّله على المهمة دي.</p><div class="dk-mf"><button class="btn btn-primary red dk-b">${X("siren")}ابعت عاجل</button>${btn("ghost","","إلغاء","mx")}</div></form>`],
 swrm:m=>["تذكير لـ "+nm(m.to),`<form data-f="swrm|${m.to}" class="dk-fm">${swTsel(m.to,"")}<div class="g"><label>إمتى<select name="w"><option>دلوقتي</option><option>بعد ساعة</option><option>الساعة 2</option><option>بكرة 9:00</option></select></label></div><label>كلمة (اختياري)<textarea name="n" rows="2"></textarea></label><div class="dk-mf"><button class="btn btn-primary dk-b">${X("bell-ring")}ابعت تذكير</button>${btn("ghost","","إلغاء","mx")}</div></form>`]});
/* حدث تجريبي: عاجل جاي من المدير */
EV.swurg=()=>{if(!swOn())return say("الجرد في نسخة المهام بس");const t=swOpen(me()).find(t=>!S.run||t.id!==S.run.id);if(!t)return;const u={id:"u"+Date.now().toString(36),task:t.id,to:me(),by:me()==="omar"?"karim":"omar",note:"العميل مستني عليها دلوقتي",at:clock(),st:"wait"};swDB().urg.push(u);swPost(me(),u.by,{swu:u.id});swPop()};
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.c==="role")setTimeout(()=>{if(swPop())render()},0)});
/* الكيبورد: 1–5 والتخطّي S والتراجع Z */
document.addEventListener("keydown",e=>{if(V!=="w:tasks"||WF.tasks!=="sw"||MOD||SWW)return;const t=e.target;if(t.matches&&t.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey)return;
 const d=/^(Digit|Numpad)([1-5])$/.exec(e.code);if(d){e.preventDefault();const O=SWP==="am"?SWAM:SWPM,o=O[+d[2]-1];if(o&&A.swd(o[0])!=="no")render()}else if(e.code==="KeyS"){A.swskip();render()}else if(e.code==="KeyZ"){swUndo();render()}});
