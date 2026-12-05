/* ClickERP — مركز المهام ← «جرد المهام» (v2.04) «جديد».
   الترتيب: قائمة جانبية فيها قسمين بالصلاحية، والمهام في الوسط واحدة واحدة.
   · مراجعة مهامي (للجميع): بداية اليوم ونهايته، وكل قرار يغيّر المهمة أو يقول إنها لم تكتمل معاه بيان.
   · مراجعة مهام الفريق (عرض مراجعات الفريق / إدارة مهام الفريق): حالة كل موظف، ومهامه واحدة واحدة بإجراءات الإدارة،
     وطلب تنفيذ فوري، وتذكير، والتقرير الأسبوعي. «العرض كـ» بيبدّل الدور علشان تشوف كل دور بيشوف إيه.
   البيانات والكروت: assets/tasks/sw-data.js */
(window.CERP_EXT=window.CERP_EXT||[]).push(()=>{
if(window.CERP_PAGE!=="tcSweep"||!window.SWD)return;
const {X}=window.CXH;
const W=window.SWD,{BY,ST,STC,PR,TY,TEAM,OPT,OBY,MG,PERM,ROLES,esc,nm,fn,flags,ent,amList,amLeft,today,pmList,pmLeft,hrs}=W;
const db=()=>W.db;
const NEW=`<span class="tag a hm-new">جديد</span>`;
const num=n=>`<span class="num">${n}</span>`;
const days=n=>n===1?"يوم واحد":n===2?"يومان":n+(n>10?" يوماً":" أيام");
const av=(k,c="")=>`<span class="sw-av ${c}" style="--h:${[...k].reduce((a,c)=>a+c.charCodeAt(0),0)%360}">${esc(nm(k)[0])}</span>`;
const CAP=8;

/* ---------- الدور والصلاحيات ---------- */
const q0=new URLSearchParams(location.search);
if(q0.get("as")&&ROLES.some(r=>r[0]===q0.get("as")))db().as=q0.get("as");
const role=()=>ROLES.find(r=>r[0]===db().as)||ROLES[1];
const can=k=>role()[3].includes(k);
const me=()=>db().as==="emp"?"mona":"ahmed";
const team=()=>can("team_view")?TEAM.map(p=>p[0]).filter(k=>k!==me()):[];

/* ---------- الحالة ---------- */
const T0=q0.get("t");
let sec=T0==="team"?"p:"+(q0.get("p")||"karim"):T0==="wk"?"wk":T0==="l"?"log":T0==="pm"?"pm":"am",cur=null,sub=null,hist=[];
const okSec=()=>{if(sec.startsWith("p:")&&!team().includes(sec.slice(2)))sec="am";if(sec==="wk"&&!can("report"))sec="am";if(sec==="log"&&!can("team_view"))sec="am"};
const listOf=ph=>ph==="am"?amLeft(me()):pmLeft(me());
const mgQ=p=>amList(p).filter(t=>!W.mgOf(t.id)).sort((a,b)=>flags(b).length-flags(a).length||b.idle-a.idle);
const urgW=()=>W.urgFor(me()).filter(u=>u.st==="wait");

/* ---------- كارت المهمة (مشترك) ---------- */
const head=(t,extra="")=>{const pr=PR[t.pr];return `<div class="sw-ch"><div class="sw-tags"><span class="sw-ty ${t.ty}">${t.id}</span><span class="tag ${STC[t.st]}">${ST[t.st]}</span><span class="tag ${pr[0]}">${pr[1]}</span><small>${TY[t.ty]} · ≈ ${t.est} س</small></div><a class="btn btn-ghost sm" href="tcTask.html">${X("external-link")}فتح المهمة</a></div>
 <h2>${esc(t.t)}</h2><p class="sw-meta">${X("building-2")}${esc(t.c)} · طلبها ${esc(nm(t.by))}${t.rv?" · المراجِع "+esc(nm(t.rv)):""}</p>
 <div class="sw-facts"><span>${X("calendar-plus")}مفتوحة منذ ${days(t.open)}</span><span class="${t.idle>=14?"a":""}">${X("activity")}آخر حركة ${t.idle?"منذ "+days(t.idle):"اليوم"}</span>${t.ck?`<span class="${W.ckDone(t)?"g":""}">${X("list-checks")}التحقق ${num(t.ck)}</span>`:""}${t.late?`<span class="r">${X("calendar-x")}متأخرة ${days(t.late)}</span>`:""}${extra}</div>`};
const why=t=>{const f=flags(t);return f.length?`<div class="sw-why">${X("info")}<div><b>للانتباه</b>${f.map(x=>`<p>${X(x[1])}${esc(x[2])}</p>`).join("")}</div></div>`:""};
const btns=(O,hint)=>`<div class="sw-btns c${O.length}">${O.map((o,i)=>`<button type="button" class="sw-b ${o[3]} ${sub===o[0]?"on":""}" data-sw="d|${o[0]}">${X(o[1])}<span>${o[2]}<small>${hint(o)}</small></span><kbd>${i+1}</kbd></button>`).join("")}</div>`;
const subBox=(o,inner,note="")=>`<div class="sw-sub"><label>${X(o[1])}${o[4]} <small>مطلوب: يُسجَّل تعليقاً على المهمة وفي تقرير اليوم</small></label><div class="sw-in">${inner}<button type="button" class="btn btn-primary" data-sw="ok">${X("check")}حفظ <kbd>Enter</kbd></button><button type="button" class="btn btn-ghost" data-sw="cx">إلغاء <kbd>Esc</kbd></button></div>${note}</div>`;
const inp=(o,ph)=>`<input data-sw-note placeholder="${ph}" aria-label="${o[4]}">`;
const nav=n=>`<div class="sw-nav"><button type="button" class="btn btn-ghost sm" data-sw="skip">تخطّي <kbd>S</kbd></button>${hist.length?`<button type="button" class="btn btn-ghost sm" data-sw="undo">${X("undo-2")}تراجع <kbd>Z</kbd></button>`:""}<span>المتبقي ${num(n)}</span></div>`;

/* ---------- قايمة مهام المراجعة: اللي اتراجع بقراره وبيانه، واللي فاضل ---------- */
const qRow=(t,o,txt,extra="")=>`<div class="sw-qr ${cur===t.id?"on":""} ${o?"ok":""}"><button type="button" class="sw-qb" data-sw="${o?"edit":"pick"}|${t.id}"><span class="sw-ty ${t.ty}">${t.id}</span><span class="t"><b>${esc(t.t)}</b>${txt?`<small>${esc(txt)}</small>`:""}${extra}</span></button>${o?`<span class="sw-st ${o[3]}">${X(o[1])}${o[2]}</span><button type="button" class="btn btn-ghost sm" data-sw="edit|${t.id}">${X("pencil")}تعديل</button>`:cur===t.id?`<span class="sw-st b">${X("arrow-right")}الحالية</span>`:`<span class="sw-st n">لم تُراجع</span>`}</div>`;
const qList=(title,rows,n,tot)=>`<div class="card flush sw-rl"><div class="sw-qh"><b>${X("list-checks")}${title}</b><small>تمت مراجعة ${num(n+"/"+tot)}</small></div>${rows||`<p class="mut">لا توجد مهام.</p>`}</div>`;
const myList=ph=>{const L=ph==="am"?amList(me()):pmList(me()),ok=L.filter(t=>ent(me(),ph,t.id));
 return qList(ph==="am"?"مهام مراجعة بداية اليوم":"مهام مراجعة نهاية اليوم",[...L.filter(t=>!ent(me(),ph,t.id)),...ok].map(t=>{const e=ent(me(),ph,t.id);return qRow(t,e&&OBY(ph)[e.k],e&&e.txt)}).join(""),ok.length,L.length)};

/* ---------- طريقة العرض: كل المهام (كروت تحت بعض) أو واحدة واحدة ---------- */
const VW=()=>db().view||"all";
const vwSw=()=>`<div class="sw-vw" role="group" aria-label="طريقة العرض"><small>طريقة العرض</small>${[["all","rows-3","كل المهام"],["one","square","واحدة واحدة"]].map(v=>`<button type="button" class="${VW()===v[0]?"on":""}" data-sw="vw|${v[0]}" aria-pressed="${VW()===v[0]}">${X(v[1])}${v[2]}</button>`).join("")}</div>`;
const inner=(o,t,p)=>o[0]==="date"?`<select data-sw-note aria-label="الموعد الجديد">${["غداً","الخميس 10 ديسمبر","الأحد 13 ديسمبر","نهاية الشهر"].map(v=>`<option>${v}</option>`).join("")}</select>`:o[0]==="move"?`<select data-sw-note aria-label="إلى مَن؟">${TEAM.filter(x=>x[0]!==p).map(x=>`<option value="${x[0]}">${esc(x[1])}</option>`).join("")}</select>`:inp(o,o[0]==="done"?"مثال: تم تصحيح شرط الفلتر واختباره على بيانات العميل":o[0]==="block"?"مثال: بانتظار صلاحية الدخول من العميل":o[0]==="close"?"مثال: تم التأكد من الحل مع العميل":o[0]==="cancel"?"مثال: مكررة مع "+(t.dup||"مهمة أخرى")+" / ألغاها العميل":"اكتب البيان");
/* كارت مختصر: المهمة وتنبيهاتها وأزرار القرار في مكانها، واللي اتراجع بيصغر لقراره وبيانه */
const mc=(t,O,dec,txt,extra,fl,p)=>{const o=dec&&O.find(x=>x[0]===dec),os=cur===t.id&&sub&&O.find(x=>x[0]===sub),f=fl?flags(t):[];
 return `<div class="sw-mc ${o?"ok":""} ${cur===t.id&&sub?"on":""}"><div class="sw-mch"><span class="sw-ty ${t.ty}">${t.id}</span><span class="tag ${STC[t.st]}">${ST[t.st]}</span><span class="tag ${PR[t.pr][0]}">${PR[t.pr][1]}</span><small>≈ ${t.est} س</small><span class="sp"></span>${W.qaOf(t.id).some(q=>q.st==="wait")?`<span class="tag a">${X("message-circle-question")}استفسار مفتوح</span>`:""}<button type="button" class="btn btn-ghost sm" data-sw="qa|${t.id}" title="استفسار أو مشاركة">${X("message-circle-question")}</button><button type="button" class="btn btn-ghost sm" data-sw="pv|${t.id}">${X("eye")}معاينة</button></div>
 <b class="sw-mct">${esc(t.t)}</b><small class="sw-mcm">${X("building-2")}${esc(t.c)} · طلبها ${esc(nm(t.by))} · آخر حركة ${t.idle?"منذ "+days(t.idle):"اليوم"}</small>
 ${f.length?`<div class="sw-mcf">${f.map(x=>`<span>${X(x[1])}${esc(x[2])}</span>`).join("")}</div>`:""}${extra||""}
 ${o?`<div class="sw-mcd"><span class="sw-st ${o[3]}">${X(o[1])}${o[2]}</span>${txt?`<span class="tx">${esc(txt)}</span>`:""}<button type="button" class="btn btn-ghost sm" data-sw="edit|${t.id}">${X("pencil")}تعديل</button></div>`
 :O.length?`<div class="sw-mcb">${O.map(x=>`<button type="button" class="${x[3]} ${os&&os[0]===x[0]?"on":""}" data-sw="dd|${t.id}|${x[0]}">${X(x[1])}${x[2]}</button>`).join("")}</div>${os&&os[4]?subBox(os,inner(os,t,p),os[0]==="done"&&isMy()&&W.after(t,"done")==="internal_test"?`<p class="sw-note">${X("info")}للمهمة مراجِع ولم تُختبر بعد، فتُحال إلى «اختبار داخلي» لدى ${esc(nm(t.rv))} بدلاً من الإغلاق.</p>`:""):""}`:""}</div>`};
const allMy=ph=>{const L=ph==="am"?amList(me()):pmList(me()),pend=L.filter(t=>!ent(me(),ph,t.id)),ok=L.filter(t=>ent(me(),ph,t.id));
 return `${pend.length?"":doneMy(ph)}<div class="sw-mcl">${pend.length?`<div class="sw-mcg">لم تُراجع ${num(pend.length)}</div>`:""}${pend.map(t=>mc(t,OPT[ph],"","",ph==="pm"&&ent(me(),"am",t.id)?`<p class="sw-ee">${X("sun")}ضمن خطة اليوم</p>`:"",ph==="am",me())).join("")}
 ${ok.length?`<div class="sw-mcg">تمت مراجعتها ${num(ok.length)}</div>`:""}${ok.map(t=>{const e=ent(me(),ph,t.id);return mc(t,OPT[ph],e.k,e.txt,"",false,me())}).join("")}</div>`};
const allTeam=p=>{const L=TASKS_OF(p).filter(t=>t.st!=="closed"||W.mgOf(t.id)),O=can("team_manage")?MG:[],pend=L.filter(t=>!W.mgOf(t.id)),ok=L.filter(t=>W.mgOf(t.id));
 const ex=t=>`<div class="sw-emp">${empEnt(p,t)}</div>`;
 return `<div class="sw-mcl">${pend.length?`<div class="sw-mcg">${can("team_manage")?"لم تُراجع":"المهام"} ${num(pend.length)}</div>`:`<div class="sw-okl">${X("check-check")}تمت مراجعة مهام ${esc(fn(p))} اليوم.</div>`}${pend.map(t=>mc(t,O,"","",ex(t),true,p)).join("")}
 ${ok.length?`<div class="sw-mcg">تمت مراجعتها ${num(ok.length)}</div>`:""}${ok.map(t=>{const g=W.mgOf(t.id);return mc(t,MG,g.k,g.k==="move"?"إلى "+nm(g.to):g.txt,ex(t),false,p)}).join("")}</div>`};

/* ---------- معاينة المهمة: التفاصيل كاملة + استفسار ومشاركة ---------- */
let qaK="ask";
const pvDr=id=>{const t=BY[id],w=W.owner(t),D=W.det(t),Q=W.qaOf(id),H=db().log.filter(l=>l.id===id&&l.ph!=="ask"&&l.ph!=="share");
 const who=[[w,"المسؤول"],[t.by,"طالب المهمة"],[t.rv,"المراجِع"],[W.MGR,"المدير المباشر"]].filter((x,i,a)=>x[0]&&x[0]!==me()&&a.findIndex(y=>y[0]===x[0])===i);
 const row=(i,k,v)=>`<div><small>${X(i)}${k}</small><b>${v}</b></div>`;
 const sec=(i,h,b,n)=>`<section class="sw-pvs"><h4>${X(i)}${h}${n!=null?` <span class="num">${n}</span>`:""}</h4>${b}</section>`;
 const qaRow=q=>`<div class="sw-qa ${q.st}"><div class="sw-qah">${X(q.kind==="ask"?"message-circle-question":"share-2")}<b>${q.kind==="ask"?"استفسار":"مشاركة"}: ${esc(nm(q.by))} ← ${q.to==="team"?"قناة الفريق":esc(nm(q.to))}</b><small class="num">${esc(q.at)}</small>${q.kind==="ask"?`<span class="tag ${q.st==="ans"?"g":"a"}">${q.st==="ans"?"تم الرد":"بانتظار الرد"}</span>`:`<span class="tag n">أُرسلت</span>`}</div>${q.txt?`<p>${esc(q.txt)}</p>`:""}${q.st==="ans"?`<p class="ans">${X("corner-down-left")}${esc(q.ans)} <small class="num">${esc(q.ansAt)}</small></p>`:""}</div>`;
 const form=`<div class="sw-qf"><div class="sw-vw">${[["ask","message-circle-question","استفسار"],["share","share-2","مشاركة"]].map(v=>`<button type="button" class="${qaK===v[0]?"on":""}" data-sw="qk|${v[0]}|${id}">${X(v[1])}${v[2]}</button>`).join("")}</div>
  ${qaK==="ask"?`<label>إلى<select data-swm="qto">${who.map(x=>`<option value="${x[0]}">${esc(nm(x[0]))} · ${x[1]}</option>`).join("")}</select></label><label>السؤال<textarea data-swm="qtx" rows="3" placeholder="مثال: هل المطلوب يشمل الفروع ولا الفرع الرئيسي بس؟"></textarea></label><p class="sw-note">${X("info")}يوصل كارت في الدردشة المباشرة ويُرد عليه منها، والسؤال والرد يُسجّلان تعليقاً على المهمة.</p>`
  :`<label>إلى<select data-swm="qto">${TEAM.filter(x=>x[0]!==me()).map(x=>`<option value="${x[0]}">${esc(x[1])}</option>`).join("")}<option value="team">قناة الفريق</option></select></label><label>ملاحظة (اختياري)<textarea data-swm="qtx" rows="2" placeholder="مثال: للاطلاع، مشابهة لمشكلة عندك"></textarea></label>`}
  <div class="sw-qfb"><button type="button" class="btn btn-primary" data-sw="qsend|${id}">${X("send")}${qaK==="ask"?"إرسال الاستفسار":"مشاركة"}</button>${qaK==="share"?`<button type="button" class="btn btn-ghost" data-sw="qlink|${id}">${X("link")}نسخ الرابط</button>`:""}</div></div>`;
 return dr("معاينة المهمة",`${t.id} · ${esc(nm(w))}`,`<div class="sw-card sw-pvc">${head(t)}${why(t)}
 <div class="sw-pvg">${row("user","المسؤول",esc(nm(w)))}${row("user-plus","طلبها",esc(nm(t.by)))}${row("user-check","المراجِع",t.rv?esc(nm(t.rv)):"—")}${row("calendar","الموعد",esc(D.due))}${row("timer","الوقت المسجّل",`<span class="num">${D.sp}</span> من ≈ <span class="num">${t.est}</span> س`)}${row("list-checks","قائمة التحقق",D.ckTot?`<span class="num">${D.ckDone}/${D.ckTot}</span>`:"—")}</div>
 ${sec("align-right","الوصف",`<p class="sw-pvd">${esc(D.desc)}</p>`)}
 ${D.ck.length?sec("list-checks","قائمة التحقق",`<ul class="sw-pvk">${D.ck.map(c=>`<li class="${c[1]?"ok":""}">${X(c[1]?"check-square":"square")}${esc(c[0])}</li>`).join("")}</ul>`,`${D.ckDone}/${D.ckTot}`):""}
 ${sec("messages-square","التعليقات وآخر حركة",D.cm.map(c=>c.by?`<div class="sw-pvc1">${av(c.by)}<div><b>${esc(nm(c.by))} <small>${esc(c.at)}</small></b><p>${esc(c.txt)}</p></div></div>`:`<p class="sw-pvx">${X("activity")}آخر حركة: ${esc(c.txt)} <small>${esc(c.at)}</small></p>`).join(""),D.cm.length)}
 ${D.att.length?sec("paperclip","المرفقات",`<div class="sw-pva">${D.att.map(a=>`<a href="tcTask.html">${X(/png$/.test(a)?"image":/xlsx$/.test(a)?"sheet":"file-text")}${esc(a)}</a>`).join("")}</div>`,D.att.length):""}
 ${sec("sun","مراجعة اليوم",`<div class="sw-emp">${empEnt(w,t)}</div>${H.length?`<ul class="sw-pvh">${H.map(l=>{const k=KL(l.ph,l.k);return `<li><span class="num">${esc(l.at)}</span><span class="tag ${k[0]}">${k[1]}</span>${esc(nm(l.by))}${l.txt?` · ${esc(l.txt)}`:""}</li>`}).join("")}</ul>`:""}`)}
 ${sec("message-circle-question","الاستفسار والمشاركة",`${Q.map(qaRow).join("")}${form}`,Q.length||null)}</div>`,"")};

/* ---------- مراجعة مهامي ---------- */
const myCard=(ph,t)=>{const O=OPT[ph],o=sub&&OBY(ph)[sub],am=ent(me(),"am",t.id);
 return `<div class="card sw-card">${head(t,ph==="pm"&&am?`<span class="b">${X("sun")}ضمن خطة اليوم</span>`:"")}${ph==="am"?why(t):""}
 ${btns(O,o=>o[4]?"مع "+o[4].split(":")[0].split("؟")[0]:o[0]==="today"?"تُضاف إلى خطة اليوم":o[0]==="tom"?"تظهر في مراجعة الغد":"تظهر يوم الأحد")}
 ${o?subBox(o,inp(o,o[0]==="done"?"مثال: تم تصحيح شرط الفلتر واختباره على بيانات العميل":o[0]==="block"?"مثال: بانتظار صلاحية الدخول من العميل":"اكتب البيان"),o[0]==="done"&&W.after(t,"done")==="internal_test"?`<p class="sw-note">${X("info")}للمهمة مراجِع ولم تُختبر بعد، فتُحال إلى «اختبار داخلي» لدى ${esc(nm(t.rv))} بدلاً من الإغلاق.</p>`:""):""}
 ${nav(listOf(ph).length)}</div>`};
const strip=ph=>{const td=today(me()),h=hrs(td),L=ph==="am"?amList(me()):pmList(me()),d=L.filter(t=>ent(me(),ph,t.id)).length;
 return `<div class="sw-strip"><div><small>تمت مراجعة</small><b class="num">${d}/${L.length}</b><div class="sw-bar"><i style="width:${L.length?d/L.length*100:0}%"></i></div></div>
 <div><small>خطة اليوم</small><b class="num">${td.length} مهام · ≈ ${h} س</b><div class="sw-bar ${h>CAP?"r":""}"><i style="width:${Math.min(100,h/CAP*100)}%"></i></div></div>
 <div><small>${h>CAP?"تتجاوز ساعات الحضور":"من "+CAP+" ساعات حضور"}</small><b class="num ${h>CAP?"r":""}">${h>CAP?"+"+(h-CAP)+" س":"متبقٍ "+(CAP-h)+" س"}</b></div></div>`};
const report=()=>{const L=pmList(me());return `<div class="card sw-rep"><div class="sw-ph"><b>${X("notebook-pen")}تقرير اليوم</b><small>يُرسل إلى المدير المباشر تلقائياً</small></div>${L.map(t=>{const e=ent(me(),"pm",t.id),o=e&&OBY("pm")[e.k];return `<p><b class="num">${t.id}</b> ${esc(t.t)}: ${o?`<span class="sw-st ${o[3]}">${o[2]}</span> ${esc(e.txt)}`:`<span class="mut">لم تُراجع</span>`}</p>`}).join("")||`<p class="mut">لا توجد مهام ضمن خطة اليوم.</p>`}</div>`};
const doneMy=ph=>{const td=today(me());
 if(ph==="am")return `<div class="card sw-done">${X("sun")}<h2>اكتملت مراجعة بداية اليوم</h2><p>خطة اليوم: ${num(td.length)} مهام · ≈ ${num(hrs(td))} ساعات. أُرسلت إلى المدير المباشر.</p><div class="sw-dn"><button type="button" class="btn btn-primary" data-sw="go|pm">${X("moon")}مراجعة نهاية اليوم</button></div></div>`;
 if(!pmList(me()).length)return `<div class="card sw-done">${X("sun")}<h2>لا توجد خطة لليوم بعد</h2><p>مراجعة نهاية اليوم تشمل المهام المحددة «ضمن خطة اليوم» وطلبات التنفيذ الفوري.</p><div class="sw-dn"><button type="button" class="btn btn-primary" data-sw="go|am">${X("sun")}مراجعة بداية اليوم</button></div></div>`;
 return `<div class="card sw-done">${X("moon")}<h2>اكتملت مراجعة نهاية اليوم</h2><p>أُرسل تقرير اليوم، ويظهر المتبقي في مراجعة الغد.</p><div class="sw-dn"><a class="btn btn-primary" href="tcClose.html">${X("log-out")}توزيع الوقت وتسجيل الانصراف</a></div></div>`};
const vMy=ph=>{const L=listOf(ph);if(VW()==="one"&&!L.some(t=>t.id===cur)){cur=L[0]?L[0].id:null;sub=null}const t=cur&&BY[cur],A=db().auto,d=W.dayOf(me())[ph];
 return `<div class="sw-mh"><div><h2>${ph==="am"?"مراجعة بداية اليوم":"مراجعة نهاية اليوم"}</h2><p>${ph==="am"?"جميع المهام المفتوحة المسندة إليك. حدّد لكل مهمة موعد تنفيذها، أو أنها منجزة أو غير مطلوبة مع البيان. تصلك الساعة "+A.am+" في الدردشة أيضاً.":"مهام خطة اليوم وطلبات التنفيذ الفوري. حدّد ما تم في كل مهمة مع البيان. تصلك الساعة "+A.pm+"."}</p></div>${d&&d.at?`<span class="tag g">${X("check")}بدأت ${esc(d.at)}</span>`:""}</div>
 ${strip(ph)}${vwSw()}${VW()==="all"?allMy(ph):(t?myCard(ph,t):doneMy(ph))+myList(ph)}${ph==="pm"?report():""}`};

/* ---------- مراجعة مهام الفريق: موظف ---------- */
const amSt=p=>{const d=W.dayOf(p).am,l=amLeft(p).length;return !d||!d.at?["r","لم تبدأ"]:l?["a",d.at+" · متبقٍ "+l]:["g",d.at]};
const pmSt=p=>{const d=W.dayOf(p).pm;return !d||!d.at?["n","—"]:pmLeft(p).length?["a",d.at]:["g",d.at]};
const empEnt=(p,t)=>{const a=ent(p,"am",t.id),z=ent(p,"pm",t.id),oa=a&&OBY("am")[a.k],oz=z&&OBY("pm")[z.k];
 return `${oa?`<p class="sw-ee">${X("sun")}<span class="sw-st ${oa[3]}">${oa[2]}</span>${a.txt?esc(a.txt):""}</p>`:`<p class="sw-ee mut">${X("sun")}لم يراجعها الموظف اليوم</p>`}${oz?`<p class="sw-ee">${X("moon")}<span class="sw-st ${oz[3]}">${oz[2]}</span>${z.txt?esc(z.txt):""}</p>`:""}`};
const TASKS_OF=p=>W.TASKS.filter(t=>t.who===p||W.owner(t)===p);
const mgCard=(p,t)=>{const o=sub&&MG.find(x=>x[0]===sub);
 const inner=!o?"":o[0]==="date"?`<select data-sw-note aria-label="الموعد الجديد">${["غداً","الخميس 10 ديسمبر","الأحد 13 ديسمبر","نهاية الشهر"].map(v=>`<option>${v}</option>`).join("")}</select>`:o[0]==="move"?`<select data-sw-note aria-label="إلى مَن؟">${TEAM.filter(x=>x[0]!==p).map(x=>`<option value="${x[0]}">${esc(x[1])}</option>`).join("")}</select>`:inp(o,o[0]==="close"?"مثال: تم التأكد من الحل مع العميل":"مثال: مكررة مع "+(t.dup||"مهمة أخرى")+" / ألغاها العميل");
 return `<div class="card sw-card">${head(t)}<div class="sw-emp"><b>${X("user")}مراجعة ${esc(nm(p))} اليوم</b>${empEnt(p,t)}</div>${why(t)}
 ${can("team_manage")?btns(MG,o=>o[0]==="keep"?"الانتقال للمهمة التالية":o[0]==="close"?"مع بيان الإغلاق":o[0]==="cancel"?"مع سبب الإلغاء":o[0]==="date"?"اختيار موعد جديد":"لموظف آخر"):""}
 ${o&&o[0]!=="keep"?subBox(o,inner):""}
 <div class="sw-nav">${can("urgent")?`<button type="button" class="btn btn-ghost sm" data-sw="urg|${p}|${t.id}">${X("siren")}طلب تنفيذ فوري</button>`:""}${can("remind")?`<button type="button" class="btn btn-ghost sm" data-sw="rem|${p}|${t.id}">${X("bell-plus")}تذكير</button>`:""}<button type="button" class="btn btn-ghost sm" data-sw="skip">تخطّي <kbd>S</kbd></button>${hist.length?`<button type="button" class="btn btn-ghost sm" data-sw="undo">${X("undo-2")}تراجع</button>`:""}<span>المتبقي ${num(mgQ(p).length)}</span></div></div>`};
const empList=p=>{const L=TASKS_OF(p);return `<div class="card flush sw-det">${L.map(t=>{const g=W.mgOf(t.id),go=g&&MG.find(x=>x[0]===g.k);return `<div class="sw-wr"><div><span class="sw-ty ${t.ty}">${t.id}</span><b>${esc(t.t)}</b>${empEnt(p,t)}</div><div class="sw-wa">${go?`<span class="sw-st ${go[3]}">${X(go[1])}${go[2]}${g.k==="move"?": "+esc(nm(g.to)):g.txt?": "+esc(g.txt):""}</span>`:""}</div></div>`}).join("")||`<p class="mut">لا توجد مهام.</p>`}</div>`};
const vEmp=p=>{const Q=can("team_manage")?mgQ(p):[];if(VW()==="one"&&!Q.some(t=>t.id===cur)){cur=Q[0]?Q[0].id:null;sub=null}const a=amSt(p),z=pmSt(p),td=today(p),u=W.urgFor(p).slice(-1)[0];
 return `<div class="sw-mh">${av(p)}<div><h2>${esc(nm(p))}</h2><p>${esc(W.role(p))} · ${amList(p).length} مهام مفتوحة · خطة اليوم ${td.length} مهام ≈ ${hrs(td)} س</p></div>
 <div class="sw-ma">${can("urgent")?`<button type="button" class="btn btn-danger sw-red" data-sw="urg|${p}">${X("siren")}طلب تنفيذ فوري</button>`:""}${can("remind")?`<button type="button" class="btn btn-ghost" data-sw="rem|${p}">${X("bell-plus")}تذكير</button>`:""}<a class="btn btn-ghost" href="staffChat.html?program=tasks">${X("message-circle")}المحادثة</a></div></div>
 <div class="sw-strip"><div><small>${X("sun")}بداية اليوم</small><b class="sw-st ${a[0]}">${esc(a[1])}</b></div><div><small>${X("moon")}نهاية اليوم</small><b class="sw-st ${z[0]}">${esc(z[1])}</b></div><div><small>${X("siren")}آخر طلب تنفيذ فوري</small><b class="sw-st ${u?u.st==="wait"?"r":u.st==="start"?"g":"a":"n"}">${u?u.task+" · "+(u.st==="wait"?"بانتظار الاستلام":u.st==="start"?"بدأ بعد "+W.mins(u.at,u.ack)+" د":"تعذّر البدء"):"—"}</b></div></div>
 ${!can("team_manage")?`<p class="sw-note">${X("lock")}للعرض فقط. الإجراءات تتطلب صلاحية «إدارة مهام الفريق».</p>`:""}
 ${vwSw()}${VW()==="all"?allTeam(p):`${cur?mgCard(p,BY[cur]):can("team_manage")?`<div class="sw-okl">${X("check-check")}تمت مراجعة مهام ${esc(fn(p))} اليوم.</div>`:""}${can("team_manage")?teamList(p):empList(p)}`}`};
const teamList=p=>{const L=TASKS_OF(p).filter(t=>t.st!=="closed"),ok=L.filter(t=>W.mgOf(t.id));
 return qList("مهام "+esc(nm(p)),[...L.filter(t=>!W.mgOf(t.id)),...ok].map(t=>{const g=W.mgOf(t.id),o=g&&MG.find(x=>x[0]===g.k),a=ent(p,"am",t.id),oa=a&&OBY("am")[a.k];return qRow(t,o,g?(g.k==="move"?"إلى "+nm(g.to):g.txt):"",oa?`<small class="e">${X("user")}${esc(fn(p))}: ${oa[2]}${a.txt?" — "+esc(a.txt):""}</small>`:"")}).join(""),ok.length,L.length)};

/* ---------- التقرير الأسبوعي ---------- */
/* [أُغلق، متبقٍ، متأخر، حضور، على المهام، بداية اليوم من 5، نهاية اليوم من 5، التنفيذ الفوري، أبرز ما أُنجز] */
const WK={ahmed:[6,6,2,"41:20","33:05",5,4,"—",["UPD-1051 حذف الإرسالية: نُفّذت الحالات الثلاث واختُبرت","OPS-0015 توقيع ماك: اكتمل التوقيع والتوثيق"]],
 mona:[4,8,3,"38:40","35:10",5,5,"1 · استلام بعد 3 د",["BUG-0089 رسائل الانتظار: أصبحت تبقى «بانتظار» عند توقف التطبيق","UPD-1096 ملاحظات المراجعة: صُحّحت الملاحظات التسع"]],
 karim:[5,4,1,"40:00","36:30",5,4,"—",["BUG-0067 التسوية: صُحّح شرط إعادة الفتح","BUG-0079 التصنيف: أُضيف الحقل إلى الحفظ"]],
 yousef:[3,4,3,"39:15","27:40",4,2,"—",["UPD-1080 الإعدادات المحاسبية: اكتمل الاختبار"]],
 sara:[7,4,0,"36:00","22:30",2,1,"—",["BUG-0080 تكرار التكلفة: أكد العميل الحل","UPD-1079 خريطة الموقع: نُشرت"]],
 omar:[2,4,2,"33:10","26:00",5,3,"1 · استلام بعد 3 د",["UPD-0910 أُلغيت: نُفّذت ضمن مراجعة الشهر الماضي"]]};
const hm=s=>{const[h,m]=s.split(":");return +h*60+ +m};
const vWk=()=>{const A=db().auto,P=[me(),...team()],T=P.map(k=>WK[k]).reduce((a,r)=>[a[0]+r[0],a[1]+r[1],a[2]+r[2],a[3]+hm(r[3]),a[4]+hm(r[4])],[0,0,0,0,0]);
 return `<div class="sw-mh"><div><h2>التقرير الأسبوعي</h2><p>من الأحد 29 نوفمبر إلى الخميس 3 ديسمبر. يُرسل كل ${esc(A.wk)} الساعة ${esc(A.wkt)}: لكل موظف تقريره، ولصاحب الصلاحية تقرير فريقه.</p></div></div>
 <div class="sw-kpi"><div><small>أُغلق</small><b class="num">${T[0]}</b></div><div><small>متبقٍ</small><b class="num">${T[1]}</b></div><div class="${T[2]?"a":""}"><small>متأخر</small><b class="num">${T[2]}</b></div><div><small>وقت المهام من الحضور</small><b class="num">${Math.round(T[4]/T[3]*100)}%</b></div></div>
 <div class="card flush"><div class="tw fit"><table class="sw-tbl wk"><thead><tr><th>الموظف</th><th>أُغلق</th><th>متبقٍ</th><th>متأخر</th><th>الحضور ← وقت المهام</th><th>الالتزام بالمراجعة</th><th>التنفيذ الفوري</th><th>ملاحظة</th></tr></thead><tbody>${P.map(k=>{const r=WK[k],pc=Math.round(hm(r[4])/hm(r[3])*100),note=pc<75?"وقت المهام "+pc+"% من الحضور":r[6]<3?"مراجعة نهاية اليوم ناقصة "+(5-r[6])+" أيام":r[2]>=3?r[2]+" مهام متأخرة":"";
  return `<tr><td><div class="sw-pn">${av(k,"xs")}<b>${esc(nm(k))}</b></div><details><summary>أبرز ما أُنجز</summary>${r[8].map(s=>`<p>${esc(s)}</p>`).join("")}</details></td><td class="num g">${r[0]}</td><td class="num">${r[1]}</td><td class="num ${r[2]?"a":""}">${r[2]}</td><td><div class="sw-hr"><span class="num">${r[3]} ← ${r[4]}</span><div class="sw-bar sm ${pc<75?"a":""}"><i style="width:${pc}%"></i></div><small class="num">${pc}%</small></div></td><td><span class="sw-st ${r[5]<5?"a":"g"}">${X("sun")}${r[5]}/5</span> <span class="sw-st ${r[6]<4?"a":"g"}">${X("moon")}${r[6]}/5</span></td><td><small>${esc(r[7])}</small></td><td>${note?`<span class="sw-st a">${X("alert-triangle")}${esc(note)}</span>`:`<small class="mut">—</small>`}</td></tr>`}).join("")}</tbody></table></div></div>
 <p class="sw-foot">${X("info")}الحضور من البصمة أو البرنامج، ووقت المهام من المؤقت. أبرز ما أُنجز من بيانات «منجزة» في مراجعة نهاية اليوم.</p>`};

/* ---------- السجل ---------- */
const KL=(ph,k)=>ph==="ask"?(k==="ans"?["g","رد على استفسار"]:["b","استفسار"]):ph==="share"?["n","مشاركة"]:ph==="urg"?(k==="sent"?["r","طلب تنفيذ فوري"]:k==="start"?["g","بدء التنفيذ"]:["a","تعذّر البدء"]):ph==="rem"?["b","تذكير"]:ph==="mg"?(()=>{const o=MG.find(x=>x[0]===k);return [o[3],"الإدارة: "+o[2]]})():(()=>{const o=OBY(ph)[k];return [o[3],(ph==="am"?"بداية اليوم: ":"نهاية اليوم: ")+o[2]]})();
const vL=()=>{const L=db().log;return `<div class="sw-mh"><div><h2>السجل</h2><p>كل قرار يُسجَّل أيضاً في سجل المهمة، والبيان يُكتب تعليقاً فيها باسم صاحبه. لا يُحذف شيء.</p></div></div>${L.length?`<div class="card flush"><div class="tw fit"><table class="sw-tbl"><thead><tr><th>الوقت</th><th>المهمة</th><th>الإجراء</th><th>بواسطة</th><th>البيان</th></tr></thead><tbody>${L.map(l=>{const t=BY[l.id],k=KL(l.ph,l.k);return `<tr><td class="num">${esc(l.at)}</td><td><span class="sw-ty ${t.ty}">${t.id}</span> ${esc(t.t)}</td><td><span class="tag ${k[0]}">${k[1]}</span></td><td>${esc(nm(l.by))}</td><td>${esc(l.txt)||"—"}</td></tr>`}).join("")}</tbody></table></div></div>`:`<div class="card sw-done">${X("history")}<h2>لا توجد إجراءات اليوم</h2><p>تُسجَّل هنا المراجعات وإجراءات الإدارة وطلبات التنفيذ الفوري والتذكيرات.</p></div>`}`};

/* ---------- القائمة الجانبية ---------- */
const ni=(k,ic,t,s,cls="")=>`<button type="button" class="sw-ni ${sec===k?"on":""}" data-sw="go|${k}">${ic}<span><b>${t}</b>${s?`<small class="${cls}">${s}</small>`:""}</span></button>`;
const side=()=>{const d=W.dayOf(me()),aL=amLeft(me()).length,pL=pmLeft(me()).length,uw=urgW(),amOk=d.am&&d.am.at&&!aL,pmOk=d.pm&&d.pm.at&&!pL;
 return `<nav class="sw-nv card" aria-label="أقسام الجرد">
 ${uw.map(u=>`<button type="button" class="sw-ni urg ${sec==="u"?"on":""}" data-sw="go|u">${X("siren")}<span><b>طلب تنفيذ فوري</b><small>${u.task} · من ${esc(nm(u.by))}</small></span></button>`).join("")}
 <div class="sw-nh">${X("user")}مراجعة مهامي</div>
 ${ni("am",X("sun"),"بداية اليوم",amOk?"اكتملت "+d.am.at:"متبقٍ "+aL,amOk?"g":"r")}
 ${ni("pm",X("moon"),"نهاية اليوم",pmOk?"اكتملت "+d.pm.at:pmList(me()).length?"متبقٍ "+pL:"بعد مراجعة البداية",pmOk?"g":"")}
 ${can("team_view")?`<div class="sw-nh">${X("users")}مراجعة مهام الفريق<small>${esc(role()[2])}</small></div>
 ${team().map(p=>{const a=amSt(p),z=pmSt(p),w=W.urgFor(p).some(u=>u.st==="wait"),n=can("team_manage")?mgQ(p).length:0;return `<button type="button" class="sw-ni ${sec==="p:"+p?"on":""}" data-sw="go|p:${p}">${av(p,"xs")}<span><b>${esc(nm(p))}</b><small><i class="sw-dot ${a[0]}"></i>بداية ${esc(a[1])} · <i class="sw-dot ${z[0]}"></i>نهاية ${esc(z[1])}</small></span>${w?`<em class="r" title="طلب تنفيذ فوري بانتظار الاستلام">${X("siren")}</em>`:""}${n?`<em class="num">${n}</em>`:""}</button>`}).join("")}
 ${can("report")?ni("wk",X("calendar-check"),"التقرير الأسبوعي",esc(db().auto.wk)+" "+esc(db().auto.wkt)):""}${ni("log",X("history"),"السجل",db().log.length?db().log.length+" إجراء":"")}`:""}
 </nav>`};

/* ---------- نوافذ ---------- */
const optsT=p=>amList(p).map(t=>`<option value="${t.id}">${t.id} · ${esc(t.t)}</option>`).join("");
const pplSel=p=>`<select data-swm="p">${team().map(k=>`<option value="${k}" ${k===p?"selected":""}>${esc(nm(k))}</option>`).join("")}</select>`;
const dr=(h,p,b,f)=>`<div class="drawer-ov" data-sw-m><aside class="drawer sw-dr"><div class="modal-h"><div><h3>${h}</h3>${p?`<p class="ms">${p}</p>`:""}</div><button class="icon-btn" data-sw="mx" aria-label="إغلاق">${X("x")}</button></div><div class="sw-db">${b}</div>${f?`<div class="sw-mf">${f}<button type="button" class="btn btn-ghost" data-sw="mx">إلغاء</button></div>`:""}</aside></div>`;
const modal=(k,p,tid)=>{p=p||team()[0];
 if(k==="pv")return pvDr(tid);
 if(k==="perm")return dr("صلاحيات جرد المهام","تُمنح من «الصلاحيات والأدوار». النطاق يحدد الموظفين الذين يظهرون في «مراجعة مهام الفريق».",
  `<div class="tw fit"><table class="sw-tbl sw-perm"><thead><tr><th>الصلاحية</th>${ROLES.map(r=>`<th class="${r[0]===db().as?"on":""}">${r[1]}</th>`).join("")}</tr></thead><tbody>${PERM.map(x=>`<tr><td><b>${x[1]}</b><small>${x[2]}</small></td>${ROLES.map(r=>`<td class="${r[0]===db().as?"on":""}">${r[3].includes(x[0])?X("check"):`<span class="mut">—</span>`}</td>`).join("")}</tr>`).join("")}<tr><td><b>النطاق</b></td>${ROLES.map(r=>`<td class="${r[0]===db().as?"on":""}"><small>${r[2]}</small></td>`).join("")}</tr></tbody></table></div>
  <p class="sw-hint">${X("info")}الرد على كارت المراجعة في الدردشة لصاحبه فقط، ويظهر لغيره للعرض. إجراءات الإدارة تُسجَّل باسم من نفّذها.</p>`,"");
 if(k==="auto"){const a=db().auto;return dr("مواعيد المراجعة","تُرسل الكروت في الدردشة لكل موظف في موعدها.",
  `<div class="sw-g"><label>مراجعة بداية اليوم<select data-sw-a="am">${["08:30","09:00","10:00"].map(v=>`<option ${a.am===v?"selected":""}>${v}</option>`).join("")}</select></label><label>مراجعة نهاية اليوم<select data-sw-a="pm">${["16:30","17:30","قبل الانصراف بنصف ساعة"].map(v=>`<option ${a.pm===v?"selected":""}>${v}</option>`).join("")}</select></label></div>
  <div class="sw-g"><label>إبلاغ المدير إذا لم تكتمل مراجعة البداية بعد<select data-sw-a="late">${[15,30,60].map(v=>`<option value="${v}" ${a.late===v?"selected":""}>${v} دقيقة</option>`).join("")}</select></label><label>التقرير الأسبوعي<select data-sw-a="wk">${["الخميس","الأحد"].map(v=>`<option ${a.wk===v?"selected":""}>${v}</option>`).join("")}</select></label></div>
  <label class="sw-ck"><input type="checkbox" data-sw-a="req" ${a.req?"checked":""}> إلزام مراجعة نهاية اليوم قبل تسجيل الانصراف</label>`,`<button type="button" class="btn btn-primary" data-sw="asave">${X("save")}حفظ</button>`)}
 const U=k==="urg";
 return dr(U?"طلب تنفيذ فوري":"تذكير على مهمة",U?"يظهر للموظف فوق أي شاشة ويتجاوز وضع «عدم الإزعاج». «بدء التنفيذ» يوقف مؤقته الحالي ويبدأه على المهمة، و«تعذّر البدء» يتطلب سبباً يصلك فوراً.":"رسالة في الدردشة على المهمة في الوقت المحدد، دون إيقاف عمله الحالي.",
  `<label>الموظف${pplSel(p)}</label><label>المهمة<select data-swm="t">${optsT(p)}</select></label>${U?"":`<label>الموعد<select data-swm="w">${["بعد ساعة","الساعة 14:00","مع مراجعة نهاية اليوم","غداً 09:00"].map(v=>`<option>${v}</option>`).join("")}</select></label>`}
  <label>${U?"سبب الاستعجال (يظهر للموظف)":"الرسالة (اختياري)"}<input data-swm="n" placeholder="${U?"مثال: العميل متوقف عن العمل":"مثال: العميل بانتظار الرد"}"></label>`,
  `<button type="button" class="btn ${U?"btn-danger sw-red":"btn-primary"}" data-sw="${k}go">${X(U?"siren":"bell-plus")}${U?"إرسال الطلب":"إرسال التذكير"}</button>`)};

/* ---------- الصفحة ---------- */
const page=()=>{okSec();const a=db().auto;
 const main=sec==="am"||sec==="pm"?vMy(sec):sec.startsWith("p:")?vEmp(sec.slice(2)):sec==="wk"?vWk():sec==="log"?vL():`<div class="sw-mh"><div><h2>طلب تنفيذ فوري</h2><p>مطلوب البدء فيه الآن، أو بيان سبب التعذّر.</p></div></div>${urgW().map(u=>W.urgCard(u)).join("")||`<div class="card sw-done">${X("check")}<h2>لا توجد طلبات معلّقة</h2></div>`}`;
 return `<div class="page-head"><div><a class="back" href="tcMy.html" style="margin:0 0 8px">${X("arrow-right")}<span>يومي</span></a><h1>جرد المهام ${NEW}</h1><p>مراجعة يومية للمهام في بداية اليوم ونهايته مع بيان لكل قرار، ومراجعة مهام الفريق لأصحاب الصلاحية.</p></div>
 <div class="actions"><div class="sw-as" role="group" aria-label="العرض كـ"><small>العرض كـ</small>${[["emp","موظف"],["lead","قائد فريق"],["admin","مدير النظام"]].map(r=>`<button type="button" class="${db().as===r[0]?"on":""}" data-sw="as|${r[0]}">${r[1]}</button>`).join("")}</div>
 <button type="button" class="btn btn-ghost" data-sw="perm">${X("shield-check")}الصلاحيات</button>${can("settings")?`<button type="button" class="btn btn-ghost" data-sw="auto">${X("calendar-clock")}${esc(a.am)} · ${esc(a.pm)}</button>`:""}<button type="button" class="btn btn-ghost" data-sw="reset" title="إعادة بيانات النموذج" aria-label="إعادة بيانات النموذج">${X("rotate-ccw")}</button></div></div>
 <div class="sw-lay2">${side()}<div class="sw-main">${main}</div></div>`};
const host=()=>document.querySelector("#app .page");
const ico=()=>{if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}})};
const re=()=>{const h=host();if(!h)return;h.innerHTML=page();ico()};
W.onChange=re;

