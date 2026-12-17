/* Learner pages: Lessons, Lesson, Quiz, Simulator, Progress, Certificate, Resume, Leaderboard. */

/* ---------------- Lessons library ---------------- */
const LessonsPage = (params, query) => {
  const s = { query: query.q ?? '', difficulty: 'All', topic: 'All' };
  return component(
    () => {
      const text = (l) => (state.lang === 'ar' ? (l.ar || l) : l);
      const q = s.query.trim().toLowerCase();
      const shown = library().filter(
        (l) =>
          (s.topic === 'All' || l.topic === s.topic) &&
          (s.difficulty === 'All' || l.difficulty === s.difficulty) &&
          `${text(l).title} ${text(l).summary}`.toLowerCase().includes(q),
      );

      const filters = Card(
        { cls: 'shadow' },
        `<div class="grid g-filter">
          ${Input({ label: t('search'), name: 'query', type: 'search', placeholder: t('keyword'), value: s.query })}
          ${Select({ label: t('difficulty'), name: 'difficulty', value: s.difficulty, options: [['All', t('allDifficulties')], ...DIFFICULTIES] })}
        </div>
        <div class="mt-3">${Pills('topic', ['All', ...TOPICS].map((x) => [x, t(x)]), s.topic)}</div>`,
      );

      const results =
        shown.length === 0
          ? Card(
              { cls: 'mt-4 center py-big' },
              `${Badge(t('results'))}
              <h2 class="mt-3 text-2xl">${t('none')}</h2>
              <p class="mt-2 text-sm muted">${t('noneHint')}</p>
              ${Button(t('clear'), { variant: 'outline', cls: 'mt-3', 'data-act': 'clear' })}`,
            )
          : `<div class="grid g-lessons">
              ${shown
                .map((l) =>
                  Card(
                    { cls: 'tight lesson-card' },
                    `<div class="flex items-center between">${Badge(t(l.topic), 'neutral', 'upper')}<span class="text-xs muted">${l.minutes} ${t('min')}</span></div>
                    <h2 class="sans mt-3 text-base bold">${esc(text(l).title)}</h2>
                    <p class="mt-2 text-13 muted">${esc(text(l).summary)}</p>
                    <div class="foot"><span class="text-xs muted">${myProgress().completed.includes(l.id) ? 'Completed' : t(myProgress().started.includes(l.id) ? 'inProgress' : 'notStarted')}</span>
                      ${Button(t(myProgress().started.includes(l.id) ? 'resume' : 'open'), { variant: myProgress().started.includes(l.id) ? 'primary' : 'outline', to: `/learn/${l.id}` })}</div>`,
                  ),
                )
                .join('')}
              ${Card(
                { cls: 'tight tint' },
                `<div class="flex items-center between">${Badge(t('mission'), 'info', 'active-bg upper')}<span class="text-xs bold">${myProgress().lastDay===localDay()?'Completed today':`+${GAME_RULES.daily} bonus XP`}</span></div>
                <h2 class="sans mt-3 text-base bold">${t('missionTitle')}</h2>
                <p class="mt-2 text-13 muted">${t('missionText')}</p>
                ${Button(t('start'), { variant: 'outline', to: '/simulate', cls: 'mt-3' })}`,
              )}
            </div>`;

      return Page(
        { big: true, eyebrow: t('library'), title: t('lessonsTitle'), subtitle: t('lessonsSub') },
        filters + results + Button(t('assignments'), { variant: 'soft', to: '/assignments', cls: 'mt-4' }),
      );
    },
    (el, draw) => {
      bindFields(el, s, draw, ['query', 'difficulty']);
      bindPills(el, 'topic', (v) => { s.topic = v; draw(); });
      on(el, '[data-act=clear]', 'click', () => { s.query = ''; s.difficulty = 'All'; s.topic = 'All'; draw(); });
    },
  );
};

