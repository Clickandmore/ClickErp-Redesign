#!/usr/bin/env python3
"""مقارنة القديم بالجديد: كل شاشة X.blade.php قصاد X.v2.blade.php من كود ClickERP.

التشغيل:  python3 design/tools/parity.py [مسار ClickERP] [الفرع]
الناتج:   assets/tasks/pr-data.local.js  (مش بيترفع: فيه نواقص وصلاحيات من الكود)

لكل شاشة خمس نقط: fields, actions, perms, logic, look. كل نقطة ليها بصمة لوحدها،
فاعتماد المختبِر بيفضل ساري لحد ما بصمة نفس النقطة تتغير.
الفحص قراءة كود بس: مابيشغّلش ClickERP، و«موجود» معناها الاسم مذكور في كود الشاشة الجديدة.
"""
import subprocess, re, sys, json, hashlib, os, datetime, collections
G = sys.argv[1] if len(sys.argv) > 1 else '/Applications/MAMP/htdocs/ClickERP'
R = sys.argv[2] if len(sys.argv) > 2 else 'clickerp/main'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/tasks/pr-data.local.js')
git = lambda *a: subprocess.run(['git', '-C', G, *a], capture_output=True, check=True).stdout

# ---- كل الملفات مرة واحدة (git archive أسرع بكتير من git show لكل ملف) ----
import tarfile, io
F = {}
tar = tarfile.open(fileobj=io.BytesIO(git('archive', R, 'app', 'packages', 'resources/views', 'routes', 'public/v2-assets/js')))
for m in tar:
    if m.isfile() and m.name.endswith(('.php', '.js')) and (not m.name.endswith('.js') or m.name.startswith('public/')):
        F[m.name] = tar.extractfile(m).read().decode('utf-8', 'replace')
JS = {os.path.basename(p): p for p in F if p.endswith('.js')}
BL = {p for p in F if p.endswith('.blade.php')}
strip = lambda t: re.sub(r'<!--.*?-->', '', re.sub(r'\{\{--.*?--\}\}', '', t, flags=re.S), flags=re.S)
norm = lambda t: re.sub(r'\s+', ' ', t).strip()
h = lambda *a: hashlib.sha1('\x1f'.join(a).encode()).hexdigest()[:10]

# ---- اسم الـview ↔ الملف ----
def vname(p):
    m = re.match(r'resources/views/(.+?)(\.v2)?\.blade\.php$', p)
    if m: return m[1].replace('/', '.')
    m = re.match(r'packages/([\w-]+)/resources/views/(.+?)(\.v2)?\.blade\.php$', p)
    if m: return m[1] + '::' + m[2].replace('/', '.')
BYN = {}
for p in BL:
    if not p.endswith('.v2.blade.php'): BYN[vname(p)] = p
def resolve(n, v2):
    p = BYN.get(n) or BYN.get(n.replace('/', '.'))
    if not p and '::' in n: p = BYN.get(n.lower())
    if not p: 
        return None
    s = p.replace('.blade.php', '.v2.blade.php')
    return s if v2 and s in BL else p
SHELL = re.compile(r'^(v2\.layouts|admin\.layout|v2\.components)')
INC = re.compile(r'''@(?:include(?:If|When|Unless|First)?|each|component|extends)\s*\(\s*(?:[^'"()]{0,80},\s*)?['"]([\w.:/\-]+)['"]''')
STR = {}
def closure(p, v2, seen=None):
    seen = seen if seen is not None else {}
    if p in seen or len(seen) > 60: return seen
    seen[p] = t = STR.setdefault(p, None) or STR.update({p: strip(F[p])}) or STR[p]
    for n in INC.findall(t):
        if SHELL.match(n): continue
        q = resolve(n, v2)
        if q: closure(q, v2, seen)
    return seen

