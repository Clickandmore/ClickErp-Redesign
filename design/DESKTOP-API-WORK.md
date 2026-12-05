# API برنامج الديسكتوب: الشغل الباقي للباك اند

المواصفات الكاملة في `DESKTOP-BACKEND.md` اللي في نفس المجلد.
تحديث البرنامج والتحكم فيه من الموقع (كروت U1 لـ U6) في `DESKTOP-UPDATE-BACKEND.md`.
الملف ده بيقول إيه اللي اتعمل في كود ClickERP، وإيه الباقي، وإزاي كل مسار جديد يتكتب.
كل المسارات تحت `/api/desktop/v1` في `routes/desktop.php`. آخر حالة: main على `8e99b0f9` (2 ديسمبر 2026).

## 1. إزاي تكتب مسار جديد
كل مسار لازم يعدّي الخمس خطوات دول بالترتيب. لو خطوة منهم ناقصة، المسار مايتدمجش.

1. **الجهاز والموظف:** المسار جوّه `desktop.auth`. الكتابة جوّه `desktop.idempotency`.
2. **الموديول:** `DesktopModules::resolve()`، أو `DesktopRoutes::moduleOpen()` لو المسار مش تبع موديول.
3. **صلاحية نفس شاشة الموقع:** `DesktopRoutes::allows($admin, 'اسم مسار الموقع')`. ماتعملش صلاحية جديدة للبرنامج.
4. **النطاق:** المهام بـ `VisibleTasksScope` و`TaskCenterAccess::allows($task, $action)`. لو السجل برّه النطاق، الرد 404 مش 403.
5. **التنفيذ بنفس service الموقع:** لو المنطق جوّه controller الموقع، انقله لـ service الأول (B5)، وخلّي الاتنين يستخدموه. ماتنسخش المنطق.

وكمان:
- الأخطاء من `DesktopError::abort()` بس، وشكلها `{error, message, errors}`.
- أي خطوة بتعدّل سجل بتاخد `version`. لو النسخة قديمة، الرد 409 `stale` ومعاه السجل الجديد.
- كل تنفيذ بيتسجل بـ `activity('desktop')` ومعاه `via = desktop` و`device_id`، من غير نص رسائل.
- الاختبار في `tests/Feature/Desktop/` فوق `DesktopTestCase`. الحد الأدنى: الصلاحية، والنطاق (404)، وإن `Idempotency-Key` مكرر بيتنفذ مرة واحدة.
- النص العربي في الـ query لازم يتبعت encoded (`urlencode`) في الاختبارات.

## 2. الموجود
| المسار | الحالة |
|---|---|
| `pair` · `device` · `bootstrap` · `prefs` · `web-link` · `screenshots` | على main |
| `modules/{m}/items` (قائمة، تفاصيل، خطوات، متابعة، إنشاء)، مزوّد `tasks` | على main |
| `timer` · `timer/general` · `timer/start` · `stop` · `confirm` · `heartbeat` · `resume` | على main |
| `break/start` · `break/end` · `attendance/check-in` · `attendance/reopen` | على main |
| `day` · `week` · `day/gaps` · `day/report` · `day/close` (والانصراف جوّه `day/close`) | على main |
| `today` · `search` · `changes` | على main |

**الحضور أول قبل المؤقت** (اتقرر 2 ديسمبر 2026):
- لو الموظف مش حاضر وطلب `timer/start`، الرد 409 `check_in_required`، ومعاه `check_in: {message, modes, can_skip, reopen}`.
- البرنامج يعرض سطر واحد «سجّل حضورك وشغّل» بطرق `modes`، ويبعت نفس الطلب تاني ومعاه `check_in: {mode, lat, lng, accuracy, reason}`. الحضور والمؤقت بيتسجلوا مع بعض، ولو واحد فشل، الاتنين بيترجعوا.
- `can_skip = true` معناها إن إعداد الشركة «المؤقت مايشتغلش قبل الحضور» مقفول. ساعتها البرنامج يقدر يعرض «شغّل من غير حضور» ويبعت `without_check_in: true`. ولما الإعداد يتفتح، `bootstrap.features.timer_requires_check_in` بيبقى `true` والخيار ده بيختفي.
- `reopen = true` معناها إن الموظف منصرف، والحضور بيفتح نفس يومه تاني. ولو `modes` فاضية، يبقى يومه اتقفل ومينفعش يتفتح.
- الموظف اللي مش مربوط بملف موارد بشرية، أو الحضور مقفول عنده، مابيتسألش.

