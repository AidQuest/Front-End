/* Admin pages: Content review, Review, Users, Create user, Audit. */

const ADMIN = 'Admin workspace';
const ROLES = ['Learner', 'Instructor', 'Administrator'];
const ADMIN_TONE = { 'In review': 'warn', Published: 'ok', 'Changes requested': 'bad', Active: 'ok', Suspended: 'bad' };

const ReviewQueuePage = () => {
  const s = { status: 'In review' };
  return component(
    () => {
      const shown = state.content.filter((c) => c.status === s.status);
      return Page(
        { eyebrow: ADMIN, title: 'Content review', subtitle: 'Review instructor submissions before they become visible to learners.' },
        `<div class="mb-4">${Pills('status', [['In review', 'Awaiting review'], 'Published', 'Changes requested'], s.status)}</div>` +
          Table(
            ['Lesson', 'Submitted by', 'Category', 'Status', 'Action'],
            shown.map((c) => ({
              cells: [esc(c.title), esc(c.author), c.topic, Badge(c.status, ADMIN_TONE[c.status]), Button('Review', { variant: 'outline', to: `/admin/review/${c.id}` })],
            })),
          ) +
          (shown.length === 0 ? '<p class="mt-3 text-sm muted">Nothing in this list.</p>' : '') +
          Notice('Only approved lessons and quizzes are visible to learners. Return content with a reason if it needs changes.', { cls: 'mt-3', title: 'Publication rule' }),
      );
    },
    (el, draw) => bindPills(el, 'status', (v) => { s.status = v; draw(); }),
  );
};

const ReviewPage = ({ id }) => {
  if (!state.content.find((c) => c.id === id)) return { redirect: '/admin/review' };
  const s = { note: '', error: '' };
  const current = () => state.content.find((c) => c.id === id);

  return component(
    () => {
      const item = current();
      const published = item.status === 'Published';
      const pending = item.status === 'In review';

      const side = Card(
        { title: 'Review decision' },
        `${Badge(item.status, ADMIN_TONE[item.status], 'mt-2')}
        <div class="mt-3">${Textarea({
          label: pending ? 'Reviewer note' : 'Decision note',
          name: 'note',
          placeholder: 'Required when requesting changes.',
          readonly: !pending,
          value: pending ? s.note : item.note,
        })}</div>
        ${s.error ? `<p role="alert" class="mt-2 text-xs bad-text">${esc(s.error)}</p>` : ''}
        ${
          pending
            ? Button('Approve and publish', { cls: 'mt-3 w-full', 'data-act': 'approve' }) +
              Button('Request changes', { variant: 'danger', cls: 'mt-3 w-full', 'data-act': 'changes' })
            : Button('Back to review queue', { cls: 'mt-3 w-full', to: '/admin/review' })
        }`,
      );

      const questions = item.questions
        .map(
          (q) => `<div class="mt-3">
            <h3 class="sans text-sm bold">Quiz question</h3>
            <p class="my-2 text-13">${esc(q.prompt)}</p>
            ${Badge(`Correct answer: ${esc(q.a)}`, 'ok')}
            <p class="mt-2 text-xs muted">Explanation: ${esc(q.explanation)}</p>
          </div>`,
        )
        .join('');

      const main = Card(
        {},
        `<div class="flex gap-2">${Badge(item.topic, 'neutral', 'upper')}${Badge(item.difficulty, 'neutral', 'upper')}${Badge('3 MIN', 'dark')}</div>
        <h2 class="mt-3 text-lg">${esc(item.title)}</h2>
        <p class="border-b pb-3 text-13 muted">Submitted by ${esc(item.author)}</p>
        <h3 class="sans mt-3 text-sm bold">Lesson preview</h3>
        <p class="mt-2 border-b pb-3 text-13">${esc(item.body)}</p>
        ${questions}
        ${Notice(esc(item.reference) || 'Not provided.', { cls: 'mt-3', title: 'Guideline reference' })}`,
      );

      return Page(
        {
          eyebrow: ADMIN,
          title: published ? 'Content published' : 'Review lesson and quiz',
          subtitle: published ? 'The approved lesson and quiz are now visible to learners.' : 'Check the learning content and answer key before publishing.',
        },
        Split({ side }, main) +
          Notice(
            published
              ? `Demo review: ${esc(item.reviewer||'Not recorded')} · ${esc(item.reviewedAt||'No date recorded')}. Not clinical validation.`
              : 'This action demonstrates publication only. A qualified specialist must validate the content before real use.',
            { cls: 'mt-4', title: 'Review record' },
          ),
      );
    },
    (el, draw) => {
      bindFields(el, s, draw);
      on(el, '[name=note]', 'input', () => { s.error = ''; draw(); });
      on(el, '[data-act=approve]', 'click', () => {
        if (!pendingReviewValid(current())) {s.error='A complete lesson, reference and valid quiz are required.';return draw();}
        saveContent({ ...current(), status: 'Published', note: s.note || 'Demo approval recorded.', reviewer:state.user.name, reviewedAt:new Date().toISOString() });
        draw();
      });
      on(el, '[data-act=changes]', 'click', () => {
        if (!s.note.trim()) {
          s.error = 'Add a reviewer note explaining what to change.';
          return draw();
        }
        saveContent({ ...current(), status: 'Changes requested', note: s.note.trim(), reviewer:state.user.name, reviewedAt:new Date().toISOString() });
        toast.info('Returned to the instructor.');
        navigate('/admin/review');
      });
    },
  );
};

