/* النسخة والتحديث (v1.99) «جديد». مأخوذ من click-desktop src/updater.js:
   البرنامج بيسأل ClickERP كل 4 ساعات (GET /api/desktop/v1/update)، والسيرفر بيجيب النسخة من GitHub Release.
   ويندوز ولينكس AppImage: النسخة بتنزل في الخلفية وبتتثبت لوحدها لما البرنامج يتقفل، أو على طول بـ «حدّث دلوقتي».
   الماك (من غير توقيع Apple) والـ deb: بيقول إن فيه نسخة ويفتح رابط التحميل.
   required = النسخة أقدم من «أقل نسخة مسموحة» في إعدادات الشركة: بتتثبت على طول، والمؤقت على السيرفر فمابيقفش.
   الحالات: none · chk · dl · ready · mac · req · inst */
const UP={st:"none",v:"0.4.0",nv:"0.4.1",p:0,at:"من 12 دقيقة",size:"86 م.ب",tm:null,seen:0};
const UPNEW=[["timer","المؤقت بيكمّل بعد ما الجهاز يصحى من السكون"],["message-circle","الرد على رسالة من الإشعار نفسه"],["bug","حل مشكلة البار لما الشاشة التانية تتشال"]];
const upOn=()=>["dl","ready","mac","req"].includes(UP.st);
const upBar=()=>`<span class="dk-upb"><i style="width:${UP.p}%"></i></span>`;
/* الخانة تحت «تخصيص» في الشريط: النسخة بس، ولما يبقى فيه تحديث تبقى زرار واضح */
const upChip=()=>{const s=UP.st;
 if(s==="dl")return `<button class="dk-ver dl" data-a="pop|upd" title="تحديث ${UP.nv} بينزل">${X("download")}<small class="num">${UP.p}%</small>${upBar()}</button>`;
 if(s==="ready"||s==="mac")return `<button class="dk-ver go" data-a="pop|upd" title="نسخة ${UP.nv} جاهزة">${X("circle-arrow-up")}<small>تحديث</small><b class="num">${UP.nv}</b></button>`;
 if(s==="req")return `<button class="dk-ver req" data-a="pop|upd">${X("circle-alert")}<small>تحديث لازم</small></button>`;
 return `<button class="dk-ver" data-a="upgo" title="نسخة البرنامج"><small class="num" dir="ltr">v${UP.v}</small></button>`};
/* كارت التحديث: نفسه في «تخصيص» وفي النافذة */
const upCard=()=>{const s=UP.st,mac=s==="mac";
 const head=s==="dl"?["download","بينزل في الخلفية",`${UP.p}% من ${UP.size}. كمّل شغلك عادي.`]:s==="ready"?["circle-check-big","جاهز للتثبيت","هيتثبت لوحده لما تقفل البرنامج، أو حدّث دلوقتي."]:mac?["circle-arrow-up","نسخة جديدة متاحة","على الماك بتنزّلها وتثبتها بنفسك، دقيقة واحدة."]:["circle-alert","التحديث ده لازم","الشركة وقفت النسخ الأقدم من "+UP.nv+"."];
 const acts=s==="dl"?btn("ghost","","هيتثبت لما يخلص","soon|أول ما ينزل هتلاقي «حدّث دلوقتي»")
  :s==="ready"||s==="req"?`${btn("primary","refresh-cw","حدّث دلوقتي","upnow")}${s==="ready"?btn("ghost","","لما أقفل البرنامج","uplater"):""}`
  :`${btn("primary","download","نزّل النسخة","upmacdl")}${btn("ghost","","بعدين","uplater")}`;
 return `<div class="dk-upc s-${s}"><div class="hd"><span class="i">${X(head[0])}</span><div><b><bdi dir="ltr">Click ${UP.nv}</bdi> <em>${head[1]}</em></b><small>${head[2]}</small></div></div>${s==="dl"?upBar():""}
 <h3>الجديد في النسخة دي</h3><ul>${UPNEW.map(n=>`<li>${X(n[0])}<span>${n[1]}</span></li>`).join("")}</ul>
 ${mac?`<ol class="st"><li>الملف بينزل من المتصفح <span class="num" dir="ltr">Click-${UP.nv}-mac-arm64.dmg</span></li><li>افتحه واسحب Click على فولدر Applications</li><li>اختار «استبدال». بياناتك والمؤقت زي ما هم</li></ol>`:""}
 <p class="nt">${X("shield-check")}<span>${mac?"المؤقت على السيرفر، فمابيقفش وانت بتحدّث.":"البرنامج هيقفل ويفتح تاني في ثواني، والمؤقت على السيرفر فمابيقفش."}</span></p>
 <div class="ac">${acts}</div></div>`};
