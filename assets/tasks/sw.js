/* ClickERP — مركز المهام ← «جرد المهام» (v2.00) «جديد».
   المشكلة: مهام كتير مفتوحة وهي اتحلّت أو مابقتش مطلوبة، فاللوحة مابقتش بتقول الحقيقة.
   الحل: تعدّي على مهام موظف (أو مهامك) واحدة واحدة وتقرر بضغطة، واللي مش متأكد منه يتبعت لصاحبه في الدردشة
   كارت واحد يرد فيه على كل مهمة بزرار. الرد بيرجع هنا ويتطبّق على المهمة، وكل قرار بيتكتب في سجلها.
   البيانات والكارت المشترك: assets/tasks/sw-data.js */
(window.CERP_EXT=window.CERP_EXT||[]).push(()=>{
if(window.CERP_PAGE!=="tcSweep"||!window.SWD)return;
const {X,B}=window.CXH;
const W=window.SWD,{TASKS,BY,ST,STC,PR,TY,FL,DUE,WHY,ME,TEAM,esc,nm,fn,flags,inF,eff,open,sweepOf}=W;
const db=()=>W.db;
const NEW=`<span class="tag a hm-new">جديد</span>`;
const num=n=>`<span class="num">${n}</span>`;
const days=n=>n===1?"يوم":n===2?"يومين":n+(n>10?" يوم":" أيام");
const av=(k,c="")=>`<span class="sw-av ${c}" style="--h:${[...k].reduce((a,c)=>a+c.charCodeAt(0),0)%360}">${esc(nm(k)[0])}</span>`;

/* ---------- الحالة ---------- */
const q0=new URLSearchParams(location.search);
let tab=q0.get("t")||"q",who=(TEAM.some(p=>p[0]===q0.get("who"))?q0.get("who"):q0.get("who")==="me"?ME:"mona"),flt="sug",cur=null,sub=null,sv="",hist=[],toTo="";
const RANK={done:0,dup:1,client:2,hold:3,stale:4,late:5};
const rank=t=>{const f=flags(t)[0];return f?RANK[f[0]]:9};
const pend=id=>{const d=db().dec[id];return d&&d.k==="ask"&&!d.sent};
const queueOf=(k,f)=>TASKS.filter(t=>t.who===k&&open(t)&&!db().dec[t.id]&&!sweepOf(t.id)&&inF(t,f||flt)).sort((a,b)=>rank(a)-rank(b)||b.idle-a.idle);
const Q=()=>queueOf(who);
const statsOf=k=>{const L=TASKS.filter(t=>t.who===k);return{open:L.filter(open).length,fl:queueOf(k,"sug").length,ask:L.filter(t=>{const s=sweepOf(t.id);return s&&!s.ans[t.id]}).length,done:L.filter(t=>db().dec[t.id]&&db().dec[t.id].k!=="ask").length}};
const lastOf=k=>{const s=db().sent.filter(x=>x.to===k&&!x.off).pop();return s?"اتبعتله جرد "+s.at:k===ME?"":"عمره ما اتجرد"};

/* ---------- الكارت اللي بتجرده ---------- */
const DK=[["done","check-circle-2","اتحلّت","g"],["drop","circle-slash","مش مطلوبة","n"],["keep","calendar-clock","لسه مطلوبة","a"],["ask","message-circle-question","","b"],["hold","pause","علّقها","n"]];
const askL=()=>who===ME?"اسأل حد":"اسأل "+fn(who);
const sugOf=t=>{const f=flags(t)[0];if(!f)return "";return f[3]==="ask"&&who===ME?(f[0]==="client"?"done":"keep"):f[3]};
const DL={done:"اتحلّت",drop:"مش مطلوبة",keep:"لسه مطلوبة",ask:"اسأل صاحبها",hold:"علّقها"};
const doneTo=t=>W.after(t,"done",{by:ME})==="closed"?"هتتقفل":"هتروح «اختبار داخلي» عند "+fn(t.rv);
const subH=t=>{if(!sub||sub==="done")return "";
 const chips=(L,ex)=>`<div class="sw-chips" data-sw-chips>${L.map(v=>`<button type="button" class="${sv===v?"on":""}" data-sw="sv|${v}">${v}${ex?ex(v):""}</button>`).join("")}</div>`;
 const box=(lab,body,ph,req)=>`<div class="sw-sub"><label>${lab}</label>${body}<div class="sw-in"><input data-sw-note placeholder="${ph}" aria-label="ملاحظة"${req?" required":""}><button type="button" class="btn btn-primary" data-sw="ok">${X("check")}تمام <kbd>Enter</kbd></button><button type="button" class="btn btn-ghost" data-sw="cx">إلغاء <kbd>Esc</kbd></button></div></div>`;
 if(sub==="drop")return box("ليه مش مطلوبة؟",chips(WHY,v=>v==="مكررة"&&t.dup?" مع "+t.dup:""),"كلمة توضيح (اختياري)");
 if(sub==="keep")return box("هتخلص إمتى؟",chips(DUE),"ليه اتأخرت؟ (اختياري)");
 if(sub==="hold")return box("مستنية إيه؟","","مثلاً: مستني رد العميل على الأسعار",1);
 if(sub==="ask"){const to=toTo||(who===ME?(t.by!==ME?t.by:"mona"):who);
  const ppl=who===ME?`<div class="sw-chips">${TEAM.filter(p=>p[0]!==ME).map(p=>`<button type="button" class="${p[0]===to?"on":""}" data-sw="to|${p[0]}">${esc(p[1])}${p[0]===t.by?" (طلبها)":""}</button>`).join("")}</div>`:"";
  return box(who===ME?"تسأل مين؟ وهتتبعتله في الدردشة":"هتتبعت لـ "+esc(nm(who))+" في الدردشة، مع باقي المهام في رسالة واحدة",ppl,"سؤالك عن المهمة دي (اختياري)")}
 return ""};
const card=t=>{const fl=flags(t),sg=sugOf(t),pr=PR[t.pr];
 return `<div class="card sw-card"><div class="sw-ch"><div class="sw-tags"><span class="sw-ty ${t.ty}">${t.id}</span><span class="tag ${STC[t.st]}">${ST[t.st]}</span><span class="tag ${pr[0]}">${pr[1]}</span><small>${TY[t.ty]}</small></div><a class="btn btn-ghost sm" href="tcTask.html">${X("external-link")}افتح المهمة</a></div>
 <h2>${esc(t.t)}</h2>
 <p class="sw-meta">${X("building-2")}${esc(t.c)} · المسؤول ${esc(nm(t.who))} · طلبها ${esc(nm(t.by))}${t.rv?" · المراجِع "+esc(nm(t.rv)):""}</p>
 <div class="sw-facts"><span>${X("calendar-plus")}مفتوحة من ${days(t.open)}</span><span class="${t.idle>=14?"a":""}">${X("activity")}آخر حركة: ${esc(t.last)}${t.idle?" · من "+days(t.idle):" · النهارده"}</span>${t.ck?`<span class="${W.ckDone(t)?"g":""}">${X("list-checks")}التحقق ${num(t.ck)}</span>`:""}${t.late?`<span class="r">${X("calendar-x")}متأخرة ${days(t.late)}</span>`:""}${t.hold?`<span>${X("pause")}${esc(t.hold)}</span>`:""}</div>
 ${fl.length?`<div class="sw-why">${X("sparkles")}<div><b>ليه ظهرت في الجرد</b>${fl.map(f=>`<p>${X(f[1])}${esc(f[2])}</p>`).join("")}${sg?`<p class="sg">المقترح: <b>${sg==="ask"?askL():DL[sg]}</b>${sg==="done"?" · "+doneTo(t):""}</p>`:""}</div></div>`:`<div class="sw-why n">${X("info")}<div><b>مفيش علامة عليها</b><p>ظاهرة لأنك بتعدّي على «كل المفتوح».</p></div></div>`}
 <div class="sw-btns">${DK.map((d,i)=>`<button type="button" class="sw-b ${d[3]} ${sg===d[0]?"sug":""} ${sub===d[0]?"on":""}" data-sw="d|${d[0]}">${X(d[1])}<span>${d[0]==="ask"?askL():d[2]}<small>${d[0]==="done"?doneTo(t):d[0]==="drop"?"تتقفل بسبب":d[0]==="keep"?"بموعد جديد":d[0]==="ask"?(who===ME?"في الدردشة":"يرد في الدردشة"):"بسبب"}</small></span><kbd>${i+1}</kbd></button>`).join("")}</div>
 ${subH(t)}
 <div class="sw-nav"><button type="button" class="btn btn-ghost sm" data-sw="go|-1">${X("arrow-right")}السابقة</button><button type="button" class="btn btn-ghost sm" data-sw="skip">تخطّي <kbd>S</kbd></button>${hist.length?`<button type="button" class="btn btn-ghost sm" data-sw="undo">${X("undo-2")}تراجع <kbd>Z</kbd></button>`:""}<button type="button" class="btn btn-ghost sm" data-sw="go|1">التالية${X("arrow-left")}</button></div></div>`};

/* ---------- العمود الجانبي ---------- */
const asks=()=>TASKS.filter(t=>pend(t.id)&&(who===ME?t.who===ME:t.who===who));
const groups=()=>{const g={};asks().forEach(t=>{const to=db().dec[t.id].to;(g[to]=g[to]||[]).push(t)});return g};
const side=()=>{const L=TASKS.filter(t=>t.who===who),d=k=>L.filter(t=>{const x=db().dec[t.id];return x&&x.k===k&&(k!=="ask"||!x.sent)}).length,ql=Q(),total=ql.length+L.filter(t=>db().dec[t.id]).length,done=total-ql.length,G=groups();
 return `<aside class="sw-side"><div class="card sw-prog"><div class="sw-ph"><b>اتجرد ${num(done)} من ${num(total)}</b><small>${esc(FL[flt][0])}</small></div><div class="sw-bar"><i style="width:${total?done/total*100:0}%"></i></div>
  <div class="sw-tl">${[["done","اتقفلت أو للمراجعة","g"],["drop","اتلغت","n"],["keep","اتأجلت","a"],["hold","اتعلّقت","n"],["ask","هتتبعت","b"]].map(x=>`<span class="${x[2]}"><b class="num">${d(x[0])}</b>${x[1]}</span>`).join("")}</div></div>
 ${Object.keys(G).length?Object.entries(G).map(([to,ts])=>`<div class="card sw-out"><div class="sw-oh">${av(to,"sm")}<div><b>هتتبعت لـ ${esc(nm(to))}</b><small>رسالة واحدة في الدردشة، يرد على كل مهمة بزرار</small></div></div>${ts.map(t=>`<div class="sw-oi"><span><b class="num">${t.id}</b> ${esc(t.t)}${db().dec[t.id].q?`<small>${esc(db().dec[t.id].q)}</small>`:""}</span><button type="button" class="icon-btn" data-sw="rm|${t.id}" title="شيلها من الرسالة" aria-label="شيل ${t.id}">${X("x")}</button></div>`).join("")}
  <button type="button" class="btn btn-primary sw-send" data-sw="send|${to}">${X("send")}ابعت لـ ${esc(fn(to))} (${ts.length})</button></div>`).join(""):""}
 ${who!==ME&&ql.length>1?`<button type="button" class="btn btn-ghost sw-all" data-sw="askall">${X("messages-square")}<span><b>سيب ${esc(fn(who))} يجرد الباقي</b><small>${ql.length} مهام تتبعتله في الدردشة من غير ما تقرر فيها</small></span></button>`:""}
 ${ql.length>1?`<div class="card sw-ql"><div class="sw-ph"><b>الجاية</b>${num(ql.length)}</div>${ql.slice(0,8).map(t=>`<button type="button" class="${t.id===cur?"on":""}" data-sw="pick|${t.id}"><span class="sw-ty ${t.ty}">${t.id}</span><span>${esc(t.t)}<small>${esc((flags(t)[0]||[,,ST[t.st]])[2])}</small></span></button>`).join("")}${ql.length>8?`<small class="sw-more">و${ql.length-8} كمان</small>`:""}</div>`:""}
 </aside>`};

/* ---------- تبويب «اجرد» ---------- */
const people=()=>`<div class="sw-ppl" role="radiogroup" aria-label="بتجرد مهام مين">${TEAM.map(p=>{const s=statsOf(p[0]);return `<button type="button" role="radio" aria-checked="${who===p[0]}" class="${who===p[0]?"on":""}" data-sw="who|${p[0]}">${av(p[0])}<span><b>${p[0]===ME?"مهامي":esc(p[1])}</b><small>${num(s.open)} مفتوحة${s.fl?` · <em class="a">${num(s.fl)} للجرد</em>`:` · <em class="g">نضيفة</em>`}${s.ask?` · ${num(s.ask)} مستنية رده`:""}</small><small class="l">${esc(lastOf(p[0]))||esc(p[2])}</small></span></button>`}).join("")}</div>`;
const fbar=()=>`<div class="sw-fl" role="tablist">${Object.keys(FL).map(k=>{const n=queueOf(who,k).length;return `<button type="button" role="tab" aria-selected="${flt===k}" class="${flt===k?"on":""}" data-sw="flt|${k}">${X(FL[k][1])}${FL[k][0]} ${num(n)}</button>`}).join("")}</div>`;
const doneV=()=>{const G=groups(),L=TASKS.filter(t=>t.who===who),c=k=>L.filter(t=>db().dec[t.id]&&db().dec[t.id].k===k).length,others=TEAM.filter(p=>p[0]!==who&&queueOf(p[0],"sug").length);
 return `<div class="card sw-done">${X("party-popper")}<h2>${who===ME?"خلصت جرد مهامك":"خلصت جرد مهام "+esc(fn(who))}</h2><p>${flt==="sug"?"مفيش مهام عليها علامة تانية.":"مفيش مهام تانية في «"+esc(FL[flt][0])+"»."} اتقفلت ${num(c("done"))} · اتلغت ${num(c("drop"))} · اتأجلت ${num(c("keep"))} · اتعلّقت ${num(c("hold"))}</p>
 ${Object.keys(G).length?`<p class="a">${X("send")}لسه ماتبعتش: ${Object.entries(G).map(([to,ts])=>`${ts.length} لـ ${esc(fn(to))}`).join(" · ")}. الزرار في العمود اللي جنب.</p>`:""}
 <div class="sw-dn">${flt!=="all"?`<button type="button" class="btn btn-ghost" data-sw="flt|all">${X("list")}عدّي على كل المفتوح</button>`:""}${others.slice(0,3).map(p=>`<button type="button" class="btn btn-ghost" data-sw="who|${p[0]}">${av(p[0],"xs")}اجرد ${p[0]===ME?"مهامي":esc(fn(p[0]))} (${queueOf(p[0],"sug").length})</button>`).join("")}</div></div>`};
const vQ=()=>{const L=Q();if(!L.some(t=>t.id===cur))cur=L[0]?L[0].id:null;const t=cur&&BY[cur];
 return `${people()}${fbar()}<div class="sw-lay"><div>${t?card(t):doneV()}</div>${side()}</div>`};

/* ---------- تبويب «مستني رد» ---------- */
const chatUrl=s=>`staffChat.html?program=tasks${s.to==="mona"?"&c=d-ahmed":""}`;
const ansRow=(s,t)=>{const a=s.ans[t.id];if(!a)return `<span class="sw-st n">${X("clock")}مستني رده</span>`;
 if(a.k==="drop"&&!a.ok)return `<span class="sw-st a">${X("circle-slash")}بيقول مش مطلوبة · ${esc(a.why)}</span><span class="sw-ap"><button type="button" class="btn btn-primary sm" data-sw="apr|${s.id}|${t.id}">${X("check")}وافق واقفلها</button><button type="button" class="btn btn-ghost sm" data-sw="rej|${s.id}|${t.id}">لا، لازم تتعمل</button></span>`;
 const st=W.after(t,a.k,{by:s.to,due:a.due});
 return a.k==="done"?`<span class="sw-st g">${X("check-circle-2")}اتحلّت · ${st==="closed"?"اتقفلت":"راحت للمراجعة عند "+esc(fn(t.rv))}</span>`:a.k==="keep"?`<span class="sw-st a">${X("calendar-clock")}لسه مطلوبة · ${esc(a.due)}</span>`:a.k==="drop"?`<span class="sw-st g">${X("circle-slash")}اتلغت · ${esc(a.why)}</span>`:`<span class="sw-st b">${X("message-square-text")}ردّ</span><button type="button" class="btn btn-ghost sm" data-sw="mine|${s.id}|${t.id}">قرر انت</button>`};
const vW=()=>{const L=db().sent.filter(s=>!s.off).slice().reverse();if(!L.length)return `<div class="card sw-done">${X("inbox")}<h2>مفيش جرد مستني رد</h2><p>لما تبعت مهام لحد في الدردشة، هتلاقيها هنا بردوده.</p></div>`;
 return `<div class="sw-lay w"><div>${L.map(s=>{const ts=s.items.map(id=>BY[id]).filter(Boolean),n=ts.filter(t=>s.ans[t.id]).length,ap=ts.filter(t=>s.ans[t.id]&&s.ans[t.id].k==="drop"&&!s.ans[t.id].ok).length;
  return `<div class="card sw-sw"><div class="sw-swh">${av(s.to)}<div><b>${esc(nm(s.to))}</b><small>اتبعت ${esc(s.at)} · ردّ على ${num(n)} من ${num(ts.length)}${s.rem?` · اتفكّر ${s.rem===1?"مرة":s.rem+" مرات"}`:""}${ap?` · <em class="a">${ap===1?"رد واحد":ap+" ردود"} مستني موافقتك</em>`:""}</small></div><div class="sw-bar sm"><i style="width:${n/ts.length*100}%"></i></div>
   <a class="btn btn-ghost sm" href="${chatUrl(s)}">${X("message-circle")}افتح المحادثة</a>${n<ts.length?`<button type="button" class="btn btn-ghost sm" data-sw="rem|${s.id}">${X("bell-ring")}فكّره</button>`:""}<button type="button" class="icon-btn" data-sw="off|${s.id}" title="اسحب الجرد ده" aria-label="اسحب الجرد">${X("x")}</button></div>
   ${ts.map(t=>`<div class="sw-wr"><div><span class="sw-ty ${t.ty}">${t.id}</span><b>${esc(t.t)}</b>${s.q[t.id]?`<small>${X("message-circle-question")}سألت: ${esc(s.q[t.id])}</small>`:""}${s.ans[t.id]&&s.ans[t.id].note?`<small class="nt">${X("quote")}${esc(s.ans[t.id].note)}</small>`:""}</div><div class="sw-wa">${ansRow(s,t)}</div></div>`).join("")}</div>`}).join("")}</div>
 <aside class="sw-side"><div class="sw-pv"><div class="sw-pvh"><b>كده ظاهرة عند ${esc(fn(L[0].to))} في الدردشة</b><small>جرّب ترد كأنك هو: الرد بيرجع هنا على طول.</small></div>${W.card(L[0],"prev")}</div></aside></div>`};

/* ---------- تبويب «السجل» ---------- */
const KL={done:["g","اتحلّت"],drop:["n","مش مطلوبة"],keep:["a","لسه مطلوبة"],hold:["n","اتعلّقت"],ask:["b","اتبعتت للسؤال"],note:["b","ردّ"]};
const vL=()=>{const L=db().log;return L.length?`<div class="card flush"><div class="tw fit"><table class="sw-tbl"><thead><tr><th>الوقت</th><th>المهمة</th><th>القرار</th><th>مين</th><th>التفاصيل</th></tr></thead><tbody>${L.map(l=>{const t=BY[l.id];return `<tr><td class="num">${esc(l.at)}</td><td><span class="sw-ty ${t.ty}">${t.id}</span> ${esc(t.t)}</td><td><span class="tag ${KL[l.k][0]}">${KL[l.k][1]}</span></td><td>${esc(nm(l.by))}${l.src==="chat"?` <small class="sw-src">${X("message-circle")}من الدردشة</small>`:""}</td><td>${esc([l.why,l.due,l.note].filter(Boolean).join(" · "))||"—"}</td></tr>`}).join("")}</tbody></table></div></div>
 <p class="sw-foot">${X("info")}كل قرار بيتكتب كمان في سجل المهمة وتعليق جوّاها باسم اللي قرر. المقفول بسبب «مش مطلوبة» بيفضل في «مغلق» بليبل «اتلغت في الجرد»، ومفيش حاجة بتتمسح.</p>`:`<div class="card sw-done">${X("history")}<h2>لسه مفيش قرارات</h2><p>اللي تقرره في الجرد، واللي الموظف يرد بيه من الدردشة، بيتسجل هنا.</p></div>`};

/* ---------- الجرد الأسبوعي ---------- */
const autoM=()=>{const a=db().auto;return `<div class="drawer-ov" data-sw-m><aside class="drawer sw-dr"><div class="modal-h"><div><h3>الجرد الأسبوعي التلقائي</h3><p class="ms">كليك بيبعت لكل موظف مهامه اللي محتاجة جرد في الدردشة، من غير ما حد يفتكر.</p></div><button class="icon-btn" data-sw="mx" aria-label="إغلاق">${X("x")}</button></div>
 <div class="sw-db"><label class="sw-swl"><span><b>شغّال</b><small>لو مقفول، الجرد يدوي بس من الشاشة دي.</small></span><button type="button" class="sw ${a.on?"on":""}" role="switch" aria-checked="${!!a.on}" data-sw="aon"></button></label>
 <div class="sw-g"><label>كل<select data-sw-a="day">${["الأحد","الاثنين","الخميس"].map(d=>`<option ${a.day===d?"selected":""}>${d}</option>`).join("")}</select></label><label>الساعة<select data-sw-a="time">${["09:00","10:00","13:00"].map(d=>`<option ${a.time===d?"selected":""}>${d}</option>`).join("")}</select></label></div>
 <fieldset><legend>المهمة تدخل الجرد لو</legend>${[["stale","مفيش فيها حركة من "+a.idle+" يوم"],["late","متأخرة عن موعدها"],["client","بانتظار العميل والمتابعة فاتت"],["done","التحقق خلص كله ولسه مفتوحة"],["hold","معلّقة من أكتر من 14 يوم"]].map(x=>`<label class="sw-ck"><input type="checkbox" data-sw-inc="${x[0]}" ${a.inc[x[0]]?"checked":""}>${x[1]}</label>`).join("")}</fieldset>
 <div class="sw-g"><label>أقصى عدد في الرسالة<select data-sw-a="max">${[5,10,15].map(d=>`<option ${a.max===d?"selected":""}>${d}</option>`).join("")}</select></label><label>لو مارّدش<select data-sw-a="rem">${[[1,"يتفكّر مرة"],[2,"يتفكّر مرتين، وبعدها لمديره"],[0,"ولا حاجة"]].map(d=>`<option value="${d[0]}" ${a.rem===d[0]?"selected":""}>${d[1]}</option>`).join("")}</select></label></div>
 <p class="sw-hint">${X("info")}الأكتر علامات بيطلع الأول، والباقي في الأسبوع اللي بعده. مدير الفريق بيوصله ملخص: مين ردّ، واتقفل كام.</p></div>
 <div class="sw-mf"><button type="button" class="btn btn-primary" data-sw="asave">${X("save")}احفظ</button><button type="button" class="btn btn-ghost" data-sw="mx">إلغاء</button></div></aside></div>`};

/* ---------- الصفحة ---------- */
const page=()=>{const w=db().sent.filter(s=>!s.off),wn=w.reduce((n,s)=>n+s.items.filter(id=>!s.ans[id]).length,0),ap=w.reduce((n,s)=>n+s.items.filter(id=>s.ans[id]&&s.ans[id].k==="drop"&&!s.ans[id].ok).length,0),a=db().auto;
 return `<div class="page-head"><div><a class="back" href="tcMy.html" style="margin:0 0 8px">${X("arrow-right")}<span>يومي</span></a><h1>جرد المهام ${NEW}</h1><p>عدّي على المهام المفتوحة واحدة واحدة: اللي اتحلّت تتقفل، واللي مش مطلوبة تتلغي، واللي لسه مطلوبة تاخد موعد. واللي مش متأكد منه ابعته لصاحبه في الدردشة.</p></div>
 <div class="actions"><button type="button" class="btn btn-ghost" data-sw="auto">${X("calendar-sync")}الجرد الأسبوعي: ${a.on?esc(a.day)+" "+a.time:"مقفول"}</button><button type="button" class="btn btn-ghost" data-sw="reset" title="يرجّع بيانات النموذج زي الأول">${X("rotate-ccw")}من الأول</button></div></div>
 <div class="sw-tabs" role="tablist">${[["q","اجرد",TASKS.filter(t=>open(t)&&flags(t).length&&!db().dec[t.id]&&!sweepOf(t.id)).length],["w","مستني رد في الدردشة",wn,ap?"a":""],["l","السجل",db().log.length]].map(x=>`<button type="button" role="tab" aria-selected="${tab===x[0]}" class="${tab===x[0]?"on":""}" data-sw="tab|${x[0]}">${x[1]} <em class="num ${x[3]||""}">${x[2]}</em></button>`).join("")}</div>
 <div class="sw-body">${{q:vQ,w:vW,l:vL}[tab]()}</div>`};
const host=()=>document.querySelector("#app .page");
const ico=()=>{if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}})};
const re=()=>{const h=host();if(!h)return;h.innerHTML=page();ico()};
W.onChange=re;