const deleteAccountDialog = (account, afterDelete) =>
  confirmDialog({
    title: 'Delete account?',
    message: `${account.name} will lose access. This cannot be undone.`,
    confirmLabel: 'Delete',
    onConfirm: () => {
      deleteUser(account.id);
      toast.info('Account deleted.');
      afterDelete();
    },
  });

const UsersPage = () => {
  const s = { query: '', role: 'All roles', status: 'All statuses', managing: null, manageRole: null };

  return component(
    () => {
      const q = s.query.trim().toLowerCase();
      const shown = state.users.filter(
        (u) =>
          `${u.name} ${u.email}`.toLowerCase().includes(q) &&
          (s.role === 'All roles' || u.role === s.role) &&
          (s.status === 'All statuses' || u.status === s.status),
      );
      const account = state.users.find((u) => u.id === s.managing);

      let manage = '';
      if (account) {
        const self = account.id === state.user.id;
        const suspended = account.status === 'Suspended';
        manage = Card(
          { cls: 'mt-3 flex wrap items-end gap-3' },
          `<div class="me-auto self-center"><h2 class="text-lg">Manage ${esc(account.name)}</h2><p class="text-xs muted">Change the role or account status.</p></div>
          <div class="w-40">${Select({ label: 'Role', name: 'manageRole', options: ROLES, value: s.manageRole, disabled: self })}</div>
          ${!self && s.manageRole !== account.role ? Button('Save role', { variant: 'solid', 'data-act': 'save-role' }) : ''}
          ${Button(suspended ? 'Restore access' : 'Suspend account', { disabled: self, 'data-act': 'toggle' })}
          ${Button('Delete account', { variant: 'danger', disabled: self, 'data-act': 'delete' })}`,
        );
      }

      return Page(
        { eyebrow: ADMIN, title: 'User management', subtitle: 'Manage accounts, role-based access, and account status.' },
        `<div class="grid g-users-filter">
          ${Input({ label: 'Search accounts', name: 'query', type: 'search', placeholder: 'Search by name or email', value: s.query })}
          ${Select({ label: 'Role', name: 'role', options: ['All roles', ...ROLES], value: s.role })}
          ${Select({ label: 'Status', name: 'status', options: ['All statuses', 'Active', 'Suspended'], value: s.status })}
          ${Button('Create account', { to: '/admin/users/new' })}
        </div>` +
          Table(
            ['Name', 'Email', 'Role', 'Status', 'Action'],
            shown.map((u) => ({
              cells: [esc(u.name), esc(u.email), u.role, Badge(u.status, ADMIN_TONE[u.status]), Button('Manage', { variant: 'outline', 'data-manage': u.id })],
            })),
          ) +
          manage +
          `<div class="mt-3 flex gap-2">${Button('Create user account', { variant: 'soft', to: '/admin/users/new' })}${Button('Usage and audit', { variant: 'soft', to: '/admin/audit' })}</div>`,
      );
    },
    (el, draw) => {
      bindFields(el, s, draw, ['query', 'role', 'status']);
      on(el, '[data-manage]', 'click', (e, n) => {
        s.managing = n.dataset.manage;
        s.manageRole = state.users.find((u) => u.id === s.managing).role;
        draw();
      });
      const account = () => state.users.find((u) => u.id === s.managing);
      on(el, '[name=manageRole]', 'change', () => draw());
      on(el, '[data-act=save-role]', 'click', () => {
        updateUserRecord(s.managing, { role: s.manageRole });
        toast.success('Role saved.');
        draw();
      });
      on(el, '[data-act=toggle]', 'click', () => {
        updateUserRecord(s.managing, { status: account().status === 'Suspended' ? 'Active' : 'Suspended' });
        draw();
      });
      on(el, '[data-act=delete]', 'click', () => deleteAccountDialog(account(), draw));
    },
  );
};

