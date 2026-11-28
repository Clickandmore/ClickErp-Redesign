/* ClickERP — العمليات ← الاستقدام ← متابعة العقود (v1.86).
   الفكرة: «عقود الاستقدام» مترتبة بالمرحلة، والشاشة دي مترتبة بـ«مين محتاج مني حركة النهارده».
   من كود ClickERP:
   - مراحل العقد ContractStatusEnum: pending_maid_selection → new → msaned → tafwed → taffez → tazker → arrival.
   - «متأخر وصول» = AutomationSettings::delayedArrivalDays() = 45 يوم من تاريخ العقد (contract_infos.contract_date)
     وفلتر delayed_arrival في ReportExportService. الإعداد delayed_arrival_days مالوش شاشة في الكود.
   - خطوات كل مرحلة حسب الجنسية: recruitment_contract_stage_steps (stage, nationality_id, sort_order, is_required,
     notify_sms/notify_email/whatsapp) وإتمامها recruitment_contract_step_completions (completed_at, completed_by_id, notes).
   - التزام المكتب بمدة الوصول: arrival_duration_commitment_rate.
   «جديد» (مش في الكود): حد أيام لكل مرحلة، «الكرة عند مين»، سجل متابعة على العقد بموعد المتابعة الجاية،
   ومنع النقل للمرحلة الجاية قبل الخطوات الإلزامية. */