/* ---------- الأفعال ---------- */
const toast=(t,u)=>{document.querySelectorAll(".sw-toast").forEach(e=>e.remove());document.body.insertAdjacentHTML("beforeend",`<div class="sw-toast" role="status"><span>${t}</span>${u?`<button type="button" data-sw="undo">تراجع <kbd>Z</kbd></button>`:""}</div>`);clearTimeout(toast.t);toast.t=setTimeout(()=>document.querySelectorAll(".sw-toast").forEach(e=>e.remove()),5000)};
const snap=()=>hist.push(JSON.stringify(db()));
const restore=j=>{const o=JSON.parse(j);Object.keys(db()).forEach(k=>delete db()[k]);Object.assign(db(),o);W.save()};
const next=()=>{const L=Q();cur=L[0]?L[0].id:null;sub=null;sv="";toTo=""};
const decide=(k,o={})=>{const t=BY[cur];if(!t)return;snap();const d=Object.assign({k,at:W.now(),by:ME},o);db().dec[t.id]=d;if(k!=="ask")db().log.unshift({id:t.id,k,why:o.why||"",due:o.due||"",note:o.note||"",by:ME,at:d.at});W.save();
 const st=W.after(t,k,d);toast(`<b>${t.id}</b> ${k==="ask"?"هتتبعت لـ "+esc(fn(o.to))+" في الدردشة":k==="done"?(st==="closed"?"اتقفلت":"راحت للمراجعة عند "+esc(fn(t.rv))):k==="drop"?"اتقفلت: "+esc(o.why):k==="keep"?"اتأجلت لـ "+esc(o.due):"اتعلّقت"}`,1);next();re()};
