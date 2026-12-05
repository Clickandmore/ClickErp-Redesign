/* جرد المهام في الديسكتوب (v2.00) «جديد» — نفس قواعد شاشة الموقع (tcSweep):
   قسم «جرد» في المهام: تعدّي على مهامك أو مهام حد من فريقك واحدة واحدة (1 اتحلّت · 2 مش مطلوبة · 3 لسه مطلوبة · 4 اسأل · 5 علّقها).
   «اسأل» بيتجمّع في رسالة واحدة في المباشر، وصاحب المهام يرد على كل مهمة بزرار من الشات. «مش مطلوبة» من الموظف بتستنى موافقة المدير.
   الجرد مشترك بين الأدوار في النموذج (DB.sw) علشان تبعت كمدير وترد كمطوّر من «بدّل الدور». */
let SWW=null,SWC=null,SWSUB=null,SWV="",SWTO="",SWVIEW=null;
const SWX=[
 {id:"UPD-0790",ty:"UPD",t:"تصدير كشف الحساب PDF بالشعار",c:"مكتب نجد",st:"new",pr:"medium",due:"20 نوفمبر",late:1,b:"later",by:"omar",ex:"ahmed",est:120,m:0,d:"",ck:[],cm:[],idle:31},
 {id:"BUG-0138",ty:"BUG",t:"رسالة الخطأ بالإنجليزي في صفحة الدفع",c:"مكتب الريادة",st:"in_progress",pr:"high",due:"25 نوفمبر",late:1,b:"week",by:"sara",ex:"ahmed",est:60,m:40,d:"",ck:[["ترجمة الرسائل",1],["تجربة الدفع",1]],cm:[],idle:9},
 {id:"SUP-0271",ty:"SUP",t:"شرح إعداد الفروع لموظف جديد عند العميل",c:"مكتب الأمانة",st:"awaiting_client",pr:"low",due:"28 نوفمبر",b:"later",by:"sara",ex:"ahmed",est:15,m:15,d:"",ck:[],cm:[],idle:12,fu:6},
 {id:"UPD-0798",ty:"UPD",t:"فلتر الفرع في تقرير التحصيل (طلب قديم)",c:"مؤسسة سواعد",st:"new",pr:"medium",due:"",b:"later",by:"omar",ex:"ahmed",est:120,m:0,d:"",ck:[],cm:[],idle:24,dup:"UPD-0812"},
 {id:"DATA-0052",ty:"DATA",t:"تصحيح أرصدة عملاء بعد الاستيراد",c:"مكتب نجد",st:"internal_test",pr:"medium",due:"30 نوفمبر",late:1,b:"later",by:"mona",ex:"mona",qa:"ahmed",est:60,m:60,d:"",ck:[["التصحيح",1],["المراجعة",1]],cm:[],idle:15},
 {id:"UPD-0781",ty:"UPD",t:"زر نسخ رابط الدفع في الفاتورة",c:"مؤسسة سواعد",st:"new",pr:"low",due:"",b:"later",by:"omar",ex:"karim",est:60,m:0,d:"",ck:[],cm:[],idle:40}];
const SWIDLE={"OPS-0034":20,"BUG-0149":16,"UPD-0809":14};
const swStates=()=>Object.keys(DB).filter(k=>DB[k]&&Array.isArray(DB[k].T)).map(k=>DB[k]);
const swSeed=st=>{if(st.swSeed||!st.T.some(t=>t.id==="UPD-0812"))return;SWX.forEach(x=>{if(!st.T.some(t=>t.id===x.id))st.T.push(clone(x))});st.T.forEach(t=>{if(SWIDLE[t.id]&&t.idle==null)t.idle=SWIDLE[t.id]});st.swSeed=1};
const swDB=()=>{if(!DB.sw)DB.sw={sent:[],dec:{}};swStates().forEach(swSeed);return DB.sw};
const swOn=()=>!MULTI&&hasW("tasks");
const dys=n=>n===1?"يوم":n===2?"يومين":n+(n>10?" يوم":" أيام");
const swFl=t=>{const f=[],ck=t.ck||[];
 if(ck.length&&ck.every(c=>c[1])&&t.st!=="closed")f.push(["done","check-check","التحقق خلص كله ولسه مفتوحة","done"]);
 if(t.dup&&task(t.dup)&&task(t.dup).st!=="closed")f.push(["dup","copy","شبه "+t.dup+": نفس العميل ونفس الطلب","drop"]);
 if(t.st==="awaiting_client"&&t.fu)f.push(["client","phone-call","بانتظار العميل، والمتابعة فاتت من "+dys(t.fu),"ask"]);
 if(t.st==="on_hold"&&(t.idle||0)>=14)f.push(["hold","pause","معلّقة من "+dys(t.idle)+": "+(t.hold||""),"ask"]);
 if((t.idle||0)>=14&&t.st!=="on_hold")f.push(["stale","hourglass","مفيش أي حركة من "+dys(t.idle),"ask"]);
 if(t.late)f.push(["late","calendar-x","متأخرة: كانت "+(t.due||"من غير تاريخ"),"keep"]);
 return f};