# ---- المتحكمات: الدالة اللي بتعرض الشاشة ----
METH = re.compile(r'(?:public|protected|private)\s+(?:static\s+)?function\s+(\w+)\s*\(')
VIEWS = collections.defaultdict(list); CTL = {}
for p, t in F.items():
    if p.endswith('.blade.php') or 'view(' not in t or not p.startswith(('app/Http', 'app/Services', 'app/Support', 'packages/')): continue
    ms = [(m.start(), m[1]) for m in METH.finditer(t)]
    CTL[p] = [(n, t[s:(ms[i+1][0] if i+1 < len(ms) else len(t))]) for i, (s, n) in enumerate(ms)]
    for n, body in CTL[p]:
        for v in re.findall(r'''view\(\s*['"]([\w.:/\-]+)['"]\s*[,)]''', body): VIEWS[v.replace('/', '.')].append((p, n, body))
        for x, v in re.findall(r'''view\(\s*["']?\{?(?:\$this->|self::\$?|static::\$?)(\w+)(?:\(\))?\}?\s*(?:\.\s*)?["']?([\w./\-]+)["']''', body):
            q = re.search(r'\b\$?' + x + r'''\s*=\s*['"]([\w.:/\-]+)['"]''', t)
            if q: VIEWS[(q[1].rstrip('./') + '.' + v.lstrip('./')).replace('/', '.')].append((p, n, body))
SUP = {os.path.basename(p)[:-4]: t for p, t in F.items() if p.startswith('app/Support/V2/')}
ROUTES = collections.defaultdict(list)
for p, t in F.items():
    if '/routes/' in '/' + p:
        for m in re.finditer(r'''\[\s*\\?([\w\\]+?)(?:::class)?\s*,\s*['"](\w+)['"]\s*\][^;]*?->name\(\s*['"]([\w.\-]+)['"]''', t):
            ROUTES[(m[1].split('\\')[-1], m[2])].append(m[3])

URI = collections.defaultdict(list)
php = next((x for x in ['/Applications/MAMP/bin/php/php8.3.30/bin/php', __import__('shutil').which('php')] if x and os.path.exists(x)), None)
try:
    for u, n, a in json.loads(subprocess.run([php, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'routes.php'), G], capture_output=True, text=True, timeout=60).stdout): URI[a].append((u, n))
except Exception as e: print('من غير روابط:', e)
# ---- الاستخراج ----
SKIP = {'_token', '_method', 'csrf', 'viewport', 'description', 'author', 'robots', 'page', 'search', 'q', 'length', 'start', 'perpage', 'per_page', 'theme', 'keywords'}
def fields(t):
    t = re.sub(r'<meta[^>]*>|<script\b.*?</script>', '', t, flags=re.S)
    t = re.sub(r'\{\{.*?\}\}|\{!!.*?!!\}', '', t, flags=re.S).replace('->', '').replace('=>', '')
    o = set()
    for n in re.findall(r'''<(?:input|select|textarea|x-[\w.\-:]+)\b[^<>]*?\sname=["']([\w\[\].\-]+)["']''', t):
        n = re.split(r'[\[.]', n)[0]
        if n and n not in SKIP and not n.startswith('csrf') and len(n) > 1: o.add(n)
    return o
routes = lambda t: {x for x in re.findall(r'''route\(\s*['"]([\w.\-:]+)['"]''', t) if not x.startswith(('admin.logout', 'dashboard.index'))}
perms = lambda t: set(re.findall(r'PermKeys::(\w+)', t)) | {x.upper().replace('-', '_') for a in re.findall(r'''@(?:can|permission|canany)\(\s*\[?([^)]*)''', t) for x in re.findall(r'''['"]([\w.\-]+)['"]''', a)}
def hasr(tok, t):
    if has(tok, t): return True
    a, _, b = tok.rpartition('.')
    return bool(a) and re.search(r'''['"]''' + re.escape(a) + r'''\.?['"]''', t) is not None and re.search(r'''\.''' + re.escape(b) + r'''['"]''', t) is not None
def has(tok, t): return tok in t and re.search(r'(?<!\w)' + re.escape(tok) + r'(?!\w)', t) is not None

