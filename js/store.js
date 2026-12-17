/* Shared state: theme, language, auth and the in-memory data store.
   (Replaces the React contexts. Swap the functions for API calls when a backend exists.) */

const DEMO_PASSWORD = 'password123';
const DEMO_MODE = true; // shows the demo-account hint on the login screen
const HOME = { Learner: '/learn', Instructor: '/instructor/content', Administrator: '/admin/review' };

/* ---------- localStorage helpers ---------- */
const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode); the app still works for this visit.
  }
};
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ---------- Translations (English / Arabic) ---------- */
const STRINGS = {
  en: {
    Learn: 'Learn', Simulate: 'Simulate', Progress: 'Progress', Leaderboard: 'Leaderboard', Profile: 'Profile',
    'Quick Guide': 'Quick Guide', library: 'Learning library', lessonsTitle: 'First-aid lessons',
    lessonsSub: 'Short lessons and quick quizzes across five emergency topics.', search: 'Search lessons',
    keyword: 'Search by keyword', difficulty: 'Difficulty', allDifficulties: 'All difficulties', All: 'All topics',
    CPR: 'CPR', Bleeding: 'Bleeding', Burns: 'Burns', Choking: 'Choking', Fractures: 'Fractures',
    min: 'min', open: 'Open lesson', resume: 'Continue lesson', inProgress: 'In progress', notStarted: 'Not started',
    mission: 'Daily mission', bonus: '+25 bonus XP', missionTitle: 'Practice once today',
    missionText: 'Finish an activity to keep your streak.', start: 'Start a simulation',
    assignments: 'Class assignments', none: 'No lessons match your search', noneHint: 'Try a different keyword or clear your filters.',
    clear: 'Clear filters', results: '0 results',
  },
  ar: {
    Learn: 'التعلم', Simulate: 'المحاكاة', Progress: 'تقدمي', Leaderboard: 'لوحة الصدارة', Profile: 'الملف الشخصي',
    'Quick Guide': 'دليل الطوارئ', library: 'واجهة عربية', lessonsTitle: 'دروس الإسعافات الأولية',
    lessonsSub: 'دروس قصيرة واختبارات سريعة في خمسة مواضيع للطوارئ.', search: 'البحث في الدروس',
    keyword: 'ابحث بكلمة مفتاحية', difficulty: 'مستوى الصعوبة', allDifficulties: 'كل مستويات الصعوبة', All: 'كل المواضيع',
    CPR: 'الإنعاش القلبي الرئوي', Bleeding: 'النزيف', Burns: 'الحروق', Choking: 'الاختناق', Fractures: 'الكسور',
    min: 'دقائق', open: 'افتح الدرس', resume: 'تابع الدرس', inProgress: 'قيد التقدم', notStarted: 'لم يبدأ',
    mission: 'مهمة اليوم', bonus: '٢٥ نقطة إضافية', missionTitle: 'تدرّب مرة اليوم',
    missionText: 'أكمل نشاطًا اليوم للحفاظ على سلسلة التدريب.', start: 'ابدأ المحاكاة',
    assignments: 'واجبات الصف', none: 'لا توجد دروس مطابقة', noneHint: 'جرّب كلمة أخرى أو امسح عوامل التصفية.',
    clear: 'مسح التصفية', results: '٠ نتائج',
  },
};

/* ---------- State ---------- */
const state = {
  theme: load('aidquest-theme', 'dark'),
  textSize: load('aidquest-text-size', 'Standard'),
  lang: load('aidquest-lang', 'en'),
  user: load('aidquest-user', null),
  lockedUntil: load('aidquest-lock', 0),
  failures: load('aidquest-failures',0),
  // Demo data shared by the three roles in this browser.
  content: load('aidquest-content', clone(CONTENT)),
  users: load('aidquest-users', clone(USERS)),
};

/* app.js plugs the real "re-render everything" function in here. */
const hooks = { refresh: () => {} };

const t = (key) => (STRINGS[state.lang] || STRINGS.en)[key] ?? key;

/* ---------- Theme / text size / language ---------- */
const applyTheme = () => document.documentElement.classList.toggle('dark', state.theme === 'dark');
const applyTextSize = () => {
  document.documentElement.style.zoom = { Small: '0.9', Standard: '1', Large: '1.15' }[state.textSize];
};
const applyLang = () => {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
};

const toggleTheme = () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  save('aidquest-theme', state.theme);
  applyTheme();
  hooks.refresh();
};
const setTextSize = (size) => {
  state.textSize = size;
  save('aidquest-text-size', size);
  applyTextSize();
};
const setLang = (lang) => {
  state.lang = lang;
  save('aidquest-lang', lang);
  applyLang();
  hooks.refresh();
};

