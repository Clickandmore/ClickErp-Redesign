/* البصمة (UPD-1092) «جديد»: حضور الموظف من جهاز الفرع (D3)، وربط كمبيوتر البصمة (D1) وحالته (D2) للمدير بس.
   الكمبيوتر بيسحب ويرفع بس، والحساب كله على السيرفر. الجهاز قراءة بس: مفيش مسح ولا تعديل. */
const FPB="الفرع الرئيسي",FPIP="192.168.1.201";
const fp=()=>S.fp||(S.fp={st:3,up:1,q:0,src:"dev",ps:[[542,"حضور"]],pull:1,unk:[],err:"",add:0,ip:FPIP,log:[["09:03","g","اترفعت 14 بصمة"],["08:58","g","الجهاز اتصل"],["08:57","n","الكمبيوتر اشتغل، والخدمة بدأت لوحدها"]]});
const fpLog=(c,t)=>{fp().log.unshift([tm(NOW()),c,t]);fp().log.length=Math.min(fp().log.length,8)};
const fpSrc=()=>S.noin?"":fp().src==="dev"?"جهاز "+FPB:S.plc==="home"?"عن بعد":"من البرنامج";
const fpTag=()=>S.noin?"":`<span class="fp-src">${X(fp().src==="dev"?"fingerprint":S.plc==="home"?"house":"map-pin")}${fpSrc()}</span>`;
const fpDown=()=>fp().up?"":`<div class="dk-fix fp-dn">${X("wifi-off")}<div><b>جهاز ${FPB} مش بيوصل للنظام من ${num("08:40")}</b><small>ابصم عادي: بصمتك محفوظة على الجهاز وهتظهر بوقتها الأصلي لما يرجع. مستعجل؟ سجّل من هنا.</small></div></div>`;
/* D3: بصمات النهارده عند الموظف */
const fpDay=()=>{const L=fp().ps;return `<h3>بصماتك النهارده</h3><div class="dk-list">${L.map((p,i)=>`<div class="dk-need"><span class="i">${X("fingerprint")}</span><div class="b"><b class="num">${tm(p[0])}</b><small>جهاز ${FPB}</small></div><em class="st t-${p[1]==="حضور"?"g":"n"}">${p[1]||(i===L.length-1?"انصراف لو دي الأخيرة":"في النص")}</em></div>`).join("")||empty("fingerprint","مفيش بصمات النهارده",S.noin?"":"حضورك متسجل "+fpSrc())}</div><p class="dk-hint" style="margin-top:10px">${X("info")}أول بصمة حضور، وآخر بصمة انصراف لما يوم الشغل يتقفل ${CUT}. فيه غلط؟ اطلب تصحيح بصمة.</p>`};
/* D1 + D2 */
const fpStep=(n,t,s,on,done,body)=>`<li class="${done?"ok":on?"on":""}"><i>${done?X("check"):num(n)}</i><div><b>${t}</b><small>${s}</small>${on&&!done?body:""}</div></li>`;
const fpPair=f=>`<h2>كمبيوتر البصمة</h2><p class="dk-p">كمبيوتر واحد في كل فرع، على نفس شبكة الجهاز، ويفضل شغال وقت الدوام. مش على لاب موظف.</p>
 <ol class="dk-card fp-steps">${fpStep(1,"اربط الكمبيوتر بالفرع","الكود من الموقع: الموارد ← أجهزة البصمة",f.st===0,f.st>0,`<form data-f="fpc" class="fp-f"><input name="c" required dir="ltr" autocomplete="off" placeholder="كود الربط" aria-label="كود الربط" maxlength="9"><button class="btn btn-primary dk-b">${X("link")}اربط</button></form>`)}
 ${fpStep(2,"عرّف الجهاز","من الجهاز: Menu ← Comm. ← Ethernet",f.st===1,f.st>1,`<form data-f="fpt" class="fp-f c"><label>IP الجهاز<input name="ip" required dir="ltr" value="${esc(f.ip)}"></label><label>البورت<input name="pt" required dir="ltr" inputmode="numeric" value="4370"></label><label>Comm Key<input name="k" type="password" dir="ltr" autocomplete="off" placeholder="فاضي لو 0"></label><button class="btn btn-primary dk-b">${X("plug-zap")}اختبر الاتصال</button></form>${f.err?`<p class="fp-err" role="alert">${X("circle-alert")}${f.err}</p>`:""}<p class="dk-hint">${X("lock")}Comm Key بيفضل على الكمبيوتر ده بس، ومابيتبعتش للسيرفر.</p>`)}
 ${fpStep(3,"راجع وابدأ","قراءة بس: مفيش مسح ولا تعديل على الجهاز",f.st===2,f.st>2,`<div class="fp-kv"><div><small>الموديل</small><b>ZKTeco MB2000</b></div><div><small>الرقم التسلسلي</small><b class="num" dir="ltr">CKX2240019</b></div><div><small>موظفين على الجهاز</small><b class="num">38</b></div><div><small>فرق الوقت</small><b>4 ثواني</b></div></div>${btn("primary","play","ابدأ السحب","fpgo")}${btn("ghost","arrow-right","رجوع","fpbk")}`)}</ol>`;
