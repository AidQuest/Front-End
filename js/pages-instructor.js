/* Instructor pages: Lessons and quizzes list, editor, classes, class activities. */

const STATUS_TONE = { 'In review': 'warn', Published: 'ok', Draft: 'neutral', 'Changes requested': 'bad' };
const INSTRUCTOR = 'Instructor workspace';

const ContentListPage = () => {
  const s = { status: 'All statuses', topic: 'All categories' };
  return component(
    () => {
      const mine = state.content.filter((c) => c.authorId === state.user.id);
      const shown = mine.filter(
        (c) => (s.status === 'All statuses' || c.status === s.status) && (s.topic === 'All categories' || c.topic === s.topic),
      );
      const changes = mine.find((c) => c.status === 'Changes requested');

      return Page(
        { eyebrow: INSTRUCTOR, title: 'Lessons and quizzes', subtitle: 'Create first-aid content and track its approval status.' },
        `<div class="grid g-instr-filter">
          ${Select({ label: 'Status', name: 'status', options: ['All statuses', ...Object.keys(STATUS_TONE)], value: s.status })}
          ${Select({ label: 'Category', name: 'topic', options: ['All categories', ...TOPICS], value: s.topic })}
          ${Button('New lesson', { to: '/instructor/content/new' })}
        </div>` +
          Table(
            ['Lesson', 'Topic', 'Status', 'Action'],
            shown.map((c) => ({
              cells: [
                esc(c.title),
                c.topic,
                Badge(c.status, STATUS_TONE[c.status]),
                Button(c.status === 'Draft' || c.status === 'Changes requested' ? 'Edit' : 'View', { variant: 'outline', to: `/instructor/content/${c.id}` }),
              ],
            })),
          ) +
          (shown.length === 0 ? '<p class="mt-3 text-sm muted">No lessons match these filters.</p>' : '') +
          (changes ? Notice(`Reviewer note: ${esc(changes.note)}`, { tone: 'warn', cls: 'mt-3', title: `Changes requested · ${esc(changes.title)}` }) : ''),
      );
    },
    (el, draw) => bindFields(el, s, draw, ['status', 'topic']),
  );
};

const EMPTY_QUESTION = { prompt: '', a: '', b: '', explanation: '' };

