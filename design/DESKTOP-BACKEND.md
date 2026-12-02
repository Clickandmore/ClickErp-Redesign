# برنامج الديسكتوب — المطلوب من الباك اند والـ API

لفريق الباك اند. مكتوب من قراءة `clickerp/main` عند `ae725abd6` (2026-12-01)، من غير تشغيل. لو الكود اختلف، الكود هو المرجع.
النموذج: `desktop/` · التصميم: `DESKTOP-APP.md` · الشات: `CLICKERP2_HANDOFF.md` على `feature/staff-chat`.

> **حالة التنفيذ والشغل الباقي للباك اند:** `DESKTOP-API-WORK.md`.

## 1. الخلاصة
**الفصل بين الموديولات موجود ومش هيتبني من جديد.** المطلوب طبقة API تستخدمه، و6 تعديلات في الكود القديم (القسم 4).
البرنامج مايقررش صلاحيات: بيعرض اللي السيرفر رجّعه بس.

## 2. الموجود ونستخدمه زي ما هو
| الحاجة | الكود |
|---|---|
| نوع البرنامج (recruitment / general / tasks) | `config/product_profiles.php` · `SystemModuleManager::productProfileKey()` |
| الموديول شغال ومتاح للنوع | `SystemModuleManager::isOpen` · `isAvailableForProfile` · `disabledModuleForRoute` |
| فتح وقفل شاشة لنوع | `ScreenProfiles` |
| القائمة بعد النوع والموديول والصلاحية | `App\Support\V2\Navigation::forAdmin($admin)` |
| صلاحية أي مسار | `Design::adminCan($admin, $route)` · `McpTool::routeAllows()` (موديول مقفول + صلاحية) |
| توكن يدخّل الموظف تحت guard `admin` | `AuthenticateMcpToken` (المثال اللي نمشي عليه) |
| «محتاجك» | `NeedsAttentionTool`: كل قسم بصلاحية شاشته وبالفرع |
| المهام | `TaskCenterService` و`VisibleTasksScope` و`TaskCenterAccess` |
| متابعة العقود | `RecruitmentFollowBoard::rows/stages` · `RecruitmentFollowActions::toggleStep/move/followUp` |
| الحضور والبريك في كل الأنواع | `GeoAttendance` (موديول `geo_attendance` مستقل عن مركز المهام) |
| تقرير اليوم وقفل اليوم | `TaskCenterCloseDayService` · `v2.task-center.checkin.report` |
| الانصراف المنسي | `handleForgottenCheckouts` (تذكير وقفل تلقائي) |
| التحديث اللحظي | `RealtimeHub` · `RealtimeSettings` |

## 3. قاعدة الفصل (في كل طلب، بالترتيب)
1. الجهاز شغال، والموظف مش موقوف، والمكتب اشتراكه ساري (423)، والنظام مش في صيانة (503).
2. الموديول متاح لنوع البرنامج ومفتوح، وإلا **404 `module_closed`**.
3. صلاحية **نفس مسار الموقع**، وإلا **403 `forbidden`**. مفيش صلاحيات جديدة للبرنامج غير `desktop_access`.
4. الفرع: `BranchScope` شغال لأن guard `admin` متسجل.
5. السجل نفسه: scope الموديول (`VisibleTasksScope` وأمثاله). اللي مايشوفهوش يرجع **404** مش 403.
6. التنفيذ بنفس service الموقع، فالقيود والسجل والإشعارات واحدة.

قائمة البرنامج متخزّنة دقايق (`Navigation::permissionMap`)، فهي للعرض بس. الفحص الفعلي مع كل طلب.

**تفاصيل لازم تتظبط في الـ middleware (مفيش session):**
- `DesignPermissions::active()` بتسأل `Design::isV2()`، وده من الجلسة. من غير إجبار v2 الصلاحيات هتتقري من المجموعة القديمة.
- `ActiveBranch` من الجلسة: نستقبل `X-Branch-Id` ونتحقق بـ `BranchAccessService`، ونعمل `BranchQueryContext::flush()`.
- حسابات المكاتب الخارجية في نفس جدول `admins`: تترفض (`ChannelDirectory::isStaff`).