const fpStat=f=>`<div class="dk-hh"><h2>كمبيوتر البصمة</h2><div class="dk-bg">${btn("ghost","refresh-cw","اسحب دلوقتي","fppull",NET?"":"disabled")}${btn("ghost","plus","أضف جهاز","fpadd")}</div></div>
 <div class="fp-hero ${f.up?NET?"g":"a":"r"}">${X(f.up?NET?"circle-check":"cloud-off":"wifi-off")}<div><b>${f.up?NET?"شغال، وآخر رفع من أقل من دقيقة":"النت قاطع، والبصمات محفوظة":"الجهاز مش بيرد من 08:40"}</b><small>${f.up?NET?FPB+" · خدمة ويندوز بتشتغل مع فتح الكمبيوتر":f.q+" بصمة مستنية الرفع بوقتها الأصلي":"اتأكد إن الجهاز منوّر وكابل الشبكة راكب، وإن الـ IP لسه "+num(f.ip)}</small></div>${f.up?"":btn("primary","plug-zap","جرّب تاني","fpre")}</div>
 <div class="dk-card pad"><div class="dk-tot" style="margin:14px 0"><div class="g"><small>بصمات النهارده</small><b class="num">${31+f.ps.length}</b></div><div class="${f.q?"a":""}"><small>مستنية الرفع</small><b class="num">${f.q}</b></div><div><small>آخر سحب</small><b class="num">${f.up?tm(NOW()):"08:40"}</b></div><div class="${f.unk.length?"a":""}"><small>أكواد مش معروفة</small><b class="num">${f.unk.length}</b></div></div></div>
 <h3 class="dk-h3">الأجهزة</h3><div class="dk-list"><div class="dk-need"><span class="dot ${f.up?"g":"r"}"></span><div class="b"><b>جهاز ${FPB}</b><small>ZKTeco MB2000 · <span class="num" dir="ltr">${esc(f.ip)}:4370</span> · <span class="num" dir="ltr">CKX2240019</span></small></div><span>${f.up?"فرق الوقت "+num(4)+" ثواني":"واقف"}</span></div></div>
 ${f.unk.length?`<h3 class="dk-h3">أكواد مش معروفة</h3><div class="dk-list">${f.unk.map(u=>`<div class="dk-need"><span class="i">${X("user-x")}</span><div class="b"><b>كود ${num(u[0])}</b><small>${u[1]} بصمة، محفوظة ومش محسوبة لحد ما تتربط</small></div>${btn("ghost","link","اربطه بموظف","fplk|"+u[0])}</div>`).join("")}</div>`:""}
 <h3 class="dk-h3">السجل</h3><div class="dk-list">${f.log.map(l=>`<div class="dk-need"><span class="dot ${l[1]}"></span><div class="b"><b>${l[2]}</b></div><span class="num">${l[0]}</span></div>`).join("")}</div>
 <p class="dk-hint" style="margin-top:12px">${X("moon")}اقفل السكون من إعدادات الطاقة في ويندوز، وإلا السحب بيقف.</p>${btn("ghost","unlink","افصل الكمبيوتر","fpun")}`;