**الخمول:** متغطي من غير مسار جديد. `timer/heartbeat` بياخد `idle_since` وبيوقف المؤقت (`reportIdle`)، و`timer/resume` بياخد `add_away` (`resumeAfterAway`). مسار `timer/idle` اللي في المواصفات اتلغى.

## 3. الباقي لنسخة 0.2 (كارت لكل واحد)

### K1. الاختبار (QA)
| المسار | service | صلاحية الموقع |
|---|---|---|
| GET `qa/queue` | `QaService::queue($me)` و`upcoming($me)` | `v2.task-center.qa` |
| GET `qa/tasks/{id}` | `QaService::stage` و`readiness` و`checklistResults` | `v2.task-center.qa` |
| POST `qa/cases/{id}/result` | `QaService::record` | `v2.task-center.tasks.qa.run` |
| POST `qa/tasks/{id}/brief` · `cases` | `saveBrief` · `addCase` | `tasks.qa.brief` · `tasks.qa.cases.store` |
| POST `qa/tasks/{id}/handover` · `receive` · `finish` | `handover` · `receive` · `finish` | `tasks.qa.handover` · `receive` · `finish` |
| POST `qa/cases/{id}/bug` | `spawnBug` | `tasks.qa.run` |

- `result` واحدة من `pass / fail / block / clear`. لو `fail` أو `block`، يبقى `actual` مطلوب.
- الملفات بتترفع multipart، بنفس حد الحجم بتاع الموقع.
- لو الحالة مربوطة ببند في قايمة الاختبار: `recordChecklist` و`clearChecklist`.
- **اختبار القبول:** النتيجة من البرنامج بتعمل نفس `TcTestRun` والتعليق والإشعار اللي بيعملهم الموقع.

### K2. الوارد
| المسار | service | صلاحية الموقع |
|---|---|---|
| GET `inbox` | قائمة `TcInboxItem`، ومعاها `IntakeService::similarTask` لكل عنصر | `v2.task-center.inbox` |
| POST `inbox/{id}/convert` · `merge` · `dismiss` | `convert` · `merge` · `dismiss` | `inbox.convert` · `inbox.merge` · `inbox.dismiss` |

### K3. التسليمات
| المسار | service | صلاحية الموقع |
|---|---|---|
| GET `handoffs?box=in\|out` | `TcHandoff` اللي ليّا أو منّي | `v2.task-center.handoff` |
| POST `handoffs/{id}/accept` · `return` · `remind` | `IntakeService::accept` · `giveBack` · `remind` | `handoff.accept` · `handoff.return` · `handoff.remind` |

إنشاء تسليم موجود خلاص كخطوة `handoff` في `modules/tasks/items/{id}/actions`.
`today.needs_you` بيرجّع `reason.handoff_id`، فالبرنامج يقدر يستلم من «اليوم» على طول.

### K4. تعديل المهمة وملفاتها
| المسار | المصدر | صلاحية الموقع |
|---|---|---|
| PATCH `tasks/{id}` | منطق `BoardController::update` (يتنقل لـ service الأول) | `hr.task-center.tasks.update` |
| POST `tasks/{id}/share` | `TaskBoardController::share` | `v2.task-center.tasks.share` |
| GET/POST `tasks/{id}/files` | نفس رفع المرفقات في الكارت | صلاحية الكارت |
| GET `tasks/{id}/activity` | `tc_task_activities` | `hr.task-center.tasks.show` |

