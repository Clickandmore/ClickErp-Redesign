/* ClickERP — العمليات ← الاستقدام ← متابعة العقود (v1.86).
   الفكرة: «عقود الاستقدام» مترتبة بالمرحلة، والشاشة دي مترتبة بـ«مين محتاج مني حركة النهارده».
   من كود ClickERP:
   - مراحل العقد ContractStatusEnum: pending_maid_selection → new → msaned → tafwed → taffez → tazker → arrival.
   - «متأخر وصول» = AutomationSettings::delayedArrivalDays() = 45 يوم من تاريخ العقد (contract_infos.contract_date)
     وفلتر delayed_arrival في ReportExportService. الإعداد delayed_arrival_days بقى ليه شاشة في الكود، ومكانه «إعدادات الاستقدام ← حدود التأخير».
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
 c.br=["الفرع الرئيسي","فرع جدة","فرع الدمام"][i%3===2?(i%2?1:2):i%5===4?1:0];
 c.rq=["طلب مخصص","طلب عام","تحويل من طلب","مساند"][(i*7)%4];
 c.ct=/^(شركة|مؤسسة)/.test(c.cl)?"company":"person";
 c.mk=["سارة القحطاني","خالد المطيري","مشرف النظام"][(i*5)%3];
 c.job=c.nat==="سريلانكا"&&i%2?"ممرضة منزلية":i%6===1?"طباخة":i%9===4?"مربية أطفال":"عاملة منزلية";
 c.la=r[6]==="o"?4:r[6]==="t"?3:(r[6]||i%3===0)?7:null;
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

/* ---------- تعريف الفلاتر (من فلاتر شاشة عقود الاستقدام + فلاتر المتابعة الجديدة) ---------- */
const eq=k=>v=>c=>c[k]===v;
const ALLSTEPS=()=>{const o=[];STG.forEach(s=>(STEPS[s[0]]||[]).forEach(x=>o.push([s[0]+"|"+x[0],sLbl(s[0])+" · "+x[0],c=>c.st===s[0]&&waitAt(c)===x[0]])));o.push(["ready","كل الخطوات خلصت (جاهز للنقل)",c=>!nextStep(c)]);return o};
const FD=[
 {k:"br",g:"العقد",l:"الفرع",o:()=>["الفرع الرئيسي","فرع جدة","فرع الدمام"].map(v=>[v,v,eq("br")(v)])},
 {k:"rq",g:"العقد",l:"نوع الطلب",o:()=>["طلب مخصص","طلب عام","تحويل من طلب","مساند"].map(v=>[v,v,eq("rq")(v)])},
 {k:"ct",g:"العقد",l:"نوع العميل",o:()=>[["person","فرد",eq("ct")("person")],["company","شركة أو مؤسسة",eq("ct")("company")]]},
 {k:"mk",g:"العقد",l:"المسوّق",o:()=>["سارة القحطاني","خالد المطيري","مشرف النظام"].map(v=>[v,v,eq("mk")(v)])},
 {k:"nat",g:"العاملة والمكتب",l:"الجنسية",o:()=>uniq(C.map(c=>c.nat)).map(v=>[v,v,eq("nat")(v)])},
 {k:"job",g:"العاملة والمكتب",l:"المهنة",o:()=>uniq(C.map(c=>c.job)).map(v=>[v,v,eq("job")(v)])},
 {k:"of",g:"العاملة والمكتب",l:"المكتب الخارجي",top:1,o:()=>Object.keys(OFF).map(v=>[v,v,eq("of")(v)])},
 {k:"dcR",g:"التوقيت",l:"أيام من التعاقد",o:()=>[["0-30","لحد 30 يوم",c=>c.dc<=30],["31-45","31 – 45 يوم",c=>c.dc>30&&c.dc<=45],["46-60","46 – 60 يوم",c=>c.dc>45&&c.dc<=60],["60+","أكتر من 60 يوم",c=>c.dc>60]]},
 {k:"dsR",g:"التوقيت",l:"الأيام في المرحلة",o:()=>[["ok","في المسموح",c=>c.ds<Math.ceil(lim(c)*.75)],["near","قرب الحد",c=>!overStage(c)&&c.ds>=Math.ceil(lim(c)*.75)],["over","عدّى المسموح",overStage]]},
 {k:"nxs",g:"التوقيت",l:"الخطوة الجاية",o:ALLSTEPS},
 {k:"fuS",g:"المتابعة",l:"موعد المتابعة",o:()=>[["o","فاتت",c=>c.fu==="o"],["t","النهارده",c=>c.fu==="t"],["m","بكرة",c=>c.fu==="m"],["later","بعد كده",c=>!!c.fu&&!["o","t","m"].includes(c.fu)],["none","من غير موعد",c=>!c.fu]]},
 {k:"laR",g:"المتابعة",l:"آخر تواصل",o:()=>[["none","ما اتسجلش أي تواصل",c=>c.la==null],["recent","آخر 3 أيام",c=>c.la!=null&&c.la<=3],["3","من أكتر من 3 أيام",c=>c.la!=null&&c.la>3],["7","من أسبوع أو أكتر",c=>c.la!=null&&c.la>=7]]},
 {k:"ball",g:"المتابعة",l:"الكرة عند",top:1,o:()=>Object.entries(BALL).map(([k,v])=>[k,v[0],eq("ball")(k)])},
 {k:"ow",g:"المتابعة",l:"الموظف المسؤول",o:()=>uniq(C.map(c=>c.ow)).map(v=>[v,v,eq("ow")(v)])}];
