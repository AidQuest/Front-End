/* Public pages: Login, Register, Forgot password, Locked, Check email, Quick Guide. */

const AuthShell = (title, subtitle, children) => `
  <div class="hero-bg auth-shell">
    <div class="auth-tools">${Button('Quick Guide', { variant: 'soft', to: '/quick-guide', cls: 'btn-sm' })}${Button(state.lang==='ar'?'English':'العربية',{variant:'soft',cls:'btn-sm','data-act':'auth-language'})}${Button(state.theme==='dark'?'Light mode':'Dark mode',{variant:'soft',cls:'btn-sm','data-act':'auth-theme'})}</div>
    <div class="auth-left">
      ${Logo()}
      <div class="auth-copy">
        ${Badge('First-aid training', 'info', 'upper tracking')}
        <h1 class="title-gradient auth-title">Build confidence <br class="hide-sm" />before it counts.</h1>
        <p class="auth-lead">Learn first-aid basics, then practice making decisions in fictional emergencies.</p>
      </div>
      <p class="text-xs muted">For training only. Not an emergency service.</p>
    </div>
    <div class="auth-card">
      <h2 class="title-gradient auth-card-title">${title}</h2>
      <p class="auth-sub">${subtitle}</p>
      ${children}
    </div>
  </div>`;

const AuthLink = (to, label) => `<a class="auth-link" href="#${to}">${label}</a>`;

const LoginPage = () => {
  const s = { email: '', password: '', error: '' };
  return component(
    () =>
      AuthShell(
        'Welcome to AidQuest',
        'Sign in with your email and password.',
        `<form data-form="login" class="stack-4 mt-4">
          ${Input({ label: 'Email address', name: 'email', type: 'email', required: true, placeholder: 'you@example.com', value: s.email })}
          ${Input({ label: 'Password', name: 'password', type: 'password', required: true, placeholder: 'Enter your password', value: s.password })}
          ${s.error ? `<div role="alert">${Notice(esc(s.error), { tone: 'bad', title: 'Could not sign in' })}</div>` : ''}
          ${Button('Sign in', { type: 'submit', cls: 'w-full mt-5' })}
        </form>
        <div class="mt-5 flex between">${AuthLink('/register', 'Create an account')}${AuthLink('/forgot-password', 'Forgot password?')}</div>
        ${DEMO_MODE ? `<p class="mt-6 text-11 muted">Demo accounts: nour@example.com / salma@example.com / admin@example.com · password ${DEMO_PASSWORD}</p>` : ''}`,
      ),
    (el, draw) => {
      bindFields(el, s, draw);
      on(el, '[data-form=login]', 'submit', (e) => {
        e.preventDefault();
        const result = login(s.email, s.password);
        if (result.user) navigate(HOME[result.user.role]);
        else if (result.locked) navigate('/locked');
        else {
          s.error = result.error;
          draw();
        }
      });
    },
  );
};

const RegisterPage = () => {
  const s = { email: '', password: '', error: '' };
  return component(
    () =>
      AuthShell(
        'Create an account',
        'Demo registration only. Use a fictional email and the shared demo password.',
        `<form data-form="register" class="stack-4 mt-4">
          ${Input({ label: 'Email address', name: 'email', type: 'email', required: true, placeholder: 'you@example.com', value: s.email })}
          ${Input({ label: 'Password', name: 'password', type: 'password', required: true, minlength: 8, placeholder: 'password123', value: s.password })}
          ${s.error ? `<div role="alert">${Notice(esc(s.error), { tone: 'bad', title: 'Could not create account' })}</div>` : ''}
          ${Button('Create account', { type: 'submit', cls: 'w-full mt-5' })}
        </form>
        <div class="mt-5">${AuthLink('/login', 'Back to sign in')}</div>`,
      ),
    (el, draw) => {
      bindFields(el, s, draw);
      on(el, '[data-form=register]', 'submit', (e) => {
        e.preventDefault();
        const result = s.password===DEMO_PASSWORD ? register(s.email) : {error:'Use the shared demo password: password123.'};
        if (result.user) navigate('/learn');
        else {
          s.error = result.error;
          draw();
        }
      });
    },
  );
};