## 4. التعديلات المطلوبة في الكود القديم
| # | المشكلة | المطلوب | يعطّل |
|---|---|---|---|
| B1 | كود `cka_` متوقف على `ActivityService::ready()` (متابعة النشاط)، فلو مقفولة كل مسارات `tc-activity` بترجع 404 حتى الحضور. وبيشتغل من غير guard، فـ`VisibleTasksScope` والفرع مابيتطبقوش | توكن جهاز `ckd_` و`AuthenticateDesktopDevice` على نمط MCP. `cka_` يفضل شغال للنسخ القديمة والإضافة | كله |
| B2 | مسارات `tc-activity/screenshots` وحدود الطلبات معدّلة محلياً في ClickERP2 ولسه مش على main | تتراجع وتتنشر | توزيع 0.1 |
| B3 | المؤقت على مهمة بس: `tc_time_entries.task_id` إجباري، و`startTimer` بياخد `TcTask` | القسم 6 | 0.4 |
| B4 | يوم الشغل = تاريخ اليوم | القسم 7 | 0.2 |
| B5 | منطق التنفيذ جوّه controllers: `ConstraintController::approve`، `OrderController::changeStatus` | يتنقل لـ service ينادي عليه الموقع والبرنامج، من غير تغيير سلوك | 0.4 |
| B6 | توقيع القناة اللحظية `realtime.auth` تحت `v2.task-center.*`، فبيتقفل مع مركز المهام | مسار توقيع عام بنفس `RealtimeHub::authorize`، وscope للشات والحضور | 0.3 |

مش شرط للبداية: نقل مركز المهام من `packages/hr` وفصل `hr_task_center_*` عن `hr_module`.

## 5. مزوّد الموديول
كل موديول بيسجّل نفسه، والبرنامج مايعرفش عن موديول حاجة غير ده. موديول جديد من غير تحديث للبرنامج.

```php
interface DesktopModule {
    public function key(): string;                 // tasks | contracts | orders | finance | hr | team
    public function module(): ?string;             // مفتاح superadmin_modules، لفحص isOpen
    public function gateRoute(): string;           // صلاحية ظهور الموديول
    public function screens(Admin $a): array;      // من Navigation بعد الصلاحية
    public function filters(Admin $a): array;      // الفلاتر وعدد كل فلتر
    public function items(Admin $a, WorkQuery $q): CursorPage;
    public function show(Admin $a, string $id): WorkItem;
    public function actions(Admin $a, $record): array;  // المتاح دلوقتي، وكل واحد بمساره
    public function act(Admin $a, string $id, string $action, array $input): WorkItem;
    public function badge(Admin $a): int;          // استعلام خفيف
    public function chatEvents(): array;           // رسائل النظام في قناة الموديول
}
```

| المزوّد | متاح في | القراءة | التنفيذ |
|---|---|---|---|
| `tasks` | general، tasks | `TaskCenterService::boardTasks` | `move/changeStatus`، `comment`، `toggleChecklistItem`، التسليم |
| `team` | general، tasks | `TeamService` | `approve/reject`، طلبات الموظفين |
| `contracts` | recruitment | `RecruitmentFollowBoard` | `RecruitmentFollowActions` |
| `orders` | recruitment | طلبات الاستقدام والتأجير | بعد B5 |
| `finance` | general، recruitment | قيود وطلبات مالية معلّقة | بعد B5 |
| `hr` | الكل | طلباتي | services طلبات الموظف |

## 6. المؤقت على أي سجل (B3)
**المقترح:** جدول مستقل `work_time_entries` لغير المهام، و`WorkTimer` واحد فوق الاتنين. تقارير التكلفة والموافقات مبنية على إن كل تسجيل له مهمة (حوالي 200 موضع `task_id` في services مركز المهام)، فتحويل العمود لاختياري مخاطرته أعلى.