const CreateUserPage = () => {
  const s = { name: '', email: '', role: 'Instructor', accessFor: null, accessRole: null };

  return component(
    () => {
      const existing = state.users.find((u) => u.role === 'Learner');
      if (existing && s.accessFor !== existing.id) {
        s.accessFor = existing.id;
        s.accessRole = existing.role;
      }

      let side = '';
      if (existing) {
        const suspended = existing.status === 'Suspended';
        side = Card(
          { title: 'Manage account access', subtitle: `${esc(existing.name)} · ${existing.role} · ${existing.status}` },
          `<div class="mt-3 flex col items-start gap-3">
            <div class="self-stretch">${Select({ label: 'Role', name: 'accessRole', options: ROLES, value: s.accessRole })}</div>
            ${Button('Save role', { variant: 'solid', 'data-act': 'save-role' })}
            ${Button(suspended ? 'Restore access' : 'Suspend account', { variant: 'soft', 'data-act': 'toggle' })}
            ${Button('Delete account', { variant: 'soft', 'data-act': 'delete' })}
            <p class="text-xs muted">Changes are recorded in the read-only admin audit history.</p>
          </div>`,
        );
      }

      const main = Card(
        { title: 'New account', subtitle: 'Set an initial role for a local demo account.' },
        `<form data-form="create" class="mt-3 stack-3">
          ${Input({ label: 'Name', name: 'name', required: true, placeholder: 'Yara Ali', value: s.name })}
          ${Input({ label: 'Email address', name: 'email', type: 'email', required: true, placeholder: 'yara@example.com', value: s.email })}
          ${Select({ label: 'Role', name: 'role', options: ROLES, value: s.role })}
          ${Button('Create demo account', { type: 'submit', variant: 'solid' })}
        </form>`,
      );

      return Page(
        { eyebrow: ADMIN, title: 'Create a user account', subtitle: 'Set the role and manage account access.' },
        Split({ width: 'medium', side }, main),
      );
    },
    (el, draw) => {
      bindFields(el, s, draw);
      const existing = () => state.users.find((u) => u.id === s.accessFor);
      on(el, '[data-act=save-role]', 'click', () => {
        updateUserRecord(s.accessFor, { role: s.accessRole });
        toast.success('Role saved.');
        draw();
      });
      on(el, '[data-act=toggle]', 'click', () => {
        updateUserRecord(s.accessFor, { status: existing().status === 'Suspended' ? 'Active' : 'Suspended' });
        draw();
      });
      on(el, '[data-act=delete]', 'click', () => deleteAccountDialog(existing(), draw));
      on(el, '[data-form=create]', 'submit', (e) => {
        e.preventDefault();
        const email = s.email.trim().toLowerCase();
        if (!s.name.trim()) return toast.error('Enter a name.');
        if (state.users.some((u) => u.email === email)) return toast.error('That email is already registered.');
        addUser({ name: s.name.trim(), email, role: s.role });
        toast.success(`Demo account created for ${email}. No email sent.`);
        s.name = '';
        s.email = '';
        s.role = 'Instructor';
        draw();
      });
    },
  );
};

const AuditPage = () => component(()=>Page({eyebrow:ADMIN,title:'Usage and account audit',subtitle:'Recorded changes in this browser.'},`<div class="grid g-3 mb-3">${Stat('Active users',state.users.filter(u=>u.status==='Active').length)}${Stat('Completed scenarios',state.users.filter(u=>u.role==='Learner').reduce((n,u)=>n+progressFor(u.id).attempts.filter(a=>a.type==='scenario').length,0))}${Stat('Scope','Local demo')}</div>`+Card({title:'Recent administrative and content actions'},auditLog().map(a=>Item(esc(a.message),`${esc(a.actor)} · ${esc(a.at)}`)).join('')||'No actions recorded yet.')));


const pendingReviewValid = item => [item.title,item.body,item.reference].every(v=>typeof v==='string'&&v.trim()) && item.questions.length>0 && item.questions.every(q=>[q.prompt,q.a,q.b,q.explanation].every(v=>typeof v==='string'&&v.trim())&&q.a.trim()!==q.b.trim());
const AnalyticsPage = () => component(()=>{
  const users=state.users, learners=users.filter(u=>u.role==='Learner'), attempts=learners.flatMap(u=>progressFor(u.id).attempts), a=accuracy(attempts);
  const statuses=['Draft','In review','Published','Changes requested'];
  const count=s=>state.content.filter(c=>c.status===s).length;
  return Page({eyebrow:ADMIN,title:'System analytics',subtitle:'Aggregate activity and content statistics from this browser only.'},
    `<div class="grid g-stats">${Stat('Total users',users.length)}${Stat('Active learners',learners.filter(u=>u.status==='Active').length)}${Stat('Published lessons',count('Published'))}${Stat('Pending reviews',count('In review'))}</div>`+
    Split({side:Card({title:'Account overview'},Table(['Role','Active','Suspended'],ROLES.map(role=>({cells:[role,users.filter(u=>u.role===role&&u.status==='Active').length,users.filter(u=>u.role===role&&u.status==='Suspended').length]}))))},Card({title:'Content overview'},statuses.map(s=>`<div class="mt-3"><div class="flex between"><span>${s}</span><strong>${count(s)}</strong></div>${ProgressBar(state.content.length?count(s)/state.content.length*100:0,s)}</div>`).join('')))+
    `<div class="grid g-3 mt-3">${Stat('Quiz attempts',attempts.filter(a=>a.type==='quiz').length)}${Stat('Completed scenarios',attempts.filter(a=>a.type==='scenario').length)}${Stat('Average accuracy',a===null?'—':`${a}%`)}</div>`+Notice('Demo aggregate data only. No remote tracking or medical records.',{cls:'mt-3'})+Button('Usage and audit',{to:'/admin/audit',variant:'outline',cls:'mt-3'}));
});