/* ---------- الأفعال ---------- */
const toast=(t,u)=>{document.querySelectorAll(".sw-toast").forEach(e=>e.remove());document.body.insertAdjacentHTML("beforeend",`<div class="sw-toast" role="status"><span>${t}</span>${u?`<button type="button" data-sw="undo">تراجع <kbd>Z</kbd></button>`:""}</div>`);clearTimeout(toast.t);toast.t=setTimeout(()=>document.querySelectorAll(".sw-toast").forEach(e=>e.remove()),5000)};
const snap=()=>hist.push(JSON.stringify(db()));
const restore=j=>{const o=JSON.parse(j);Object.keys(db()).forEach(k=>delete db()[k]);Object.assign(db(),o);W.save()};
const isMy=()=>sec==="am"||sec==="pm";
const opts=()=>isMy()?OPT[sec]:sec.startsWith("p:")&&can("team_manage")?MG:null;
const decide=(k,txt)=>{const t=BY[cur];if(!t)return;snap();sub=null;cur=null;
 if(isMy()){W.set(me(),sec,t.id,k,txt);const o=OBY(sec)[k];toast(`<b>${t.id}</b> ${o[2]}${k==="done"?(W.after(t,"done")==="closed"?" · أُغلقت":" · أُحيلت للمراجعة لدى "+esc(nm(t.rv))):k==="drop"?" · أُغلقت":k==="block"?" · عُلّقت":k==="part"||k==="miss"?" · تُرحّل للغد":""}`,1)}
 else{const o=MG.find(x=>x[0]===k);W.mgSet(t.id,k,k==="move"?"":txt,k==="move"?txt:"",me());toast(`<b>${t.id}</b> ${o[2]}${k==="move"?" إلى "+esc(nm(txt)):k==="date"?": "+esc(txt):""}`,1)}re()};