```
work_time_entries: id, admin_id, subject_type (contract|order|constraint|request|general), subject_id null,
  started_at, ended_at null, minutes null, source (timer|manual|gap), approval_status, approved_by_id, approved_at,
  work_date, last_confirmed_at, last_seen_at, timestamps
  index(admin_id, ended_at), index(subject_type, subject_id), index(admin_id, work_date)
```
- موديول جديد `work_timer` متاح للأنواع الثلاثة، مقفول افتراضياً، و`enabled_with: task_center`.
- تشغيل أي مؤقت بيوقف التاني. «لسه شغال؟» والبريك وقطع الاتصال للاتنين.
- الوقت على سجل بصلاحية عرضه. قراءة وقت غيرك بصلاحية تقارير الوقت.

## 7. يوم الشغل (B4)
- `WorkDay::for(Carbon $at, ?int $employeeId)`: بعد نص الليل وقبل وقت القفل (05:00، أو آخر الشيفت الليلي + مهلة) = اليوم اللي فات.
- تستخدم مكان `today()` في: `GeoAttendanceService` (11 موضع)، `EmployeeDirectoryService` (3)، `ActivityService` (2)، `TaskCenterController` (2)، `ActivityExtensionController` (2)، `TaskCenterService`، `TasksHome`، `TaskCenterNav`، `DailyReportTool`. العدّ بالبحث عن `todayRecord(` و`whereDate(date|started_at, today)`؛ راجع باقي `today()`.
- `hr_employee_attendances.leave_date` جديد، ومراجعة كل اللي بيطرح `leave_time` من `attendance_time`. الجدول متنادى في 43 ملف.
- `handleForgottenCheckouts` يستنى وقت القفل، ويبعت تقرير اليوم لو الموظف مابعتوش (`source = auto`).
- إعداد لكل شركة، مقفول افتراضياً. السجلات القديمة مابتتغيرش.

## 8. الـ API
كله تحت `/api/desktop/v1` · `Authorization: Bearer ckd_…` · `X-App-Version` · `X-Branch-Id` اختياري.

### الربط والجلسة
| الطريقة | المسار | الوظيفة | نسخة |
|---|---|---|---|
| POST | `/v2/desktop/pair` (من الموقع، بجلسة) | كود ربط 8 خانات، 5 دقايق، مرة واحدة | 0.2 |
| POST | `pair` | `{code, name, os, version}` ← `{token, device}` · `throttle:5,1` | 0.2 |
| GET | `bootstrap` | الموظف والشركة والموديولات والصلاحيات والإعدادات واللحظي | 0.2 |
| DELETE | `device` | فصل الجهاز | 0.2 |
| PUT | `prefs` | ترتيب الموديولات والإشعارات | 0.2 |
| POST | `web-link` | `{route, params}` ← رابط دخول لمرة واحدة 60 ثانية | 0.2 |
| POST | `realtime/auth` | توقيع القناة | 0.3 |

`web-link` بيقبل اسم مسار من `screens` بس ويتفحص بـ `routeAllows`. مايقبلش رابط حر. الجلسة اللي بيفتحها متعلّمة `desktop_device_id` وبتتقفل مع فصل الجهاز.

### اليوم والشغل
| الطريقة | المسار | الوظيفة | نسخة |
|---|---|---|---|
| GET | `today` | محتاجك + شريط اليوم + المؤقت | 0.2 |
| GET | `modules/{m}/items?filter=&cursor=&q=` | القائمة (50 في الصفحة) | 0.2 مهام · 0.4 الباقي |
| GET | `modules/{m}/items/{id}` | التفاصيل والخطوات المتاحة | 0.2 · 0.4 |
| POST | `modules/{m}/items/{id}/actions/{action}` | تنفيذ خطوة | 0.2 · 0.4 |
| GET/POST | `modules/{m}/items/{id}/notes` | متابعة أو تعليق | 0.2 · 0.4 |
| POST | `modules/tasks/items` | مهمة جديدة (ومعاها `message_id` لو من الشات) | 0.2 |
| GET | `search?q=` | شغل وزملاء وشاشات، كل قسم بصلاحيته | 0.2 |
| GET | `changes?since=` | أرقام اللي اتغيّر (احتياطي اللحظي) | 0.2 |

