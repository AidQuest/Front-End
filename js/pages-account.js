/* Account pages: Profile, Privacy and accessibility, Class assignments. */

const VISIBILITY = ['Show my nickname', 'Hidden from leaderboard'];

const ProfilePage = () => {
  const user = state.user;
  const s = { name: user.name, email: user.email, lang: state.lang };
  const learner = user.role === 'Learner';

  return component(
    () => {
      const prefs = getPrefs();
      const side = Card(
        { title: learner ? 'Learner preferences' : 'Session' },
        `<div class="mt-3 stack-3">
          ${
            learner
              ? Input({ label: 'Leaderboard nickname', name: 'nickname', bind: false, value: prefs.nickname }) +
                Select({ label: 'Leaderboard visibility', name: 'visibility', bind: false, options: VISIBILITY, value: prefs.visibility }) +
                Select({ label: 'Daily streak reminder preference (demo)', name: 'reminders', bind: false, options: ['On', 'Off'], value: prefs.reminders })
              : ''
          }
          <div class="border-t pt-3">${Button('Sign out', { variant: 'outline', 'data-act': 'logout' })}</div>
        </div>`,
      );
      const main =
        Card(
          { title: 'Account details', subtitle: 'Leaderboard uses a nickname, not your email. Local demo data only.' },
          `<form data-form="profile" class="mt-3 stack-3">
            ${Input({ label: 'Name', name: 'name', required: true, value: s.name })}
            ${Input({ label: 'Email address', name: 'email', type: 'email', required: true, value: s.email })}
            ${Select({ label: 'Interface language', name: 'lang', options: [['en', 'English'], ['ar', 'العربية (واجهة تجريبية)']], value: s.lang })}
            ${Button('Save changes', { type: 'submit' })}
          </form>`,
        ) + (learner ? Button('Privacy and accessibility', { variant: 'soft', to: '/privacy' }) : '');

      return Page(
        { eyebrow: `${esc(user.role)} workspace`, title: 'Profile and preferences', subtitle: 'Update your account, interface language, and learner preferences.' },
        Split({ width: 'medium', side }, main),
      );
    },
    (el, draw) => {
      bindFields(el, s, draw);
      // Learner preferences save as you type (no re-render, so the caret stays put).
      on(el, '[name=nickname]', 'input', (e, n) => setPrefs({ nickname: n.value }));
      on(el, '[name=visibility]', 'change', (e, n) => setPrefs({ visibility: n.value }));
      on(el, '[name=reminders]', 'change', (e, n) => setPrefs({ reminders: n.value }));
      on(el, '[data-form=profile]', 'submit', (e) => {
        e.preventDefault();
        const changes = { name: s.name, email: s.email.trim().toLowerCase() };
        if(!changes.name.trim() || state.users.some(u=>u.id!==user.id&&u.email===changes.email)) return toast.error('Enter a valid name and unique email.');
        updateAuthUser(changes);
        updateUserRecord(user.id, changes);
        setLang(s.lang);
        toast.success('Changes saved.');
      });
      on(el, '[data-act=logout]', 'click', () => {
        logout();
        navigate('/login');
      });
    },
  );
};

const PrivacyPage = () => {
  const prefs0 = getPrefs();
  const s = { reminders: prefs0.reminders, visibility: prefs0.visibility, textSize: state.textSize };

  return component(
    () => {
      const prefs = getPrefs();
      const side = Card(
        { title: 'Learning preferences', subtitle: 'Change these settings whenever you want.' },
        `<form data-form="privacy" class="mt-3 stack-3">
          ${Select({ label: 'Daily streak reminder preference (demo)', name: 'reminders', options: ['On', 'Off'], value: s.reminders })}
          ${Select({ label: 'Leaderboard visibility', name: 'visibility', options: VISIBILITY, value: s.visibility })}
          ${Select({ label: 'Text size', name: 'textSize', options: ['Small', 'Standard', 'Large'], value: s.textSize })}
          ${Button('Save preferences', { type: 'submit', variant: 'solid' })}
        </form>`,
      );
      const main = Card(
        { title: 'Privacy choices', subtitle: 'Optional data sharing is off until you grant permission.' },
        `<div class="mt-3 flex col items-start gap-3">
          <div class="self-stretch">${Item(
            `Analytics sharing · ${prefs.analytics ? 'On' : 'Off'}`,
            prefs.analytics ? 'You can withdraw consent at any time.' : 'Preference only; no remote analytics are collected.',
            true,
          )}</div>
          ${Button('Allow analytics', { variant: 'soft', disabled: !!prefs.analytics, 'data-act': 'allow' })}
          ${Button('Withdraw consent', { variant: 'soft', disabled: !prefs.analytics, 'data-act': 'withdraw' })}
        </div>`,
      );
      return Page(
        { eyebrow: 'Learner workspace', title: 'Privacy and accessibility', subtitle: 'Control analytics, reminders, text size and leaderboard visibility.' },
        Split({ width: 'medium', side }, main),
      );
    },
    (el, draw) => {
      bindFields(el, s, draw);
      on(el, '[data-form=privacy]', 'submit', (e) => {
        e.preventDefault();
        setPrefs({ reminders: s.reminders, visibility: s.visibility });
        setTextSize(s.textSize);
        toast.success('Preferences saved.');
      });
      on(el, '[data-act=allow]', 'click', () => { setPrefs({ analytics: true }); draw(); });
      on(el, '[data-act=withdraw]', 'click', () => { setPrefs({ analytics: false }); draw(); });
    },
  );
};

const AssignmentsPage = () => component(()=>{
 const mine=classes().filter(c=>c.members.includes(state.user.id));
 const rows=assignments().filter(a=>mine.some(c=>c.id===a.classId));
 return Page({eyebrow:'Learner workspace',title:'Class assignments'},Card({title:'Membership'},`${mine.map(c=>esc(c.name)).join(', ')||'No class joined'} ${Button('Join a class',{to:'/leaderboard',variant:'soft'})}`)+rows.map(a=>{const l=library().find(l=>l.id===a.lessonId);return Card({title:esc(l?.title||'Unavailable lesson')},`${Badge(`Due ${esc(a.due)}`)} ${Badge(myProgress().completed.includes(a.lessonId)?'Completed':'Pending')} ${l?Button('Open lesson',{to:`/learn/${l.id}`}):''}`);}).join('')+(rows.length?'':Notice('No assignments yet.')));
});