/* ---------------- Published lessons and quiz ---------------- */
const TrainingOnly = () => Notice('Educational prototype only. Not medical advice or a substitute for professional training. Content requires specialist validation.', {tone:'warn',title:'Training demo'});
const LessonPage = ({id}) => {
  const l=library().find(x=>x.id===id); if(!l)return {redirect:'/learn'}; markStarted(id);
  return component(()=>Page({eyebrow:'Learning library',title:esc(l.title),subtitle:`${l.topic} · ${l.difficulty}`},TrainingOnly()+Split({side:Card({title:'Knowledge check'},`${Badge(`${l.quiz.length} questions`)}<p class="mt-3 muted text-sm">${myProgress().completed.includes(id)?'Completed':'Complete the quiz to record progress.'}</p>${Button('Take quiz',{to:`/learn/${id}/quiz`,cls:'mt-3 w-full',disabled:!l.quiz.length})}`)},Card({title:'Lesson content'},`<p class="lesson-body mt-3">${esc(l.body)}</p>${Notice(esc(l.reference||'Reference pending'),{title:'Submitted reference',cls:'mt-4'})}${Button('Back to lessons',{to:'/learn',variant:'outline',cls:'mt-3'})}`))));
};
const QuizPage = ({id}) => {
  const l=library().find(x=>x.id===id); if(!l?.quiz.length)return {redirect:'/learn'};
  const s={step:0,choices:[],result:null,id:newId()};
  return component(()=>{
    const q=l.quiz[s.step]; const selected=s.choices[s.step]??null;
    if(s.result)return Page({eyebrow:'Learning library',title:'Quiz results',subtitle:esc(l.title)},TrainingOnly()+Card({title:s.result.passed?'Quiz passed':'Keep practicing'},`<div class="grid g-3 mt-3">${Stat('Score',`${s.result.correct}/${s.result.total}`)}${Stat('XP earned',`+${s.result.xp}`,`Activity ${s.result.baseXP} · Daily ${s.result.daily}`)}${Stat('Level',getLevel(myProgress().xp))}</div>${l.quiz.map((q,i)=>Notice(`${esc(q.question)}<br>${esc(q.explanation)}`,{title:s.choices[i]===q.answer?'Correct':'Review this answer',tone:s.choices[i]===q.answer?'ok':'warn',cls:'mt-3'})).join('')}<div class="flex wrap gap-2 mt-3">${Button('Retry quiz',{'data-act':'retry'})}${Button('View progress',{to:'/progress'})}${Button('Back to lesson',{to:`/learn/${id}`,variant:'outline'})}</div>`));
    return Page({eyebrow:'Learning library',title:esc(l.title),subtitle:'Answer each question and submit to see your results.'},Split({side:Card({title:'Knowledge check'},`<p class="mt-3 text-sm muted">Pass mark: ${GAME_RULES.passMark}%</p>`)},Card({},`${Badge(`Question ${s.step+1} of ${l.quiz.length}`)}<div class="mt-3">${ProgressBar(s.choices.filter(v=>v!==undefined).length/l.quiz.length*100,'Answered')}</div><h2 class="mt-4 text-lg">${esc(q.question)}</h2><p class="muted text-sm">${esc(q.context||'')}</p>${Choices(q.options,selected)}<div class="flex between mt-3">${Button('Previous',{variant:'outline',disabled:s.step===0,'data-act':'previous'})}${Button(s.step===l.quiz.length-1?'Submit quiz':'Next question',{disabled:selected===null,'data-act':'next'})}</div>`)));
  },(el,draw)=>{
    bindChoices(el,i=>{s.choices[s.step]=i;draw();});
    on(el,'[data-act=previous]','click',()=>{s.step--;draw();});
    on(el,'[data-act=next]','click',()=>{if(s.choices[s.step]===undefined)return;if(s.step<l.quiz.length-1)s.step++;else s.result=recordActivity({id:s.id,type:'quiz',activityId:id,topic:l.topic,correct:l.quiz.filter((q,i)=>q.answer===s.choices[i]).length,total:l.quiz.length});draw();});
    on(el,'[data-act=retry]','click',()=>{Object.assign(s,{step:0,choices:[],result:null,id:newId()});draw();});
  });
};
/* ---------------- Mock simulator ---------------- */
const SimulatorHomePage = () => {
  const s={topic:'CPR'};
  return component(()=>Page({eyebrow:'Practice mode',title:'Emergency simulator',subtitle:'Prewritten mock AI feedback; topic-specific clinical content is pending.'},TrainingOnly()+Split({side:Card({title:'Practice status'},`${Badge('Mock AI · No live service')}<p class="mt-3 muted text-sm">Suggested difficulty: ${adaptDifficulty(myProgress())}</p>${getRun()&&!getRun().result?Button('Resume saved practice',{to:'/simulate/play',cls:'mt-3'}):''}`)},Card({title:'Choose an emergency topic'},`${Select({label:'Category',name:'topic',options:TOPICS,value:s.topic})}<p class="mt-3 muted text-sm">${s.topic==='CPR'?'Scene-safety sample and general awareness demo.':'General awareness placeholder; not category-specific first-aid instruction.'}</p>${Button('Start simulation',{'data-act':'start',cls:'mt-3'})}`))), (el,draw)=>{bindFields(el,s,draw,['topic']);on(el,'[data-act=start]','click',()=>{const begin=()=>{if(!startRun(s.topic))return toast.error('No scenario available for this topic.');navigate('/simulate/play');};if(getRun()&&!getRun().result)confirmDialog({title:'Start a new practice?',message:'This replaces your unfinished scenario. Completed activity history is kept.',confirmLabel:'Start new',onConfirm:begin});else begin();});});
};
const PlayPage = () => {
  let r=getRun();if(!r)return {redirect:'/simulate'};
  const persist=()=>saveRun(r);
  return component(()=>{
    const sc=r.scenario;
    if(r.result)return Page({eyebrow:'Practice mode',title:'Scenario complete',subtitle:esc(sc.title)},TrainingOnly()+Card({title:'Practice results'},`<div class="grid g-3 mt-3">${Stat('Correct actions',`${r.result.correct}/${r.result.total}`)}${Stat('XP earned',`+${r.result.xp}`,`Activity ${r.result.baseXP} · Daily ${r.result.daily}`)}${Stat('Level',getLevel(myProgress().xp))}</div>${sc.steps.map((q,i)=>Notice(esc(r.answers[i].feedback),{title:`Step ${i+1} · ${r.answers[i].correct?'Correct':'Review'}`,tone:r.answers[i].correct?'ok':'warn',cls:'mt-3'})).join('')}<div class="flex wrap gap-2 mt-3">${Button('New attempt',{to:'/simulate'})}${Button('View progress',{to:'/progress',variant:'outline'})}</div>`));
    const q=sc.steps[r.step], ev=r.confirmed?evaluateAnswer(q,r.selected,r.hint):null;
    return Page({eyebrow:'Practice mode',title:esc(sc.title),subtitle:'Mock AI · prewritten educational feedback'},TrainingOnly()+Split({side:Card({title:'Scenario status'},`${Badge(`${sc.topic} · ${sc.difficulty}`)}<p class="mt-3 text-sm muted">${r.answers.reduce((n,a)=>n+a.xp,0)} practice XP so far (awarded on completion)</p>${Button('Save & exit',{to:'/simulate',variant:'outline',cls:'mt-3'})}`)},Card({},`${Badge(`Step ${r.step+1} of ${sc.steps.length}`)}<div class="mt-3">${ProgressBar(r.step/sc.steps.length*100,'Scenario progress')}</div><h2 class="mt-3 text-lg">${esc(q.question)}</h2><p class="muted text-sm">${esc(q.context)}</p>${Choices(q.options,r.selected,r.confirmed?q.answer:undefined)}${r.hint?Notice(esc(q.hint),{title:'Hint · Reduced XP',tone:'warn',cls:'mt-3'}):''}${ev?Notice(esc(ev.feedback),{title:`Mock AI feedback · ${ev.xp} XP`,tone:ev.correct?'ok':'bad',cls:'mt-3'}):''}<div class="flex wrap between gap-2 mt-3">${r.confirmed?Button(r.step===sc.steps.length-1?'See results':'Next step',{'data-act':'next'}):Button('Show hint',{variant:'outline',disabled:r.hint,'data-act':'hint'})+Button('Confirm action',{disabled:r.selected===null,'data-act':'confirm'})}</div>`)));
  },(el,draw)=>{
    bindChoices(el,i=>{if(!r.confirmed){r.selected=i;persist();draw();}});
    on(el,'[data-act=hint]','click',()=>{r.hint=true;persist();draw();});
    on(el,'[data-act=confirm]','click',()=>{if(r.selected===null)return;r.confirmed=true;persist();draw();});
    on(el,'[data-act=next]','click',()=>{if(!r.confirmed||r.result)return;r.answers.push(evaluateAnswer(r.scenario.steps[r.step],r.selected,r.hint));r.step++;r.selected=null;r.hint=false;r.confirmed=false;if(r.step===r.scenario.steps.length)r.result=recordActivity({id:r.id,type:'scenario',activityId:r.scenario.id,topic:r.scenario.topic,correct:r.answers.filter(a=>a.correct).length,total:r.answers.length,earned:r.answers.reduce((n,a)=>n+a.xp,0)});persist();draw();});
  });
};
const NewAttemptPage = () => ({redirect:'/simulate'});
const FallbackPage = () => ({redirect:'/simulate'});
/* ---------------- Live local progress and rankings ---------------- */
const ProgressPage = () => component(()=>{
  const p=myProgress(), a=accuracy(p.attempts), weak=weakTopic(p), next=GAME_RULES.levels.find(x=>x>p.xp);
  return Page({eyebrow:'Learner workspace',title:'Your progress',subtitle:'Calculated from your saved activity in this browser.'},`<div class="grid g-stats">${Stat('Lessons completed',p.completed.length)}${Stat('Average accuracy',a===null?'—':`${a}%`)}${Stat('Total XP',p.xp,`Level ${getLevel(p.xp)}`)}${Stat('Daily streak',`${currentStreak(p)} ${currentStreak(p)===1?'day':'days'}`,`Best: ${p.best}`)}</div>`+Split({side:Card({title:'Badges'},`<div class="stack-3 mt-3">${badgesFor(p).map(([name,earned])=>Badge(`${name} · ${earned?'Earned':'Locked'}`,earned?'ok':'dark')).join('')}</div>`)+Card({title:'Level progress'},`<p class="mt-3 text-sm">${next===undefined?'Top level reached':`${next-p.xp} XP to the next level`}</p>${ProgressBar(next===undefined?100:p.xp/next*100,'XP progress')}`)},Card({title:'Topic accuracy'},topicAccuracy(p).map(([topic,v])=>`<div class="mt-3"><div class="flex between text-sm"><span>${topic}</span><span>${v===null?'No results':`${v}%`}</span></div>${ProgressBar(v??0,topic)}</div>`).join('')+Notice(weak?`Review ${weak} next.`:p.attempts.length?'Try another topic to broaden your practice.':'Complete an activity to see a recommendation.',{cls:'mt-3',title:'Recommended practice'}))+Card({title:'Recent activities'},Table(['Topic','Type','Score','XP'],p.attempts.slice(-8).reverse().map(x=>({cells:[x.topic,x.type,`${x.correct}/${x.total}`,x.xp]})))+(p.attempts.length?'':'<p class="muted text-sm">No activities yet.</p>'))+`<div class="flex wrap gap-2">${Button('Resume practice',{to:'/resume',variant:'soft'})}${Button('Demo certificate',{to:'/certificate',variant:'soft'})}</div>`));
});
const CertificatePage = () => component(()=>Page({eyebrow:'Learner rewards',title:'Demo learning achievement'},myProgress().completed.length?Card({title:'Certificate preview'},`<div class="print-area mt-3"><h2>${esc(state.user.name)}</h2><p>Completed ${myProgress().completed.length} demo lesson quiz(es).</p><p>Prototype only · Not a first-aid qualification.</p></div>${Button('Print preview',{'data-act':'print',cls:'mt-3'})}`):Notice('Pass a lesson quiz to unlock the demo certificate.',{title:'Not yet available'})),el=>on(el,'[data-act=print]','click',()=>window.print()));
const ResumePage = () => component(()=>Page({eyebrow:'Learner workspace',title:'Resume practice'},Card({title:getRun()&&!getRun().result?'Saved scenario available':'No unfinished scenario'},Button(getRun()&&!getRun().result?'Resume scenario':'Start practice',{to:getRun()&&!getRun().result?'/simulate/play':'/simulate',cls:'mt-3'}))));
const LeaderboardPage = () => {
  const s={scope:'Class',code:''};
  return component(()=>{
    const members=new Set(classes().filter(c=>c.members.includes(state.user.id)).flatMap(c=>c.members));
    const rows=state.users.filter(u=>u.role==='Learner'&&u.status==='Active'&&prefsFor(u.id).visibility!=='Hidden from leaderboard'&&(s.scope!=='Class'||members.has(u.id))).map(u=>{const p=progressFor(u.id);return {id:u.id,name:prefsFor(u.id).nickname,xp:s.scope==='Weekly'?p.attempts.filter(a=>a.day>=weekStart()).reduce((n,a)=>n+a.xp,0):p.xp};}).sort((a,b)=>b.xp-a.xp||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
    return Page({eyebrow:'Learner workspace',title:'Leaderboard',subtitle:'Browser-local demo rankings; not a shared online leaderboard.'},`<div class="mb-4">${Pills('scope',['Class','Weekly','Global'],s.scope)}</div>`+Split({side:Card({title:'Class membership'},`<p class="muted text-sm">${classes().filter(c=>c.members.includes(state.user.id)).map(c=>esc(c.name)).join(', ')||'Not joined'}</p><form data-form="join" class="mt-3">${Input({label:'Class invite code',name:'code',required:true,value:s.code})}${Button('Join class',{type:'submit',cls:'mt-3'})}</form>${Button('Preferences',{to:'/privacy',variant:'soft',cls:'mt-3'})}`)},Table(['Rank','Nickname','XP'],rows.map((r,i)=>({highlight:r.id===state.user.id,cells:[i+1,`${esc(r.name)}${r.id===state.user.id?' (you)':''}`,r.xp]})))+(rows.length?'':'<p class="muted">No visible learners in this scope.</p>')));
  },(el,draw)=>{bindFields(el,s,draw);bindPills(el,'scope',v=>{s.scope=v;draw();});on(el,'[data-form=join]','submit',e=>{e.preventDefault();const all=classes(),c=all.find(x=>x.code===s.code.trim().toUpperCase());if(!c)return toast.error('Unknown invite code.');if(!c.members.includes(state.user.id))c.members.push(state.user.id);saveClasses(all);toast.success('Class joined.');draw();});});
};