### K5. التسليم للعميل
- POST `tasks/{id}/deliver` بياخد `{delivery_id, follow_up_date}` ويستخدم `delivery_id` و`notifierDelivery`، زي `BoardController` سطر 191.
- POST `tasks/{id}/client-result` بياخد `{result: accepted | returned, note}`. لو `returned`، المهمة بتتنقل بـ `changeStatus`.

### K6. الوقت: الباقي
- GET `timer/recent`: آخر 10 مهام اشتغلت عليها (`tc_time_entries`) وإجمالي اليوم. ده للتشغيل السريع.
- POST `day/midnight` و`day/merge-previous`: مستنيين `WorkDay` يتفعّل (B4). لحد ما يتفعّل، الرد 404.

### K7. أيامي (الموارد)
- GET `hr/attendance?from=&to=` بـ `TeamService::attendanceDays([$me], $from, $to)`، وأقصى مدة 62 يوم.

## 4. الشات الداخلي (نسخة 0.3)
الشات على الموقع موجود على main: حزمة `packages/chat` (موديول `staff_chat`)، ومساراته `v2.chat.*` في `routes/v2.php`، واختباره `tests/Feature/Chat/ChatFoundationTest.php`.
الناقص إن البرنامج يكلّمه بتوكن الجهاز، وشوية إضافات.

**الموقع كمان:** الإضافات C2 لـ C7 للموقع والبرنامج مع بعض، مش للبرنامج بس. كل كارت بيتعمل مرة واحدة في `ChatMessenger` والـ controllers، والموقع (`packages/chat/ui`) والبرنامج الاتنين يستخدموه.
التصميم على الموقع: شاشة «الدردشة الداخلية» (`staffChat.html`، والكود في `assets/chat/sc.js`)، وزرار الدردشة في الشريط العلوي بيفتح درج جنب أي شاشة على قناة الموديول بتاعها.

| الكارت | اللي يتضاف في واجهة الموقع (`packages/chat/ui`) |
|---|---|
| C2 | البحث فوق القايمة الجانبية بيدوّر في كل قنواتي (دلوقتي جوّه القناة بس) |
| C3 | `useChatUpdates` يشترك في `CxRealtime` موضوع `chat` بدل السؤال المتكرر |
| C4 | «تعديل» و«حذف» على رسالتي جوّه المهلة، و«(معدّلة)» على الرسالة، وسهم ↑ يعدّل آخر رسالة |
| C5 | نقطة الحالة على الصورة، والتفاصيل (حاضر، بريك، مؤقت) لصاحب صلاحية عرض الحضور، وشاشة «الزملاء» |
| C6 | «المميّزة» فوق الأقسام، و«المحفوظ» و«المسودات والمجدولة»، وزرار «إرسال لاحقاً» |
| C7 | كارت رسالة النظام بأزراره، و«تحويل إلى مهمة» في «المزيد» |
| الأقسام | القنوات متجمّعة حسب `chat_channels.module`، وتبويب «السجلات» في القناة، وإرفاق سجل من الموديول |

### C1. الشات بتوكن الجهاز (أول حاجة)
- مجموعة `chat/*` في `routes/desktop.php` بتنادي نفس controllers الحزمة (`ChatController` و`ChatMessageController`) من غير نسخ.
- الفحص: موديول `staff_chat` مفتوح، و`DesktopRoutes::allows($admin, 'v2.chat.index')`، وصلاحية القناة من `ChatAccess` زي ما هي. القناة اللي الموظف مش عضو فيها ترجع 404.
- `bootstrap.features.chat = true` لما ده يتحقق.
- المسارات اللي البرنامج بيستخدمها دلوقتي (من `docs/API-REQUIRED.md` في Click-Desktop):