const fpSet=()=>{const f=fp();return f.st<3?fpPair(f):fpStat(f)};
F.fpc=f=>{if(f.elements.c.value.replace(/\W/g,"").length<6){say("الكود 6 حروف أو أرقام على الأقل");return}fp().st=1;say("الكمبيوتر اتربط بـ"+FPB+". الكود مابيتستخدمش تاني")};
F.fpt=f=>{const x=fp(),ip=f.elements.ip.value.trim();x.ip=ip;if(ip!==FPIP){x.err="الجهاز مش بيرد على "+esc(ip)+". راجع الـ IP وإن الكمبيوتر على نفس الشبكة.";return}if(f.elements.k.value&&f.elements.k.value!=="1234"){x.err="الجهاز رد، بس Comm Key غلط.";return}x.err="";x.st=2};
Object.assign(A,{fpgo:()=>{fp().st=3;fp().up=1;fpLog("g","الربط خلص، واتسحبت بصمات النهارده");say("السحب بدأ. الحضور بيظهر خلال دقيقة")},fpbk:()=>{fp().st=1},fpadd:()=>{fp().st=1;fp().err="";fp().ip=""},
 fppull:()=>{if(!fp().up)return say("الجهاز مش بيرد");fpLog("g","سحب يدوي: مفيش بصمات جديدة");say("مفيش بصمات جديدة")},fpre:()=>EV.fpdown(),
 fpun:()=>{MOD={k:"fpun"}},fpunok:()=>{MOD=null;Object.assign(fp(),{st:0,err:""});say("الكمبيوتر اتفصل، والتوكن اتلغى")},
 fplk:c=>{MOD={k:"fplk",c}},fplkok:(c,k)=>{fp().unk=fp().unk.filter(u=>u[0]!==c);MOD=null;fpLog("g","كود "+c+" اتربط بـ"+nm(k));say("الكود اتربط، وبصماته القديمة اتحسبت")}});
Object.assign(MODS,{fpun:()=>["تفصل كمبيوتر البصمة؟",`<div class="dk-stp"><p>حضور ${FPB} هيقف لحد ما تربط كمبيوتر تاني. البصمات بتفضل على الجهاز.</p></div><div class="dk-mf" style="padding:0 20px 18px">${btn("primary","unlink","افصل","fpunok")}${btn("ghost","","إلغاء","mx")}</div>`],
 fplk:m=>["كود "+m.c+" بتاع مين؟",pick((R().mgr||[]).map(k=>`<button data-a="fplkok|${m.c}|${k}">${av(k,"sm")}<span>${nm(k)}</span></button>`))]});
/* مواقف */
EV.fpin=()=>{const f=fp(),n=NOW();if(!f.up){say("البصمة محفوظة على الجهاز، وهتظهر لما يرجع");f.q++;return}
 if(S.noin){S.noin=0;S.inm=n;S.seg=[];f.src="dev";f.ps=[[n,"حضور"]];say("حضرت "+tm(n)+" من جهاز "+FPB,"بصمتك وصلت","hrt2|att")}
 else{f.ps.push([n,""]);say(f.src==="dev"?"اتسجلت "+tm(n)+". لو دي آخر بصمة هتتحسب انصراف":"حضورك متسجل "+tm(S.inm)+" "+fpSrc()+"، والبصمة اتحفظت من غير سجل تاني","بصمتك وصلت","hrt2|att")}};
A.hrt2=t=>{HRT=t;TOAST=[];goV("w:hr")};
EV.fpnight=()=>{const d=S.wk[1];if(!S.fpn){S.fpn=1;d[2]+=90;d[4]="انصراف 01:30"}say("بصمة 01:30 اتحسبت انصراف يوم الاثنين، مش حضور يوم جديد","بصمتك وصلت","fpwk")};
A.fpwk=()=>{TOAST=[];TMT="week";goV("time")};
EV.fpdown=()=>{const f=fp();f.up=f.up?0:1;fpLog(f.up?"g":"r",f.up?"الجهاز رجع، واترفع المتأخر بوقته":"الجهاز مش بيرد");if(f.up&&f.q){f.ps.push([NOW(),""]);f.q=0}say(f.up?"جهاز الفرع رجع، والبصمات المتأخرة اتسجلت بوقتها":"جهاز الفرع واقف"+(R().mgr?". اتبعت تنبيه ليك":""),R().mgr?"جهاز البصمة":null,"fpset")};
EV.fpunk=()=>{const f=fp();if(!f.unk.length)f.unk=[["112",4]];fpLog("a","كود 112 مش معروف");say("كود 112 بصم ومش مربوط بموظف","جهاز البصمة","fpset")};
EV.fpnew=()=>{Object.assign(fp(),{st:0,err:"",ip:FPIP});A.fpset()};
A.fpset=()=>{TOAST=[];SETT=R().mgr?"fp":"ws";goV(R().mgr?"set":"today")};