const fdPred=(d,v)=>{const o=d.o().find(x=>x[0]===v);return o?o[2]:()=>true};
const fdLbl=(d,v)=>{const o=d.o().find(x=>x[0]===v);return o?o[1]:v};
const PRESETS=[["متأخر عند المكاتب",{b:"late",ball:"office"}],["عقودي النهارده",{mine:true,fuS:"t"}],["متابعات فاتت",{fuS:"o"}],["من غير تواصل من أسبوع",{laR:"7"}],["جاهز للنقل",{nxs:"ready"}],["عملاء الشركات",{ct:"company"}]];
let VIEWS=(()=>{try{return JSON.parse(localStorage.getItem("rfViews")||"[]")}catch(_){return []}})();
const FKEYS=["b","st","step","q","mine",...FD.map(d=>d.k)];
const nActive=()=>FD.filter(d=>!d.top&&F[d.k]).length;

/* ---------- الحالة ---------- */
const F={b:"",st:"",step:"",q:"",mine:false,sort:"pri",more:false,vname:""};FD.forEach(d=>F[d.k]="");
const SEL=new Set();let BK2=null,UNDO=null;
const waitAt=c=>{const ns=nextStep(c);return ns?ns[0][0]:"ready"};
let OPEN=null,DT={ch:"call",to:"",tx:"",nx:"",ball:"",ask:""},SET=null,FLASH="";
const match=(c,skip)=>(!F.b||(F.b==="late"?lateArr(c):F.b==="stage"?overStage(c):F.b==="near"?near(c):fuDue(c)))
 &&(!F.st||c.st===F.st)&&(!F.st||!F.step||waitAt(c)===F.step)&&(!F.mine||c.ow===ME)
 &&FD.every(d=>d.k===skip||!F[d.k]||fdPred(d,F[d.k])(c))
 &&(!F.q||(c.id+c.cl+c.maid+c.of+c.ph+c.br+c.mk).toLowerCase().includes(F.q.toLowerCase()));
const filt=()=>C.filter(c=>match(c))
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

/* select بعدد كل اختيار (حسب باقي الفلاتر) */
const fsel=d=>{const base=C.filter(c=>match(c,d.k));return `<div class="fb"><label>${d.l}${["ball","nxs","fuS","laR","dsR"].includes(d.k)?" "+NEW:""}</label><select class="sel${F[d.k]?" on":""}" data-rf-f="${d.k}"><option value="">الكل</option>${d.o().map(o=>{const n=base.filter(o[2]).length;return `<option value="${esc(o[0])}"${F[d.k]===o[0]?" selected":""}${n?"":" disabled"}>${esc(o[1])} (${n})</option>`}).join("")}</select></div>`};
const views=()=>`<div class="rf-views"><span class="l">${X("bookmark")}طرق عرض جاهزة</span>${PRESETS.map((p,i)=>`<button data-rf-view="p${i}">${p[0]}</button>`).join("")}${VIEWS.map((v,i)=>`<span class="mine"><button data-rf-view="u${i}">${X("star")}${esc(v[0])}</button><button class="rm" title="حذف" data-rf-vdel="${i}">${X("x")}</button></span>`).join("")}</div>`;
const morePanel=()=>{const G=uniq(FD.filter(d=>!d.top).map(d=>d.g));return `<div class="rf-more">${G.map(g=>`<div class="grp"><h5>${g}</h5><div class="fl">${FD.filter(d=>!d.top&&d.g===g).map(fsel).join("")}</div></div>`).join("")}
 <div class="rf-save">${X("bookmark-plus")}<input data-rf-vname value="${esc(F.vname)}" placeholder="اسم للفلتر الحالي، مثلاً: تذاكر PLATINUM"><button class="btn btn-ghost sm" data-rf-vsave>حفظ كطريقة عرض</button><small>بتتحفظ ليك انت بس، وتلاقيها فوق جنب طرق العرض الجاهزة.</small></div></div>`};
const fbar=()=>{
 return `<div class="fbar rf-fbar"><div class="fb grow"><label>بحث</label><div class="inp">${X("search")}<input data-rf-q value="${esc(F.q)}" placeholder="رقم العقد أو العميل أو العاملة أو المكتب"></div></div>
 ${fsel(FD.find(d=>d.k==="of"))}${fsel(FD.find(d=>d.k==="ball"))}
 <div class="fb"><label>الترتيب</label><select class="sel" data-rf-f="sort">${[["pri","الأهم الأول"],["stage","الأقدم في المرحلة"],["contract","الأقدم من التعاقد"]].map(o=>`<option value="${o[0]}"${F.sort===o[0]?" selected":""}>${o[1]}</option>`).join("")}</select></div>
 
 <div class="rf-fbtn"><button class="rf-mine${F.mine?" on":""}" data-rf-mine>${X(F.mine?"check-square":"square")}عقودي بس</button><button class="btn btn-ghost sm rf-mbtn${F.more?" on":""}" data-rf-more>${X(F.more?"chevron-up":"sliders-horizontal")}${F.more?"إخفاء الفلاتر":"فلاتر أكتر"}${nActive()?`<em class="num">${nActive()}</em>`:""}</button></div>${F.more?morePanel():""}</div>`};