const pickD=k=>{if(!cur)return;const O=opts(),o=O&&O.find(x=>x[0]===k);if(!o)return;if(!o[4]){if(k==="keep"){snap();W.mgSet(cur,"keep","","",me());cur=null;re();return}decide(k);return}sub=sub===k?null:k;re();const n=document.querySelector("[data-sw-note]");if(n)n.focus()};
const confirmSub=()=>{const n=document.querySelector("[data-sw-note]"),v=n?n.value.trim():"";if(!v){if(n){n.classList.add("err");n.focus()}return}decide(sub,v)};
const close=()=>document.querySelectorAll("[data-sw-m]").forEach(e=>e.remove());
const openM=(k,p,t)=>{close();document.body.insertAdjacentHTML("beforeend",modal(k,p,t));const m=document.querySelector("[data-sw-m]");if(t){const s=m.querySelector('[data-swm="t"]');if(s)s.value=t}ico()};
const mv=n=>{const m=document.querySelector("[data-sw-m]"),e=m&&m.querySelector(`[data-swm="${n}"]`);return e?e.value.trim():""};
const skip=()=>{const L=isMy()?listOf(sec):mgQ(sec.slice(2)),i=L.findIndex(t=>t.id===cur);if(L.length>1){cur=L[(i+1)%L.length].id;sub=null;re()}};
const undo=()=>{const h=hist.pop();if(h){restore(h);cur=null;sub=null;re();toast("تم التراجع")}};

