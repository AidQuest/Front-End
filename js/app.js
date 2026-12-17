/* App shell: hash router, route guards, navbar. (Replaces App.jsx, Layout, Navbar, ProtectedRoute, ScrollToTop.)
   URLs look like index.html#/learn so it works when you just open the file. */

/* Extra data passed along with a navigation (React Router's location.state). */
let navState = null;

const navigate = (to, stateData = null) => {
  if (typeof to === 'number') return history.go(to);
  navState = stateData;
  location.hash = `#${to}`;
};

const redirect = (to) => {
  location.replace(`#${to}`);
};

/* ---------- Routes ---------- */
/* layout: show the navbar. role: only that role may open it. auth: any signed-in user. */
const ROUTES = [
  { path: '/login', page: LoginPage },
  { path: '/register', page: RegisterPage },
  { path: '/forgot-password', page: ForgotPasswordPage },

  { path: '/quick-guide', layout: true, page: QuickGuidePage },
  { path: '/locked', layout: true, page: LockedPage },
  { path: '/check-email', layout: true, page: CheckEmailPage },
  { path: '/profile', layout: true, auth: true, page: ProfilePage },

  { path: '/learn', layout: true, role: 'Learner', page: LessonsPage },
  { path: '/learn/:id', layout: true, role: 'Learner', page: LessonPage },
  { path: '/learn/:id/quiz', layout: true, role: 'Learner', page: QuizPage },
  { path: '/simulate', layout: true, role: 'Learner', page: SimulatorHomePage },
  { path: '/simulate/play', layout: true, role: 'Learner', page: PlayPage },
  { path: '/simulate/new', layout: true, role: 'Learner', page: NewAttemptPage },
  { path: '/simulate/fallback', layout: true, role: 'Learner', page: FallbackPage },
  { path: '/progress', layout: true, role: 'Learner', page: ProgressPage },
  { path: '/certificate', layout: true, role: 'Learner', page: CertificatePage },
  { path: '/resume', layout: true, role: 'Learner', page: ResumePage },
  { path: '/leaderboard', layout: true, role: 'Learner', page: LeaderboardPage },
  { path: '/assignments', layout: true, role: 'Learner', page: AssignmentsPage },
  { path: '/privacy', layout: true, role: 'Learner', page: PrivacyPage },

  { path: '/instructor/content', layout: true, role: 'Instructor', page: ContentListPage },
  { path: '/instructor/content/:id', layout: true, role: 'Instructor', page: EditLessonPage },
  { path: '/instructor/classes', layout: true, role: 'Instructor', page: ClassesPage },
  { path: '/instructor/activities', layout: true, role: 'Instructor', page: ActivitiesPage },

  { path: '/admin/review', layout: true, role: 'Administrator', page: ReviewQueuePage },
  { path: '/admin/review/:id', layout: true, role: 'Administrator', page: ReviewPage },
  { path: '/admin/users', layout: true, role: 'Administrator', page: UsersPage },
  { path: '/admin/users/new', layout: true, role: 'Administrator', page: CreateUserPage },
  { path: '/admin/analytics', layout: true, role: 'Administrator', page: AnalyticsPage },
  { path: '/admin/audit', layout: true, role: 'Administrator', page: AuditPage },
];

const parseHash = () => {
  const raw = location.hash.slice(1) || '/';
  const [path, qs = ''] = raw.split('?');
  return { path, query: Object.fromEntries(new URLSearchParams(qs)) };
};

const matchRoute = (path) => {
  for (const route of ROUTES) {
    const names = [];
    const re = new RegExp('^' + route.path.replace(/:([a-z]+)/g, (_, n) => { names.push(n); return '([^/]+)'; }) + '/?$');
    const m = path.match(re);
    if (m) return { route, params: Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1])])) };
  }
  return null;
};

const homePath = () => (state.user ? HOME[state.user.role] : '/login');