const swSent=id=>swDB().sent.find(s=>s.items.includes(id)&&!s.off);
const swQ=k=>S.T.filter(t=>t.ex===k&&t.st!=="closed"&&swFl(t).length&&!swDB().dec[t.id]&&!swSent(t.id)).sort((a,b)=>(b.idle||0)-(a.idle||0));
const swPpl=()=>[me(),...(R().mgr||[])];
/* القرار بيتطبّق على المهمة في كل الأدوار (في النظام: نفس السجل) */
const swApply=(id,k,o,who)=>swStates().forEach(st=>{const t=st.T.find(x=>x.id===id);if(!t)return;
 if(k==="done")t.st=t.qa&&t.qa!==who&&["new","in_progress"].includes(t.st)?"internal_test":"closed";
 else if(k==="drop"){t.st="closed";(t.lb=t.lb||[]);if(!t.lb.includes("اتلغت في الجرد"))t.lb.push("اتلغت في الجرد")}
 else if(k==="keep"){if(o.due==="من غير تاريخ"){t.b="later";t.due=""}else t.due=o.due;t.late=0;t.idle=0}
 else if(k==="hold"){t.st="on_hold";t.hold=o.why}
 if(k!=="ask")(t.log=t.log||[]).unshift([who,clock(),"الجرد: "+{done:"اتحلّت",drop:"مش مطلوبة · "+(o.why||""),keep:"لسه مطلوبة · "+(o.due||""),hold:"اتعلّقت · "+(o.why||"")}[k]+(o.note?" · "+o.note:"")])});
const swDec=(id,k,o={})=>{swDB().dec[id]=Object.assign({k,by:me(),at:clock()},o);swApply(id,k,o,me());SWSUB=null;SWV="";SWTO="";SWC=null;
 say(id+" "+(k==="ask"?"هتتبعت لـ "+fn(o.to)+" في الشات":k==="done"?(task(id).st==="closed"?"اتقفلت":"راحت للاختبار عند "+fn(task(id).qa)):k==="drop"?"اتقفلت: "+o.why:k==="keep"?"اتأجلت لـ "+o.due:"اتعلّقت"))};
const swAsk=()=>Object.entries(swDB().dec).filter(([id,d])=>d.k==="ask"&&!d.sent&&task(id)&&task(id).ex===SWW);
/* الإرسال: رسالة كليك في المباشر عند صاحب المهام */
const swSend=to=>{const L=swAsk().filter(([,d])=>d.to===to);if(!L.length)return;const s={id:"s"+Date.now().toString(36),to,by:me(),at:clock(),items:L.map(x=>x[0]),q:Object.fromEntries(L.filter(x=>x[1].q).map(x=>[x[0],x[1].q])),ans:{}};
 swDB().sent.push(s);L.forEach(([id,d])=>{d.sent=s.id});const r=Object.keys(D.R).find(r=>D.R[r].me===to&&edOk(r));
 if(r){const st=stOf(r),by=me();let c=st.CH.find(c=>c.k==="dm"&&c.w===by);if(!c){c={id:"d-"+by,k:"dm",s:"dm",w:by,u:0,m:[]};st.CH.push(c)}c.m.push({i:st.mi++,w:by,t:clock(),d:0,b:"جردت مهامك، فيه "+(L.length===1?"مهمة محتاجة ردك":L.length+" مهام محتاجين ردك")+". دوس على الرد المناسب لكل واحدة."});c.m.push({i:st.mi++,w:"click",t:clock(),d:0,b:"",sw:s.id});c.u=(c.u||0)+2}
 say(r?"دوس هنا وبدّل لدور "+fn(to)+" علشان ترد زيه":"هتوصله على الموقع وعلى البرنامج",(L.length===1?"مهمة":L.length+" مهام")+" اتبعتت لـ "+fn(to)+" في الشات",r?"swrole|"+r+"|"+me():"tx")};