/* «تخصيص ← البرنامج» */
const upSet=()=>`<h2>البرنامج</h2><div class="dk-card dk-upv"><img src="../assets/desktop/mark-light.svg" alt=""><div><b><bdi dir="ltr">Click ${UP.v}</bdi></b><small>${UP.st==="chk"?"بيدوّر على تحديث…":upOn()?"فيه نسخة أحدث: <b class='num'>"+UP.nv+"</b>":"انت على آخر نسخة"} · آخر فحص ${UP.at}</small></div>${UP.st==="chk"?`<span class="dk-spin">${X("loader-circle")}</span>`:upOn()?"":btn("ghost","refresh-cw","دوّر على تحديث","upchk")}</div>
 ${upOn()?upCard():""}
 <div class="dk-card pad">${row("التحديث","الشركة اختارت: بيتثبت لوحده لما البرنامج يتقفل",`<span class="dk-tag">تلقائي</span>`)}${row("الجهاز",UP.st==="mac"?"ماك: التحديث بيتنزّل من المتصفح":"ويندوز: بينزل ويتثبت لوحده",`<span class="num" dir="ltr">${UP.st==="mac"?"mac-arm64":"win-x64"}</span>`)}${row("المظهر","شاشات الموقع جوّه البرنامج بتفضل فاتحة",`<span class="dk-seg">${[["light","فاتح"],["dark","ليلي"],["auto","زي الجهاز"]].map(x=>`<button class="${(DB.th||"light")===x[0]?"on":""}" data-a="th|${x[0]}">${x[1]}</button>`).join("")}</span>`)}${row("مربوط بـ",R().co,btn("ghost","unlink","افصل","soon|الفصل بيوقف المؤقت واللقطات على الجهاز ده"))}</div>`;
/* سطر في قائمة «حسابي» لما يبقى فيه تحديث */
const upMe=()=>UP.st==="ready"||UP.st==="mac"?`<button data-a="pop|upd">${X("circle-arrow-up")}<span>تحديث ${UP.nv} جاهز</span></button>`:"";
/* التحديث اللازم والتثبيت: بيغطوا الشباك */
const upLock=()=>UP.st==="inst"?`<div class="dk-ulk"><div><span class="dk-spin big">${X("loader-circle")}</span><b>بيتحدّث لـ <span class="num" dir="ltr">${UP.nv}</span></b><small>البرنامج هيقفل ويفتح تاني لوحده. المؤقت شغال على السيرفر.</small></div></div>`
 :UP.st==="req"?`<div class="dk-ulk"><div class="box"><img src="../assets/desktop/mark-light.svg" alt=""><b>حدّث Click عشان تكمّل</b><small>نسختك <span class="num" dir="ltr">${UP.v}</span> مابقتش مسموحة في الشركة. التحديث جاهز ومش هياخد دقيقة.</small>${upCard()}</div></div>`:"";
Object.assign(MODS,{upd:()=>["تحديث البرنامج",upCard()]});
const upDl=(then)=>{clearInterval(UP.tm);UP.st="dl";UP.p=0;UP.tm=setInterval(()=>{UP.p=Math.min(100,UP.p+7+Math.round(Math.random()*9));if(UP.p>=100){clearInterval(UP.tm);then()}render()},420)};
const upReady=()=>{UP.st="ready";UP.at="دلوقتي";if(STAGE==="bar")return;say("هيتثبت لوحده لما تقفل البرنامج، أو حدّث دلوقتي.","تحديث Click "+UP.nv+" جاهز","pop|upd")};
Object.assign(A,{
 upgo:()=>{goV("set");SETT="up"},
 upchk:()=>{UP.st="chk";setTimeout(()=>{UP.st="none";UP.at="دلوقتي";say("انت على آخر نسخة، "+UP.v);render()},1100)},
 uplater:()=>{MOD=null;say(UP.st==="mac"?"هنفكّرك بكرة الصبح":"هيتثبت لما تقفل البرنامج")},
 upmacdl:()=>{MOD=null;say("المتصفح بينزّل Click-"+UP.nv+"-mac-arm64.dmg")},
 upnow:()=>{MOD=null;clearInterval(UP.tm);UP.st="inst";setTimeout(()=>{const o=UP.v;UP.v=UP.nv;UP.nv=UP.nv.replace(/\d+$/,d=>+d+1);UP.st="none";UP.at="دلوقتي";say("اتحدّث من "+o+" لـ "+UP.v+". المؤقت ماوقفش.");render()},2600)}});