const chips=()=>{const a=[];
 if(F.b)a.push(["b",BK.find(b=>b[0]===F.b)[3]]);if(F.st)a.push(["st","مرحلة: "+sLbl(F.st)]);if(F.st&&F.step)a.push(["step",F.step==="ready"?"جاهز للنقل":"واقف عند: "+F.step]);if(F.mine)a.push(["mine","عقودي"]);
 FD.forEach(d=>{if(F[d.k])a.push([d.k,d.l+": "+fdLbl(d,F[d.k])])});if(F.q)a.push(["q","«"+F.q+"»"]);
 return a.length?`<div class="rf-chips">${a.map(x=>`<button data-rf-x="${x[0]}">${esc(x[1])}${X("x")}</button>`).join("")}<button class="clr" data-rf-x="all">مسح الكل</button></div>`:""};

const path=c=>{const i=sIdx(c.st);return `<div class="rf-path">${STG.map((s,k)=>`<i class="${k<i?"d":k===i?(overStage(c)?"cur r":"cur"):""}" title="${s[1]}"></i>`).join("")}</div>`};
const timeCell=c=>{const l=lim(c),pc=Math.min(100,Math.round(c.ds/l*100)),cls=overStage(c)?"r":c.ds>=Math.ceil(l*.75)?"a":"g";
 return `<div class="rf-time"><div class="l"><span>في <b>${sLbl(c.st)}</b> من ${D(c.ds)}</span><small>المسموح ${l}</small></div><span class="meter ${cls}"><i style="width:${pc}%"></i></span>
 <div class="l"><span>من التعاقد ${D(c.dc)}</span>${lateArr(c)?`<em class="r">متأخر وصول ${c.dc-CFG.late} يوم</em>`:c.st==="arrival"?`<em class="g">وصلت</em>`:c.dc>=CFG.late-CFG.near?`<em class="a">فاضل ${CFG.late-c.dc} يوم</em>`:""}</div></div>`};
const fuTag=c=>c.fu==="o"?`<span class="tag r">${X("alarm-clock")}المتابعة فاتت</span>`:c.fu==="t"?`<span class="tag a">${X("phone-call")}متابعة النهارده</span>`:c.fu==="m"?`<span class="tag n">${X("calendar")}متابعة بكرة</span>`:c.fu?`<span class="tag n">${X("calendar")}متابعة ${esc(c.fu)}</span>`:"";
const nextCell=c=>{const st=stepsOf(c),ns=nextStep(c),left=reqLeft(c);
 return `<div class="rf-next">${ns?`<small>فاضل</small><b>${esc(ns[0][0])}</b>`:`<small>الخطوات</small><b class="g">${X("check")}كلها خلصت</b>`}
 <span class="rf-pills" data-rf-stop><span class="num">${c.done.length}/${st.length}</span>${st.map((s,j)=>{const d=c.done.includes(j),nx=ns&&ns[1]===j;return `<button class="${d?"d":""}${nx?" nx":""}${s[1]?"":" opt"}" data-rf-pill="${c.id}:${j}" title="${esc(s[0])}${s[1]?"":" (اختيارية)"} — ${d?"دوس للإلغاء":"دوس لو خلصت"}">${d?X("check"):j+1}</button>`}).join("")}</span>
 <span class="ball b-${c.ball}">${X(BALL[c.ball][1])}الكرة عند ${BALL[c.ball][0]}</span>${!left.length&&nextStage(c)?`<span class="tag g">جاهز للنقل لـ${nextStage(c)[1]}</span>`:""}</div>`};