### الوقت
| الطريقة | المسار | الوظيفة | نسخة |
|---|---|---|---|
| GET | `day?date=` · `week?from=` | الفترات والفاضي والإجماليات | 0.2 |
| POST | `timer/start` | `{module, id}` أو `{general}`، ومعاها `check_in: {mode, lat, lng, accuracy, reason}` أو `without_check_in`. الحضور أول: التفاصيل في `DESKTOP-API-WORK.md` | 0.2 مهام · 0.4 الباقي |
| POST | `timer/stop` · `timer/confirm` · `timer/heartbeat` | زي الموجود | 0.2 |
| POST | `attendance/check-in` · `check-out` · `reopen` | نفس `GeoAttendanceService` | 0.2 |
| POST | `break/start` · `break/end` | | 0.2 |
| POST | `day/gaps` | `{from, to, module, id}` توزيع الفاضي، وجوه الحضور بس يتعتمد لوحده | 0.2 |
| GET/POST | `day/report` · `day/close` | `TaskCenterCloseDayService`، ونسخة من غير مهام | 0.2 |
| POST | `day/midnight` | `{choice: continue / new / out}` | 0.2 |
| POST | `day/merge-previous` | ضم حضور بعد نص الليل لليوم اللي قبله | 0.2 |

### الموارد، مشتركة في كل المسارات (0.2 حضور · 0.3 الباقي)
| الطريقة | المسار | الوظيفة |
|---|---|---|
| GET | `hr/attendance?from=&to=` | أيامي: حضور وانصراف وساعات وحالة |
| GET/POST | `hr/requests` · `hr/requests/types` | طلباتي وأنواعها بحقولها، والمسار من إعدادات الموافقات |
| GET | `hr/leaves` | الأرصدة والطلبات |
| GET | `hr/payslips` · `hr/payslips/{id}` | المبالغ في التفاصيل بس، وكل فتح بيتسجل. مابتتخزنش على الجهاز |
| GET | `hr/documents` | وثائقي وتواريخها |
| GET/POST | `hr/announcements` · `{id}/ack` | القراءة والتأكيد (`tc_announcements` مربوطة بمركز المهام دلوقتي، فمحتاجة تنفصل عشان تظهر في الاستقدام) |
| GET/POST | `hr/team` · `hr/team/requests/{id}` | للمدير، بنطاق فريقه |

كل قسم بيظهر لو الموديول بتاعه شغال. تسجيل الحضور محتاج `geo_attendance`.

### الشات (0.3)
نفس controllers `packages/chat` تحت `chat/*` بالـ middleware الجديد: القنوات، والرسائل، والمواضيع، والتفاعل، والتثبيت، والرفع، والقراءة، والبحث. والجديد:

| الطريقة | المسار | الوظيفة |
|---|---|---|
| PATCH/DELETE | `chat/messages/{id}` | تعديل وحذف رسالتي في المهلة |
| POST | `chat/messages/{id}/actions/{action}` | تنفيذ من الرسالة عن طريق `DesktopModule::act` |
| POST | `chat/messages/{id}/to-item` | `{module, id}` أو مهمة جديدة |
| GET | `chat/search?q=` | كل قنواتي |
| GET/PUT | `chat/saved/{id}` · `chat/channels/{id}/star` | محفوظ ومميّزة |
| GET/POST/DELETE | `chat/scheduled` | إرسال بعدين |
| GET | `chat/presence?ids=` | حالة الزملاء، والتفاصيل بصلاحية الحضور |