const EditLessonPage = ({ id }) => {
  const existing = state.content.find((c) => c.id === id && c.authorId === state.user.id);
  if (!existing && id !== 'new') return { redirect: '/instructor/content' };
  const initial = existing ?? {
    id: `c-${newId()}`, title: '', topic: 'CPR', difficulty: 'Beginner', body: '', reference: '',
    questions: [{ ...EMPTY_QUESTION }], status: 'Draft', author: state.user.name, authorId: state.user.id, note: '',
  };
  const item = clone(initial);
  const locked = () => item.status === 'In review' || item.status === 'Published';

  return component(
    () => {
      const lk = locked();
      const side =
        Card(
          { title: 'Submission' },
          `${Badge(item.status, STATUS_TONE[item.status], 'mt-2 upper')}
          <p class="mt-2 text-13 muted">An admin reviews lessons and quizzes before publishing them.</p>
          ${item.status==='Published'?Button('Revise published lesson',{variant:'outline',cls:'mt-3 w-full','data-act':'revise'}):''}
          ${item.status==='Changes requested'?Notice(esc(item.note),{title:'Reviewer note',tone:'warn',cls:'mt-3'}):''}
          ${Button('Save draft', { variant: 'outline', cls: 'mt-3 w-full', disabled: lk, 'data-act': 'draft' })}
          ${Button('Submit for review', { type: 'submit', cls: 'mt-3 w-full', disabled: lk })}`,
        ) + Button('Add question', { variant: 'outline', disabled: lk, 'data-act': 'add-question' });

      const questions = item.questions
        .map((q, i) =>
          Card(
            { title: `Quiz · Question ${i + 1}` },
            `<div class="mt-3 stack-3">
              ${Input({ label: 'Question prompt', name: `q${i}_prompt`, bind: false, 'data-q': i, 'data-k': 'prompt', required: true, value: q.prompt })}
              <div class="grid g-2">
                ${Input({ label: 'Option A · Correct', name: `q${i}_a`, bind: false, 'data-q': i, 'data-k': 'a', required: true, value: q.a })}
                ${Input({ label: 'Option B', name: `q${i}_b`, bind: false, 'data-q': i, 'data-k': 'b', required: true, value: q.b })}
              </div>
              ${Input({ label: 'Answer explanation', name: `q${i}_explanation`, bind: false, 'data-q': i, 'data-k': 'explanation', required: true, value: q.explanation })}
              ${!lk&&item.questions.length>1?Button('Remove question',{variant:'danger','data-remove-q':i}):''}
            </div>`,
          ),
        )
        .join('');

      const main = `<fieldset ${lk ? 'disabled' : ''} class="stack-4">
        ${Card(
          { title: 'Lesson content' },
          `<div class="mt-3 stack-3">
            ${Input({ label: 'Lesson title', name: 'title', required: true, value: item.title })}
            <div class="grid g-2">
              ${Select({ label: 'Category', name: 'topic', options: TOPICS, value: item.topic })}
              ${Select({ label: 'Difficulty', name: 'difficulty', options: DIFFICULTIES, value: item.difficulty })}
            </div>
            ${Textarea({ label: 'Lesson body', name: 'body', required: true, value: item.body })}
            ${Input({ label: 'Guideline reference', name: 'reference', required: true, placeholder: 'Enter the approved guideline title or source', value: item.reference })}
          </div>`,
        )}
        ${questions}
      </fieldset>`;

      return Page(
        { eyebrow: INSTRUCTOR, title: 'Edit lesson and quiz', subtitle: 'Update your draft before submitting it for admin review.' },
        `<form data-form="editor">${Split({ side }, main)}</form>`,
      );
    },
    (el, draw) => {
      bindFields(el, item, draw);
      on(el, '[data-q]', 'input', (e, n) => { item.questions[Number(n.dataset.q)][n.dataset.k] = n.value; });
      on(el,'[data-remove-q]','click',(e,n)=>{if(!locked()&&item.questions.length>1){item.questions.splice(Number(n.dataset.removeQ),1);draw();}});
      on(el,'[data-act=revise]','click',()=>confirmDialog({title:'Revise published lesson?',message:'The lesson will be temporarily removed from the learner library until approved again. Existing results are retained.',confirmLabel:'Create revision',onConfirm:()=>{item.status='Draft';item.note='';saveContent(item);draw();}}));
      on(el, '[data-act=add-question]', 'click', () => { item.questions.push({ ...EMPTY_QUESTION }); draw(); });
      on(el, '[data-act=draft]', 'click', () => {
        item.status = 'Draft';
        saveContent(item);
        draw();
        toast.success('Draft saved.');
      });
      on(el, '[data-form=editor]', 'submit', (e) => {
        e.preventDefault();
        if(locked()) return;
        if(![item.title,item.body,item.reference,...item.questions.flatMap(q=>[q.prompt,q.a,q.b,q.explanation])].every(v=>v.trim()) || item.questions.some(q=>q.a.trim()===q.b.trim())) return toast.error('Complete all fields and provide different answer options.');
        saveContent({ ...item, status: 'In review', note: '' });
        toast.success('Submitted for admin review.');
        navigate('/instructor/content');
      });
    },
  );
};

