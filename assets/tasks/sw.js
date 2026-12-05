/* ClickERP — مركز المهام ← «جرد المهام» (v2.01) «جديد».
   كل واحد بيجرد مهامه بنفسه مرتين في اليوم: أول اليوم (معانا إيه) وآخر اليوم (اتعمل إيه وفاضل إيه)، وكل رد معاه سطر فيدباك.
   المدير بيشوف الفريق النهارده، ويبعت «عاجل» (الموظف يسيب اللي في إيده ويبدأ) أو «تذكير»، وكل خميس تقرير مختصر:
   اتنفّذ إيه، والحضور قصاد وقت المهام، والالتزام بالجرد، والاستلام في العاجل. البيانات والكروت: assets/tasks/sw-data.js */
(window.CERP_EXT=window.CERP_EXT||[]).push(()=>{
if(window.CERP_PAGE!=="tcSweep"||!window.SWD)return;
const {X}=window.CXH;
const W=window.SWD,{TASKS,BY,ST,STC,PR,TY,ME,TEAM,OPT,OBY,esc,nm,fn,flags,ent,amList,amLeft,today,pmList,pmLeft,hrs}=W;
const db=()=>W.db;
const NEW=`<span class="tag a hm-new">جديد</span>`;
const num=n=>`<span class="num">${n}</span>`;
const days=n=>n===1?"يوم":n===2?"يومين":n+(n>10?" يوم":" أيام");
const av=(k,c="")=>`<span class="sw-av ${c}" style="--h:${[...k].reduce((a,c)=>a+c.charCodeAt(0),0)%360}">${esc(nm(k)[0])}</span>`;
const CAP=8;

/* ---------- الحالة ---------- */
const q0=new URLSearchParams(location.search);
let tab=q0.get("t")||"am",cur=null,sub=null,hist=[],open1=q0.get("p")||"karim";
const listOf=ph=>ph==="am"?amLeft(ME):pmLeft(ME);
const sugOf=(ph,t)=>{const f=(flags(t)[0]||[])[0];return ph==="am"?(f==="done"?"done":f==="dup"?"drop":f==="late"||f==="client"?"today":""):""};

/* ---------- الكارت اللي بتجرده ---------- */
const card=(ph,t)=>{const fl=flags(t),sg=sugOf(ph,t),pr=PR[t.pr],am=ent(ME,"am",t.id),O=OPT[ph];
 return `<div class="card sw-card"><div class="sw-ch"><div class="sw-tags"><span class="sw-ty ${t.ty}">${t.id}</span><span class="tag ${STC[t.st]}">${ST[t.st]}</span><span class="tag ${pr[0]}">${pr[1]}</span><small>${TY[t.ty]} · ≈ ${t.est} س</small></div><a class="btn btn-ghost sm" href="tcTask.html">${X("external-link")}افتح المهمة</a></div>
 <h2>${esc(t.t)}</h2>
 <p class="sw-meta">${X("building-2")}${esc(t.c)} · طلبها ${esc(nm(t.by))}${t.rv?" · المراجِع "+esc(nm(t.rv)):""}</p>
 <div class="sw-facts"><span>${X("calendar-plus")}مفتوحة من ${days(t.open)}</span><span class="${t.idle>=14?"a":""}">${X("activity")}آخر حركة: ${esc(t.last)}${t.idle?" · من "+days(t.idle):" · النهارده"}</span>${t.ck?`<span class="${W.ckDone(t)?"g":""}">${X("list-checks")}التحقق ${num(t.ck)}</span>`:""}${t.late?`<span class="r">${X("calendar-x")}متأخرة ${days(t.late)}</span>`:""}${ph==="pm"&&am?`<span class="b">${X("sun")}اتحطت النهارده ${esc(db().day[ME].am.at)}</span>`:""}</div>
 ${fl.length&&ph==="am"?`<div class="sw-why">${X("sparkles")}<div><b>خد بالك</b>${fl.map(f=>`<p>${X(f[1])}${esc(f[2])}</p>`).join("")}</div></div>`:""}
 <div class="sw-btns c${O.length}">${O.map((o,i)=>`<button type="button" class="sw-b ${o[3]} ${sg===o[0]?"sug":""} ${sub===o[0]?"on":""}" data-sw="d|${o[0]}">${X(o[1])}<span>${o[2]}<small>${o[4]?"بسطر: "+o[4].split("؟")[0]+"؟":o[0]==="today"?"تدخل خطة النهارده":o[0]==="tom"?"تظهر بكرة أول اليوم":"تظهر الأحد"}</small></span><kbd>${i+1}</kbd></button>`).join("")}</div>
 ${sub?`<div class="sw-sub"><label>${X(OBY(ph)[sub][1])}${OBY(ph)[sub][4]} <small>إجباري: ده الفيدباك اللي بيتكتب في المهمة ويوصل لمديرك</small></label><div class="sw-in"><input data-sw-note placeholder="${sub==="done"?"مثلاً: الشرط كان غلط في الفلتر، اتصلح واتجرب على نسخة العميل":"اكتب سطر"}" aria-label="${OBY(ph)[sub][4]}"><button type="button" class="btn btn-primary" data-sw="ok">${X("check")}تمام <kbd>Enter</kbd></button><button type="button" class="btn btn-ghost" data-sw="cx">إلغاء <kbd>Esc</kbd></button></div>${sub==="done"&&W.after(t,"done")==="internal_test"?`<p class="sw-note">${X("info")}ليها مراجِع ولسه ماتختبرتش، فهتروح «اختبار داخلي» عند ${esc(fn(t.rv))} مش هتتقفل.</p>`:""}</div>`:""}
 <div class="sw-nav"><button type="button" class="btn btn-ghost sm" data-sw="skip">تخطّي <kbd>S</kbd></button>${hist.length?`<button type="button" class="btn btn-ghost sm" data-sw="undo">${X("undo-2")}تراجع <kbd>Z</kbd></button>`:""}<span>${num(listOf(ph).length)} فاضلين</span></div></div>`};

/* ---------- العمود الجانبي ---------- */
const K=(ph,k)=>(ph==="am"?amList(ME):pmList(ME)).filter(t=>{const e=ent(ME,ph,t.id);return e&&e.k===k});
const planSide=()=>{const td=today(ME),h=hrs(td);
 return `<aside class="sw-side"><div class="card sw-prog"><div class="sw-ph"><b>معاك النهارده</b><small>${num(td.length)} مهام</small></div><div class="sw-cap ${h>CAP?"over":""}"><b class="num">≈ ${h} س</b><small>من ${CAP} ساعات حضور</small></div><div class="sw-bar ${h>CAP?"r":""}"><i style="width:${Math.min(100,h/CAP*100)}%"></i></div><small class="sw-cs">${h>CAP?"أكتر من يومك. انقل حاجة لبكرة.":h?"فاضل ≈ "+(CAP-h)+" س لعاجل أو مهمة صغيرة.":"لسه ماحطيتش حاجة النهارده."}</small>
  ${td.map(t=>`<div class="sw-oi"><span><b class="num">${t.id}</b> ${esc(t.t)}</span><small class="num">${t.est}س</small></div>`).join("")}</div>
 <div class="card sw-prog"><div class="sw-tl c4">${[["tom","بكرة","n"],["week","الأسبوع ده","n"],["done","اتحلّت","g"],["drop","مش مطلوبة","n"]].map(x=>`<span class="${x[2]}"><b class="num">${K("am",x[0]).length}</b>${x[1]}</span>`).join("")}</div></div></aside>`};
const pmSide=()=>{const L=pmList(ME),e=t=>ent(ME,"pm",t.id),dn=L.filter(e);
 return `<aside class="sw-side"><div class="card sw-prog"><div class="sw-ph"><b>اتجرد ${num(dn.length)} من ${num(L.length)}</b><small>آخر اليوم</small></div><div class="sw-bar"><i style="width:${L.length?dn.length/L.length*100:0}%"></i></div>
  <div class="sw-tl c4">${OPT.pm.map(o=>`<span class="${o[3]}"><b class="num">${K("pm",o[0]).length}</b>${o[2]}</span>`).join("")}</div></div>
 <div class="card sw-rep"><div class="sw-ph"><b>${X("notebook-pen")}تقرير اليوم</b><small>بيتكتب لوحده</small></div>${dn.length?dn.map(t=>{const x=e(t),o=OBY("pm")[x.k];return `<p><b class="num">${t.id}</b> ${o[2]}: ${esc(x.txt)}</p>`}).join(""):`<p class="mut">لسه فاضي. كل رد بيتضاف هنا بالسطر اللي كتبته.</p>`}
  <a class="btn btn-ghost sm" href="tcClose.html">${X("moon")}بعدها: وزّع وقتك وقفّل يومك</a></div></aside>`};

/* ---------- أول اليوم / آخر اليوم ---------- */
const doneV=ph=>{const td=today(ME);
 if(ph==="am")return `<div class="card sw-done">${X("sun")}<h2>خطة النهارده جاهزة</h2><p>${num(td.length)} مهام · ≈ ${num(hrs(td))} ساعات. ${ME===W.MGR?"ظاهرة لفريقك في «الفريق النهارده».":"وصلت لمديرك."}</p><div class="sw-dn"><button type="button" class="btn btn-primary" data-sw="tab|pm">${X("moon")}روح لآخر اليوم</button></div></div>`;
 const L=pmList(ME);if(!L.length)return `<div class="card sw-done">${X("sun")}<h2>لسه مفيش خطة النهارده</h2><p>آخر اليوم بيجرد اللي اتحط «النهارده» أول اليوم.</p><div class="sw-dn"><button type="button" class="btn btn-primary" data-sw="tab|am">${X("sun")}اعمل جرد أول اليوم</button></div></div>`;
 return `<div class="card sw-done">${X("moon")}<h2>خلصت جرد آخر اليوم</h2><p>التقرير اتبعت${ME===W.MGR?"":" لمديرك"}، واللي فاضل هيظهر بكرة أول اليوم.</p><div class="sw-dn"><a class="btn btn-primary" href="tcClose.html">${X("moon")}وزّع وقتك وقفّل يومك</a></div></div>`};
const vPh=ph=>{const L=listOf(ph);if(!L.some(t=>t.id===cur)){cur=L[0]?L[0].id:null;sub=null}const t=cur&&BY[cur],A=db().auto,d=W.dayOf(ME)[ph];
 return `<div class="sw-intro ${ph}">${X(ph==="am"?"sun":"moon")}<div><b>${ph==="am"?"أول اليوم: معاك إيه النهارده؟":"آخر اليوم: اتعمل إيه وفاضل إيه؟"}</b><small>${ph==="am"?"كل مهمة مفتوحة: النهارده، بكرة، الأسبوع ده، أو خلصت ومش محتاجة. بيوصلك "+A.am+" في الدردشة كمان.":"كل مهمة كانت النهارده (والعاجل): اتحلّت بالحل، أو فاضل إيه، أو ليه مالحقتش، أو مستني إيه. بيوصلك "+A.pm+"."}</small></div>${d&&d.at?`<span class="tag g">${X("check")}بدأته ${esc(d.at)}</span>`:""}</div>
 <div class="sw-lay"><div>${t?card(ph,t):doneV(ph)}</div>${ph==="am"?planSide():pmSide()}</div>`};

/* ---------- الفريق النهارده ---------- */
const amSt=p=>{const d=W.dayOf(p).am,L=amList(p),l=amLeft(p).length;if(!d||!d.at)return `<span class="sw-st r">${X("alarm-clock-off")}لسه</span>`;return `<span class="sw-st ${l?"a":"g"}">${X(l?"loader":"check")}${esc(d.at)}${l?` · فاضل ${l}`:""}</span><small>${today(p).length} النهارده · ≈ ${hrs(today(p))}س</small>`};
const pmSt=p=>{const d=W.dayOf(p).pm,L=pmList(p);if(!d||!d.at)return `<span class="sw-st n">${X("clock")}لسه</span>`;const c=k=>L.filter(t=>{const e=ent(p,"pm",t.id);return e&&e.k===k}).length;return `<span class="sw-st ${pmLeft(p).length?"a":"g"}">${X("check")}${esc(d.at)}</span><small>اتحلّت ${c("done")} · فاضل ${c("part")+c("miss")}${c("block")?" · اتعطلت "+c("block"):""}</small>`};
const urSt=p=>{const u=W.urgFor(p).slice(-1)[0];if(!u)return `<small class="mut">—</small>`;return u.st==="wait"?`<span class="sw-st r">${X("siren")}${u.task} · مستني يستلم</span>`:u.st==="start"?`<span class="sw-st g">${X("play")}${u.task} · استلم بعد ${W.mins(u.at,u.ack)} د</span>`:`<span class="sw-st a">${X("x-circle")}${u.task} · مش قادر</span>`};
const det=p=>{const L=amList(p).filter(t=>ent(p,"am",t.id)||ent(p,"pm",t.id)).concat(pmList(p).filter(t=>t.who!==p));
 return `<div class="sw-det">${L.length?L.map(t=>{const a=ent(p,"am",t.id),z=ent(p,"pm",t.id),oa=a&&OBY("am")[a.k],oz=z&&OBY("pm")[z.k];return `<div class="sw-wr"><div><span class="sw-ty ${t.ty}">${t.id}</span><b>${esc(t.t)}</b>${a&&a.txt?`<small>${X(oa[1])}${esc(a.txt)}</small>`:""}${z&&z.txt?`<small class="nt">${X(oz[1])}${esc(z.txt)}</small>`:""}</div><div class="sw-wa">${oa?`<span class="sw-st ${oa[3]}">${X("sun")}${oa[2]}</span>`:""}${oz?`<span class="sw-st ${oz[3]}">${X("moon")}${oz[2]}</span>`:a&&a.k==="today"?`<span class="sw-st n">${X("moon")}لسه</span>`:""}<button type="button" class="btn btn-ghost sm" data-sw="urg|${p}|${t.id}" title="عاجل">${X("siren")}</button></div></div>`}).join(""):`<p class="mut">لسه ماعملش جرد النهارده.</p>`}</div>`};
const vTeam=()=>{const am=TEAM.filter(p=>(W.dayOf(p[0]).am||{}).at).length,pm=TEAM.filter(p=>(W.dayOf(p[0]).pm||{}).at).length,uw=db().urg.filter(u=>u.st==="wait").length,lu=db().urg.slice(-1)[0];
 return `<div class="sw-kpi"><div><small>عملوا جرد أول اليوم</small><b class="num">${am}/${TEAM.length}</b></div><div><small>عملوا جرد آخر اليوم</small><b class="num">${pm}/${TEAM.length}</b></div><div><small>مهام النهارده</small><b class="num">${TEAM.reduce((n,p)=>n+today(p[0]).length,0)}</b></div><div class="${uw?"r":""}"><small>عاجل مستني استلام</small><b class="num">${uw}</b></div>
 <div class="sw-ka"><button type="button" class="btn btn-primary" data-sw="urg">${X("siren")}عاجل</button><button type="button" class="btn btn-ghost" data-sw="rem">${X("bell-plus")}تذكير</button></div></div>
 <div class="sw-lay w"><div class="card flush sw-team">${TEAM.map(p=>`<div class="sw-tr ${open1===p[0]?"on":""}"><button type="button" class="sw-trh" data-sw="open|${p[0]}" aria-expanded="${open1===p[0]}">${av(p[0],"sm")}<span class="n"><b>${p[0]===ME?"أنا":esc(p[1])}</b><small>${esc(p[2])}</small></span><span class="c"><small>${X("sun")}أول اليوم</small>${amSt(p[0])}</span><span class="c"><small>${X("moon")}آخر اليوم</small>${pmSt(p[0])}</span><span class="c"><small>${X("siren")}عاجل</small>${urSt(p[0])}</span>${X(open1===p[0]?"chevron-up":"chevron-down")}</button>${open1===p[0]?det(p[0])+`<div class="sw-tra">${p[0]!==ME?`<button type="button" class="btn btn-ghost sm" data-sw="urg|${p[0]}">${X("siren")}عاجل لـ ${esc(fn(p[0]))}</button><button type="button" class="btn btn-ghost sm" data-sw="rem|${p[0]}">${X("bell-plus")}تذكير</button><a class="btn btn-ghost sm" href="staffChat.html?program=tasks${p[0]==="mona"?"&c=d-ahmed":""}">${X("message-circle")}المباشر</a>`:""}</div>`:""}</div>`).join("")}</div>
 <aside class="sw-side"><div class="sw-pv"><div class="sw-pvh"><b>كده بيوصل في الدردشة</b><small>جرّب ترد كأنك منى: الرد بيرجع هنا على طول.</small></div>${lu?W.urgCard(lu,"prev"):""}${W.card("mona","am","prev")}</div></aside></div>`};

/* ---------- التقرير الأسبوعي ---------- */
/* [اتقفل، فاضل، متأخر، حضور، على المهام، أول اليوم من 5، آخر اليوم من 5، عاجل، أبرز الحلول] */
const WK={ahmed:[6,6,2,"41:20","33:05",5,4,"—",["UPD-1051 حذف الإرسالية: الحالات التلاتة اتعملت واتجربت","OPS-0015 توقيع ماك: الشهادة اتعملت والتوثيق نجح"]],
 mona:[4,8,3,"38:40","35:10",5,5,"1 · استلمت بعد 3 د",["BUG-0089 رسائل الانتظار: بقت تفضل «مستنية» لما التطبيق يقف","UPD-1096 ملاحظات المراجعة: التسعة اتصلحوا"]],
 karim:[5,4,1,"40:00","36:30",5,4,"—",["BUG-0067 التسوية: شرط إعادة الفتح اتصلح","BUG-0079 التصنيف: الحقل اتضاف للحفظ"]],
 yousef:[3,4,3,"39:15","27:40",4,2,"—",["UPD-1080 الإعدادات المحاسبية: اتختبرت كلها"]],
 sara:[7,4,0,"36:00","22:30",2,1,"—",["BUG-0080 تكرار التكلفة: العميل أكد إنها اتحلت","UPD-1079 خريطة الموقع: اترفعت"]],
 omar:[2,4,2,"33:10","26:00",5,3,"1 · استلم بعد 3 د",["UPD-0910 اتلغت: اتعملت ضمن مراجعة الشهر اللي فات"]]};
const hm=s=>{const[h,m]=s.split(":");return +h*60+ +m};
const vWk=()=>{const A=db().auto,T=Object.values(WK).reduce((a,r)=>[a[0]+r[0],a[1]+r[1],a[2]+r[2],a[3]+hm(r[3]),a[4]+hm(r[4])],[0,0,0,0,0]);
 return `<div class="sw-intro wk">${X("calendar-check")}<div><b>تقرير الأسبوع: الأحد 29 نوفمبر – الخميس 3 ديسمبر</b><small>بيتبعت كل ${esc(A.wk)} ${esc(A.wkt)} في الدردشة: كل موظف تقريره، ومدير الفريق الكل. مختصر: اتنفّذ إيه، والحضور قصاد وقت المهام، والالتزام بالجرد.</small></div></div>
 <div class="sw-kpi"><div><small>اتقفل</small><b class="num">${T[0]}</b></div><div><small>فاضل</small><b class="num">${T[1]}</b></div><div class="${T[2]?"a":""}"><small>متأخر</small><b class="num">${T[2]}</b></div><div><small>وقت المهام من الحضور</small><b class="num">${Math.round(T[4]/T[3]*100)}%</b></div></div>
 <div class="card flush"><div class="tw fit"><table class="sw-tbl wk"><thead><tr><th>الموظف</th><th>اتقفل</th><th>فاضل</th><th>متأخر</th><th>الحضور ← على المهام</th><th>الجرد اليومي</th><th>العاجل</th><th>ملاحظة</th></tr></thead><tbody>${TEAM.map(p=>{const r=WK[p[0]],pc=Math.round(hm(r[4])/hm(r[3])*100),note=pc<75?"وقت المهام "+pc+"% من الحضور":r[6]<3?"جرد آخر اليوم ناقص "+(5-r[6])+" أيام":r[2]>=3?r[2]+" مهام متأخرة":"";
  return `<tr><td><div class="sw-pn">${av(p[0],"xs")}<b>${esc(p[1])}</b></div><details><summary>اتقفل إيه</summary>${r[8].map(s=>`<p>${esc(s)}</p>`).join("")}</details></td><td class="num g">${r[0]}</td><td class="num">${r[1]}</td><td class="num ${r[2]?"a":""}">${r[2]}</td><td><div class="sw-hr"><span class="num">${r[3]} ← ${r[4]}</span><div class="sw-bar sm ${pc<75?"a":""}"><i style="width:${pc}%"></i></div><small class="num">${pc}%</small></div></td><td><span class="sw-st ${r[5]<5?"a":"g"}">${X("sun")}${r[5]}/5</span> <span class="sw-st ${r[6]<4?"a":"g"}">${X("moon")}${r[6]}/5</span></td><td><small>${esc(r[7])}</small></td><td>${note?`<span class="sw-st a">${X("alert-triangle")}${esc(note)}</span>`:`<small class="mut">—</small>`}</td></tr>`}).join("")}</tbody></table></div></div>
 <p class="sw-foot">${X("info")}الحضور من البصمة أو البرنامج، ووقت المهام من المؤقت و«قفّل يومك». الحلول من سطور «اتحلّت» في جرد آخر اليوم.</p>`};

/* ---------- السجل ---------- */
const KL=(ph,k)=>ph==="urg"?(k==="sent"?["r","عاجل اتبعت"]:k==="start"?["g","عاجل: بدأ"]:["a","عاجل: مش قادر"]):ph==="rem"?["b","تذكير"]:(()=>{const o=OBY(ph)[k];return [o[3],(ph==="am"?"أول اليوم: ":"آخر اليوم: ")+o[2]]})();
const vL=()=>{const L=db().log;return L.length?`<div class="card flush"><div class="tw fit"><table class="sw-tbl"><thead><tr><th>الوقت</th><th>المهمة</th><th>إيه</th><th>مين</th><th>الفيدباك</th></tr></thead><tbody>${L.map(l=>{const t=BY[l.id],k=KL(l.ph,l.k);return `<tr><td class="num">${esc(l.at)}</td><td><span class="sw-ty ${t.ty}">${t.id}</span> ${esc(t.t)}</td><td><span class="tag ${k[0]}">${k[1]}</span></td><td>${esc(nm(l.by))}</td><td>${esc(l.txt)||"—"}</td></tr>`}).join("")}</tbody></table></div></div>
 <p class="sw-foot">${X("info")}كل سطر بيتكتب كمان في سجل المهمة، والحل بيتكتب تعليق فيها باسم اللي حلّها. مفيش حاجة بتتمسح.</p>`:`<div class="card sw-done">${X("history")}<h2>لسه مفيش حاجة النهارده</h2><p>ردود الجرد والعاجل والتذكير بتتسجل هنا.</p></div>`};

/* ---------- نوافذ: عاجل · تذكير · المواعيد ---------- */
const optsT=p=>amList(p).map(t=>`<option value="${t.id}">${t.id} · ${esc(t.t)}</option>`).join("");
const pplSel=(p,name)=>`<select data-swm="${name}">${TEAM.filter(x=>x[0]!==ME).map(x=>`<option value="${x[0]}" ${x[0]===p?"selected":""}>${esc(x[1])}</option>`).join("")}</select>`;
const modal=(k,p,tid)=>{p=p||"mona";const body=k==="urg"?`<p class="ms">الموظف بيسيب اللي في إيده: التنبيه بيعدّي «لا تزعجني» على البرنامج والموبايل، و«ببدأ دلوقتي» بيوقّف مؤقته ويشغّله على المهمة دي. لو مش قادر لازم يقول ليه.</p>`:k==="rem"?`<p class="ms">رسالة في الدردشة على المهمة في الوقت اللي تختاره. من غير ما يسيب اللي في إيده.</p>`:"";
 if(k==="auto"){const a=db().auto;return `<div class="drawer-ov" data-sw-m><aside class="drawer sw-dr"><div class="modal-h"><div><h3>مواعيد الجرد والتقرير</h3><p class="ms">كليك بيبعت الكروت في الدردشة لكل واحد في وقتها.</p></div><button class="icon-btn" data-sw="mx" aria-label="إغلاق">${X("x")}</button></div><div class="sw-db">
  <div class="sw-g"><label>جرد أول اليوم<select data-sw-a="am">${["08:30","09:00","10:00"].map(v=>`<option ${a.am===v?"selected":""}>${v}</option>`).join("")}</select></label><label>جرد آخر اليوم<select data-sw-a="pm">${["16:30","17:30","قبل الانصراف بنص ساعة"].map(v=>`<option ${a.pm===v?"selected":""}>${v}</option>`).join("")}</select></label></div>
  <div class="sw-g"><label>لو أول اليوم مااتعملش، بلّغ المدير بعد<select data-sw-a="late">${[15,30,60].map(v=>`<option value="${v}" ${a.late===v?"selected":""}>${v} دقيقة</option>`).join("")}</select></label><label>التقرير الأسبوعي<select data-sw-a="wk">${["الخميس","الأحد"].map(v=>`<option ${a.wk===v?"selected":""}>${v}</option>`).join("")}</select></label></div>
  <p class="sw-hint">${X("info")}أول اليوم بيبدأ مع تسجيل الحضور لو جه قبل الميعاد. وآخر اليوم بيظهر كمان لما يدوس «انصراف»، وماينفعش ينصرف من غير ما يرد على مهام النهارده (إلا لو الإعداد مقفول).</p></div>
  <div class="sw-mf"><button type="button" class="btn btn-primary" data-sw="asave">${X("save")}احفظ</button><button type="button" class="btn btn-ghost" data-sw="mx">إلغاء</button></div></aside></div>`}
 return `<div class="drawer-ov" data-sw-m><aside class="drawer sw-dr"><div class="modal-h"><div><h3>${k==="urg"?"عاجل: يسيب اللي في إيده":"تذكير على مهمة"}</h3>${body}</div><button class="icon-btn" data-sw="mx" aria-label="إغلاق">${X("x")}</button></div><div class="sw-db">
 <label>لمين${pplSel(p,"p")}</label><label>المهمة<select data-swm="t">${optsT(p)}</select></label>
 ${k==="rem"?`<label>إمتى<select data-swm="w">${["بعد ساعة","الساعة 14:00","مع جرد آخر اليوم","بكرة 9:00"].map(v=>`<option>${v}</option>`).join("")}</select></label>`:""}
 <label>${k==="urg"?"ليه عاجلة؟ (بيظهر له)":"رسالة (اختياري)"}<input data-swm="n" placeholder="${k==="urg"?"مثلاً: العميل واقف ومحتاجينها قبل الضهر":"مثلاً: العميل مستني ردك"}" ${k==="urg"?"required":""}></label></div>
 <div class="sw-mf"><button type="button" class="btn ${k==="urg"?"btn-danger sw-red":"btn-primary"}" data-sw="${k}go">${X(k==="urg"?"siren":"bell-plus")}${k==="urg"?"ابعت عاجل":"ابعت التذكير"}</button><button type="button" class="btn btn-ghost" data-sw="mx">إلغاء</button></div></aside></div>`};

/* ---------- الصفحة ---------- */
const page=()=>{const a=db().auto,uw=db().urg.filter(u=>u.st==="wait").length;
 return `<div class="page-head"><div><a class="back" href="tcMy.html" style="margin:0 0 8px">${X("arrow-right")}<span>يومي</span></a><h1>جرد المهام ${NEW}</h1><p>كل يوم مرتين: أول اليوم تحدد معاك إيه، وآخر اليوم تقول اتعمل إيه وفاضل إيه. وكل رد معاه سطر: الحل، أو اللي فاضل، أو السبب.</p></div>
 <div class="actions"><button type="button" class="btn btn-ghost" data-sw="auto">${X("calendar-clock")}${esc(a.am)} · ${esc(a.pm)} · التقرير ${esc(a.wk)}</button><button type="button" class="btn btn-ghost" data-sw="reset" title="يرجّع بيانات النموذج زي الأول">${X("rotate-ccw")}من الأول</button></div></div>
 <div class="sw-tabs" role="tablist">${[["am","sun","أول اليوم",amLeft(ME).length],["pm","moon","آخر اليوم",pmLeft(ME).length],["team","users","الفريق النهارده",uw,uw?"r":""],["wk","calendar-check","التقرير الأسبوعي"],["l","history","السجل",db().log.length]].map(x=>`<button type="button" role="tab" aria-selected="${tab===x[0]}" class="${tab===x[0]?"on":""}" data-sw="tab|${x[0]}">${X(x[1])}${x[2]}${x[3]!=null?` <em class="num ${x[4]||""}">${x[3]}</em>`:""}</button>`).join("")}</div>
 <div class="sw-body">${tab==="am"||tab==="pm"?vPh(tab):{team:vTeam,wk:vWk,l:vL}[tab]()}</div>`};
const host=()=>document.querySelector("#app .page");
const ico=()=>{if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}})};
const re=()=>{const h=host();if(!h)return;h.innerHTML=page();ico()};
W.onChange=re;