### مسارات شاشات v1.94–v1.98
| الطريقة | المسار | الوظيفة والمصدر | نسخة |
|---|---|---|---|
| GET | `qa/queue` · `qa/tasks/{id}` | طابوري، والحالات والتسليم والجولة (`QaService::queue/payload`) | 0.2 |
| POST | `qa/cases/{id}/result` | `{result: pass/fail/block/clear, actual, notify, files[]}` (`record`)؛ `actual` إلزامي مع fail و block | 0.2 |
| POST | `qa/tasks/{id}/brief` · `cases` · `handover` · `receive` · `finish` | نفس `QaService`، و`readiness` في رد التفاصيل | 0.2 |
| POST | `qa/cases/{id}/bug` | `spawnBug` | 0.2 |
| GET/POST | `inbox` · `inbox/{id}/convert` · `merge` · `dismiss` | `IntakeService`، والشبيه في الرد | 0.2 |
| GET/POST | `handoffs` · `{id}/accept` · `return` · `remind` | `TcHandoff` | 0.2 |
| PATCH/POST | `tasks/{id}` · `tasks/{id}/share` · `tasks/{id}/files` · `GET tasks/{id}/activity` | تعديل، ورابط العميل، وملفات، وسجل | 0.2 |
| POST | `tasks/{id}/deliver` · `client-result` | مسؤول التسليم وموعد المتابعة، وقبول أو رجوع | 0.2 |
| ~~POST~~ | ~~`timer/idle`~~ | اتلغى: متغطي بـ `timer/heartbeat` (`idle_since`) و`timer/resume` (`add_away`) | — |
| GET | `timer/recent` | آخر الشغل، وإجمالي اليوم | 0.2 |
| GET/PUT | `notifications` · `notifications/{id}` · `notification-prefs` · `dnd` | القراءة والتأجيل والإيقاف. `NotificationPrefs` تتوسع للشات والموارد | 0.3 |
| GET | `people` · `people/{id}` · PUT `me/note` · `me/vip` | الشغل بـ `VisibleTasksScope`، والحضور للمدير المباشر بس، والجوال بإعداد شركة | 0.3 |
| GET/DELETE | `files?kind=&from=&in=&q=` · `files/{id}` · `files/{id}/preview` | ملفاتي. الصلاحية من مكان الملف، وتتفحص في القائمة والفتح والمعاينة | 0.3 |
| GET | `search?q=&from=&in=&date=&has_file=&mentions=` | رسائل (ومعاها التفريغ) وملفات وشغل وزملاء | 0.3 |
| POST | `chat/messages/{id}/remind` · `forward` · `unread` | التحويل من محادثة خاصة بتنبيه | 0.3 |
| POST | `chat/messages` بـ `urgent` | للمدير بس، وبيعدّي الهدوء. حد يومي | 0.3 |
| GET | `team` · `team/people` | الكل بساعات اليوم والأسبوع (`TeamService`) | 0.3 |
| — | ملخص الصبح | أمر مجدول يكتب رسالة نظام في قناة القسم من تقارير امبارح و`tomorrow_note` | 0.3 |
| — | `GitHubTaskController` | الدمج يسجّل ويبلّغ القناة، وينقل لـ«جاهز للنشر» لو كل الحالات ناجحة بس | 0.3 |

**قواعد**
- رقم المهمة في نص الرسالة بيتحوّل كارت عند العرض، بصلاحية القارئ. من غير صلاحية الرقم نص عادي.
- الرسالة المتحوّلة لمهمة: `tc_tasks.source_message_id`، وكل تغيير حالة بيكتب رد نظام في موضوعها.
- #عام: عمود `chat_channels.post_policy` (all / managers). الرد في الموضوع مسموح للأعضاء.
- التعديل والحذف في 15 دقيقة من السيرفر، مش من الواجهة.
- `day/close`: لو الفاضي 10 دقايق أو أكتر، `gap_reason` إلزامي. و`tomorrow_note` اختياري.
- العاجل و«لسه شغال؟» بيعدّوا الإيقاف والهدوء.
- **بعد v1:** المكالمات. **مقفول لحد القرار:** السؤال المجهول، وشرطه إن السيرفر مايخزّنش المرسل ولا الجهاز ولا IP.

جداول: `tc_tasks.source_message_id` · `chat_channels.post_policy` · `chat_messages.urgent` · `admin_notifications.snoozed_until` · `admin_status_notes` · `admin_vips` · `chat_reminders` · `day_reports.tomorrow_note/gap_reason`.