/* رد صاحب المهمة من الشات */
const swAns=(sid,id,a)=>{const s=swDB().sent.find(x=>x.id===sid);if(!s)return;a.at=clock();s.ans[id]=a;if(a.k==="done"||a.k==="keep")swApply(id,a.k,a,s.to);
 if(s.items.every(i=>s.ans[i])){const r=Object.keys(D.R).find(r=>D.R[r].me===s.by&&edOk(r));if(r){const st=stOf(r);let c=st.CH.find(c=>c.k==="dm"&&c.w===s.to);if(!c){c={id:"d-"+s.to,k:"dm",s:"dm",w:s.to,u:0,m:[]};st.CH.push(c)}const n=k=>s.items.filter(i=>s.ans[i].k===k).length;
  c.m.push({i:st.mi++,w:s.to,t:clock(),d:0,b:"خلصت الجرد: اتحلّت "+n("done")+" · لسه مطلوبة "+n("keep")+" · مش مطلوبة "+n("drop")+(n("note")?" · ردّيت على "+n("note"):"")+"."});c.u=(c.u||0)+1}}};

/* ---------- كارت الشات ---------- */
const swAH=(s,t,a)=>{const l=a.k==="done"?(t.st==="closed"?"اتحلّت، واتقفلت":"اتحلّت، وراحت للاختبار عند "+fn(t.qa)):a.k==="keep"?"لسه مطلوبة · "+esc(a.due):a.k==="drop"?"مش مطلوبة · "+esc(a.why)+(a.ok?" · اتقفلت":" · مستنية موافقة "+fn(s.by)):"ردّيت";
 return `<div class="dk-jda ${a.k}">${X(a.k==="done"?"check-circle-2":a.k==="keep"?"calendar-clock":a.k==="drop"?"circle-slash":"message-square-text")}<span><b>${l}</b>${a.note?`<small>${esc(a.note)}</small>`:""}</span>${a.ok||s.to!==me()?"":`<button data-a="swu|${s.id}|${t.id}">تراجع</button>`}</div>`};
const swH=(c,x)=>{const s=(DB.sw||{sent:[]}).sent.find(y=>y.id===x.sw);if(!s||s.off)return `<div class="dk-sys">${X("ban")}اتسحب الجرد ده</div>`;const L=s.items.map(task).filter(Boolean),n=L.filter(t=>s.ans[t.id]).length,mine=s.to===me();
 return `<div class="dk-m act" data-m="${x.i}">${av("click")}<div class="b"><div class="dk-jdc"><header>${X("list-checks")}<div><b>${mine?"جرد مهامك":"جرد مهام "+fn(s.to)}</b><small>من ${nm(s.by)} · ${L.length===1?"مهمة":L.length+" مهام"} · ${n===L.length?"ردّ على الكل":"دوس على الرد المناسب لكل مهمة"}</small></div>${num(n+"/"+L.length)}</header><i class="pg"><i style="width:${L.length?n/L.length*100:0}%"></i></i>
 ${L.map(t=>{const a=s.ans[t.id],f=swFl(t)[0];return `<div class="r"><button class="tt" data-a="rec|${t.id}"><span class="dk-ty ${t.ty}">${t.id}</span><b>${esc(t.t)}</b><small>${f?esc(f[2]):D.ST[t.st]}</small></button>${s.q[t.id]?`<p class="q">${X("message-circle-question")}${fn(s.by)} بيسأل: ${esc(s.q[t.id])}</p>`:""}
  ${a?swAH(s,t,a):mine?`<div class="bs">${btn("primary","check","اتحلّت",`swa|${s.id}|${t.id}|done`)}${btn("ghost","calendar-clock","لسه مطلوبة",`swa|${s.id}|${t.id}|keep`)}${btn("ghost","circle-slash","مش مطلوبة",`swa|${s.id}|${t.id}|drop`)}${btn("ghost","message-square-text","رد",`swa|${s.id}|${t.id}|note`)}</div>`:`<p class="w">${X("clock")}مستني رد ${fn(s.to)}</p>`}</div>`}).join("")}
 <footer>${n===L.length?`${X("check-check")}خلص الجرد، و${fn(s.by)} وصله ملخص.`:`${X("bell")}اللي مايترّدش عليه بيتفكّر بكرة 9:00.`}</footer></div></div></div>`};