const CLASS_COLUMNS = ['Learner', 'Accuracy', 'Weak topic', 'Lessons completed'];
const classRows = c => state.users.filter(u=>c?.members.includes(u.id)&&u.role==='Learner'&&u.status==='Active').map(u=>{const p=progressFor(u.id),a=accuracy(p.attempts);return [u.name,a===null?'—':`${a}%`,weakTopic(p)??'—',p.completed.length];});
const exportCsv = rows => {
  const cell=v=>`"${String(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`;
  const url=URL.createObjectURL(new Blob([[CLASS_COLUMNS,...rows].map(r=>r.map(cell).join(',')).join('\n')],{type:'text/csv'}));
  const a=Object.assign(document.createElement('a'),{href:url,download:'aidquest-class.csv'});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const ClassesPage = () => {
 const s={id:classes().find(c=>c.owner===state.user.id)?.id||''};
 return component(()=>{
   const mine=classes().filter(c=>c.owner===state.user.id),c=mine.find(c=>c.id===s.id),rows=classRows(c);
   const attempts=state.users.filter(u=>c?.members.includes(u.id)&&u.status==='Active'&&u.role==='Learner').flatMap(u=>progressFor(u.id).attempts), a=accuracy(attempts);
   return Page({eyebrow:INSTRUCTOR,title:'Class reports',subtitle:'Live demo analytics from learners in this browser.'},Button('Manage classes & assignments',{to:'/instructor/activities',cls:'mb-4'})+(c?`${Select({label:'Class',name:'id',options:mine.map(x=>[x.id,x.name]),value:s.id})}<div class="grid g-3 mt-3">${Stat('Enrolled learners',rows.length)}${Stat('Average accuracy',a===null?'—':`${a}%`)}${Stat('Invite code',esc(c.code))}</div>${Table(CLASS_COLUMNS,rows.map(r=>({cells:r.map(esc)})))}<div class="flex wrap gap-2 mt-3">${Button('Export CSV',{'data-act':'csv',variant:'soft'})}${Button('Print report',{'data-act':'pdf',variant:'soft'})}</div>`:Notice('Create a class to see reports.')));
 },(el,draw)=>{bindFields(el,s,draw,['id']);on(el,'[data-act=csv]','click',()=>exportCsv(classRows(classes().find(c=>c.id===s.id))));on(el,'[data-act=pdf]','click',()=>window.print());});
};
const ActivitiesPage = () => {
 const s={name:'',cls:classes().find(c=>c.owner===state.user.id)?.id||'',activity:library()[0].id,due:localDay()};
 return component(()=>{
  const mine=classes().filter(c=>c.owner===state.user.id);
  return Page({eyebrow:INSTRUCTOR,title:'Manage class activities'},Split({side:Card({title:'Create a class'},`<form data-form="create-class" class="stack-3 mt-3">${Input({label:'Class name',name:'name',value:s.name,required:true})}${Button('Create class',{type:'submit'})}</form>${mine.map(c=>Item(esc(c.name),`Invite code: ${esc(c.code)}`,true)).join('')}`)},Card({title:'Assign a published lesson'},mine.length?`<form data-form="assign" class="stack-3 mt-3">${Select({label:'Class',name:'cls',options:mine.map(c=>[c.id,c.name]),value:s.cls})}${Select({label:'Activity',name:'activity',options:library().map(l=>[l.id,l.title]),value:s.activity})}${Input({label:'Due date',name:'due',type:'date',required:true,value:s.due,min:localDay()})}${Button('Assign to class',{type:'submit'})}</form>`:'Create a class first.')+Card({title:'Saved assignments'},assignments().filter(a=>mine.some(c=>c.id===a.classId)).map(a=>Item(esc(library().find(l=>l.id===a.lessonId)?.title||'Unavailable lesson'),`Due ${esc(a.due)}`)).join('')||'No assignments yet.')));
 },(el,draw)=>{bindFields(el,s,draw);on(el,'[data-form=create-class]','submit',e=>{e.preventDefault();if(!s.name.trim())return toast.error('Enter a class name.');if(classes().some(c=>c.owner===state.user.id&&c.name.toLowerCase()===s.name.trim().toLowerCase()))return toast.error('This class already exists.');const all=classes();const c={id:newId(),name:s.name.trim(),owner:state.user.id,code:'AQ'+newId().replace(/-/g,'').slice(-8).toUpperCase(),members:[]};all.push(c);saveClasses(all);s.cls=c.id;s.name='';toast.success('Class created.');draw();});on(el,'[data-form=assign]','submit',e=>{e.preventDefault();if(!classes().some(c=>c.id===s.cls&&c.owner===state.user.id)||!library().some(l=>l.id===s.activity)||s.due<localDay())return toast.error('Choose a valid class, lesson and due date.');if(assignments().some(a=>a.classId===s.cls&&a.lessonId===s.activity&&a.due===s.due))return toast.error('This assignment already exists.');saveAssignments([...assignments(),{id:newId(),classId:s.cls,lessonId:s.activity,due:s.due}]);toast.success('Activity assigned.');draw();});});
};