applyTheme();
applyTextSize();
applyLang();

/* ---------- Data store ---------- */
const saveContent = (item) => {
  const copy = clone(item);
  const i = state.content.findIndex((c) => c.id === copy.id);
  if (i >= 0) state.content[i] = copy;
  else state.content.push(copy);
  save('aidquest-content', state.content);
  addAudit(`Content ${copy.title}: ${copy.status}`);
};
const addUser = (data) => {
  const created = { ...data, id: `u${Date.now()}-${Math.random().toString(36).slice(2,7)}`, status: 'Active' };
  state.users.push(created);
  save('aidquest-users', state.users);
  addAudit(`Account created: ${created.id}`);
  return created;
};
const updateUserRecord = (id, changes) => {
  state.users = state.users.map((u) => (u.id === id ? { ...u, ...changes } : u));
  addAudit(`Account updated: ${id}`);
  save('aidquest-users', state.users);
};
const deleteUser = (id) => {
  state.users = state.users.filter((u) => u.id !== id);
  addAudit(`Account removed: ${id}`);
  save('aidquest-users', state.users);
};

/* ---------- Mock auth. Replace the body of `login` with a call to your backend. ---------- */
const setUser = (user) => {
  state.user = user;
  save('aidquest-user', user);
};

const login = (email, password) => {
  if (Date.now() < state.lockedUntil) return { locked: true };
  const found = state.users.find((u) => u.email === email.trim().toLowerCase() && u.status === 'Active');
  if (found && password === DEMO_PASSWORD) {
    state.failures = 0; save('aidquest-failures',0);
    setUser(found);
    return { user: found };
  }
  if (state.failures + 1 >= 5) {
    state.failures = 0; save('aidquest-failures',0);
    state.lockedUntil = Date.now() + 15 * 60 * 1000;
    save('aidquest-lock', state.lockedUntil);
    return { locked: true };
  }
  state.failures += 1; save('aidquest-failures',state.failures);
  return { error: 'That email and password don’t match. Please try again.' };
};

const register = (email) => {
  const clean = email.trim().toLowerCase();
  if (state.users.some((u) => u.email === clean)) return { error: 'An account with that email already exists.' };
  const created = addUser({ name: clean.split('@')[0], email: clean, role: 'Learner' });
  setUser(created);
  return { user: created };
};

const updateAuthUser = (changes) => setUser({ ...state.user, ...changes });
const logout = () => setUser(null);

/* ---------- Learner preferences (saved in localStorage) ---------- */
const DEFAULT_PREFS = { nickname: 'NorthStar', visibility: 'Show my nickname', reminders: 'On', analytics: false };
const prefsFor = id => load(`aidquest-prefs-${id}`, {...DEFAULT_PREFS,nickname:`Learner-${id.slice(-5)}`});
const getPrefs = () => prefsFor(state.user.id);
const setPrefs = (changes) => save(`aidquest-prefs-${state.user.id}`, { ...getPrefs(), ...changes });

/* Published instructor content is the single source of truth for the learner library.
   The scene-safety sample is a separate bundled demonstration. */
const library = () => [
  {...LESSONS[0],title:'Scene safety · bundled demo',ar:{...LESSONS[0].ar,title:'سلامة المكان · نموذج تجريبي'},body:SCENE_CHECKS.map(([a,b])=>`${a}: ${b}`).join('\n\n'),reference:'Bundled demonstration; pending specialist validation.',quiz:[QUIZ]},
  ...state.content.filter(c=>c.status==='Published').map(c=>({ ...c,minutes:3,summary:String(c.body||'').slice(0,110),ar:{title:c.title,summary:String(c.body||'').slice(0,110)},quiz:c.questions.map((q,i)=>({question:q.prompt,options:i%2?[q.b,q.a]:[q.a,q.b],answer:i%2?1:0,explanation:q.explanation})) }))
];
const classes = () => load('aidquest-classes-v2',[{id:'club',name:'First Aid Club',code:'AQ7F2K',owner:'u2',members:['u1']}]);
const saveClasses = list => save('aidquest-classes-v2',list);
const assignments = () => load('aidquest-assignments-v2',[]);
const saveAssignments = list => save('aidquest-assignments-v2',list);
const auditLog = () => load('aidquest-audit-v2',[]);
const addAudit = message => save('aidquest-audit-v2',[{message,actor:state.user?.name||'Demo',at:new Date().toLocaleString()},...auditLog()].slice(0,100));