/* ---------- قسم «جرد» في المهام ---------- */
const swPerson=k=>{const L=S.T.filter(t=>t.ex===k&&t.st!=="closed");return{open:L.length,q:swQ(k).length,ask:L.filter(t=>{const s=swSent(t.id);return s&&!s.ans[t.id]}).length}};
const SWK=[["done","check-circle-2","اتحلّت","g"],["drop","circle-slash","مش مطلوبة","n"],["keep","calendar-clock","لسه مطلوبة","a"],["ask","message-circle-question","اسأل","b"],["hold","pause","علّقها","n"]];
const swSub=t=>{if(!SWSUB)return "";const to=SWTO||(SWW===me()?(t.by!==me()?t.by:"mona"):SWW),ch=(L,a)=>`<div class="dk-jdch">${L.map(v=>{const k=a==="swv"?v:v[0];return `<button type="button" class="${(a==="swv"?SWV:to)===k?"on":""}" data-a="${a}|${k}">${a==="swv"?v:v[1]}</button>`}).join("")}</div>`;
 return `<form class="dk-jdsub" data-f="swok|${t.id}"><b>${SWSUB==="drop"?"ليه مش مطلوبة؟":SWSUB==="keep"?"هتخلص إمتى؟":SWSUB==="hold"?"مستنية إيه؟":SWW===me()?"تسأل مين؟":"هتتبعت لـ "+nm(SWW)+" في الشات مع الباقي"}</b>
 ${SWSUB==="drop"?ch(["اتعملت في مهمة تانية","مكررة","العميل لغاها","مش هنعملها"],"swv"):SWSUB==="keep"?ch(["بكرة","الخميس","الأسبوع الجاي","آخر الشهر","من غير تاريخ"],"swv"):SWSUB==="ask"&&SWW===me()?ch(D.R.lead.mgr.concat("omar").filter(k=>k!==me()).map(k=>[k,nm(k)+(k===t.by?" (طلبها)":"")]),"swto"):""}
 <div class="in"><input name="n" placeholder="${SWSUB==="hold"?"مثلاً: مستني رد العميل":SWSUB==="ask"?"سؤالك (اختياري)":"كلمة توضيح (اختياري)"}" aria-label="ملاحظة" ${SWSUB==="hold"?"required":""} autocomplete="off"><button class="btn btn-primary dk-b">${X("check")}تمام</button>${btn("ghost","","إلغاء","swx")}</div></form>`};
const swCard=t=>{const f=swFl(t),sg=f[0]?(f[0][3]==="ask"&&SWW===me()?"keep":f[0][3]):"";
 return `<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty ${t.ty}">${t.id}</span><em class="st ${t.st}">${D.ST[t.st]}</em><em class="pr ${t.pr}">${D.PR[t.pr]}</em></div><h1>${esc(t.t)}<small>${esc(t.c)} · ${nm(t.ex)}${t.by?" · طلبها "+fn(t.by):""}</small></h1></div>
 <div class="dk-jdb">${f.length?`<div class="dk-jdy">${X("sparkles")}<div><b>ليه ظهرت في الجرد</b>${f.map(x=>`<p>${X(x[1])}${esc(x[2])}</p>`).join("")}</div></div>`:""}
 <div class="dk-jdk">${SWK.map((k,i)=>`<button class="${k[3]} ${sg===k[0]?"sug":""} ${SWSUB===k[0]?"on":""}" data-a="swd|${k[0]}">${X(k[1])}<b>${k[0]==="ask"?(SWW===me()?"اسأل حد":"اسأل "+fn(SWW)):k[2]}</b><kbd>${i+1}</kbd></button>`).join("")}</div>${swSub(t)}
 <div class="dk-jdn">${btn("ghost","","تخطّي","swskip")}<span>${num(swQ(SWW).length)} فاضلين</span></div></div></div>`};
const swSentV=s=>{const L=s.items.map(task).filter(Boolean);return `<div class="dk-td"><div class="dk-tdh"><div><span class="dk-ty">${X("send")}</span><em class="st">${s.at}</em></div><h1>جرد ${nm(s.to)}<small>ردّ على ${s.items.filter(i=>s.ans[i]).length} من ${L.length}</small></h1></div><div class="dk-jdb">
 ${L.map(t=>{const a=s.ans[t.id];return `<div class="dk-jdr"><div><span class="dk-ty ${t.ty}">${t.id}</span> <b>${esc(t.t)}</b>${a&&a.note?`<small>“${esc(a.note)}”</small>`:""}</div>${!a?`<em class="w">${X("clock")}مستني رده</em>`:a.k==="drop"&&!a.ok?`<span class="ap"><em class="a">مش مطلوبة · ${esc(a.why)}</em>${btn("primary","check","وافق واقفلها",`swap|${s.id}|${t.id}`)}${btn("ghost","","لا",`swrj|${s.id}|${t.id}`)}</span>`:swAH(s,t,a)}</div>`}).join("")}
 <div class="dk-jdn">${btn("ghost","bell-ring","فكّره","swrem|"+s.id)}${btn("ghost","message-circle","افتح المباشر","chdm|"+s.to)}</div></div></div>`};