# ---- الموديولات ----
MOD = [('agent','بوابة المكتب الخارجي',r'views/agent/'),
 ('login','الدخول والصلاحيات',r'access-control|/auth/|/admins/|/roles?/|permission_templates|role-permissions'),
 ('settings','الإعدادات',r'/settings?/|/branches/|storage-settings|form-settings|company-settings|activity_log|_settings|DevelopSettings|translation|automation|translation-terms|stage_labels|stage_steps|cancel_reasons'),
 ('tasks','مركز المهام',r'task_center|/tasks/'),
 ('hr','الموارد البشرية',r'packages/hr/'),
 ('finance','المالية',r'packages/finance/|finance|invoice|moyasar|commission'),
 ('hourly','الساعات',r'hourly|service-item'),
 ('rental','التأجير',r'[Rr]ent(al|Contract)?'),
 ('transfer','نقل الخدمات',r'[Ss]ponsorship|transfer'),
 ('housing','الإيواء',r'[Ss]helter|housing'),
 ('cvs','السير الذاتية',r'/maids?/|cv'),
 ('visas','التأشيرات والتفاويض',r'visa|delegation'),
 ('trips','الرحلات والوكلاء',r'travel|office|agent|airport|dispatch'),
 ('crm','العملاء',r'packages/crm/|client|complaint|message|whatsapp|coupon|campaign|notification|conversation|visitor|sms|poll|salesiq'),
 ('site','موقع العملاء',r'/cms|blog|slider|faq|page|banner|testimonial|partner|offers|about|feature'),
 ('recruitment','الاستقدام',r'[Cc]ontract|recruitment|RecruitmentRequest|order|select_worker|arrival|refund'),
 ('lists','القوائم والبيانات الأساسية',r'/ingaz/[\w-]+/(index|create|edit|form)|/(cities|countries|districts|maid-languages)/'),
 ('other','متفرقات',r'.')]
modof = lambda p: next(k for k, _, r in MOD if re.search(r, p.replace('/admin/ingaz/', '/ingaz/') if k != 'settings' else p))
ACT = {'index': 'القائمة', 'create': 'إضافة', 'edit': 'تعديل', 'show': 'تفاصيل', 'details': 'تفاصيل', 'form': 'النموذج', 'table': 'الجدول', 'list': 'القائمة', 'trashed': 'الأرشيف', 'report': 'تقرير', 'print': 'طباعة'}
# أسماء الشاشات من @section('title')/ملفات اللغة
LANG = {}
tmp = __import__('tempfile').mkdtemp()
PHP = next((x for x in (__import__('shutil').which('php'), '/Applications/MAMP/bin/php/php8.5.2/bin/php') if x and os.path.exists(x)), None)
for d in ('resources/lang/ar', 'lang/ar', 'packages/hr/resources/lang/ar', 'packages/finance/resources/lang/ar', 'packages/crm/resources/lang/ar'):
    try: tar2 = tarfile.open(fileobj=io.BytesIO(git('archive', R, d)))
    except Exception: continue
    tar2.extractall(tmp)
    ns = d.split('/')[1] + '::' if d.startswith('packages') else ''
    if not PHP: continue
    js = subprocess.run([PHP, '-r', 'function __($k=null){return $k;}function trans($k=null){return $k;}function f($a,$p){$o=[];foreach($a as $k=>$v){if(is_array($v))$o+=f($v,"$p.$k");else $o["$p.$k"]=(string)$v;}return $o;}$r=[];foreach(glob($argv[1]."/*.php") as $f){try{$x=include $f;if(is_array($x))$r+=f($x,basename($f,".php"));}catch(\\Throwable $e){}}echo json_encode($r,JSON_INVALID_UTF8_SUBSTITUTE);', os.path.join(tmp, d)], capture_output=True, text=True).stdout
    try: LANG.update({ns + k: v for k, v in json.loads(js).items()})
    except Exception as e: print('lang', d, e)
print('نصوص', len(LANG))
def title(p, t):
    for m in re.finditer(r'''@section\(\s*['"](?:title|page_title|page-title)['"]\s*,\s*(?:@?__|@?trans)\(\s*['"]([\w.:\-]+)['"]|(?:'title'\s*=>|<h1[^>]*>\s*\{\{|\$\w*[tT]itle\s*=)\s*(?:__|trans)\(\s*['"]([\w.:\-]+)['"]''', t):
        v = LANG.get(m[1] or m[2])
        if v and ':' not in v and '<' not in v and len(v) < 60: return v
    m = re.search(r'''@section\(\s*['"]title['"]\s*,\s*['"]([^'"]*[\u0600-\u06ff][^'"]*)['"]''', t) or re.search(r'<title>\s*([^<{]*[\u0600-\u06ff][^<{]*)', t)
    if m: return m[1].strip()
    m = re.match(r'\s*\{\{--\s*«([^»]{3,40})»', t)
    return m[1] if m else ''