/* ---------- الأفعال ---------- */
const toast=(t,u)=>{document.querySelectorAll(".sw-toast").forEach(e=>e.remove());document.body.insertAdjacentHTML("beforeend",`<div class="sw-toast" role="status"><span>${t}</span>${u?`<button type="button" data-sw="undo">تراجع <kbd>Z</kbd></button>`:""}</div>`);clearTimeout(toast.t);toast.t=setTimeout(()=>document.querySelectorAll(".sw-toast").forEach(e=>e.remove()),5000)};
const snap=()=>hist.push(JSON.stringify(db()));
const restore=j=>{const o=JSON.parse(j);Object.keys(db()).forEach(k=>delete db()[k]);Object.assign(db(),o);W.save()};
const decide=(k,txt)=>{const t=BY[cur];if(!t)return;snap();W.set(ME,tab,t.id,k,txt);const o=OBY(tab)[k];sub=null;cur=null;
 toast(`<b>${t.id}</b> ${o[2]}${k==="done"?(W.after(t,"done")==="closed"?"، واتقفلت":"، وراحت للمراجعة عند "+esc(fn(t.rv))):k==="drop"?"، واتقفلت":k==="block"?"، واتعلّقت":k==="part"||k==="miss"?"، وهتظهر بكرة":""}`,1);re()};