const vSw=seg=>{const P=swPpl();if(!SWW||!P.includes(SWW))SWW=P.find(k=>swQ(k).length)||me();const out=swDB().sent.filter(s=>!s.off&&s.by===me()),G={};swAsk().forEach(([id,d])=>{(G[d.to]=G[d.to]||[]).push(id)});
 const Ls=swQ(SWW);if(!Ls.some(t=>t.id===SWC))SWC=Ls[0]?Ls[0].id:null;const sv=SWVIEW&&out.find(s=>s.id===SWVIEW);
 const body=`<div class="dk-gh">${X("users")}بتجرد مهام مين</div>${P.map(k=>{const p=swPerson(k);return `<div class="dk-t ${!sv&&SWW===k?"on":""}"><button class="b" data-a="sww|${k}"><b>${k===me()?"مهامي":nm(k)}</b><small><span>${p.open} مفتوحة</span>${p.q?`<span class="late">${p.q} للجرد</span>`:`<span>نضيفة</span>`}${p.ask?`<span>${p.ask} مستنية رده</span>`:""}</small></button></div>`}).join("")}
 ${Object.keys(G).length?`<div class="dk-gh">${X("send")}هتتبعت</div>${Object.entries(G).map(([to,ids])=>`<div class="dk-jdo"><b>${nm(to)} · ${ids.length}</b><small>${ids.join("، ")}</small>${btn("primary","send","ابعت في الشات","swsend|"+to)}</div>`).join("")}`:""}
 ${SWW!==me()&&Ls.length>1?`<div class="dk-jdo">${btn("ghost","messages-square","سيب "+fn(SWW)+" يجرد الباقي ("+Ls.length+")","swall")}</div>`:""}
 ${out.length?`<div class="dk-gh">${X("clock")}مستني رد</div>${out.map(s=>{const n=s.items.filter(i=>s.ans[i]).length,ap=s.items.filter(i=>s.ans[i]&&s.ans[i].k==="drop"&&!s.ans[i].ok).length;return `<div class="dk-t ${sv&&sv.id===s.id?"on":""}"><button class="b" data-a="swv2|${s.id}"><b>${nm(s.to)}</b><small><span>${n}/${s.items.length} ردود</span>${ap?`<span class="late">${ap} مستنية موافقتك</span>`:""}<span>${s.at}</span></small></button></div>`}).join("")}`:""}`;
 const main=sv?swSentV(sv):SWC?swCard(task(SWC)):`<div class="dk-empty">${X("party-popper")}<b>${SWW===me()?"مهامك نضيفة":"مهام "+fn(SWW)+" نضيفة"}</b><span>${Object.keys(G).length?"فاضل تبعت اللي في «هتتبعت».":"مفيش مهام عليها علامة جرد."}</span></div>`;
 return `<div class="dk-split">${colH("جرد المهام",seg,body,"")}<div class="dk-main">${main}</div></div>`};