# ---- ملف بيدخل في شاشات كتير = هيكل مشترك، مابيتحسبش على الشاشة ----
pairs0 = [p for p in BL if not p.endswith('.v2.blade.php') and p.replace('.blade.php', '.v2.blade.php') in BL]
USE = collections.Counter(x for p in pairs0 for x in closure(p, False))
COMMON = {x for x, n in USE.items() if n > 25}
V2F = {p: strip(F[p]) for p in BL if not p.startswith('resources/views/agent') and not p.endswith('print.blade.php') and (p.endswith('.v2.blade.php') or '/v2/' in p)}
V2R = {p: {x for x in routes(t)} for p, t in V2F.items()}
V2N = {p: fields(t) for p, t in V2F.items()}
def near(p): return p.split('/views/', 1)[1].split('/')[:-1]
def moved(tok, old, idx):
    home = near(old)
    c = [p for p, st in idx.items() if tok in st]
    if idx is V2N and not ('_' in tok and len(tok) > 9): c = [p for p in c if near(p)[:len(home)] == home[:max(2, len(home))]]
    return min(c, key=lambda p: (near(p) != home, len(p), p)) if c else None
CLS = collections.defaultdict(list)
for p in F:
    if not p.endswith(('.blade.php', '.js')): CLS[os.path.basename(p)[:-4]].append(p)
def server(files):
    """كود الحفظ بتاع الشاشة: متحكمها + الـRequests والـServices اللي بيستوردهم."""
    o = ''
    for f in files:
        o += F[f]
        for n in re.findall(r'\b(\w+(?:Request|Service|Store|Update|Data))\b', F[f]):
            if n not in ('Request', 'FormRequest'): o += ''.join(F[q] for q in CLS.get(n, [])[:2] if q not in files)
    return set(re.findall(r'''['"](\w+)['"]''', o)) | set(re.findall(r'(?:request|r)(?:\(\))?->(\w+)', o))
SC = {}; SVT = {}
def services(files):
    """نص الخدمات اللي المتحكم بيستخدمها: تغييرها لازم يفتح تجربة الحفظ والتقارير."""
    if files not in SVT:
        n = {x for f in files for x in re.findall(r'\b(\w+(?:Service|Accounting|Calculator|Engine))\b', F[f])}
        SVT[files] = h(*[norm(F[q]) for x in sorted(n) for q in CLS.get(x, [])[:2]])
    return SVT[files]
ACTN = {'index': 'قائمة', 'create': 'إضافة', 'store': 'حفظ', 'edit': 'تعديل', 'update': 'تحديث', 'destroy': 'حذف', 'show': 'تفاصيل', 'cancel': 'إلغاء', 'export': 'تصدير', 'print': 'طباعة', 'import': 'استيراد', 'trash': 'المحذوفات', 'archive': 'الأرشيف', 'preview': 'معاينة', 'clients': 'العملاء'}
def ar_text(t):
    """أول نص عربي في مقطع: ترجمة أو نص مكتوب."""
    for m in re.finditer(r'''(?:__|trans|@lang)\(\s*['"]([\w.:\-]+)['"]|>\s*([^<>{}]*[\u0600-\u06ff][^<>{}]*?)\s*<''', t):
        v = LANG.get(m[1]) if m[1] else m[2]
        if v and 1 < len(v) < 45 and re.search('[\u0600-\u06ff]', v): return re.sub(r'\s*[:*]\s*$', '', v.strip())
    return ''
def label(tok, kind, t):
    """اسم مفهوم للناقص: ليبل الحقل أو نص الزرار في الشاشة القديمة."""
    if kind == 'fields':
        i = re.search(r'''name=["']''' + re.escape(tok) + r'''[\["']''', t)
        if not i: return ''
        seg = t[max(0, i.start() - 700):i.start()]
        ls = list(re.finditer(r'<label\b.*?</label>', seg, flags=re.S))
        return ar_text(ls[-1][0]) if ls else ''
    if kind == 'actions':
        last = tok.split('.')[-1]
        if last in ('store', 'update', 'create', 'edit', 'destroy', 'show', 'index'): return ACTN[last]
        i = re.search(r'''href=["']\{\{\s*route\(\s*['"]''' + re.escape(tok) + r'''['"]''', t)
        v = ar_text(t[i.end():i.end() + 350].split('</a>')[0] + '<') if i else ''
        return v or ACTN.get(tok.split('.')[-1], '')
    return ''