if(!window.__SW){window.__SW=1;
 document.addEventListener("click",e=>{if(window.CERP_PAGE!=="tcSweep")return;const b=e.target.closest&&e.target.closest("[data-sw]");if(!b)return;e.preventDefault();const[k,v,v2]=b.dataset.sw.split("|");
  if(k==="go"){sec=v;cur=null;sub=null;re();return}
  if(k==="as"){db().as=v;W.save();cur=null;sub=null;hist=[];okSec();re();toast("العرض كـ «"+ROLES.find(r=>r[0]===v)[1]+"»"+(v==="emp"?" (منى عادل)":" (أحمد سمير)"));return}
  if(k==="d"){pickD(v);return}if(k==="ok"){confirmSub();return}if(k==="cx"){sub=null;re();return}
  if(k==="pick"){cur=v;sub=null;re();return}
  if(k==="vw"){db().view=v;W.save();cur=null;sub=null;re();return}
  if(k==="dd"){if(cur!==v)sub=null;cur=v;pickD(v2);return}
  if(k==="pv"){qaK="ask";openM("pv",null,v);return}
  if(k==="qa"){qaK="ask";openM("pv",null,v);setTimeout(()=>{const x=document.querySelector('[data-swm="qtx"]');if(x){x.scrollIntoView({block:"center"});x.focus()}},0);return}
  if(k==="qk"){qaK=v;const sc=document.querySelector(".sw-dr .sw-db"),y=sc?sc.scrollTop:0;openM("pv",null,v2);const s2=document.querySelector(".sw-dr .sw-db");if(s2)s2.scrollTop=y;return}
  if(k==="qlink"){try{navigator.clipboard.writeText(location.origin+location.pathname.replace(/[^/]*$/,"")+"tcTask.html?id="+v)}catch(_){}toast(`نُسخ رابط <b>${v}</b>`);return}
  if(k==="qsend"){const to=document.querySelector('[data-swm="qto"]').value,x=document.querySelector('[data-swm="qtx"]'),txt=x.value.trim();if(qaK==="ask"&&!txt){x.classList.add("err");x.focus();return}
   W.qaSend(v,qaK,to,txt,me());const sc=document.querySelector(".sw-dr .sw-db"),y=sc?sc.scrollHeight:0;openM("pv",null,v);const s2=document.querySelector(".sw-dr .sw-db");if(s2)s2.scrollTop=y;
   toast(qaK==="ask"?`أُرسل الاستفسار إلى <b>${esc(nm(to))}</b> في الدردشة`:`شوركت <b>${v}</b> مع ${to==="team"?"قناة الفريق":"<b>"+esc(nm(to))+"</b>"}`);re();return}
  if(k==="edit"){snap();if(isMy())W.unset(me(),sec,v);else W.mgUnset(v);cur=v;sub=null;re();toast(`<b>${v}</b> رجعت للمراجعة: اختر القرار من جديد`,1);return}
  if(k==="skip"){skip();return}if(k==="undo"){undo();return}
  if(k==="urg"||k==="rem"){openM(k,v,v2);return}
  if(k==="perm"||k==="auto"){openM(k);return}
  if(k==="urggo"){const p=mv("p"),t=mv("t"),n=mv("n");if(!n){const i=document.querySelector('[data-swm="n"]');i.classList.add("err");i.focus();return}snap();W.urgSend(t,p,n,me());close();sec="p:"+p;re();toast(`أُرسل طلب التنفيذ الفوري إلى ${esc(nm(p))}: <b>${t}</b>${p==="mona"?` · <a href="staffChat.html?program=tasks&c=d-ahmed">عرضه في الدردشة</a>`:""}`);return}
  if(k==="remgo"){const p=mv("p"),t=mv("t");snap();W.remSend(t,p,mv("w"),mv("n"),me());close();re();toast(`يصل التذكير إلى ${esc(nm(p))} ${esc(mv("w")||"")}`);return}
  if(k==="asave"){const a=db().auto,m=document.querySelector("[data-sw-m]");m.querySelectorAll("[data-sw-a]").forEach(x=>{const f=x.dataset.swA;a[f]=f==="late"?+x.value:f==="req"?(x.checked?1:0):x.value});W.save();close();re();toast("حُفظت المواعيد");return}
  if(k==="mx"){close();return}
  if(k==="reset"){W.reset();hist=[];cur=null;sub=null;sec="am";re();toast("أُعيدت بيانات النموذج")}});
 document.addEventListener("change",e=>{if(window.CERP_PAGE!=="tcSweep"||!e.target.matches('[data-swm="p"]'))return;const s=document.querySelector('[data-swm="t"]');if(s)s.innerHTML=optsT(e.target.value)});
 document.addEventListener("click",e=>{if(window.CERP_PAGE==="tcSweep"&&e.target.matches&&e.target.matches("[data-sw-m]"))close()});
 document.addEventListener("keydown",e=>{if(window.CERP_PAGE!=="tcSweep")return;const t=e.target;
  if(t.matches&&t.matches("[data-sw-note]")){t.classList.remove("err");if(e.key==="Enter"){e.preventDefault();confirmSub()}if(e.key==="Escape"){sub=null;re()}return}
  if(t.matches&&t.matches("[data-swm]"))t.classList.remove("err");
  if(e.key==="Escape"){if(document.querySelector("[data-sw-m]")){close();return}if(sub){sub=null;re()}return}
  const O=opts();if(!O||t.matches&&t.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey||document.querySelector("[data-sw-m]"))return;
  if(/^(Digit|Numpad)[1-5]$/.test(e.code)){const i=+e.code.slice(-1)-1;if(O[i]){e.preventDefault();pickD(O[i][0])}return}
  if(e.code==="KeyS"){skip();return}if(e.code==="KeyZ")undo()});
}
Object.assign(T,{tcSweep:{ar:"جرد المهام",en:"Task sweep"}});screens.tcSweep=page;
});