| المسار | الرد |
|---|---|
| GET `chat/channels` | `{channels, people}` (`ChannelDirectory::sidebar`) |
| GET `chat/channels/{id}/messages?before=&after=` | `{messages, has_more}` |
| POST `chat/channels/{id}/messages` `{body, thread_root_id?}` | `{message}` |
| GET `chat/messages/{id}/thread` | `{root, replies}` |
| POST `chat/channels/{id}/read` `{message_id}` | |
| POST `chat/messages/{id}/reactions` `{emoji}` | `{reactions}` |
| POST `chat/direct` `{user_ids}` | `{channel}` |
| POST `chat/uploads` · GET `chat/attachments/{id}` | المرفقات |

- الإرسال والرفع جوّه `desktop.idempotency`، والحدود زي الموقع (إرسال 120 في الدقيقة).
- **الاختبار:** موديول مقفول = 404، ومن غير صلاحية = 403، وقناة مش عضو فيها = 404، ونفس `Idempotency-Key` = رسالة واحدة.

### C2. بحث في كل قنواتي
GET `chat/search?q=` بيدوّر في القنوات اللي الموظف عضو فيها بس، ويرجّع `{messages}` بنفس شكل `ChatPresenter`. الموجود دلوقتي بحث جوّه قناة واحدة (`channels.search`).

### C3. التحديث اللحظي (B6)
- POST `realtime/auth` بيوقّع القناة بنفس `RealtimeHub::authorize`، بس برّه `v2.task-center.*` عشان مايتقفلش مع مركز المهام.
- الـ scope للشات والحضور بس.
- لحد ما يخلص، البرنامج بيسأل كل 10 ثواني.

### C4. تعديل وحذف رسالتي
- PATCH و DELETE `chat/messages/{id}`: صاحب الرسالة بس، وجوّه مهلة من إعدادات الشات.
- يتعمل في `ChatMessenger`، والموقع والبرنامج الاتنين يستخدموه.

### C5. حالة الزملاء
GET `chat/presence?ids=` بيرجّع متصل أو غير متصل للكل. تفاصيل الحضور والبريك والمؤقت تظهر بس للي معاه صلاحية عرض الحضور.

### C6. محفوظ ومميّزة وإرسال بعدين
- الجداول: `chat_saved`، و`chat_channel_members.starred_at`، و`chat_scheduled` ومعاه أمر بيشتغل كل دقيقة.
- المسارات: `chat/saved` و`chat/channels/{id}/star` و`chat/scheduled`.

### C7. رسائل النظام بأزرار، والتحويل لمهمة (بعد مزوّدات الموديولات)
- POST `chat/messages/{id}/actions/{action}` بيعدّي على `DesktopModule::act`، والصلاحية بتتفحص وقت الضغط. أول واحد ينفّذ بيقفل الأزرار عند الكل.
- POST `chat/messages/{id}/to-item` بيعمل مهمة أو متابعة، وبيحفظ رابط الرسالة.

**ثابت في كل الكروت:** المدير مايقراش المباشر. نص الرسائل مايدخلش سجل النشاط. المكالمات و«يكتب الآن» مش في النسخة دي.

**الترتيب:** C1، بعدها C2 وC3، بعدها C4 وC5، بعدها C6، وفي الآخر C7.

## 5. باقي 0.3
الإشعارات، والزملاء، وملفاتي، والبحث الموسّع، والفريق: الأقسام 8 و10 من `DESKTOP-BACKEND.md`.

## 6. ترتيب مقترح
1. **K3 ثم K1:** بيعتمدوا على نفس الـ services، ومحتاجين نقل قليل للمنطق.
2. **K6 وK7:** قراءة بس.
3. **K2.**
4. **K4 وK5:** محتاجين نقل منطق `BoardController` لـ service الأول.

كل كارت يتعمل في فرع لوحده من main، ومعاه اختباراته، وينزل بـ PR.