const row=c=>{const ns=nextStep(c),left=reqLeft(c),nx=nextStage(c),pr=lateArr(c)||overStage(c)?"r":near(c)||fuDue(c)?"a":"";
 const last=c.log[c.log.length-1];
 return `<div class="rf-row ${pr}${SEL.has(c.id)?" sel":""}" data-rf-open="${c.id}">
 <label class="c0 rf-ck" data-rf-stop title="اختيار للتحديث الجماعي"><input type="checkbox" data-rf-sel="${c.id}"${SEL.has(c.id)?" checked":""}></label>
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

/* ---------- خطوات المرحلة المختارة (المراحل الفرعية) ---------- */
const stepPanel=()=>{if(!F.st)return "";const L=C.filter(c=>c.st===F.st),all=STEPS[F.st]||[],nx=STG[sIdx(F.st)+1];
 const colsOwn=all.map(s=>({s,W:L.filter(c=>{const n=nextStep(c);return n&&n[0]===s})}));
 const ready=L.filter(c=>!nextStep(c));
 return `<div class="card rf-sp"><div class="card-h"><div><h3>خطوات «${sLbl(F.st)}» — كل عقد واقف فين</h3><p>الرقم = عقود الخطوة دي هي الجاية عندهم. «عرض» يفلتر القايمة، و«اختيار» يحددهم للتحديث الجماعي.</p></div><button class="icon-btn" title="إغلاق" data-rf-x="st">${X("x")}</button></div>
 <div class="rf-spl">${colsOwn.map((o,i)=>{const on=F.step===o.s[0];
  return `<div class="rf-sc${on?" on":""}${o.W.length?"":" zero"}"><span class="no num">${i+1}</span><b>${esc(o.s[0])}</b><small>${o.s[1]?"إلزامية":"اختيارية"}${o.s[3]?" · "+o.s[3].join(" و")+" بس":""}${o.s[2]?` · ${X(o.s[2]==="wa"?"message-circle":"message-square")}بتبلّغ العميل`:""}</small><em class="num">${o.W.length}</em>
  <span class="ac">${o.W.length?`<button class="btn btn-ghost sm" data-rf-step="${esc(o.s[0])}">${X("filter")}عرض</button><button class="btn btn-ghost sm" data-rf-pick="${o.W.map(c=>c.id).join(",")}">${X("list-checks")}اختيار</button>`:`<span class="z">مفيش عقود هنا</span>`}</span></div>`}).join(`<span class="rf-arr">${X("chevron-left")}</span>`)}
  <span class="rf-arr">${X("chevron-left")}</span><div class="rf-sc ready${F.step==="ready"?" on":""}${ready.length?"":" zero"}"><span class="no">${X("check-check")}</span><b>جاهز للنقل${nx?" لـ"+nx[1]:""}</b><small>كل الخطوات خلصت</small><em class="num">${ready.length}</em>
  <span class="ac">${ready.length?`<button class="btn btn-ghost sm" data-rf-step="ready">${X("filter")}عرض</button><button class="btn btn-primary sm" data-rf-pick="${ready.map(c=>c.id).join(",")}" data-rf-then="move">${X("arrow-left")}نقلهم</button>`:`<span class="z">لسه</span>`}</span></div></div></div>`};

/* ---------- التحديث الجماعي ---------- */
const selC=()=>C.filter(c=>SEL.has(c.id));
const bulkBar=()=>SEL.size?`<div class="rf-bulk"><b><span class="num">${SEL.size}</span> عقد مختار</b>
 <button data-rf-bk="step">${X("check-check")}<span>تمت خطوة</span></button><button data-rf-bk="move">${X("arrow-left")}<span>نقل للمرحلة الجاية</span></button><button data-rf-bk="follow">${X("phone-call")}<span>تسجيل متابعة</span></button><button data-rf-bk="office">${X("send")}<span>مراسلة المكاتب</span></button><button data-rf-bk="owner">${X("user-cog")}<span>تغيير المسؤول</span></button>
 <button class="x" data-rf-unsel title="إلغاء الاختيار">${X("x")}</button></div>`:"";
const OWNERS=["علي ناصر","أحمد يوسف","هند الشمري","سارة القحطاني","خالد المطيري"];
const bkStepOpts=L=>{const m=new Map();L.forEach(c=>{const st=stepsOf(c);st.forEach((s,j)=>{if(c.done.includes(j))return;const k=c.st+"|"+s[0];if(!m.has(k))m.set(k,{st:c.st,n:s[0],ids:[]});m.get(k).ids.push(c.id)})});return [...m.values()].sort((a,b)=>sIdx(a.st)-sIdx(b.st)||b.ids.length-a.ids.length)};
const officeMsg=(o,L)=>`Dear ${o},\nKindly send us an update on the following files:\n${L.map((c,i)=>`${i+1}. ${c.id} — ${EN[c.st]} stage, ${c.ds} days${nextStep(c)?" (pending: "+(c.st==="tazker"?"ticket booking":c.st==="taffez"?"visa stamping":"next step")+")":""}`).join("\n")}\nPlease confirm the expected date for each one.\nThank you.`;
const bulkM=()=>{const L=selC(),m=BK2.mode;const head=(t,p)=>`<div class="drawer-h"><div><h3>${t}</h3><p>${p}</p></div><button class="icon-btn" data-rf-bclose>${X("x")}</button></div>`;
 const foot=(n,lbl,dis)=>`<div class="rf-bfoot"><button class="btn btn-primary" data-rf-bapply ${dis?"disabled":""}>${X("check")}${lbl} · <span class="num">${n}</span></button><button class="btn btn-ghost" data-rf-bclose>إلغاء</button></div>`;
 const pv=(rows)=>`<div class="rf-pv">${rows.map(r=>`<div class="${r[2]}"><span class="num">${r[0]}</span><span>${r[1]}</span></div>`).join("")}</div>`;
 if(m==="step"){const O=bkStepOpts(L),sel=O.find(o=>o.st+"|"+o.n===BK2.step);
  const rows=sel?L.map(c=>sel.ids.includes(c.id)?[c.id,`هتتعلّم «${esc(sel.n)}»`,"ok"]:[c.id,c.st!==sel.st?`في «${sLbl(c.st)}» — مالهوش الخطوة دي`:"الخطوة دي خلصت قبل كده","skip"]):[];
  return head("تمت خطوة لكذا عقد",`اختار الخطوة اللي خلصت. الرقم جنبها = كام عقد من الـ${L.length} مستنيها.`)+`<div class="rf-dw">
  <div class="rf-opts">${O.map(o=>`<button class="${BK2.step===o.st+"|"+o.n?"on":""}" data-rf-bo="${esc(o.st+"|"+o.n)}"><span class="rd"></span><span class="t"><b>${esc(o.n)}</b><small>${sLbl(o.st)}</small></span><em class="num">${o.ids.length}/${L.length}</em></button>`).join("")||`<p class="none">كل خطوات العقود المختارة خلصت.</p>`}</div>
  ${sel?`<h4>المراجعة</h4>${pv(rows)}`:""}</div>`+foot(sel?sel.ids.length:0,"تطبيق",!sel)}
 if(m==="move"){const ok=L.filter(c=>nextStage(c)&&!reqLeft(c).length),no=L.filter(c=>!ok.includes(c));
  return head("نقل للمرحلة الجاية",`<b class="num">${ok.length}</b> جاهزين للنقل${no.length?` و<b class="num">${no.length}</b> هيتسابوا لأن خطواتهم الإلزامية ما خلصتش`:""}.`)+`<div class="rf-dw">${pv(ok.map(c=>[c.id,`من «${sLbl(c.st)}» لـ«${nextStage(c)[1]}»`,"ok"]).concat(no.map(c=>[c.id,nextStage(c)?`ناقص: ${esc(reqLeft(c).map(x=>x[0][0]).join("، "))}`:"آخر مرحلة","skip"])))}
  ${no.length?`<p class="hint">${X("info")}اللي اتساب يفضل مختار بعد النقل، فتقدر تعلّم خطواته وتنقله.</p>`:""}</div>`+foot(ok.length,"نقل",!ok.length)}
 if(m==="follow"){return head("تسجيل متابعة لكذا عقد",`نفس الملاحظة هتتسجل على الـ${L.length} عقد، وكل عقد هيرجع يظهر يوم الموعد.`)+`<div class="rf-dw"><div class="rf-form">
  <div class="seg">${Object.entries(TO).map(([k,v])=>`<button class="${BK2.to===k?"on":""}" data-rf-bto="${k}">${v}</button>`).join("")}</div>
  <div class="seg">${Object.entries(CHN).map(([k,v])=>`<button class="${BK2.ch===k?"on":""}" data-rf-bch="${k}">${X(v[1])}${v[0]}</button>`).join("")}</div>
  <textarea data-rf-btx rows="4" placeholder="مثلاً: المكتب قال كل الحجوزات هتوصل الأسبوع الجاي">${esc(BK2.tx)}</textarea>
  <label>المتابعة الجاية</label><div class="seg">${[["m","بكرة"],["3 أيام","بعد 3 أيام"],["أسبوع","بعد أسبوع"],["","من غير موعد"]].map(o=>`<button class="${BK2.nx===o[0]?"on":""}" data-rf-bnx="${o[0]}">${o[1]}</button>`).join("")}</div>
  <label>الكرة دلوقتي عند</label><div class="seg"><button class="${!BK2.ball?"on":""}" data-rf-bball="">زي ما هي</button>${Object.entries(BALL).map(([k,v])=>`<button class="${BK2.ball===k?"on":""}" data-rf-bball="${k}">${v[0]}</button>`).join("")}</div></div>
  <h4>هتتسجل على</h4>${pv(L.map(c=>[c.id,esc(c.maid)+" · "+sLbl(c.st),"ok"]))}</div>`+foot(L.length,"تسجيل",false)}
 if(m==="office"){const G={};L.forEach(c=>{(G[c.of]=G[c.of]||[]).push(c)});
  return head("مراسلة المكاتب",`رسالة واحدة لكل مكتب فيها كل عقوده المختارة (${Object.keys(G).length} مكتب). عدّل أي رسالة قبل الإرسال.`)+`<div class="rf-dw">${Object.entries(G).map(([o,l])=>`<div class="rf-om"><div class="h"><b>${esc(o)}</b><small><span class="num">${l.length}</span> عقد · واتساب المكتب</small></div><textarea dir="ltr" rows="${Math.min(10,l.length+5)}" data-rf-bom="${esc(o)}">${esc(BK2.msg[o]??officeMsg(o,l))}</textarea></div>`).join("")}
  <p class="hint">${X("info")}بعد الإرسال هيتسجل على كل عقد «مراسلة المكتب»، والكرة تبقى عند المكتب، والمتابعة الجاية بكرة.</p></div>`+foot(Object.keys(G).length,"إرسال للمكاتب",false)}
 if(m==="owner"){return head("تغيير المسؤول",`الموظف الجديد هيبقى مسؤول عن الـ${L.length} عقد، وهيوصله إشعار بالقايمة.`)+`<div class="rf-dw"><div class="rf-opts">${OWNERS.map(o=>`<button class="${BK2.ow===o?"on":""}" data-rf-bow="${o}"><span class="rd"></span><span class="t"><b>${o}</b><small>مسؤول عن ${C.filter(c=>c.ow===o).length} عقد دلوقتي</small></span></button>`).join("")}</div>
  ${BK2.ow?`<h4>المراجعة</h4>${pv(L.map(c=>c.ow===BK2.ow?[c.id,"هو المسؤول أصلاً","skip"]:[c.id,`من ${esc(c.ow)} لـ${esc(BK2.ow)}`,"ok"]))}`:""}</div>`+foot(BK2.ow?L.filter(c=>c.ow!==BK2.ow).length:0,"تغيير",!BK2.ow)}
 return ""};
const openB=m=>{BK2={mode:m,step:"",to:"office",ch:"wa",tx:"",nx:"m",ball:"",ow:"",msg:{}};if(m==="step"){const O=bkStepOpts(selC());if(O.length)BK2.step=O[0].st+"|"+O[0].n}
 document.querySelectorAll("[data-rf-bp]").forEach(e=>e.remove());document.body.insertAdjacentHTML("beforeend",`<div class="drawer-ov rf-ov" data-rf-bp><div class="drawer rf-modal">${bulkM()}</div></div>`);ico()};
const closeB=()=>{document.querySelectorAll("[data-rf-bp]").forEach(e=>e.remove());BK2=null};

const offices=()=>{const rows=Object.entries(OFF).map(([o,[nat,rate]])=>{const L=C.filter(c=>c.of===o),la=L.filter(lateArr).length,pre=L.filter(c=>c.st!=="arrival");
  return [o,nat,rate,L.length,la,L.filter(c=>c.ball==="office").length,pre.length?Math.round(pre.reduce((m,c)=>m+c.dc,0)/pre.length):0]}).sort((a,b)=>b[4]-a[4]||a[2]-b[2]);
 return `<div class="card rf-off"><div class="card-h"><div><h3>المكاتب الخارجية</h3><p>مين عنده تأخير، ونسبة التزامه بمدة الوصول (arrival_duration_commitment_rate)</p></div></div>
 <div class="rf-offl">${rows.map(r=>`<button class="rf-o${F.of===r[0]?" on":""}" data-rf-of="${esc(r[0])}"><div class="nm"><b>${esc(r[0])}</b><small>${r[1]} · ${r[3]} عقد شغال</small></div>
 <div class="rt"><span class="meter ${r[2]<70?"r":r[2]<85?"a":"g"}"><i style="width:${r[2]}%"></i></span><small><b class="num">${r[2]}%</b> التزام</small></div>
 <div class="st">${r[4]?`<em class="r num">${r[4]} متأخر وصول</em>`:`<em class="ok">مفيش تأخير</em>`}<small>الكرة عنده في <b class="num">${r[5]}</b> · متوسط <b class="num">${r[6]}</b> يوم</small></div></button>`).join("")}</div></div>`};

S.rcFollow=()=>{const L=filt();
 return `${HEAD("متابعة العقود","إيه المتأخر، وإيه الواقف في مرحلة، وإيه الخطوة الجاية لكل عقد قبل ما العاملة توصل وتتسلم.",B("ghost","file-spreadsheet","تصدير")+B("ghost","file-text","كل العقود",'data-go="contracts"'))}
 ${FLASH?`<div class="rf-flash">${X("check-circle-2")}<span>${FLASH}</span>${UNDO?`<button class="btn btn-ghost sm" data-rf-undo>${X("undo-2")}تراجع</button>`:""}</div>`:""}
 ${hero()}${buckets()}${board()}${stepPanel()}${views()}${fbar()}${chips()}
 <div class="rf-lh">${L.length?`<label class="rf-ck all"><input type="checkbox" data-rf-all${L.every(c=>SEL.has(c.id))?" checked":""}><span>اختيار الـ<span class="num">${L.length}</span> الظاهرين</span></label>`:""}<b>${L.length?`<span class="num">${L.length}</span> عقد`:"مفيش عقود"}</b><small>${F.sort==="pri"?"مترتبة: المتأخر وصول، وبعده اللي عدّى مدة مرحلته، وبعده المتابعات":"مترتبة "+(F.sort==="stage"?"بالأقدم في المرحلة":"بالأقدم من التعاقد")}</small></div>
 <div class="card flush rf-list">${L.length?L.map(row).join(""):`<div class="rf-empty">${X("party-popper")}<b>مفيش عقود بالفلاتر دي</b><small>جرّب تمسح الفلاتر أو تختار مرحلة تانية.</small><button class="btn btn-ghost sm" data-rf-x="all">مسح الفلاتر</button></div>`}
 ${L.length?PAGER(`عرض ${L.length} من ${C.length} عقداً`):""}</div>
 ${offices()}${bulkBar()}`};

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
 const sm=document.querySelector("[data-rf-sm] .rf-modal");if(sm)sm.innerHTML=setM();
 const bp=document.querySelector("[data-rf-bp] .rf-modal");if(bp&&BK2){const sc=bp.querySelector(".rf-dw")?.scrollTop||0;bp.innerHTML=bulkM();const n=bp.querySelector(".rf-dw");if(n)n.scrollTop=sc}ico()};
const openD=(id,to)=>{OPEN=id;const c=C.find(x=>x.id===id);DT={ch:to==="office"||to==="client"?"wa":"call",to:to||"office",tx:to?TPL[to](c):"",nx:"m",ball:"",ask:""};
 if(to==="in"){DT.ch="note";DT.tx=""}
 document.querySelectorAll("[data-rf-dw]").forEach(e=>e.remove());
 document.body.insertAdjacentHTML("beforeend",`<div class="drawer-ov rf-ov" data-rf-dw><div class="drawer rf-drawer">${drawer()}</div></div>`);ico();
 if(to)setTimeout(()=>{const t=document.querySelector("[data-rf-tx]");if(t){t.focus();t.scrollIntoView({block:"center"})}},50)};
const closeD=()=>{document.querySelectorAll("[data-rf-dw]").forEach(e=>e.remove());OPEN=null};

/* ---------- حدود التأخير ---------- */
const setM=()=>`<div class="drawer-h"><div><h3>حدود التأخير</h3><p>الشاشة دي بتحسب «متأخر» و«قرّب يتأخر» من الأرقام دي.</p></div><button class="icon-btn" data-rf-sclose>${X("x")}</button></div>
 <div class="rf-dw"><div class="rf-setg">
 <label class="full"><span>متأخر وصول بعد <small>نفس الرقم في إعدادات الاستقدام</small></span><span class="in"><input type="number" min="1" data-rf-sv="late" value="${SET.late}">يوم من تاريخ العقد</span></label>
 <label class="full"><span>«قرّب يتأخر» قبل الحد بـ ${NEW}</span><span class="in"><input type="number" min="1" data-rf-sv="near" value="${SET.near}">أيام</span></label>
 <h4>المدة المسموحة في كل مرحلة ${NEW}</h4>
 ${STG.map(s=>`<label><span>${X(s[2])}${s[1]}</span><span class="in"><input type="number" min="1" data-rf-sl="${s[0]}" value="${SET.lim[s[0]]}">يوم</span></label>`).join("")}
 </div><p class="hint">${X("info")}أي تغيير هنا بيتسجل في سجل النشاط، ومكانه في إعدادات الاستقدام كمان.</p>
 <div class="rf-sbtn"><button class="btn btn-primary" data-rf-ssave>${X("save")}حفظ</button><button class="btn btn-ghost" data-rf-sclose>إلغاء</button></div></div>`;

Object.assign(T,{rcFollow:{ar:"متابعة العقود",en:"Contract follow-up"}});
Object.keys(S).forEach(k=>{screens[k]=S[k]});

if(!window.__rf){window.__rf=1;
 const flash=(m,undo)=>{FLASH=m;if(!undo)UNDO=null;re();clearTimeout(window.__rfT);window.__rfT=setTimeout(()=>{FLASH="";UNDO=null;re()},undo?9000:3200)};
 const snap=()=>JSON.stringify(C);
 document.addEventListener("click",e=>{if(window.CERP_PAGE!=="rcFollow")return;const t=e.target,c=s=>t.closest(s);let x;
  if((x=c("[data-rf-b]"))){F.b=F.b===x.dataset.rfB?"":x.dataset.rfB;re();return}
  if((x=c("[data-rf-st]"))){F.st=F.st===x.dataset.rfSt?"":x.dataset.rfSt;F.step="";re();if(F.st)document.querySelector(".rf-sp")?.scrollIntoView({behavior:"smooth",block:"nearest"});return}
  if((x=c("[data-rf-step]"))){const v=x.dataset.rfStep;F.step=F.step===v?"":v;re();return}
  if((x=c("[data-rf-pick]"))){x.dataset.rfPick.split(",").filter(Boolean).forEach(id=>SEL.add(id));re();if(x.dataset.rfThen)openB(x.dataset.rfThen);return}
  if((x=c("[data-rf-pill]"))){const[id,j]=x.dataset.rfPill.split(":");const cc=C.find(z=>z.id===id),k=cc.done.indexOf(+j),nm=stepsOf(cc)[+j];if(k>-1){cc.done.splice(k,1);flash(`اتلغت «${nm[0]}» في ${id}`)}else{cc.done.push(+j);cc._just=1;flash(`خلصت «${nm[0]}» في ${id}${nm[2]?" · اتبعت للعميل "+(nm[2]==="wa"?"واتساب":"SMS"):""}`)}return}
  if(c("[data-rf-undo]")){if(UNDO){C=JSON.parse(UNDO);UNDO=null;FLASH="";flash("اترجع التحديث الجماعي")}return}
  if(c("[data-rf-unsel]")){SEL.clear();re();return}
  if((x=c("[data-rf-bk]"))){openB(x.dataset.rfBk);return}
  if(c("[data-rf-bclose]")||t.matches("[data-rf-bp]")){closeB();return}
  if(BK2){
   if((x=c("[data-rf-bo]"))){BK2.step=x.dataset.rfBo;re();return}
   if((x=c("[data-rf-bto]"))){BK2.to=x.dataset.rfBto;if(BK2.to==="in")BK2.ch="note";else if(BK2.ch==="note")BK2.ch="wa";re();return}
   if((x=c("[data-rf-bch]"))){BK2.ch=x.dataset.rfBch;if(BK2.ch==="note")BK2.to="in";re();return}
   if((x=c("[data-rf-bnx]"))){BK2.nx=x.dataset.rfBnx;re();return}
   if((x=c("[data-rf-bball]"))){BK2.ball=x.dataset.rfBball;re();return}
   if((x=c("[data-rf-bow]"))){BK2.ow=x.dataset.rfBow;re();return}
   if(c("[data-rf-bapply]")){const L=selC(),m=BK2.mode,before=snap();let msg="",keep=[];
    if(m==="step"){const[st,n]=BK2.step.split("|");let k=0;L.forEach(cc=>{if(cc.st!==st)return;const j=stepsOf(cc).findIndex(s=>s[0]===n);if(j>-1&&!cc.done.includes(j)){cc.done.push(j);k++}});F.step="";msg=`اتعلّمت «${n}» على ${k} عقد${L.length-k?` · ${L.length-k} اتسابوا`:""}`}
    if(m==="move"){let k=0;L.forEach(cc=>{const nx=nextStage(cc);if(nx&&!reqLeft(cc).length){const from=sLbl(cc.st);cc.st=nx[0];cc.ds=0;cc.done=[];cc.log.push({at:"دلوقتي",by:ME,ch:"note",to:"in",tx:`اتنقل من «${from}» لـ«${nx[1]}» (تحديث جماعي)`});k++}else keep.push(cc.id)});msg=`اتنقل ${k} عقد للمرحلة الجاية${keep.length?` · ${keep.length} لسه مختارين لأن خطواتهم ناقصة`:""}`}
    if(m==="follow"){if(!BK2.tx.trim()){const ta=document.querySelector("[data-rf-btx]");if(ta){ta.classList.add("err");ta.focus()}return}
     L.forEach(cc=>{cc.log.push({at:"دلوقتي",by:ME,ch:BK2.ch,to:BK2.to,tx:BK2.tx.trim()});cc.fu=BK2.nx;if(BK2.ball)cc.ball=BK2.ball});msg=`اتسجلت المتابعة على ${L.length} عقد${BK2.nx?" · المتابعة الجاية "+(BK2.nx==="m"?"بكرة":"بعد "+BK2.nx):""}`}
    if(m==="office"){const G=uniq(L.map(cc=>cc.of));L.forEach(cc=>{cc.log.push({at:"دلوقتي",by:ME,ch:"wa",to:"office",tx:"مراسلة المكتب برسالة جماعية عن عقوده المتأخرة"});cc.ball="office";cc.fu="m"});msg=`اتبعتت ${G.length} رسالة لـ${G.join(" و")} · واتسجلت على ${L.length} عقد`}
    if(m==="owner"){let k=0;L.forEach(cc=>{if(cc.ow!==BK2.ow){cc.ow=BK2.ow;k++}});msg=`بقى ${BK2.ow} مسؤول عن ${k} عقد`}
    closeB();SEL.clear();keep.forEach(id=>SEL.add(id));UNDO=before;flash(msg,1);return}
  }
  if((x=c("[data-rf-of]"))){F.of=F.of===x.dataset.rfOf?"":x.dataset.rfOf;re();document.querySelector(".rf-fbar")?.scrollIntoView({behavior:"smooth",block:"start"});return}
  if(c("[data-rf-mine]")){F.mine=!F.mine;re();return}
  if(c("[data-rf-more]")){F.more=!F.more;re();return}
  if((x=c("[data-rf-view]"))){const v=x.dataset.rfView,o=v[0]==="p"?PRESETS[+v.slice(1)][1]:VIEWS[+v.slice(1)][1];FKEYS.forEach(z=>F[z]=z==="mine"?false:"");Object.assign(F,o);if(FD.some(d=>!d.top&&o[d.k]))F.more=true;re();return}
  if((x=c("[data-rf-vdel]"))){VIEWS.splice(+x.dataset.rfVdel,1);try{localStorage.setItem("rfViews",JSON.stringify(VIEWS))}catch(_){}re();return}
  if(c("[data-rf-vsave]")){const o={};FKEYS.forEach(z=>{if(F[z])o[z]=F[z]});if(!Object.keys(o).length){flash("اختار فلتر الأول وبعدين احفظه");return}
   const nm=(F.vname||"").trim()||"طريقة عرض "+(VIEWS.length+1);VIEWS.push([nm,o]);F.vname="";try{localStorage.setItem("rfViews",JSON.stringify(VIEWS))}catch(_){}flash(`اتحفظت «${nm}» في طرق العرض`);return}
  if((x=c("[data-rf-x]"))){const k=x.dataset.rfX;if(k==="all"){FKEYS.forEach(z=>F[z]=z==="mine"?false:"")}else{F[k]=k==="mine"?false:"";if(k==="st")F.step=""}re();return}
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
  if(el.matches("[data-rf-vname]")){F.vname=el.value;return}
  if(el.matches("[data-rf-tx]")){DT.tx=el.value;el.classList.remove("err");return}
  if(el.matches("[data-rf-btx]")&&BK2){BK2.tx=el.value;el.classList.remove("err");return}
  if(el.matches("[data-rf-bom]")&&BK2){BK2.msg[el.dataset.rfBom]=el.value;return}
  if(el.matches("[data-rf-sv]")){SET[el.dataset.rfSv]=Math.max(1,+el.value||1);return}
  if(el.matches("[data-rf-sl]")){SET.lim[el.dataset.rfSl]=Math.max(1,+el.value||1)}});
 document.addEventListener("change",e=>{if(window.CERP_PAGE!=="rcFollow")return;const el=e.target;if(el.matches("[data-rf-f]")){F[el.dataset.rfF]=el.value;re();return}
  if(el.matches("[data-rf-sel]")){el.checked?SEL.add(el.dataset.rfSel):SEL.delete(el.dataset.rfSel);re();return}
  if(el.matches("[data-rf-all]")){filt().forEach(c=>el.checked?SEL.add(c.id):SEL.delete(c.id));re()}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeD();closeB();document.querySelectorAll("[data-rf-sm]").forEach(x=>x.remove())}});
 /* رابط مباشر: rcFollow.html?b=late | ?st=tazker | ?of=… */
 try{const q=new URLSearchParams(location.search);if(q.get("b"))F.b=q.get("b");if(q.get("st"))F.st=q.get("st");FD.forEach(d=>{if(q.get(d.k)){F[d.k]=q.get(d.k);if(!d.top)F.more=true}});if(q.get("mine"))F.mine=true}catch(_){}
}
});