Object.assign(A,{
 sww:k=>{SWW=k;SWC=null;SWSUB=null;SWVIEW=null},swv2:id=>{SWVIEW=id},
 swd:k=>{if(!SWC)return"no";if(k==="done"){swDec(SWC,"done");return}SWSUB=SWSUB===k?null:k;SWV=k==="drop"&&task(SWC).dup?"مكررة":"";SWTO="";setTimeout(()=>{const i=document.querySelector(".dk-jdsub input");if(i&&(k==="hold"||k==="ask"))i.focus()},30)},
 swv:v=>{SWV=v},swto:k=>{SWTO=k},swx:()=>{SWSUB=null},
 swskip:()=>{const L=swQ(SWW),i=L.findIndex(t=>t.id===SWC);if(L.length>1){SWC=L[(i+1)%L.length].id;SWSUB=null}},
 swsend:to=>swSend(to),
 swall:()=>{swQ(SWW).forEach(t=>{swDB().dec[t.id]={k:"ask",to:SWW,by:me(),at:clock()}});SWC=null;say("كل اللي فاضل جاهز يتبعت لـ "+fn(SWW))},
 swa:(sid,id,k)=>{if(k==="done"){swAns(sid,id,{k:"done"});say(id+" اتحلّت")}else MOD={k:"swr",sid,id,kind:k}},
 swu:(sid,id)=>{const s=swDB().sent.find(x=>x.id===sid);if(s)delete s.ans[id]},
 swap:(sid,id)=>{const s=swDB().sent.find(x=>x.id===sid),a=s.ans[id];a.ok=1;swApply(id,"drop",a,s.to);say(id+" اتقفلت")},
 swrj:(sid,id)=>{const s=swDB().sent.find(x=>x.id===sid);delete s.ans[id];s.q[id]="لازم تتعمل، قولي هتخلص إمتى";say("رجعتله بسؤال جديد")},
 swrem:sid=>{say("اتبعت تذكير في نفس الرسالة")},
 swrole:(r,by)=>{save();ROLE=r;load();clearUI();const c=S.CH.find(c=>c.k==="dm"&&c.w===by);goV("chat");if(c)A.chan(c.id)},
 chdm:k=>{const c=S.CH.find(c=>c.k==="dm"&&c.w===k);if(c&&A.chan){goV("chat");A.chan(c.id)}else say("المباشر مع "+fn(k)+" هيتفتح على الموقع")}});
Object.assign(F,{
 swok:(f,id)=>{const n=f.elements.n.value.trim();SWC=id;
  if((SWSUB==="drop"||SWSUB==="keep")&&!SWV){say("اختار السبب أو الموعد الأول");return}
  if(SWSUB==="drop")swDec(id,"drop",{why:SWV+(SWV==="مكررة"&&task(id).dup?" مع "+task(id).dup:""),note:n});else if(SWSUB==="keep")swDec(id,"keep",{due:SWV,note:n});else if(SWSUB==="hold")swDec(id,"hold",{why:n});
  else if(SWSUB==="ask"){const t=task(id);swDec(id,"ask",{q:n,to:SWTO||(SWW===me()?(t.by!==me()?t.by:"mona"):SWW)})}},
 swr:(f,sid,id,k)=>{const v=f.elements.v?f.elements.v.value:"",n=f.elements.n.value.trim();if(k==="note"&&!n)return;swAns(sid,id,{k,why:k==="drop"?v:"",due:k==="keep"?v:"",note:n});MOD=null;say(id+" اتبعت ردك")}});
Object.assign(MODS,{swr:m=>{const t=task(m.id),L=m.kind==="drop"?["اتعملت في مهمة تانية","مكررة","العميل لغاها","مش هنعملها"]:["بكرة","الخميس","الأسبوع الجاي","آخر الشهر","من غير تاريخ"];
 return[(m.kind==="drop"?"مش مطلوبة: ":m.kind==="keep"?"لسه مطلوبة: ":"ردك على ")+m.id,`<form data-f="swr|${m.sid}|${m.id}|${m.kind}" class="dk-fm"><p class="dk-hint">${esc(t.t)}</p>${m.kind!=="note"?`<label>${m.kind==="drop"?"ليه؟":"هتخلص إمتى؟"}<select name="v">${L.map(v=>`<option>${v}</option>`).join("")}</select></label>`:""}<label>${m.kind==="note"?"ردك":"كلمة توضيح (اختياري)"}<textarea name="n" rows="3" ${m.kind==="note"?"required":""}></textarea></label>${m.kind==="drop"?`<p class="dk-hint">${X("info")}الإلغاء بيستنى موافقة ${fn(swDB().sent.find(s=>s.id===m.sid).by)} قبل ما تتقفل.</p>`:""}<div class="dk-mf"><button class="btn btn-primary dk-b">${X("send")}ابعت</button>${btn("ghost","","إلغاء","mx")}</div></form>`]}});
/* الكيبورد في قسم الجرد: 1–5 والتخطّي S */
document.addEventListener("keydown",e=>{if(V!=="w:tasks"||WF.tasks!=="sw"||MOD||SWVIEW)return;const t=e.target;if(t.matches&&t.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey)return;
 if(/^(Digit|Numpad)[1-5]$/.test(e.code)){e.preventDefault();if(A.swd(SWK[+e.code.slice(-1)-1][0])!=="no")render()}else if(e.code==="KeyS"){A.swskip();render()}});