const pickD=k=>{if(!cur)return;if(!OBY(tab)[k][4]){decide(k);return}sub=sub===k?null:k;re();const n=document.querySelector("[data-sw-note]");if(n)n.focus()};
const confirmSub=()=>{const n=document.querySelector("[data-sw-note]"),v=n?n.value.trim():"";if(!v){if(n){n.classList.add("err");n.focus()}return}decide(sub,v)};
const close=()=>document.querySelectorAll("[data-sw-m]").forEach(e=>e.remove());
const openM=(k,p,t)=>{close();document.body.insertAdjacentHTML("beforeend",modal(k,p,t));const m=document.querySelector("[data-sw-m]");if(t){const s=m.querySelector('[data-swm="t"]');if(s)s.value=t}ico()};
const mv=n=>{const m=document.querySelector("[data-sw-m]"),e=m&&m.querySelector(`[data-swm="${n}"]`);return e?e.value.trim():""};

if(!window.__SW){window.__SW=1;
 document.addEventListener("click",e=>{if(window.CERP_PAGE!=="tcSweep")return;const b=e.target.closest&&e.target.closest("[data-sw]");if(!b)return;e.preventDefault();const[k,v,v2]=b.dataset.sw.split("|");
  if(k==="tab"){tab=v;cur=null;sub=null;re();return}
  if(k==="d"){pickD(v);return}if(k==="ok"){confirmSub();return}if(k==="cx"){sub=null;re();return}
  if(k==="skip"){const L=listOf(tab),i=L.findIndex(t=>t.id===cur);if(L.length>1){cur=L[(i+1)%L.length].id;sub=null;re()}return}
  if(k==="undo"){const h=hist.pop();if(h){restore(h);cur=null;sub=null;re();toast("رجعت زي ما كانت")}return}
  if(k==="open"){open1=open1===v?"":v;re();return}
  if(k==="urg"||k==="rem"){openM(k,v,v2);return}
  if(k==="urggo"){const p=mv("p"),t=mv("t"),n=mv("n");if(!n){const i=document.querySelector('[data-swm="n"]');i.classList.add("err");i.focus();return}snap();W.urgSend(t,p,n);close();open1=p;tab="team";re();toast(`عاجل اتبعت لـ ${esc(fn(p))} على <b>${t}</b>${p==="mona"?` · <a href="staffChat.html?program=tasks&c=d-ahmed">شوفه عندها</a>`:""}`);return}
  if(k==="remgo"){const p=mv("p"),t=mv("t");snap();W.remSend(t,p,mv("w"),mv("n"));close();re();toast(`التذكير هيوصل لـ ${esc(fn(p))} ${esc(mv("w")||"")}`);return}
  if(k==="auto"){openM("auto");return}
  if(k==="asave"){const a=db().auto,m=document.querySelector("[data-sw-m]");m.querySelectorAll("[data-sw-a]").forEach(x=>{const f=x.dataset.swA;a[f]=f==="late"?+x.value:x.value});W.save();close();re();toast("اتحفظت المواعيد");return}
  if(k==="mx"){close();return}
  if(k==="reset"){W.reset();hist=[];cur=null;sub=null;re();toast("رجعت بيانات النموذج زي الأول")}});
 document.addEventListener("change",e=>{if(window.CERP_PAGE!=="tcSweep"||!e.target.matches('[data-swm="p"]'))return;const s=document.querySelector('[data-swm="t"]');if(s)s.innerHTML=optsT(e.target.value)});
 document.addEventListener("click",e=>{if(window.CERP_PAGE==="tcSweep"&&e.target.matches&&e.target.matches("[data-sw-m]"))close()});
 document.addEventListener("keydown",e=>{if(window.CERP_PAGE!=="tcSweep")return;const t=e.target;
  if(t.matches&&t.matches("[data-sw-note]")){t.classList.remove("err");if(e.key==="Enter"){e.preventDefault();confirmSub()}if(e.key==="Escape"){sub=null;re()}return}
  if(t.matches&&t.matches("[data-swm]"))t.classList.remove("err");
  if(e.key==="Escape"){if(document.querySelector("[data-sw-m]")){close();return}if(sub){sub=null;re()}return}
  if(t.matches&&t.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey||(tab!=="am"&&tab!=="pm")||document.querySelector("[data-sw-m]"))return;
  const O=OPT[tab];if(/^(Digit|Numpad)[1-5]$/.test(e.code)){const i=+e.code.slice(-1)-1;if(O[i]){e.preventDefault();pickD(O[i][0])}return}
  if(e.code==="KeyS"){const s=document.querySelector('[data-sw="skip"]');if(s)s.click();return}
  if(e.code==="KeyZ"){const h=hist.pop();if(h){restore(h);cur=null;sub=null;re();toast("رجعت زي ما كانت")}}});
}
Object.assign(T,{tcSweep:{ar:"جرد المهام",en:"Task sweep"}});screens.tcSweep=page;
});