rows = []; 
PART = re.compile(r'(^|/)(_[^/]*|partials|parts|tabs|components|modals?|includes?|sections|table|form|rows?)(/|\.|$)')
pairs = sorted(p for p in BL if not re.search(r'superadmin|print|_pdf|receipt', p) and not p.endswith('.v2.blade.php') and p.replace('.blade.php', '.v2.blade.php') in BL)
for old in pairs:
    new = old.replace('.blade.php', '.v2.blade.php')
    co, cn = {k: v for k, v in closure(old, False).items() if k not in COMMON or k == old}, closure(new, True)
    to, tn = '\n'.join(co.values()), '\n'.join(cn.values())
    vn = vname(old); ctl = VIEWS.get(vn) or VIEWS.get(vn.lower()) or []
    # v2: دوال v2* في نفس المتحكم + كلاسات Support\V2 المذكورة
    extra = ''
    for c in sorted({c for c, _, _ in ctl}):
        extra += '\n'.join(b for n, b in CTL[c] if n.lower().startswith('v2') or 'V2' in n)
    body = '\n'.join(b for _, _, b in ctl)
    for n in sorted(set(re.findall(r'V2\\(\w+)', tn + body + extra))):
        if n not in ('Design',): extra += SUP.get(n, '')
    js = '\n'.join(F[JS[j]] for j in sorted(set(re.findall(r'([\w\-]+\.js)', tn))) if j in JS)
    wide = tn + extra + body + js
    fo, fn = fields(to), fields(tn)
    ro, rn = routes(to), routes(tn)
    po, pn = perms(to), perms(tn)
    mf = sorted(x for x in fo - fn if not has(x, tn + extra + js))
    mr = sorted(x for x in ro - rn if not hasr(x, wide))
    mp = sorted(x for x in po - pn if not has(x, wide) and not has(x.lower(), wide))
    def split(ms, idx, old=old):
        a, b = [], []
        for x in ms:
            q = moved(x, old, idx)
            (b.append([x, vname(q)]) if q else a.append(x))
        return a, b
    mf, vf = split(mf, V2N); mr, vr = split(mr, V2R)
    key = tuple(sorted({c for c, _, _ in ctl}))
    if key not in SC: SC[key] = server(key)
    # اسم متركّب في الجديد: name="{{ $x }}_attachments"
    dyn = {x for x in re.findall(r'''(?:\}\}|\$\{[^}]*\}|['"]\s*\.\s*['"])(_\w{4,})''', tn + js)} | {x for x in re.findall(r'''\.\s*['"](_\w{4,})''', tn)}
    cmp_ = [x for x in mf if any(x.endswith(d) for d in dyn)]; mf = [x for x in mf if x not in cmp_]; vf += [[x, '~'] for x in cmp_]
    lf = [x for x in mf if key and x not in SC[key]]; mf = [x for x in mf if x not in lf]; vf += [[x, '!'] for x in lf]  # '!' = السيرفر مابيقراش الحقل
    branch = len(re.findall(r'isV2\(\)', body)); known = bool(ctl)
    part = bool(PART.search(old.split('/views/', 1)[1])) and not known
    act = old.rsplit('/', 1)[1][:-len('.blade.php')]
    run = []
    if re.search(r'create|edit|form', act): run = [norm(b) for c in key for n, b in CTL[c] if re.match(r'store|update|save', n)] + [services(key)]
    elif re.search(r'result|report', vn): run = [norm(body), services(key)]
    ck = {
     'fields': [h(*sorted(fo), '|', *sorted(fn)), 'miss' if mf else 'moved' if vf else 'ok', len(fo), mf, vf],
     'actions': [h(*sorted(ro), '|', *sorted(rn)), 'miss' if mr else 'moved' if vr else 'ok', len(ro), mr, vr],
     'perms': [h(*sorted(po), '|', *sorted(pn)), ('moved' if re.search(r'Design::can|adminCan|->can\(', wide) else 'miss') if mp else 'ok', len(po), [] if re.search(r'Design::can|adminCan|->can\(', wide) else mp, [[x, ''] for x in mp] if re.search(r'Design::can|adminCan|->can\(', wide) else []],
     'logic': [h(norm(body), norm(extra)), 'ok' if known and not branch else ('branch' if known else 'unknown'), branch, sorted({c.split('/')[-1][:-4] + '@' + n for c, n, _ in ctl})[:4]],
     'look': [h(norm(tn), norm(js), *run), 'eye', 0, []]}
    stem = old.split('/views/', 1)[1][:-len('.blade.php')]
    nm = title(new, F[new]) or title(old, F[old]) or title(new, tn)
    last = stem.split('/')[-1]
    rt = sorted({r for c, n, _ in ctl for r in ROUTES.get((os.path.basename(c)[:-4], n), [])})
    us = [u for c, n, _ in ctl for u, _n in URI.get(os.path.basename(c)[:-4] + '@' + n, []) if not u.startswith(('api/', '_'))]
    us = sorted(set(us), key=lambda u: (u.count('{'), len(u)))
    tpl = next((x for x in re.findall(r'''@(?:extends|include)\(\s*['"]([\w.:\-]+)['"]''', STR.get(new) or '') if x != 'v2.layouts.app' and not SHELL.match(x)), '')
    lab = {}
    for k in ('fields', 'actions'):
        for x in ck[k][3] + [y[0] for y in ck[k][4]]:
            v = label(x, k, to)
            if v: lab[x] = v
    rows.append(dict(id=vn, lab=lab, u=us[0] if us else '', tpl=tpl, f=old, t=nm, a=ACT.get(last, last), dir=stem.rsplit('/', 1)[0], m=modof(old), part=part, c=ck))