EV.updl=()=>{UP.v="0.4.0";upDl(upReady)};
EV.uprd=()=>{clearInterval(UP.tm);upReady()};
EV.upmac=()=>{clearInterval(UP.tm);UP.st="mac";say("على الماك بتنزّلها من المتصفح.","نسخة جديدة من Click ("+UP.nv+")","pop|upd")};
EV.upreq=()=>{clearInterval(UP.tm);MOD=null;UP.st="req";UP.p=100};
/* للمراجعة: ?up=dl|ready|mac|req يفتح الموقف على طول، و&set=1 يفتح «تخصيص ← البرنامج»، و&bar=1 البار العائم */
setTimeout(()=>{const q=new URLSearchParams(location.search),u=q.get("up"),k={dl:"updl",ready:"uprd",mac:"upmac",req:"upreq"}[u];const b=q.get("bar");if(b)STAGE="bar";if(k)EV[k]();if(b&&k&&u!=="dl")UP.bp=1;if(q.get("set"))A.upgo();if(k||b||q.get("set"))render()},0);
/* البار العائم (v2.00): التحديث بيظهر فيه كمان، لأن الشباك ممكن يفضل مقفول طول اليوم */
const upBarB=()=>{const s=UP.st;
 if(s==="dl")return `<button class="dk-upbb dl" data-a="upbp" title="تحديث ${UP.nv} بينزل">${X("download")}<span class="num">${UP.p}%</span><i style="width:${UP.p}%"></i></button>`;
 if(s==="ready"||s==="mac")return `<button class="dk-upbb go" data-a="upbp" title="نسخة ${UP.nv} جاهزة">${X("circle-arrow-up")}<span>تحديث</span></button>`;
 if(s==="req")return `<button class="dk-upbb req" data-a="upbp">${X("circle-alert")}<span>تحديث لازم</span></button>`;
 if(s==="inst")return `<span class="dk-upbb dl"><span class="dk-spin">${X("loader-circle")}</span><span>بيتحدّث</span></span>`;return ""};
const upBp=()=>{const s=UP.st,mac=s==="mac";if(!upOn()&&s!=="inst")return "";
 const body=s==="inst"?`<p class="dk-upbp-t"><span class="dk-spin">${X("loader-circle")}</span>بيتحدّث لـ <bdi dir="ltr">${UP.nv}</bdi>. البار هيرجع في ثواني، والمؤقت شغال.</p>`
 :s==="dl"?`<p class="dk-upbp-t">بينزل في الخلفية، ${UP.p}% من ${UP.size}. كمّل شغلك.</p>${upBar()}`
 :`<p class="dk-upbp-t">${s==="req"?"النسخة دي لازم عشان تكمّل.":mac?"على الماك بتنزّلها من المتصفح وتثبتها.":"جاهز. هيتثبت لوحده لما تقفل البرنامج."} المؤقت مش هيقف.</p><div class="ac">${mac?btn("primary","download","نزّل النسخة","upmacdl"):btn("primary","refresh-cw","حدّث دلوقتي","upnow")}${s==="req"?"":btn("ghost","",mac?"بعدين":"لما أقفل","uplater")}</div>`;
 return `<div class="dk-bp dk-upbp"><div class="hd"><span class="i s-${s}">${X(s==="req"?"circle-alert":s==="dl"||s==="inst"?"download":"circle-arrow-up")}</span><b><bdi dir="ltr">Click ${UP.nv}</bdi></b><button class="lk" data-a="upnew">الجديد فيها</button>${s==="inst"?"":ic("x","اقفل","upbp")}</div>${body}</div>`};
Object.assign(A,{upbp:()=>{UP.bp=UP.bp?0:1;BARPOP=0;BL=0},upnew:()=>{STAGE="app";UP.bp=0;MOD={k:"upd"}}});
{const n=A.upnow,l=A.uplater,m=A.upmacdl;A.upnow=()=>{n();if(STAGE==="bar")UP.bp=1;setTimeout(()=>{UP.bp=0;render()},2700)};A.uplater=()=>{UP.bp=0;l()};A.upmacdl=()=>{UP.bp=0;m()}}
/* لما التحديث يجهز والبرنامج متصغّر للبار، البار بيفتح الكارت مرة واحدة */
{const r=upReady;EV.updl=()=>{UP.v="0.4.0";upDl(()=>{r();if(STAGE==="bar"&&!UP.seen){UP.seen=1;UP.bp=1}})}}