(window.CERP_EXT=window.CERP_EXT||[]).push(()=>{
const {X,HEAD,B,PAGER}=window.CXH;
const S={};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NEW=`<span class="tag a hm-new">جديد</span>`;
const ME="علي ناصر";

/* ---------- المراحل (المسموح بالأيام = نفس أرقام لوحة المعلومات) ---------- */
const STG=[
 ["pending_maid_selection","بانتظار اختيار العاملة","user-search",5],
 ["new","جديد","file-plus",7],
 ["msaned","مساند","shield",10],
 ["tafwed","تفويض","stamp",7],
 ["taffez","تفييز","credit-card",14],
 ["tazker","تذكرة","plane",10],
 ["arrival","وصول","plane-landing",2]];
const CFG={late:45,near:7,lim:Object.fromEntries(STG.map(s=>[s[0],s[3]]))};
const sIdx=k=>STG.findIndex(s=>s[0]===k);
const sLbl=k=>(STG.find(s=>s[0]===k)||[,k])[1];
const EN={pending_maid_selection:"worker selection",new:"new contract",msaned:"Musaned",tafwed:"delegation",taffez:"visa stamping",tazker:"ticketing",arrival:"arrival"};

/* ---------- خطوات كل مرحلة (recruitment_contract_stage_steps) ---------- */
/* [الاسم، إلزامي، تبليغ العميل: sms|wa|"" ، جنسيات معينة] */
const STEPS={
 pending_maid_selection:[["اختيار العاملة من السير الذاتية",1,""],["تأكيد العميل على العاملة",1,"sms"]],
 new:[["توقيع العقد من العميل",1,""],["سداد الدفعة الأولى",1,""],["رفع صورة هوية العميل",0,""]],
 msaned:[["إنشاء الطلب في مساند",1,""],["سداد العميل في مساند",1,"sms"],["ربط العقد بالمكتب الخارجي",1,""]],
 tafwed:[["إصدار التفويض من إنجاز",1,""],["إرسال التفويض للمكتب الخارجي",1,"wa"]],
 taffez:[["استلام الجواز من المكتب",1,""],["الكشف الطبي",1,""],["اعتماد OWWA / DMW",1,"",["الفلبين"]],["شهادة حسن السيرة",1,"",["كينيا","أوغندا"]],["ختم التأشيرة في السفارة",1,"sms"]],
 tazker:[["استلام حجز التذكرة من المكتب",1,""],["إبلاغ العميل بموعد الرحلة",1,"wa"],["تأكيد صعود الطائرة",1,""]],
 arrival:[["الاستقبال في المطار",1,""],["تسليم العاملة للعميل أو الإيواء",1,"sms"],["توقيع نموذج التسليم",1,""]]};
const stepsOf=c=>(STEPS[c.st]||[]).filter(x=>!x[3]||x[3].includes(c.nat));

/* ---------- المكاتب ---------- */
const OFF={
 "PLATINUM BROTHERS":["الفلبين",62],"Supreme Link Ltd":["كينيا",71],"Manila Prime Agency":["الفلبين",88],
 "Jakarta Care Agency":["إندونيسيا",84],"Colombo Bridge Agency":["سريلانكا",93],"Kampala Star Agency":["أوغندا",79]};
const MAIDS={"الفلبين":["ماريتس دي لا كروز","جوي آن ريس","ميلاني سانتوس","ماريسول تان","روزالي باوتيستا","جيسيكا راموس","آنا ليزا كروز","كريستين مندوزا","لوردس فيلانويفا","ريجين أكينو","شيرلي غارسيا","إيفلين توريس"],
 "كينيا":["ميرسي أوتينو","فيث وانجيرو","جوي أكينيي","بريندا تشيبت","سيلفيا موثوني"],
 "إندونيسيا":["سري واهيوني","رينا أستوتي","ديوي لستاري","نور حياتي"],
 "سريلانكا":["نيلانثي سيلفا","كوماري بيريرا","تشاندريكا فرناندو","ديبيكا راجاباكسا"],
 "أوغندا":["غريس ناكاتو","بريسكا ناموجو","هاريت أكيلو","جوان نابيرا"]};
const CLIENTS=["منيرة الشهري","فيصل القحطاني","نورة الحربي","عبدالله الدوسري","هيا العنزي","سعود البقمي","وعد الشهراني","سعد العتيبي","ماجد الحربي","العنود المطيري","تركي السبيعي","ريم الغامدي","بندر العمري","لطيفة الزهراني","مشاعل القرني","فهد العتيبي","نوف المالكي","خالد الرشيدي","أمل الدوسري","سلطان الشمري","جواهر العسيري","ناصر البلوي","شركة نجد للمقاولات","مؤسسة البيان التجارية","عبير الحارثي","مها السهلي","يزيد الخالدي","حصة المطيري","منصور الجهني","سارة الفيفي","بدر الحربي","دانة القحطاني","عادل الشهري","غادة العنزي","طلال الزهراني","هند المري","ثامر العتيبي","رنا الدوسري","عمر الغامدي"];
const BALL={office:["المكتب الخارجي","globe"],us:["عندنا","building-2"],client:["العميل","user-round"],gov:["مساند / إنجاز","landmark"]};

/* ---------- العقود قبل التسليم ---------- */
/* [المرحلة، أيام في المرحلة، أيام من التعاقد، المكتب، المسؤول، الكرة عند، المتابعة: t اليوم | o فاتت | m بكرة | 0 ، خطوات خلصت] */
const P="PLATINUM BROTHERS",SL="Supreme Link Ltd",MP="Manila Prime Agency",JC="Jakarta Care Agency",CB="Colombo Bridge Agency",KS="Kampala Star Agency";
const RAW=[
 ["pending_maid_selection",4,4,MP,"هند الشمري","client","t",1],["pending_maid_selection",2,2,JC,"سارة القحطاني","client",0,0],["pending_maid_selection",1,1,CB,"خالد المطيري","us",0,0],
 ["new",11,12,P,"أحمد يوسف","us","o",1],["new",6,7,SL,"سارة القحطاني","client","t",2],["new",5,6,MP,"خالد المطيري","client",0,1],["new",4,5,KS,"هند الشمري","us","m",1],["new",3,4,CB,"أحمد يوسف","client",0,0],["new",2,3,JC,"سارة القحطاني","us",0,1],["new",1,2,MP,"خالد المطيري","client",0,0],["new",1,1,P,"هند الشمري","us",0,0],
 ["msaned",9,22,SL,"علي ناصر","client","t",1],["msaned",8,19,MP,"علي ناصر","gov",0,2],["msaned",6,17,JC,"سارة القحطاني","client","m",1],["msaned",5,15,CB,"علي ناصر","gov",0,1],["msaned",4,13,P,"خالد المطيري","us",0,2],["msaned",3,12,KS,"هند الشمري","client",0,0],["msaned",2,10,MP,"علي ناصر","gov",0,1],
 ["tafwed",14,31,MP,"علي ناصر","us","o",1],["tafwed",9,27,KS,"علي ناصر","us","t",0],["tafwed",3,18,JC,"علي ناصر","gov",0,0],
 ["taffez",19,44,SL,"أحمد يوسف","office","t",2],["taffez",12,38,P,"علي ناصر","office",0,2],["taffez",5,30,CB,"علي ناصر","office",0,1],
 ["tazker",36,66,P,"علي ناصر","office","o",0],["tazker",31,61,P,"علي ناصر","office","t",0],["tazker",28,59,P,"علي ناصر","office",0,0],["tazker",25,57,SL,"علي ناصر","office","t",0],["tazker",22,55,P,"علي ناصر","office",0,1],["tazker",21,54,SL,"علي ناصر","office","m",0],["tazker",19,52,P,"علي ناصر","office",0,0],["tazker",17,51,P,"علي ناصر","office","o",1],["tazker",15,49,SL,"علي ناصر","office",0,0],["tazker",14,48,P,"علي ناصر","office",0,0],["tazker",12,47,MP,"علي ناصر","us","t",1],["tazker",6,38,KS,"علي ناصر","office",0,1],["tazker",4,33,CB,"علي ناصر","office",0,0],
 ["arrival",4,58,P,"هند الشمري","us","t",1],["arrival",1,41,MP,"هند الشمري","us",0,1]];
const NOTES={
 office:["طلبنا من المكتب تاريخ الحجز وقالوا الأسبوع الجاي","المكتب ما ردّش على آخر رسالتين","المكتب بعت إن الجواز لسه في السفارة"],
 client:["العميل وعد يدفع في مساند بكرة","اتصلنا بالعميل وما ردّش، اتبعتله واتساب","العميل طلب يأجل لحد ما يرجع من السفر"],
 us:["مستني توقيع المدير على التفويض","الملف ناقص صورة الهوية","الحجز وصل، فاضل إبلاغ العميل"],
 gov:["الطلب في مساند تحت المراجعة","منصة إنجاز واقفة من الصبح"]};
const WHEN={t:"اليوم",o:"أمس",m:"بكرة"};
const nIdx={};
let C=RAW.map((r,i)=>{const nat=OFF[r[3]][0],pool=MAIDS[nat];nIdx[nat]=(nIdx[nat]||0)+1;
 const c={id:"CN-2026-"+String(1158-i).padStart(4,"0"),cl:CLIENTS[i%CLIENTS.length],ph:"+966 5"+(i%9)+" "+(200+i*7)+" "+(1100+i*37)%10000,
  maid:pool[(nIdx[nat]-1)%pool.length],nat,st:r[0],ds:r[1],dc:r[2],of:r[3],ow:r[4],ball:r[5],fu:r[6],done:[],log:[]};
 stepsOf(c).forEach((s,j)=>{if(j<r[7])c.done.push(j)});
 const nl=NOTES[c.ball];if(r[6]||i%3===0)c.log.push({at:r[6]==="o"?"منذ 4 أيام":r[6]==="t"?"منذ 3 أيام":"منذ أسبوع",by:c.ow,ch:c.ball==="office"?"wa":"call",to:c.ball==="office"?"office":c.ball==="client"?"client":"in",tx:nl[i%nl.length]});
 return c});

/* ---------- الحسابات ---------- */
const lim=c=>CFG.lim[c.st];
const lateArr=c=>c.st!=="arrival"&&c.dc>CFG.late;
const overStage=c=>c.ds>lim(c);
const near=c=>!lateArr(c)&&!overStage(c)&&((c.st!=="arrival"&&c.dc>=CFG.late-CFG.near)||c.ds>=Math.ceil(lim(c)*.75));
const fuDue=c=>c.fu==="t"||c.fu==="o";
const score=c=>(lateArr(c)?1000+c.dc:0)+(overStage(c)?500+c.ds-lim(c):0)+(c.fu==="o"?300:c.fu==="t"?200:0)+(near(c)?100:0)+c.ds/100;
const reqLeft=c=>stepsOf(c).map((s,j)=>[s,j]).filter(([s,j])=>s[1]&&!c.done.includes(j));
const nextStep=c=>{const st=stepsOf(c);const j=st.findIndex((s,k)=>!c.done.includes(k));return j<0?null:[st[j],j]};
const nextStage=c=>STG[sIdx(c.st)+1];

/* ---------- الحالة ---------- */
const F={b:"",st:"",q:"",mine:false,of:"",nat:"",ow:"",ball:"",sort:"pri",more:false};
let OPEN=null,DT={ch:"call",to:"",tx:"",nx:"",ball:"",ask:""},SET=null,FLASH="";
const filt=()=>C.filter(c=>
 (!F.b||(F.b==="late"?lateArr(c):F.b==="stage"?overStage(c):F.b==="near"?near(c):fuDue(c)))
 &&(!F.st||c.st===F.st)&&(!F.mine||c.ow===ME)&&(!F.of||c.of===F.of)&&(!F.nat||c.nat===F.nat)&&(!F.ow||c.ow===F.ow)&&(!F.ball||c.ball===F.ball)
 &&(!F.q||(c.id+c.cl+c.maid+c.of+c.ph).toLowerCase().includes(F.q.toLowerCase())))
 .sort((a,b)=>F.sort==="stage"?b.ds-a.ds:F.sort==="contract"?b.dc-a.dc:score(b)-score(a));

/* ---------- أجزاء الواجهة ---------- */
const D=n=>`<b class="num">${n}</b> يوم`;
const opt=(v,list,ph)=>`<option value="">${ph}</option>`+list.map(x=>{const[k,l]=Array.isArray(x)?x:[x,x];return `<option value="${esc(k)}"${k===v?" selected":""}>${esc(l)}</option>`}).join("");
const uniq=a=>[...new Set(a)];

const hero=()=>{const all=C,la=all.filter(lateArr),fu=all.filter(fuDue),os=all.filter(overStage);
 const byOf={};la.forEach(c=>{byOf[c.of]=(byOf[c.of]||0)+1});const top=Object.entries(byOf).sort((a,b)=>b[1]-a[1])[0];
 const tz=la.filter(c=>c.st==="tazker").length,oldest=la.reduce((m,c)=>Math.max(m,c.dc),0);
 return `<div class="rf-hero card"><div class="rf-hero-ic">${X("radar")}</div><div><h2>عندك <b class="num">${all.length}</b> عقد لسه ما اتسلمش للعميل. <b class="r num">${la.length}</b> منهم عدّوا <b class="num">${CFG.late}</b> يوم من التعاقد ولسه العاملة ما وصلتش${tz?`، <b class="num">${tz}</b> منهم في التذكرة`:""}.</h2>
 <p>${top?`أكتر مكتب عليه تأخير <b>${esc(top[0])}</b> بـ <b class="num">${top[1]}</b> عقود، وأقدم عقد من <b class="num r">${oldest}</b> يوم. `:""}<b class="num">${os.length}</b> عقد عدّى المدة المسموحة لمرحلته، و<b class="num">${fu.length}</b> متابعة مستنياك النهارده.</p></div></div>`};

const BK=[["late","plane-landing","r","متأخر وصول",()=>`عدّى ${CFG.late} يوم من التعاقد ولسه ما وصلتش`,lateArr],
 ["stage","timer-off","r","عدّى مدة مرحلته",()=>"قعد في المرحلة أكتر من المسموح",overStage],
 ["near","hourglass","a","قرّب يتأخر",()=>`فاضله أقل من ${CFG.near} أيام على الحد`,near],
 ["fu","phone-call","n","متابعة النهارده",()=>"موعد متابعته النهارده أو فات",fuDue]];
const buckets=()=>`<div class="rf-bk">${BK.map(b=>{const n=C.filter(b[5]).length;return `<button class="rf-b ${b[2]}${F.b===b[0]?" on":""}" data-rf-b="${b[0]}"><span class="ic">${X(b[1])}</span><span class="tx"><b>${b[3]}${b[0]==="fu"?" "+NEW:""}</b><small>${b[4]()}</small></span><em class="num">${n}</em></button>`}).join("")}</div>`;

const board=()=>`<div class="card rf-board"><div class="card-h"><div><h3>المراحل بالترتيب</h3><p>العدد، ومتوسط الأيام في المرحلة، والمسموح ${NEW} · دوس على المرحلة تعرض عقودها</p></div>${B("ghost sm","sliders-horizontal","حدود التأخير",'data-rf-set=""')}</div>
 <div class="rf-stg">${STG.map((s,i)=>{const L=C.filter(c=>c.st===s[0]),n=L.length,late=L.filter(overStage).length,nr=L.filter(c=>!overStage(c)&&c.ds>=Math.ceil(lim(c)*.75)).length,avg=n?Math.round(L.reduce((m,c)=>m+c.ds,0)/n):0;
  return `<button class="rf-s${F.st===s[0]?" on":""}${late?" hot":""}" data-rf-st="${s[0]}"><span class="no num">${i+1}</span><span class="nm">${X(s[2])}<b>${s[1]}</b></span><b class="ct num">${n}</b>
  <span class="bar">${n?`<i class="g" style="flex:${n-late-nr}"></i><i class="a" style="flex:${nr}"></i><i class="r" style="flex:${late}"></i>`:`<i style="flex:1"></i>`}</span>
  <small>متوسط ${D(avg)} · المسموح ${D(CFG.lim[s[0]])}</small>${late?`<em class="r">${late} متأخر</em>`:`<em class="ok">في الموعد</em>`}</button>`}).join(`<span class="rf-arr">${X("chevron-left")}</span>`)}</div></div>`;

const fbar=()=>{const offs=Object.keys(OFF),nats=uniq(C.map(c=>c.nat)),ows=uniq(C.map(c=>c.ow));
 return `<div class="fbar rf-fbar"><div class="fb grow"><label>بحث</label><div class="inp">${X("search")}<input data-rf-q value="${esc(F.q)}" placeholder="رقم العقد أو العميل أو العاملة أو المكتب"></div></div>
 <div class="fb"><label>المكتب الخارجي</label><select class="sel" data-rf-f="of">${opt(F.of,offs,"كل المكاتب")}</select></div>
 <div class="fb"><label>الكرة عند ${NEW}</label><select class="sel" data-rf-f="ball">${opt(F.ball,Object.entries(BALL).map(([k,v])=>[k,v[0]]),"الكل")}</select></div>
 <div class="fb"><label>الترتيب</label><select class="sel" data-rf-f="sort">${[["pri","الأهم الأول"],["stage","الأقدم في المرحلة"],["contract","الأقدم من التعاقد"]].map(o=>`<option value="${o[0]}"${F.sort===o[0]?" selected":""}>${o[1]}</option>`).join("")}</select></div>
 ${F.more?`<div class="fb"><label>الجنسية</label><select class="sel" data-rf-f="nat">${opt(F.nat,nats,"كل الجنسيات")}</select></div><div class="fb"><label>الموظف المسؤول</label><select class="sel" data-rf-f="ow">${opt(F.ow,ows,"كل الموظفين")}</select></div>`:""}
 <div class="rf-fbtn"><button class="rf-mine${F.mine?" on":""}" data-rf-mine>${X(F.mine?"check-square":"square")}عقودي بس</button>${B("ghost sm",F.more?"chevron-up":"sliders-horizontal",F.more?"أقل":"فلاتر أكتر",'data-rf-more=""')}</div></div>`};

const chips=()=>{const a=[];
 if(F.b)a.push(["b",BK.find(b=>b[0]===F.b)[3]]);if(F.st)a.push(["st","مرحلة: "+sLbl(F.st)]);if(F.mine)a.push(["mine","عقودي"]);
 if(F.of)a.push(["of",F.of]);if(F.ball)a.push(["ball","الكرة عند: "+BALL[F.ball][0]]);if(F.nat)a.push(["nat",F.nat]);if(F.ow)a.push(["ow",F.ow]);if(F.q)a.push(["q","«"+F.q+"»"]);
 return a.length?`<div class="rf-chips">${a.map(x=>`<button data-rf-x="${x[0]}">${esc(x[1])}${X("x")}</button>`).join("")}<button class="clr" data-rf-x="all">مسح الكل</button></div>`:""};

const path=c=>{const i=sIdx(c.st);return `<div class="rf-path">${STG.map((s,k)=>`<i class="${k<i?"d":k===i?(overStage(c)?"cur r":"cur"):""}" title="${s[1]}"></i>`).join("")}</div>`};
const timeCell=c=>{const l=lim(c),pc=Math.min(100,Math.round(c.ds/l*100)),cls=overStage(c)?"r":c.ds>=Math.ceil(l*.75)?"a":"g";
 return `<div class="rf-time"><div class="l"><span>في <b>${sLbl(c.st)}</b> من ${D(c.ds)}</span><small>المسموح ${l}</small></div><span class="meter ${cls}"><i style="width:${pc}%"></i></span>
 <div class="l"><span>من التعاقد ${D(c.dc)}</span>${lateArr(c)?`<em class="r">متأخر وصول ${c.dc-CFG.late} يوم</em>`:c.st==="arrival"?`<em class="g">وصلت</em>`:c.dc>=CFG.late-CFG.near?`<em class="a">فاضل ${CFG.late-c.dc} يوم</em>`:""}</div></div>`};
const fuTag=c=>c.fu==="o"?`<span class="tag r">${X("alarm-clock")}المتابعة فاتت</span>`:c.fu==="t"?`<span class="tag a">${X("phone-call")}متابعة النهارده</span>`:c.fu==="m"?`<span class="tag n">${X("calendar")}متابعة بكرة</span>`:c.fu?`<span class="tag n">${X("calendar")}متابعة ${esc(c.fu)}</span>`:"";
const nextCell=c=>{const st=stepsOf(c),ns=nextStep(c),left=reqLeft(c);
 return `<div class="rf-next">${ns?`<small>فاضل</small><b>${esc(ns[0][0])}</b>`:`<small>الخطوات</small><b class="g">${X("check")}كلها خلصت</b>`}
 <span class="prog"><span class="num">${c.done.length}/${st.length}</span>${st.map((s,j)=>`<i class="${c.done.includes(j)?"d":s[1]?"":"opt"}"></i>`).join("")}</span>
 <span class="ball b-${c.ball}">${X(BALL[c.ball][1])}الكرة عند ${BALL[c.ball][0]}</span>${!left.length&&nextStage(c)?`<span class="tag g">جاهز للنقل لـ${nextStage(c)[1]}</span>`:""}</div>`};

const row=c=>{const ns=nextStep(c),left=reqLeft(c),nx=nextStage(c),pr=lateArr(c)||overStage(c)?"r":near(c)||fuDue(c)?"a":"";
 const last=c.log[c.log.length-1];
 return `<div class="rf-row ${pr}" data-rf-open="${c.id}">
 <div class="c1"><a href="#" data-go="contractShow" class="num rf-cn" data-rf-stop>${c.id}</a><b>${esc(c.cl)}</b><small class="num" dir="ltr">${c.ph}</small></div>
 <div class="c2"><span class="rf-av">${X("user-round")}</span><div><b>${esc(c.maid)}</b><small>${c.nat} · ${esc(c.of)}</small><small>المسؤول: ${esc(c.ow)}</small></div></div>
 <div class="c3">${path(c)}${timeCell(c)}</div>
 <div class="c4">${nextCell(c)}</div>
 <div class="c5">${fuTag(c)}${last?`<p class="rf-last" title="${esc(last.tx)}">${X("message-square-text")}<span>${esc(last.tx)}</span><small>${esc(last.at)} · ${esc(last.by)}</small></p>`:`<p class="rf-last none">${X("message-square-dashed")}<span>ما فيش متابعة متسجلة</span></p>`}</div>
 <div class="c6" data-rf-stop>
  ${ns?`<button class="btn btn-ghost sm" data-rf-done="${c.id}">${X("check")}تمت الخطوة</button>`:""}
  ${nx?`<button class="btn btn-${left.length?"ghost":"primary"} sm" data-rf-mv="${c.id}" ${left.length?`disabled title="لازم يخلص الأول: ${esc(left.map(x=>x[0][0]).join("، "))}"`:""}>${X("arrow-left")}نقل لـ${nx[1]}</button>`:""}
  <span class="rf-ic">
   <button class="icon-btn" title="تواصل مع المكتب" data-rf-c="office:${c.id}">${X("globe")}</button>
   <button class="icon-btn" title="تواصل مع العميل" data-rf-c="client:${c.id}">${X("message-circle")}</button>
   <button class="icon-btn" title="ملاحظة متابعة" data-rf-c="in:${c.id}">${X("notebook-pen")}</button></span></div></div>`};

const offices=()=>{const rows=Object.entries(OFF).map(([o,[nat,rate]])=>{const L=C.filter(c=>c.of===o),la=L.filter(lateArr).length,pre=L.filter(c=>c.st!=="arrival");
  return [o,nat,rate,L.length,la,L.filter(c=>c.ball==="office").length,pre.length?Math.round(pre.reduce((m,c)=>m+c.dc,0)/pre.length):0]}).sort((a,b)=>b[4]-a[4]||a[2]-b[2]);
 return `<div class="card rf-off"><div class="card-h"><div><h3>المكاتب الخارجية</h3><p>مين عنده تأخير، ونسبة التزامه بمدة الوصول (arrival_duration_commitment_rate)</p></div></div>
 <div class="rf-offl">${rows.map(r=>`<button class="rf-o${F.of===r[0]?" on":""}" data-rf-of="${esc(r[0])}"><div class="nm"><b>${esc(r[0])}</b><small>${r[1]} · ${r[3]} عقد شغال</small></div>
 <div class="rt"><span class="meter ${r[2]<70?"r":r[2]<85?"a":"g"}"><i style="width:${r[2]}%"></i></span><small><b class="num">${r[2]}%</b> التزام</small></div>
 <div class="st">${r[4]?`<em class="r num">${r[4]} متأخر وصول</em>`:`<em class="ok">مفيش تأخير</em>`}<small>الكرة عنده في <b class="num">${r[5]}</b> · متوسط <b class="num">${r[6]}</b> يوم</small></div></button>`).join("")}</div></div>`};

S.rcFollow=()=>{const L=filt();
 return `${HEAD("متابعة العقود","إيه المتأخر، وإيه الواقف في مرحلة، وإيه الخطوة الجاية لكل عقد قبل ما العاملة توصل وتتسلم.",B("ghost","file-spreadsheet","تصدير")+B("ghost","file-text","كل العقود",'data-go="contracts"'))}
 ${FLASH?`<div class="rf-flash">${X("check-circle-2")}<span>${FLASH}</span></div>`:""}
 ${hero()}${buckets()}${board()}${fbar()}${chips()}
 <div class="rf-lh"><b>${L.length?`<span class="num">${L.length}</span> عقد`:"مفيش عقود"}</b><small>${F.sort==="pri"?"مترتبة: المتأخر وصول، وبعده اللي عدّى مدة مرحلته، وبعده المتابعات":"مترتبة "+(F.sort==="stage"?"بالأقدم في المرحلة":"بالأقدم من التعاقد")}</small></div>
 <div class="card flush rf-list">${L.length?L.map(row).join(""):`<div class="rf-empty">${X("party-popper")}<b>مفيش عقود بالفلاتر دي</b><small>جرّب تمسح الفلاتر أو تختار مرحلة تانية.</small><button class="btn btn-ghost sm" data-rf-x="all">مسح الفلاتر</button></div>`}
 ${L.length?PAGER(`عرض ${L.length} من ${C.length} عقداً`):""}</div>
 ${offices()}`};

/* ---------- درج العقد ---------- */
const TPL={office:c=>`Dear ${c.of},\nKindly send us an update on the worker of contract ${c.id}. The file has been in the ${EN[c.st]} stage for ${c.ds} days and is now ${c.dc} days from the contract date.\nPlease confirm the expected date for the next step.\nThank you.`,
 client:c=>`أهلاً ${c.cl}، معك ${c.ow} من مكتب الريادة. العاملة ${c.maid} في مرحلة «${sLbl(c.st)}»${nextStep(c)?`، والخطوة الجاية: ${nextStep(c)[0][0]}`:""}. هنبلّغك أول بأول.`,in:()=>""};
const CHN={call:["اتصال","phone"],wa:["واتساب","message-circle"],mail:["إيميل","mail"],note:["ملاحظة داخلية","notebook-pen"]};
const TO={office:"المكتب الخارجي",client:"العميل",in:"داخلي"};
const drawer=()=>{const c=C.find(x=>x.id===OPEN);if(!c)return "";const st=stepsOf(c),left=reqLeft(c),nx=nextStage(c),i=sIdx(c.st);
 return `<div class="drawer-h"><div><h3>${c.id} · ${esc(c.maid)}</h3><p>${esc(c.cl)} · ${c.nat} · ${esc(c.of)} · المسؤول ${esc(c.ow)}</p></div><button class="icon-btn" data-rf-close>${X("x")}</button></div>
 <div class="rf-dw">
  ${DT.ask?`<div class="rf-flash in">${X("check-circle-2")}<span>${DT.ask}</span></div>`:""}
  <div class="rf-dpath">${STG.map((s,k)=>`<div class="${k<i?"d":k===i?"cur":""}"><span>${k<i?X("check"):X(s[2])}</span><small>${s[1]}</small></div>`).join("")}</div>
  <div class="rf-dsum">${timeCell(c)}</div>
  <h4>خطوات «${sLbl(c.st)}» <small>${(STEPS[c.st]||[]).some(x=>x[3]&&x[3].includes(c.nat))?"فيها خطوات خاصة بـ"+c.nat:"حسب إعدادات المرحلة"}</small></h4>
  <div class="rf-steps">${st.map((s,j)=>{const d=c.done.includes(j);return `<button class="rf-st${d?" d":""}" data-rf-tg="${j}"><span class="ck">${d?X("check"):""}</span><span class="t"><b>${esc(s[0])}</b><small>${s[1]?"إلزامية":"اختيارية"}${s[2]?` · ${X(s[2]==="wa"?"message-circle":"message-square")}بتبلّغ العميل ${s[2]==="wa"?"واتساب":"SMS"} تلقائي`:""}${d?` · خلصت ${j===c.done[c.done.length-1]&&c._just?"دلوقتي":""} بواسطة ${esc(c.ow)}`:""}</small></span></button>`}).join("")}</div>
  ${nx?`<div class="rf-mv${left.length?" no":""}">${left.length?`${X("lock")}<span>النقل لـ«${nx[1]}» مقفول لحد ما يخلص: <b>${esc(left.map(x=>x[0][0]).join("، "))}</b></span>`:`${X("unlock")}<span>كل الخطوات الإلزامية خلصت.</span>`}<button class="btn btn-${left.length?"ghost":"primary"} sm" data-rf-mv="${c.id}" ${left.length?"disabled":""}>${X("arrow-left")}نقل لـ${nx[1]}</button></div>`:""}
  <h4>تسجيل متابعة ${NEW}</h4>
  <div class="rf-form">
   <div class="seg">${Object.entries(TO).map(([k,v])=>`<button class="${DT.to===k?"on":""}" data-rf-to="${k}">${v}</button>`).join("")}</div>
   <div class="seg">${Object.entries(CHN).map(([k,v])=>`<button class="${DT.ch===k?"on":""}" data-rf-ch="${k}">${X(v[1])}${v[0]}</button>`).join("")}</div>
   <textarea data-rf-tx dir="auto" rows="5" placeholder="حصل إيه؟ مثلاً: المكتب قال الحجز يوم الخميس">${esc(DT.tx)}</textarea>
   ${DT.to!=="in"&&(DT.ch==="wa"||DT.ch==="mail")?`<small class="hint">${X("sparkles")}الرسالة متجهزة من بيانات العقد، عدّلها قبل الإرسال.</small>`:""}
   <label>المتابعة الجاية</label>
   <div class="seg">${[["m","بكرة"],["3 أيام","بعد 3 أيام"],["أسبوع","بعد أسبوع"],["","من غير موعد"]].map(o=>`<button class="${DT.nx===o[0]?"on":""}" data-rf-nx="${o[0]}">${o[1]}</button>`).join("")}</div>
   <label>الكرة دلوقتي عند</label>
   <div class="seg">${Object.entries(BALL).map(([k,v])=>`<button class="${(DT.ball||c.ball)===k?"on":""}" data-rf-ball="${k}">${v[0]}</button>`).join("")}</div>
   <button class="btn btn-primary" data-rf-save>${X(DT.ch==="wa"&&DT.to!=="in"?"send":"save")}${DT.ch==="wa"&&DT.to!=="in"?"إرسال وتسجيل":"تسجيل المتابعة"}</button>
  </div>
  <h4>سجل المتابعة <small class="num">${c.log.length}</small></h4>
  <div class="rf-log">${c.log.length?c.log.slice().reverse().map(l=>`<div><span class="ic">${X((CHN[l.ch]||CHN.note)[1])}</span><p><b>${TO[l.to]||"داخلي"} · ${(CHN[l.ch]||CHN.note)[0]}</b>${esc(l.tx)}<small>${esc(l.at)} · ${esc(l.by)}</small></p></div>`).join(""):`<p class="none">لسه ما اتسجلش متابعة على العقد ده.</p>`}</div>
 </div>`};
const ico=()=>{if(window.lucide)lucide.createIcons({attrs:{"stroke-width":1.8}})};
const re=()=>{const pg=document.querySelector("#app .page");if(pg&&window.CERP_PAGE==="rcFollow"){const y=scrollY;pg.innerHTML=S.rcFollow();scrollTo(0,y)}
 const dw=document.querySelector("[data-rf-dw] .drawer");if(dw){const sc=dw.querySelector(".rf-dw")?.scrollTop||0;dw.innerHTML=drawer();const n=dw.querySelector(".rf-dw");if(n)n.scrollTop=sc}
 const sm=document.querySelector("[data-rf-sm] .rf-modal");if(sm)sm.innerHTML=setM();ico()};
const openD=(id,to)=>{OPEN=id;const c=C.find(x=>x.id===id);DT={ch:to==="office"||to==="client"?"wa":"call",to:to||"office",tx:to?TPL[to](c):"",nx:"m",ball:"",ask:""};
 if(to==="in"){DT.ch="note";DT.tx=""}
 document.querySelectorAll("[data-rf-dw]").forEach(e=>e.remove());
 document.body.insertAdjacentHTML("beforeend",`<div class="drawer-ov rf-ov" data-rf-dw><div class="drawer rf-drawer">${drawer()}</div></div>`);ico();
 if(to)setTimeout(()=>{const t=document.querySelector("[data-rf-tx]");if(t){t.focus();t.scrollIntoView({block:"center"})}},50)};
const closeD=()=>{document.querySelectorAll("[data-rf-dw]").forEach(e=>e.remove());OPEN=null};

/* ---------- حدود التأخير ---------- */
const setM=()=>`<div class="drawer-h"><div><h3>حدود التأخير</h3><p>الشاشة دي بتحسب «متأخر» و«قرّب يتأخر» من الأرقام دي.</p></div><button class="icon-btn" data-rf-sclose>${X("x")}</button></div>
 <div class="rf-dw"><div class="rf-setg">
 <label class="full"><span>متأخر وصول بعد <small>delayed_arrival_days · موجود في الكود من غير شاشة</small></span><span class="in"><input type="number" min="1" data-rf-sv="late" value="${SET.late}">يوم من تاريخ العقد</span></label>
 <label class="full"><span>«قرّب يتأخر» قبل الحد بـ ${NEW}</span><span class="in"><input type="number" min="1" data-rf-sv="near" value="${SET.near}">أيام</span></label>
 <h4>المدة المسموحة في كل مرحلة ${NEW}</h4>
 ${STG.map(s=>`<label><span>${X(s[2])}${s[1]}</span><span class="in"><input type="number" min="1" data-rf-sl="${s[0]}" value="${SET.lim[s[0]]}">يوم</span></label>`).join("")}
 </div><p class="hint">${X("info")}أي تغيير هنا بيتسجل في سجل النشاط، ومكانه في إعدادات الاستقدام كمان.</p>
 <div class="rf-sbtn"><button class="btn btn-primary" data-rf-ssave>${X("save")}حفظ</button><button class="btn btn-ghost" data-rf-sclose>إلغاء</button></div></div>`;

Object.assign(T,{rcFollow:{ar:"متابعة العقود",en:"Contract follow-up"}});
Object.keys(S).forEach(k=>{screens[k]=S[k]});

if(!window.__rf){window.__rf=1;
 const flash=m=>{FLASH=m;re();clearTimeout(window.__rfT);window.__rfT=setTimeout(()=>{FLASH="";re()},3200)};
 document.addEventListener("click",e=>{if(window.CERP_PAGE!=="rcFollow")return;const t=e.target,c=s=>t.closest(s);let x;
  if((x=c("[data-rf-b]"))){F.b=F.b===x.dataset.rfB?"":x.dataset.rfB;re();return}
  if((x=c("[data-rf-st]"))){F.st=F.st===x.dataset.rfSt?"":x.dataset.rfSt;re();return}
  if((x=c("[data-rf-of]"))){F.of=F.of===x.dataset.rfOf?"":x.dataset.rfOf;re();document.querySelector(".rf-fbar")?.scrollIntoView({behavior:"smooth",block:"start"});return}
  if(c("[data-rf-mine]")){F.mine=!F.mine;re();return}
  if(c("[data-rf-more]")){F.more=!F.more;re();return}
  if((x=c("[data-rf-x]"))){const k=x.dataset.rfX;if(k==="all"){Object.assign(F,{b:"",st:"",q:"",mine:false,of:"",nat:"",ow:"",ball:""})}else F[k]=k==="mine"?false:"";re();return}
  if((x=c("[data-rf-done]"))){const cc=C.find(z=>z.id===x.dataset.rfDone),ns=nextStep(cc);if(ns){cc.done.push(ns[1]);cc._just=1;flash(`خلصت «${ns[0][0]}» في ${cc.id}${ns[0][2]?" · اتبعت للعميل "+(ns[0][2]==="wa"?"واتساب":"SMS"):""}`)}return}
  if((x=c("[data-rf-mv]"))){if(x.disabled)return;const cc=C.find(z=>z.id===x.dataset.rfMv),nx=nextStage(cc);if(!nx||reqLeft(cc).length)return;
   const from=sLbl(cc.st);cc.st=nx[0];cc.ds=0;cc.done=[];cc.log.push({at:"دلوقتي",by:ME,ch:"note",to:"in",tx:`اتنقل من «${from}» لـ«${nx[1]}»`});
   if(OPEN===cc.id)DT.ask=`العقد اتنقل لـ«${nx[1]}». خطوات المرحلة الجديدة تحت.`;flash(`${cc.id} اتنقل من «${from}» لـ«${nx[1]}»`);return}
  if((x=c("[data-rf-c]"))){const[to,id]=x.dataset.rfC.split(":");openD(id,to);return}
  if(c("[data-rf-stop]"))return;
  if((x=c("[data-rf-open]"))&&!c("[data-rf-dw]")){openD(x.dataset.rfOpen);return}
  /* الدرج */
  if(c("[data-rf-close]")||t.matches("[data-rf-dw]")){closeD();return}
  const cc=C.find(z=>z.id===OPEN);
  if(cc){
   if((x=c("[data-rf-tg]"))){const j=+x.dataset.rfTg,k=cc.done.indexOf(j);if(k>-1)cc.done.splice(k,1);else{cc.done.push(j);cc._just=1}DT.ask="";re();return}
   if((x=c("[data-rf-to]"))){DT.to=x.dataset.rfTo;if(DT.to==="in")DT.ch="note";else{if(DT.ch==="note")DT.ch="wa";DT.tx=TPL[DT.to](cc)}DT.ask="";re();return}
   if((x=c("[data-rf-ch]"))){DT.ch=x.dataset.rfCh;if(DT.ch==="note")DT.to="in";DT.ask="";re();return}
   if((x=c("[data-rf-nx]"))){DT.nx=x.dataset.rfNx;re();return}
   if((x=c("[data-rf-ball]"))){DT.ball=x.dataset.rfBall;re();return}
   if(c("[data-rf-save]")){if(!DT.tx.trim()){DT.ask="";const ta=document.querySelector("[data-rf-tx]");if(ta){ta.classList.add("err");ta.focus()}return}
    cc.log.push({at:"دلوقتي",by:ME,ch:DT.ch,to:DT.to,tx:DT.tx.trim()});cc.fu=DT.nx;if(DT.ball)cc.ball=DT.ball;
    DT.ask=`اتسجلت المتابعة${DT.nx?" · المتابعة الجاية "+(DT.nx==="m"?"بكرة":"بعد "+DT.nx):""}. العقد هيرجع يظهر في «متابعة النهارده» يوم الموعد.`;DT.tx="";DT.ball="";re();return}
  }
  /* الإعدادات */
  if(c("[data-rf-set]")){SET=JSON.parse(JSON.stringify(CFG));document.body.insertAdjacentHTML("beforeend",`<div class="drawer-ov rf-ov" data-rf-sm><div class="drawer rf-modal">${setM()}</div></div>`);ico();return}
  if(c("[data-rf-sclose]")||t.matches("[data-rf-sm]")){document.querySelectorAll("[data-rf-sm]").forEach(e=>e.remove());return}
  if(c("[data-rf-ssave]")){Object.assign(CFG,JSON.parse(JSON.stringify(SET)));document.querySelectorAll("[data-rf-sm]").forEach(e=>e.remove());flash("اتحفظت حدود التأخير واتحسبت العقود من جديد");return}
 });
 document.addEventListener("input",e=>{if(window.CERP_PAGE!=="rcFollow")return;const el=e.target;
  if(el.matches("[data-rf-q]")){F.q=el.value;const p=el.selectionStart;re();const n=document.querySelector("[data-rf-q]");if(n){n.focus();n.setSelectionRange(p,p)}return}
  if(el.matches("[data-rf-tx]")){DT.tx=el.value;el.classList.remove("err");return}
  if(el.matches("[data-rf-sv]")){SET[el.dataset.rfSv]=Math.max(1,+el.value||1);return}
  if(el.matches("[data-rf-sl]")){SET.lim[el.dataset.rfSl]=Math.max(1,+el.value||1)}});
 document.addEventListener("change",e=>{if(window.CERP_PAGE!=="rcFollow")return;const el=e.target;if(el.matches("[data-rf-f]")){F[el.dataset.rfF]=el.value;re()}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeD();document.querySelectorAll("[data-rf-sm]").forEach(x=>x.remove())}});
 /* رابط مباشر: rcFollow.html?b=late | ?st=tazker | ?of=… */
 try{const q=new URLSearchParams(location.search);if(q.get("b"))F.b=q.get("b");if(q.get("st"))F.st=q.get("st");if(q.get("of"))F.of=q.get("of");if(q.get("mine"))F.mine=true}catch(_){}
}
});