const confirmSub=()=>{const t=BY[cur],n=document.querySelector("[data-sw-note]"),note=n?n.value.trim():"";
 if((sub==="drop"||sub==="keep")&&!sv){const c=document.querySelector("[data-sw-chips]");if(c){c.classList.remove("err");void c.offsetWidth;c.classList.add("err")}return}
 if(sub==="hold"&&!note){if(n){n.classList.add("err");n.focus()}return}
 if(sub==="drop")decide("drop",{why:sv+(sv==="مكررة"&&t.dup?" مع "+t.dup:""),note});
 else if(sub==="keep")decide("keep",{due:sv,note});else if(sub==="hold")decide("hold",{why:note});
 else if(sub==="ask")decide("ask",{q:note,to:toTo||(who===ME?(t.by!==ME?t.by:"mona"):who)})};
const pickD=k=>{if(!cur)return;if(k==="done"){decide("done");return}sub=sub===k?null:k;sv="";toTo="";if(k==="drop"&&BY[cur].dup)sv="مكررة";re();const n=document.querySelector("[data-sw-note]");if(n&&(k==="hold"||k==="ask"))n.focus()};
const send=to=>{const L=TASKS.filter(t=>pend(t.id)&&db().dec[t.id].to===to&&(who===ME?t.who===ME:t.who===who));if(!L.length)return;snap();
 const s={id:"sw"+Date.now().toString(36),to,by:ME,at:"النهارده "+W.now(),items:L.map(t=>t.id),q:Object.fromEntries(L.filter(t=>db().dec[t.id].q).map(t=>[t.id,db().dec[t.id].q])),ans:{},rem:0};
 db().sent.push(s);L.forEach(t=>{db().dec[t.id].sent=s.id;db().log.unshift({id:t.id,k:"ask",why:"",due:"",note:db().dec[t.id].q||"",by:ME,at:W.now()})});W.save();
 toast(`اتبعتت ${L.length===1?"مهمة":L.length+" مهام"} لـ ${esc(fn(to))} في الدردشة · <a href="${chatUrl(s)}">افتح المحادثة</a>`,1);re()};