### من الإدارة (بجلسة الموقع، `v2.desktop.*`)
`GET/PUT settings` · `GET/PUT layouts` · `GET devices` · `DELETE devices/{id}`.

## 9. شكل الرد
```json
GET bootstrap
{ "server_time": 1796120000, "min_version": "0.2.0",
  "admin": {"id": 41, "name": "…", "branch": {"id": 3, "name": "…"}, "branches": []},
  "company": {"name": "…", "profile": "recruitment"},
  "modules": [ {"key": "contracts", "label": "العقود", "icon": "file-text", "level": "main", "badge": 3,
     "filters": [{"key": "late", "label": "متأخر", "count": 2}],
     "screens": [{"route": "v2.recruitment.follow", "label": "متابعة العقود", "icon": "list-checks"}]} ],
  "features": {"chat": true, "attendance": true, "timer": true, "task_create": false},
  "workday": {"date": "2026-12-01", "cutoff": "05:00"}, "prefs": {}, "realtime": {} }
```
```json
GET modules/contracts/items/2231
{ "id": "2231", "ref": "عقد 2231", "title": "نورة القحطاني", "subtitle": "عاملة منزلية من الفلبين",
  "status": {"key": "taffez", "label": "التفييز", "tone": "danger"}, "due": {"label": "عدّى الحد 4 أيام", "late": true},
  "path": [{"label": "عقد جديد", "state": "done"}, {"label": "التفييز", "state": "current"}],
  "facts": [{"label": "المكتب", "value": "…"}],
  "actions": [{"key": "follow_up", "label": "سجّل متابعة", "primary": true,
     "fields": [{"name": "note", "type": "text", "required": true}, {"name": "next_at", "type": "date"}]}],
  "time": {"minutes": 72, "can_start": true}, "screen": {"route": "…", "params": {}}, "version": "b71f" }
```
البرنامج بيرسم `actions` و`fields` زي ما جُم، فمفيش خطوة مكتوبة في كود البرنامج.

**الأخطاء:** `{ "error": "stale", "message": "…", "errors": {} }`
401 `device_revoked` · 403 `forbidden` · 404 `not_found` أو `module_closed` · 409 `stale` (ومعاها النسخة الجديدة) · 422 · 423 اشتراك · 426 `upgrade_required` · 429 · 503.

**ثوابت:**
- كل كتابة معاها `Idempotency-Key` (24 ساعة)، عشان إعادة المحاولة بعد قطع النت ماتكررش. و`version` في تنفيذ الخطوات.
- الرسائل العربية ماتتترجمش: `TranslateHardcodedOutput::SKIP_HEADER`.
- التواريخ بالثواني أو ISO، والنص الجاهز للعرض جنبها.
- حدود الطلبات باسم لكل جهاز: قراءة 120، كتابة 60، شات 120 في الدقيقة.
- أي تغيير يفضل شغال مع النسخ القديمة. الكسر = `v2`.

## 9.1 المسارات (رابط لكل نوع)
- الرابط `/desktop/{tasks|recruitment|general|commercial|pos}` بينزّل **نفس النسخة الموقّعة**. المسار مش build منفصل.
- المسار الفعلي من السيرفر: `bootstrap.company.edition` = نوع البرنامج، ومعاه نوع المحاسبة (خدمي أو تجاري) في النوع العام.
- الرابط بيختار الاسم قبل الربط بس. لو مختلف عن نوع الشركة، السيرفر هو اللي يمشي. الرابط مابيفتحش موديول.
- الكاشير بيتربط بكود جهاز مش بحساب موظف، ومالوش باك اند على main لسه. نوع المحاسبة التجاري كمان محتاج تأكيد من فريق التجارة.
- شركة غيّرت نوعها: البرنامج بيعيد `bootstrap` ويتغيّر من غير تنزيل جديد.

## 9.2 المساحات
الموظف ممكن يربط البرنامج بأكتر من نسخة. السيرفر مايعرفش عن الباقي، فمفيش API جديد غير: `features.allow_multi_workspace` في `bootstrap`، وكل المسارات بتوكن النسخة. `timer/stop` لازم تبقى آمنة للتكرار. التفاصيل في `DESKTOP-ROADMAP.md`.