const ForgotPasswordPage = () =>
  component(
    () =>
      AuthShell(
        'Reset your password',
        'Enter the email address associated with your account.',
        `<form data-form="forgot" class="mt-4">
          ${Input({ label: 'Email address', name: 'email', type: 'email', required: true, placeholder: 'you@example.com' })}
          ${Button('Preview reset request', { type: 'submit', cls: 'mt-5 w-full' })}
        </form>
        <div class="mt-5">${AuthLink('/login', 'Back to sign in')}</div>`,
      ),
    (el) =>
      on(el, '[data-form=forgot]', 'submit', (e) => {
        e.preventDefault();
        navigate('/check-email');
      }),
  );

const LockedPage = () =>
  component(() =>
    Page(
      { eyebrow: 'Account access', title: 'Sign-in temporarily locked', subtitle: 'Account protection after five consecutive failed attempts.' },
      Card(
        { cls: 'warn', title: 'Try again in 15 minutes', subtitle: 'Too many unsuccessful attempts. You haven’t been signed in.' },
        `<div class="mt-3 flex col items-start gap-3">
          ${Button('Reset password', { variant: 'solid', to: '/forgot-password' })}
          ${Button('Back to sign in', { variant: 'soft', to: '/login' })}
        </div>`,
      ),
    ),
  );

const CheckEmailPage = () =>
  component(
    () =>
      Page(
        { eyebrow: 'Account access', title: 'Check your email', subtitle: 'Return to sign in once you’ve reset your password.' },
        Card(
          {},
          `${Badge('Request received', 'ok', 'upper')}
          <h2 class="mt-3 text-xl">Password reset preview</h2>
          <p class="mt-2 text-sm muted">This is a mock flow. No email is sent and all demo accounts use password123.</p>
          <div class="mt-3 flex col items-start gap-3">
            ${Button('Back to sign in', { variant: 'solid', to: '/login' })}
            ${Button('Send again', { variant: 'soft', 'data-act': 'again' })}
          </div>`,
        ),
      ),
    (el) => on(el, '[data-act=again]', 'click', () => toast.info('Demo only — no email sent.')),
  );

/* Bundled with the page, so it renders without a network request once loaded. */
const GUIDE_STEPS = ['Stay clear of hazards.', 'Give your location to the dispatcher.', 'Follow the dispatcher’s instructions.'];

const GUIDE_REGIONS={
  Egypt:{label:'Egypt · Ambulance',number:'123',source:'Egypt State Information Service',url:'https://sis.gov.eg/en/media-center/news/pm-inaugurates-new-hq-of-egyptian-ambulance-organization/'},
  EU:{label:'European Union · Emergency services',number:'112',source:'European Commission',url:'https://digital-strategy.ec.europa.eu/en/policies/112'},
  Other:{label:'Other / not selected',number:'—',source:'Confirm the local emergency number with official authorities.',url:null}
};
const QuickGuidePage = () => {
 const s={region:load('aidquest-guide-region','Other')};if(!GUIDE_REGIONS[s.region])s.region='Other';
 return component(()=>{const g=GUIDE_REGIONS[s.region];return Page({eyebrow:'Offline support',title:'Emergency Quick Guide',subtitle:'Choose your region. Information is bundled for offline viewing.'},
 Notice('This guide does not replace professional help.',{tone:'warn',cls:'mb-3',title:'Contact local emergency services first'})+
 Split({width:'medium',side:Card({title:'Basic action steps'},`<ol class="mt-3 stack-2">${GUIDE_STEPS.map((st,i)=>`<li class="item"><strong>${i+1}.</strong> ${st}</li>`).join('')}</ol>`)},Card({title:'Emergency number'},`${Select({label:'Region',name:'region',options:[['Other','Other / not selected'],['Egypt','Egypt'],['EU','European Union']],value:s.region})}<p class="mt-3 muted">${g.label}</p><p class="font-heading my-2 text-5xl">${g.number}</p><p class="text-sm muted">Reference only. This prototype does not place calls. Use the correct number for your actual location.</p><p class="mt-3 text-xs muted">${g.url?`<a href="${g.url}" target="_blank" rel="noopener noreferrer">${g.source}</a> (source checked 16 Dec 2026)`:g.source}</p>`)));
 },(el,draw)=>{bindFields(el,s,draw);on(el,'[name=region]','change',()=>{save('aidquest-guide-region',s.region);draw();});});
};