const close=()=>document.querySelectorAll("[data-sw-m]").forEach(e=>e.remove());

if(!window.__SW){window.__SW=1;
 document.addEventListener("click",e=>{if(window.CERP_PAGE!=="tcSweep")return;const b=e.target.closest&&e.target.closest("[data-sw]");if(!b)return;e.preventDefault();const[k,v,v2]=b.dataset.sw.split("|");
  if(k==="tab"){tab=v;re();return}if(k==="who"){who=v;cur=null;sub=null;tab="q";re();return}if(k==="flt"){flt=v;cur=null;sub=null;re();return}
  if(k==="d"){pickD(v);return}if(k==="sv"){sv=v;re();return}if(k==="to"){toTo=v;re();return}if(k==="ok"){confirmSub();return}if(k==="cx"){sub=null;re();return}
  if(k==="pick"){cur=v;sub=null;re();return}if(k==="skip"){const L=Q(),i=L.findIndex(t=>t.id===cur);if(L.length>1){cur=L[(i+1)%L.length].id;sub=null;re()}return}
  if(k==="go"){const L=Q(),i=L.findIndex(t=>t.id===cur);const n=L[Math.min(L.length-1,Math.max(0,i+ +v))];if(n){cur=n.id;sub=null;re()}return}
  if(k==="undo"){const h=hist.pop();if(h){restore(h);cur=null;sub=null;re();toast("رجعت زي ما كانت")}return}
  if(k==="rm"){snap();delete db().dec[v];W.save();re();return}
  if(k==="send"){send(v);return}
  if(k==="askall"){snap();Q().forEach(t=>{db().dec[t.id]={k:"ask",q:"",to:who,at:W.now(),by:ME}});W.save();cur=null;re();toast(`كل اللي فاضل جاهز يتبعت لـ ${esc(fn(who))} · دوس «ابعت» في العمود اللي جنب`);return}
  if(k==="apr"||k==="rej"){const s=db().sent.find(x=>x.id===v),a=s.ans[v2];snap();if(k==="apr"){a.ok=1;db().log.unshift({id:v2,k:"drop",why:a.why,due:"",note:"وافق "+fn(ME),by:s.to,at:W.now(),src:"chat"})}else{delete s.ans[v2];s.q[v2]="لازم تتعمل، قولي هتخلص إمتى"}W.save();re();toast(k==="apr"?v2+" اتقفلت":"رجعت لـ "+esc(fn(s.to))+" في الدردشة بسؤال جديد");return}
  if(k==="mine"){const s=db().sent.find(x=>x.id===v);snap();s.items=s.items.filter(id=>id!==v2);delete s.ans[v2];delete db().dec[v2];W.save();who=BY[v2].who;cur=v2;tab="q";flt="all";re();return}
  if(k==="rem"){const s=db().sent.find(x=>x.id===v);s.rem=(s.rem||0)+1;W.save();re();toast("اتبعتله تذكير في نفس الرسالة");return}
  if(k==="off"){const s=db().sent.find(x=>x.id===v);snap();s.off=1;s.items.forEach(id=>{if(!s.ans[id])delete db().dec[id]});W.save();re();toast("اتسحب الجرد، والمهام اللي مارّدش عليها رجعت للجرد",1);return}
  if(k==="auto"){close();document.body.insertAdjacentHTML("beforeend",autoM());ico();return}
  if(k==="aon"){b.classList.toggle("on");b.setAttribute("aria-checked",b.classList.contains("on"));return}
  if(k==="asave"){const a=db().auto,m=document.querySelector("[data-sw-m]");a.on=m.querySelector("[data-sw=aon]").classList.contains("on")?1:0;m.querySelectorAll("[data-sw-a]").forEach(x=>{const f=x.dataset.swA;a[f]=f==="max"||f==="rem"?+x.value:x.value});m.querySelectorAll("[data-sw-inc]").forEach(x=>{a.inc[x.dataset.swInc]=x.checked?1:0});W.save();close();re();toast(a.on?"الجرد الأسبوعي: كل "+a.day+" "+a.time:"الجرد الأسبوعي اتقفل");return}
  if(k==="mx"){close();return}
  if(k==="reset"){W.reset();hist=[];cur=null;sub=null;re();toast("رجعت بيانات النموذج زي الأول")}});
 document.addEventListener("click",e=>{if(window.CERP_PAGE==="tcSweep"&&e.target.matches&&e.target.matches("[data-sw-m]"))close()});
 document.addEventListener("keydown",e=>{if(window.CERP_PAGE!=="tcSweep")return;const t=e.target;
  if(t.matches&&t.matches("[data-sw-note]")){t.classList.remove("err");if(e.key==="Enter"){e.preventDefault();confirmSub()}if(e.key==="Escape"){sub=null;re()}return}
  if(e.key==="Escape"){if(document.querySelector("[data-sw-m]")){close();return}if(sub){sub=null;re()}return}
  if(t.matches&&t.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey||tab!=="q"||document.querySelector("[data-sw-m]"))return;
  if(e.key==="Enter"&&sub){e.preventDefault();confirmSub();return}
  if(/^(Digit|Numpad)[1-5]$/.test(e.code)){e.preventDefault();pickD(DK[+e.code.slice(-1)-1][0]);return}
  if(e.code==="KeyS"){document.querySelector('[data-sw="skip"]')&&document.querySelector('[data-sw="skip"]').click();return}
  if(e.code==="KeyZ"){const h=hist.pop();if(h){restore(h);cur=null;sub=null;re();toast("رجعت زي ما كانت")}return}
  if(e.key==="ArrowLeft"){e.preventDefault();document.querySelector('[data-sw="go|1"]')&&document.querySelector('[data-sw="go|1"]').click()}
  if(e.key==="ArrowRight"){e.preventDefault();document.querySelector('[data-sw="go|-1"]')&&document.querySelector('[data-sw="go|-1"]').click()}});
}
Object.assign(T,{tcSweep:{ar:"جرد المهام",en:"Task sweep"}});screens.tcSweep=page;
});