## 10. الجداول
`desktop_devices` (admin_id, name, os, version, token_hash unique, last_seen_at, last_ip, revoked_at, revoked_by) ·
`desktop_pair_codes` (admin_id, code_hash, expires_at, used_at) · `desktop_web_links` (device_id, token_hash, route, params, expires_at, used_at) ·
`desktop_layouts` (role_id, module, level, position, home, mode) · `desktop_prefs` (admin_id, data) ·
`work_time_entries` (القسم 6) · `hr_employee_attendances.leave_date` ·
شات: `chat_channels.module` · `chat_channel_members.starred_at` · `chat_saved` · `chat_scheduled`.

## 11. الأمان
- التوكن بيتخزن hash، وبينتهي بعد 90 يوم من غير استخدام. تغيير الباسورد أو إيقاف الموظف بيلغيه.
- كود الربط بيتعمل من جلسة عدّت رمز التحقق.
- التوكن مايوصلش لواجهة البرنامج ولا للشاشات اللي بتتفتح جوّه.
- زرار الاعتماد في الرسالة: الصلاحية بتتفحص وقت الضغط، وأول تنفيذ يقفل الباقي (قفل على السجل).
- `activity()` لكل تنفيذ بـ `via = desktop` والجهاز. من غير نص رسائل.

## 12. الاختبارات (شرط القبول)
1. **مصفوفة الفصل:** 3 أنواع × 6 مزوّدات × (مفتوح/مقفول) × (معاه/من غير صلاحية): `bootstrap` والقائمة والتفاصيل والتنفيذ.
2. موديول اتقفل والبرنامج مفتوح: الطلب الجاي 404 حتى لو القائمة لسه متخزنة.
3. موظف فرع مايشوفش سجل فرع تاني، ولا بـ `X-Branch-Id` مش مسموح.
4. صلاحية v2 بس (من غير القديمة) تشتغل، والعكس مايفتحش.
5. مهمة برّه نطاق `VisibleTasksScope` = 404 في القائمة والتفاصيل والبحث والشات.
6. `web-link`: مرة واحدة، 60 ثانية، ومسار من غير صلاحية مرفوض.
7. نفس `Idempotency-Key` مرتين = تنفيذ واحد. `version` قديمة = 409.
8. اعتماد من البرنامج = نفس القيد والسجل والإشعار من الموقع.
9. شغل 22:00–01:30 = 3:30 على يوم واحد، والرواتب والغياب زي ما هم.
10. مكتب خارجي، وموظف موقوف، وجهاز مفصول: مرفوضين.

## 13. ترتيب الشغل
| # | الكارت | يعتمد على |
|---|---|---|
| 1 | B2: نشر اللقطات وحدود الطلبات | — |
| 2 | B1: الأجهزة والربط و`AuthenticateDesktopDevice` + اختبارات 4 و10 | — |
| 3 | `bootstrap` و`DesktopModule` ومزوّد `tasks` + اختبار 1 و2 | 2 |
| 4 | `web-link` والجلسة | 2 |
| 5 | B4: يوم الشغل و`leave_date` + اختبار 9 | — |
| 6 | الوقت: `day` والفاضي والتقرير والقفل | 2، 5 |
| 7 | `today` و`search` و`changes` | 3 |
| 8 | B6 والشات بالتوكن + إضافات الشات | 2، دمج `feature/staff-chat` |
| 9 | B5: نقل المنطق لـ services | — |
| 10 | B3: `work_timer` | 5 |
| 11 | مزوّدات `contracts` ثم `orders` و`finance` و`hr` و`team` | 3، 9، 10 |
| 12 | رسائل النظام والتنفيذ من الرسالة | 8، 11 |
| 13 | إعدادات الإدارة (`setDesktop`) | 3 |

1 و2 و5 و9 ينفع يبدأوا بالتوازي. نسخة 0.2 = 1 لـ 7.