TC = collections.Counter(r['tpl'] for r in rows)
for r in rows:
    if TC[r['tpl']] < 4: r['tpl'] = ''
TD = {}
for r in rows:
    if r['t'] and (r['dir'] not in TD or r['a'] == 'القائمة'): TD[r['dir']] = r['t']
for r in rows:
    if not r['t']:
        b = TD.get(r['dir']) or TD.get(r['dir'].rsplit('/', 1)[0])
        r['t'] = (b + ' — ' + r['a']) if b else r['dir'].split('/')[-1] + ' — ' + r['a']; r['g'] = 1
# ---- قديم من غير نسخة جديدة ----
NO = re.compile(r'print|pdf|email|mail|receipt|export|excel|superadmin|layout|/v2/|errors|vendor|auth|front|website|site/|agent|driver|certificate|template|import', re.I)
orph = []
for p in sorted(BL):
    if p.endswith('.v2.blade.php') or p.replace('.blade.php', '.v2.blade.php') in BL: continue
    if not re.search(r'resources/views/admin/|packages/', p) or NO.search(p): continue
    c = VIEWS.get(vname(p)) 
    if not c or 'admin.layout' not in F[p] : continue
    orph.append(dict(id=vname(p), f=p, t=title(p, F[p]), a=ACT.get(p.split('/')[-1][:-10], p.split('/')[-1][:-10]), dir=p.split('/views/', 1)[1].rsplit('/', 1)[0], m=modof(p), c=sorted({x.split('/')[-1][:-4] + '@' + n for x, n, _ in c})[:3], h=h(norm(strip(F[p])))))
meta = dict(ref=R, sha=git('rev-parse', '--short', R).decode().strip(), at=datetime.date.today().isoformat(), mods=[[k, n] for k, n, _ in MOD])
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w').write('window.PR_DATA=' + json.dumps(dict(meta=meta, rows=rows, orphans=orph), ensure_ascii=False, separators=(',', ':')) + ';')
C = collections.Counter()
for r in rows:
    if r['u']: C['url'] += 1
    if r['tpl']: C['tpl'] += 1
    for k, v in r['c'].items(): C[k + ':' + v[1]] += 1
    b = [k for k in ('fields', 'actions', 'perms', 'logic') if r['c'][k][1] != 'ok']
    C['clean' if not b else 'needs'] += 1
    if not [k for k in b if k != 'logic']: C['noMissing'] += 1
print(len(rows), 'زوج', dict(C), '| قديم بلا جديد', len(orph)); print(collections.Counter(r['m'] for r in rows)); print('بلا عنوان', sum(not r['t'] for r in rows), os.path.getsize(OUT))