/* ---------- Navbar ---------- */
const NAV_LINKS = {
  Learner: [['/learn', 'Learn'], ['/simulate', 'Simulate'], ['/progress', 'Progress'], ['/leaderboard', 'Leaderboard'], ['/assignments', 'Assignments']],
  Instructor: [['/instructor/content', 'Content'], ['/instructor/classes', 'Classes'], ['/instructor/activities', 'Activities']],
  Administrator: [['/admin/review', 'Content review'], ['/admin/users', 'Users'], ['/admin/analytics', 'Analytics']],
};

let currentPath = '/';
let current = null; // the mounted page: { draw }

const renderNavbar = () => {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const { user } = state;
  const onGuide = currentPath === '/quick-guide';
  const links = user
    ? NAV_LINKS[user.role]
        .map(([to, label]) => {
          const active = currentPath === to || currentPath.startsWith(`${to}/`);
          return `<a href="#${to}" class="nav-link${active ? ' hero-bg active' : ''}">${t(label)}</a>`;
        })
        .join('')
    : '';

  nav.innerHTML = `
    <nav class="nav">
      <div class="nav-inner">
        ${Logo()}
        <div class="nav-links">${links}</div>
        <div class="nav-right">
          ${Button(state.theme === 'dark' ? 'Light mode' : 'Dark mode', { variant: 'soft', cls: 'btn-sm hide-sm', 'data-act': 'theme' })}
          ${Button(state.lang === 'ar' ? 'English' : 'العربية', { variant: 'soft', cls: 'btn-sm', 'data-act': 'language' })}
          ${onGuide
            ? Button('Back', { variant: 'soft', cls: 'btn-sm', 'data-act': 'back' })
            : Button(t('Quick Guide'), { variant: 'soft', cls: 'btn-sm', to: '/quick-guide' })}
          ${user
            ? `<span class="nav-role hide-lg">${esc(user.role)}</span>` + Button(t('Profile'), { variant: 'soft', cls: 'hero-bg btn-sm', to: '/profile' })
            : ''}
        </div>
      </div>
    </nav>`;

  on(nav, '[data-act=theme]', 'click', toggleTheme);
  on(nav, '[data-act=language]', 'click', () => setLang(state.lang==='ar'?'en':'ar'));
  localizeUI(nav);
  on(nav, '[data-act=back]', 'click', () => navigate(-1));
};

/* ---------- Rendering ---------- */
const mountPage = (comp, el) => {
  const draw = () => {
    const focus = captureFocus(el);
    el.innerHTML = comp.render();
    localizeUI(el);
    if (comp.bind) comp.bind(el, draw);
    on(el,'[data-act=auth-language]','click',()=>setLang(state.lang==='ar'?'en':'ar'));
    on(el,'[data-act=auth-theme]','click',toggleTheme);
    restoreFocus(el, focus);
  };
  current = { draw };
  draw();
};

const renderRoute = () => {
  if(state.user){const active=state.users.find(u=>u.id===state.user.id&&u.status==='Active');if(!active)logout();else if(active.role!==state.user.role)setUser(active);}
  const { path, query } = parseHash();
  const hit = matchRoute(path);
  if (!hit) return redirect(homePath()); // unknown URL -> home

  const { route, params } = hit;
  if (state.user && ['/login','/register'].includes(path)) return redirect(homePath());
  if ((route.auth || route.role) && !state.user) return redirect('/login');
  if (route.role && state.user.role !== route.role) return redirect(HOME[state.user.role]);

  const comp = route.page(params, query);
  if (comp.redirect) return redirect(comp.redirect);

  currentPath = path;
  const app = document.getElementById('app');
  app.innerHTML = route.layout
    ? '<div class="min-h-screen"><div id="nav"></div><main id="main"></main><footer class="demo-footer">AidQuest · Educational prototype · Mock data &amp; AI · Browser-local storage</footer></div>'
    : '<div id="main"></div>';
  renderNavbar();
  mountPage(comp, document.getElementById('main'));
  window.scrollTo(0, 0);
};

/* Called when theme or language changes: redraw the navbar and the current page (page state is kept). */
hooks.refresh = () => {
  renderNavbar();
  if (current) current.draw();
};

window.addEventListener('hashchange', renderRoute);
renderRoute();
