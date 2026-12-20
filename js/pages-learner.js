/* Learner pages: Lessons, Lesson, Quiz, Simulator, Progress, Certificate, Resume, Leaderboard. */

const clearSimTimer = () => {
  if (window.__aidquestSimTimer) {
    clearInterval(window.__aidquestSimTimer);
    window.__aidquestSimTimer = null;
  }
};

/* ---------------- Lessons library ---------------- */
const LessonsPage = (params, query) => {
  clearSimTimer();
  const s = { query: query.q ?? '', difficulty: 'All', topic: 'All' };
  return component(
    () => {
      const p = myProgress();
      const nextStreak = p.lastDay === dayBefore() ? p.streak + 1 : 1;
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
                    <div class="foot"><span class="text-xs muted">${p.completed.includes(l.id) ? 'Completed' : p.completedLessons.includes(l.id) ? 'Lesson read' : t(p.started.includes(l.id) ? 'inProgress' : 'notStarted')}</span>
                      ${Button(t(p.started.includes(l.id) ? 'resume' : 'open'), { variant: p.started.includes(l.id) ? 'primary' : 'outline', to: `/learn/${l.id}` })}</div>`,
                  ),
                )
                .join('')}
              ${Card(
                { cls: 'tight tint' },
                `<div class="flex items-center between">${Badge(t('mission'), 'info', 'active-bg upper')}<span class="text-xs bold">${p.lastDay === localDay() ? 'Completed today' : `+${GAME_RULES.daily * nextStreak} streak XP`}</span></div>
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
const TrainingOnly = () => Notice('Educational prototype only. Not medical advice or a substitute for professional training. Content requires specialist validation.', { tone: 'warn', title: 'Training demo' });

const LessonPage = ({ id }) => {
  clearSimTimer();
  const l = library().find((x) => x.id === id);
  if (!l) return { redirect: '/learn' };
  markStarted(id);
  return component(
    () => {
      const p = myProgress();
      const lessonDone = p.completedLessons.includes(id);
      const quizDone = p.completed.includes(id);
      return Page(
        { eyebrow: 'Learning library', title: esc(l.title), subtitle: `${l.topic} · ${l.difficulty}` },
        TrainingOnly() +
          Split(
            {
              side: Card(
                { title: 'Knowledge check' },
                `${Badge(`${l.quiz.length} questions`)}
                <p class="mt-3 muted text-sm">${quizDone ? 'Quiz passed' : `Pass at ${GAME_RULES.passMark}% (+${GAME_RULES.quizPass} XP) or ${GAME_RULES.masteryMark}%+ Mastery (+${GAME_RULES.quizMastery} XP).`}</p>
                ${Button('Take quiz', { to: `/learn/${id}/quiz`, cls: 'mt-3 w-full', disabled: !l.quiz.length })}`,
              ),
            },
            Card(
              { title: 'Lesson content' },
              `<p class="lesson-body mt-3">${esc(l.body)}</p>
              ${Notice(esc(l.reference || 'Reference pending'), { title: 'Submitted reference', cls: 'mt-4' })}
              <div class="flex wrap gap-2 mt-3">
                ${lessonDone ? Badge(`Lesson completed (+${GAME_RULES.lessonComplete} XP)`, 'ok') : Button(`Mark lesson complete (+${GAME_RULES.lessonComplete} XP)`, { 'data-act': 'complete-lesson' })}
                ${Button('Back to lessons', { to: '/learn', variant: 'outline' })}
              </div>`,
            ),
          ),
      );
    },
    (el, draw) => {
      on(el, '[data-act=complete-lesson]', 'click', () => {
        const res = completeLesson(id, l.topic);
        const msg = res.xp > 0 ? `Lesson completed! +${res.xp} XP earned.` : 'Lesson already completed.';
        toast.success(msg);
        if (res.newBadges?.length) {
          toast.info(`Badge unlocked: ${res.newBadges.map((b) => `${b.name} (+${b.xp} XP)`).join(', ')}`);
        }
        draw();
      });
    },
  );
};

const QuizPage = ({ id }) => {
  clearSimTimer();
  const l = library().find((x) => x.id === id);
  if (!l?.quiz.length) return { redirect: '/learn' };
  const s = { step: 0, choices: [], result: null, id: newId() };
  return component(
    () => {
      const q = l.quiz[s.step];
      const selected = s.choices[s.step] ?? null;
      if (s.result) {
        const tierLabel = s.result.scorePct >= GAME_RULES.masteryMark ? 'Mastery tier' : s.result.passed ? 'Standard pass' : 'Below pass mark';
        const xpNote = `Quiz ${s.result.baseXP} · Streak ${s.result.daily}${s.result.badgeXP ? ` · Badges ${s.result.badgeXP}` : ''}`;
        const badgeBanner = s.result.newBadges?.length
          ? Notice(s.result.newBadges.map((b) => `${esc(b.name)} (+${b.xp} XP)`).join(' · '), { title: 'Badge unlocked', tone: 'ok', cls: 'mt-3' })
          : '';
        return Page(
          { eyebrow: 'Learning library', title: 'Quiz results', subtitle: esc(l.title) },
          TrainingOnly() +
            Card(
              { title: s.result.passed ? `Quiz passed · ${tierLabel}` : 'Keep practicing' },
              `<div class="grid g-3 mt-3">${Stat('Score', `${s.result.correct}/${s.result.total}`, `${s.result.scorePct}%`)}${Stat('XP earned', `+${s.result.xp}`, xpNote)}${Stat('Level', getLevel(myProgress().xp))}</div>
              ${badgeBanner}
              ${l.quiz.map((q, i) => Notice(`${esc(q.question)}<br>${esc(q.explanation)}`, { title: s.choices[i] === q.answer ? 'Correct' : 'Review this answer', tone: s.choices[i] === q.answer ? 'ok' : 'warn', cls: 'mt-3' })).join('')}
              <div class="flex wrap gap-2 mt-3">${Button('Retry quiz', { 'data-act': 'retry' })}${Button('View progress', { to: '/progress' })}${Button('Back to lesson', { to: `/learn/${id}`, variant: 'outline' })}</div>`,
            ),
        );
      }
      return Page(
        { eyebrow: 'Learning library', title: esc(l.title), subtitle: 'Answer each question and submit to see your results.' },
        Split(
          {
            side: Card(
              { title: 'Knowledge check' },
              `<p class="mt-3 text-sm muted">Pass mark: ${GAME_RULES.passMark}% (+${GAME_RULES.quizPass} XP)</p>
              <p class="mt-2 text-xs muted">Mastery (${GAME_RULES.masteryMark}%+): +${GAME_RULES.quizMastery} XP</p>`,
            ),
          },
          Card(
            {},
            `${Badge(`Question ${s.step + 1} of ${l.quiz.length}`)}
            <div class="mt-3">${ProgressBar((s.choices.filter((v) => v !== undefined).length / l.quiz.length) * 100, 'Answered')}</div>
            <h2 class="mt-4 text-lg">${esc(q.question)}</h2>
            <p class="muted text-sm">${esc(q.context || '')}</p>
            ${Choices(q.options, selected)}
            <div class="flex between mt-3">${Button('Previous', { variant: 'outline', disabled: s.step === 0, 'data-act': 'previous' })}${Button(s.step === l.quiz.length - 1 ? 'Submit quiz' : 'Next question', { disabled: selected === null, 'data-act': 'next' })}</div>`,
          ),
        ),
      );
    },
    (el, draw) => {
      bindChoices(el, (i) => { s.choices[s.step] = i; draw(); });
      on(el, '[data-act=previous]', 'click', () => { s.step--; draw(); });
      on(el, '[data-act=next]', 'click', () => {
        if (s.choices[s.step] === undefined) return;
        if (s.step < l.quiz.length - 1) s.step++;
        else {
          s.result = recordActivity({
            id: s.id,
            type: 'quiz',
            activityId: id,
            topic: l.topic,
            correct: l.quiz.filter((q, i) => q.answer === s.choices[i]).length,
            total: l.quiz.length,
          });
        }
        draw();
      });
      on(el, '[data-act=retry]', 'click', () => { Object.assign(s, { step: 0, choices: [], result: null, id: newId() }); draw(); });
    },
  );
};

/* ---------------- AI emergency simulator (Role 9) ---------------- */
const SimulatorHomePage = () => {
  clearSimTimer();
  const s = { topic: 'CPR', mode: 'normal' };
  return component(
    () => {
      const p = myProgress();
      const saved = getRun();
      const hasUnfinished = saved && !saved.result;
      const tier = adaptDifficulty(p);
      return Page(
        { eyebrow: 'Practice mode', title: 'Emergency simulator', subtitle: 'Role 9 deterministic AI simulation across 5 emergency topics and 3 difficulty tiers.' },
        TrainingOnly() +
          Split(
            {
              side: Card(
                { title: 'Practice status' },
                `${Badge(`AI Engine · ${tier}`, 'info')}
                <p class="mt-3 muted text-sm">Adaptive difficulty shifts after 3 consecutive runs &gt; 90% or &lt; 50% (NFR-AI-08).</p>
                <p class="mt-2 text-xs muted">Rewards: +${GAME_RULES.correct} XP/step (+${GAME_RULES.hinted} XP hinted) · +${GAME_RULES.scenarioBonus} XP completion bonus · Critical error or timeout = 0 XP.</p>
                ${hasUnfinished ? `<div class="flex wrap gap-2 mt-3">${Button('Resume saved practice', { 'data-act': 'resume' })}${Button('Quit saved practice', { variant: 'outline', 'data-act': 'abandon' })}</div>` : ''}`,
              ),
            },
            Card(
              { title: 'Choose an emergency topic' },
              `${Select({ label: 'Category', name: 'topic', options: TOPICS, value: s.topic })}
              <div class="mt-3">${Select({
                label: 'Simulation mode',
                name: 'mode',
                value: s.mode,
                options: [
                  ['normal', 'Standard AI scenario'],
                  ['fallback', 'Simulate AI timeout (>3 s cached fallback)'],
                ],
              })}</div>
              <p class="mt-3 muted text-sm">Each step has a ${AI_ENGINE_META.stepTimeLimitSec}-second timer. Critical medical errors end the run immediately with 0 XP.</p>
              ${Button('Start simulation', { 'data-act': 'start', cls: 'mt-3' })}`,
            ),
          ),
      );
    },
    (el, draw) => {
      bindFields(el, s, draw, ['topic', 'mode']);
      on(el, '[data-act=resume]', 'click', () => {
        resumeRun();
        navigate('/simulate/play');
      });
      on(el, '[data-act=abandon]', 'click', () => {
        confirmDialog({
          title: 'Quit unfinished scenario?',
          message: 'The unfinished run will be marked Abandoned and will not be scored.',
          confirmLabel: 'Quit scenario',
          onConfirm: () => {
            abandonRun();
            toast.info('Scenario abandoned.');
            draw();
          },
        });
      });
      on(el, '[data-act=start]', 'click', () => {
        const begin = () => {
          if (!startRun(s.topic, { simulateFallback: s.mode === 'fallback' })) {
            return toast.error('No scenario available for this topic.');
          }
          navigate('/simulate/play');
        };
        if (getRun() && !getRun().result) {
          confirmDialog({
            title: 'Start a new practice?',
            message: 'This replaces your unfinished scenario. Completed activity history is kept.',
            confirmLabel: 'Start new',
            onConfirm: begin,
          });
        } else {
          begin();
        }
      });
    },
  );
};

const PlayPage = () => {
  clearSimTimer();
  let r = getRun();
  if (!r) return { redirect: '/simulate' };
  if (r.state === SCENARIO_STATES.PAUSED && !r.result) {
    r = resumeRun() || r;
  }
  const persist = () => saveRun(r);

  const finalizeRun = (failed, failReason = '') => {
    clearSimTimer();
    r.failed = Boolean(failed);
    r.failReason = failReason;
    r.state = r.failed ? SCENARIO_STATES.FAILED : SCENARIO_STATES.COMPLETED;
    const earned = r.failed ? 0 : r.answers.reduce((n, a) => n + a.xp, 0);
    r.result = recordActivity({
      id: r.id,
      type: 'scenario',
      activityId: r.scenario.id,
      topic: r.scenario.topic,
      correct: r.answers.filter((a) => a.correct).length,
      total: r.scenario.steps.length,
      earned,
      failed: r.failed,
    });
    logAiSession({
      event: r.failed ? 'scenario_failed' : 'scenario_completed',
      topic: r.scenario.topic,
      difficulty: r.scenario.difficulty,
      scenarioId: r.scenario.id,
      scorePct: r.result.scorePct,
      xp: r.result.xp,
      fallback: r.fallback,
      failReason: r.failReason,
    });
    persist();
  };

  return component(
    () => {
      const sc = r.scenario;
      if (r.result) {
        const xpNote = r.failed
          ? 'Critical error / timeout · 0 XP'
          : `Steps ${r.result.stepXP} · Bonus ${r.result.completionBonus} · Streak ${r.result.daily}${r.result.badgeXP ? ` · Badges ${r.result.badgeXP}` : ''}`;
        const failBanner = r.failed
          ? Notice(esc(r.failReason || 'Scenario ended with 0 XP.'), { title: 'Scenario failed · 0 XP awarded', tone: 'bad', cls: 'mt-3' })
          : '';
        const badgeBanner = r.result.newBadges?.length
          ? Notice(r.result.newBadges.map((b) => `${esc(b.name)} (+${b.xp} XP)`).join(' · '), { title: 'Badge unlocked', tone: 'ok', cls: 'mt-3' })
          : '';
        const adaptBanner = r.result.difficultyChange
          ? Notice(`Difficulty adjusted from ${r.result.difficultyChange.from} to ${r.result.difficultyChange.to} based on your last 3 runs (NFR-AI-08).`, { title: 'Adaptive difficulty updated', tone: 'info', cls: 'mt-3' })
          : '';
        const idealList = Card(
          { title: 'Ideal action sequence', cls: 'mt-4' },
          `<ol class="mt-3 stack-2">${sc.steps.map((st, i) => `<li class="item"><strong>${i + 1}.</strong> ${esc(st.ideal)}</li>`).join('')}</ol>`,
        );
        return Page(
          { eyebrow: 'Practice mode', title: r.failed ? 'Scenario failed' : 'Scenario complete', subtitle: esc(sc.title) },
          TrainingOnly() +
            (r.fallback ? Notice(esc(r.fallbackReason), { title: 'Fallback scenario active', tone: 'warn', cls: 'mb-3' }) : '') +
            Card(
              { title: 'Practice results' },
              `<div class="grid g-3 mt-3">${Stat('Correct actions', `${r.result.correct}/${r.result.total}`, `${r.result.scorePct}%`)}${Stat('XP earned', `+${r.result.xp}`, xpNote)}${Stat('Level', getLevel(myProgress().xp), `Tier: ${adaptDifficulty(myProgress())}`)}</div>
              ${failBanner}
              ${badgeBanner}
              ${adaptBanner}
              ${r.answers
                .map((ans, i) =>
                  Notice(esc(ans.feedback), {
                    title: `Step ${i + 1} · ${ans.correct ? 'Correct' : ans.criticalError ? 'Critical error' : 'Review'}`,
                    tone: ans.correct ? 'ok' : ans.criticalError ? 'bad' : 'warn',
                    cls: 'mt-3',
                  }),
                )
                .join('')}
              <div class="flex wrap gap-2 mt-3">${Button('New attempt', { to: '/simulate' })}${Button('View progress', { to: '/progress', variant: 'outline' })}</div>`,
            ) +
            idealList,
        );
      }

      const q = sc.steps[r.step];
      const ev = r.confirmed ? evaluateAnswer(q, r.selected, r.hint) : null;
      const queuedXp = r.answers.reduce((n, a) => n + a.xp, 0);
      const statusTone = ev?.criticalError ? 'bad' : ev?.correct ? 'ok' : ev ? 'warn' : 'info';

      return Page(
        { eyebrow: 'Practice mode', title: esc(sc.title), subtitle: 'Role 9 deterministic evaluation · Instant clinical feedback' },
        TrainingOnly() +
          (r.fallback ? Notice(esc(r.fallbackReason), { title: 'Fallback scenario active', tone: 'warn', cls: 'mb-3' }) : '') +
          Split(
            {
              side: Card(
                { title: 'Scenario status' },
                `<div class="flex wrap gap-2">${Badge(`${sc.topic} · ${sc.difficulty}`)}${Badge(r.state, statusTone)}</div>
                <p class="mt-3 text-sm bold">Time remaining: <span data-timer>${r.timeRemaining}s</span></p>
                <p class="mt-2 text-sm muted">${esc(ev ? ev.patientStatus : r.patientStatus)}</p>
                <p class="mt-2 text-xs muted">${queuedXp} step XP queued (+${GAME_RULES.scenarioBonus} XP on completion)</p>
                <div class="flex wrap gap-2 mt-3">
                  ${Button('Save & exit', { variant: 'outline', 'data-act': 'pause' })}
                  ${Button('Quit scenario', { variant: 'soft', 'data-act': 'quit' })}
                </div>`,
              ),
            },
            Card(
              {},
              `${Badge(`Step ${r.step + 1} of ${sc.steps.length}`)}
              <div class="mt-3">${ProgressBar((r.step / sc.steps.length) * 100, 'Scenario progress')}</div>
              <h2 class="mt-3 text-lg">${esc(q.question)}</h2>
              <p class="muted text-sm">${esc(q.context)}</p>
              ${Choices(q.options, r.selected, r.confirmed ? q.answer : undefined)}
              ${r.hint ? Notice(esc(q.hint), { title: `Hint · Reduced XP (+${GAME_RULES.hinted} XP)`, tone: 'warn', cls: 'mt-3' }) : ''}
              ${ev ? Notice(esc(ev.feedback), { title: ev.criticalError ? 'Critical medical error · 0 XP for this run' : `AI feedback · +${ev.xp} XP`, tone: ev.correct ? 'ok' : 'bad', cls: 'mt-3' }) : ''}
              <div class="flex wrap between gap-2 mt-3">
                ${
                  r.confirmed
                    ? Button(ev.criticalError ? 'See failure summary' : r.step === sc.steps.length - 1 ? 'See results' : 'Next step', { 'data-act': 'next' })
                    : Button('Show hint', { variant: 'outline', disabled: r.hint, 'data-act': 'hint' }) + Button('Confirm action', { disabled: r.selected === null, 'data-act': 'confirm' })
                }
              </div>`,
            ),
          ),
      );
    },
    (el, draw) => {
      clearSimTimer();
      if (!r.result && !r.confirmed && r.state === SCENARIO_STATES.AWAITING_ACTION) {
        window.__aidquestSimTimer = setInterval(() => {
          if (!location.hash.startsWith('#/simulate/play') || r.result || r.confirmed || r.state !== SCENARIO_STATES.AWAITING_ACTION) {
            clearSimTimer();
            return;
          }
          r.timeRemaining = Math.max(0, (r.timeRemaining ?? AI_ENGINE_META.stepTimeLimitSec) - 1);
          const span = el.querySelector('[data-timer]');
          if (span) span.textContent = `${r.timeRemaining}s`;
          persist();
          if (r.timeRemaining <= 0) {
            finalizeRun(true, 'Step timer expired before an action was submitted (TC-04).');
            draw();
          }
        }, 1000);
      }

      bindChoices(el, (i) => {
        if (!r.confirmed) {
          r.selected = i;
          persist();
          draw();
        }
      });
      on(el, '[data-act=hint]', 'click', () => {
        r.hint = true;
        persist();
        draw();
      });
      on(el, '[data-act=confirm]', 'click', () => {
        if (r.selected === null) return;
        clearSimTimer();
        r.confirmed = true;
        r.state = SCENARIO_STATES.EVALUATING;
        const ev = evaluateAnswer(r.scenario.steps[r.step], r.selected, r.hint);
        r.patientStatus = ev.patientStatus;
        persist();
        draw();
      });
      on(el, '[data-act=next]', 'click', () => {
        if (!r.confirmed || r.result) return;
        const ev = evaluateAnswer(r.scenario.steps[r.step], r.selected, r.hint);
        r.answers.push(ev);
        if (ev.criticalError) {
          finalizeRun(true, ev.feedback);
          return draw();
        }
        r.step++;
        r.selected = null;
        r.hint = false;
        r.confirmed = false;
        r.timeRemaining = r.timeLimitSec || AI_ENGINE_META.stepTimeLimitSec;
        if (r.step === r.scenario.steps.length) {
          finalizeRun(false);
        } else {
          r.state = SCENARIO_STATES.AWAITING_ACTION;
          persist();
        }
        draw();
      });
      on(el, '[data-act=pause]', 'click', () => {
        clearSimTimer();
        pauseRun();
        navigate('/simulate');
      });
      on(el, '[data-act=quit]', 'click', () => {
        clearSimTimer();
        confirmDialog({
          title: 'Quit this scenario?',
          message: 'This run will be marked Abandoned and will not be scored.',
          confirmLabel: 'Quit scenario',
          onConfirm: () => {
            abandonRun();
            navigate('/simulate');
          },
        });
      });
    },
  );
};

const NewAttemptPage = () => ({ redirect: '/simulate' });
const FallbackPage = () => ({ redirect: '/simulate' });

/* ---------------- Live local progress and rankings ---------------- */
const ProgressPage = () => {
  clearSimTimer();
  return component(() => {
    const p = myProgress();
    const a = accuracy(p.attempts);
    const weak = weakTopic(p);
    const level = getLevel(p.xp);
    const remaining = nextLevelXp(p.xp) - p.xp;
    const pct = levelProgressPct(p.xp);
    return Page(
      { eyebrow: 'Learner workspace', title: 'Your progress', subtitle: 'Calculated from your saved activity in this browser.' },
      `<div class="grid g-stats">${Stat('Lessons completed', p.completed.length, `Read: ${p.completedLessons.length}`)}${Stat('Average accuracy', a === null ? '—' : `${a}%`)}${Stat('Total XP', p.xp, `Level ${level} · ${adaptDifficulty(p)}`)}${Stat('Daily streak', `${currentStreak(p)} ${currentStreak(p) === 1 ? 'day' : 'days'}`, `Best: ${p.best}`)}</div>` +
        Split(
          {
            side:
              Card(
                { title: 'Badges' },
                `<div class="stack-3 mt-3">${badgeDetailsFor(p)
                  .map(
                    (b) =>
                      `<div class="item">${Badge(`${b.name} (+${b.xp} XP) · ${b.earned ? 'Earned' : 'Locked'}`, b.earned ? 'ok' : 'dark')}<p class="text-xs muted mt-1">${esc(b.criteria)}</p></div>`,
                  )
                  .join('')}</div>`,
              ) +
              Card(
                { title: 'Level progress' },
                `<p class="mt-3 text-sm">Level ${level} · ${remaining} XP to Level ${level + 1}</p>
                ${ProgressBar(pct, 'XP progress')}
                <p class="mt-2 text-xs muted">Every ${GAME_RULES.levelStep} cumulative XP advances your level by 1. Current AI tier: ${adaptDifficulty(p)}.</p>`,
              ),
          },
          Card(
            { title: 'Topic accuracy' },
            topicAccuracy(p)
              .map(([topic, v]) => `<div class="mt-3"><div class="flex between text-sm"><span>${topic}</span><span>${v === null ? 'No results' : `${v}%`}</span></div>${ProgressBar(v ?? 0, topic)}</div>`)
              .join('') +
              Notice(weak ? `Review ${weak} next.` : p.attempts.length ? 'Try another topic to broaden your practice.' : 'Complete an activity to see a recommendation.', { cls: 'mt-3', title: 'Recommended practice' }),
          ) +
            Card(
              { title: 'Recent activities' },
              Table(
                ['Topic', 'Type', 'Score', 'XP'],
                p.attempts
                  .slice(-8)
                  .reverse()
                  .map((x) => ({
                    cells: [x.topic, x.type, x.type === 'lesson' ? 'Done' : x.failed ? 'Failed' : `${x.correct}/${x.total}`, `+${x.xp}`],
                  })),
              ) + (p.attempts.length ? '' : '<p class="muted text-sm">No activities yet.</p>'),
            ) +
            `<div class="flex wrap gap-2">${Button('Resume practice', { to: '/resume', variant: 'soft' })}${Button('Demo certificate', { to: '/certificate', variant: 'soft' })}</div>`,
        ),
    );
  });
};

const CertificatePage = () => {
  clearSimTimer();
  return component(
    () =>
      Page(
        { eyebrow: 'Learner rewards', title: 'Demo learning achievement' },
        myProgress().completed.length
          ? Card(
              { title: 'Certificate preview' },
              `<div class="print-area mt-3"><h2>${esc(state.user.name)}</h2><p>Completed ${myProgress().completed.length} demo lesson quiz(es).</p><p>Prototype only · Not a first-aid qualification.</p></div>${Button('Print preview', { 'data-act': 'print', cls: 'mt-3' })}`,
            )
          : Notice('Pass a lesson quiz to unlock the demo certificate.', { title: 'Not yet available' }),
      ),
    (el) => on(el, '[data-act=print]', 'click', () => window.print()),
  );
};

const ResumePage = () => {
  clearSimTimer();
  return component(() =>
    Page(
      { eyebrow: 'Learner workspace', title: 'Resume practice' },
      Card(
        { title: getRun() && !getRun().result ? 'Saved scenario available' : 'No unfinished scenario' },
        Button(getRun() && !getRun().result ? 'Resume scenario' : 'Start practice', { to: getRun() && !getRun().result ? '/simulate/play' : '/simulate', cls: 'mt-3' }),
      ),
    ),
  );
};

const LeaderboardPage = () => {
  clearSimTimer();
  const s = { scope: 'Class', code: '' };
  return component(
    () => {
      const members = new Set(classes().filter((c) => c.members.includes(state.user.id)).flatMap((c) => c.members));
      const rows = state.users
        .filter((u) => u.role === 'Learner' && u.status === 'Active' && prefsFor(u.id).visibility !== 'Hidden from leaderboard' && (s.scope !== 'Class' || members.has(u.id)))
        .map((u) => {
          const p = progressFor(u.id);
          return { id: u.id, name: prefsFor(u.id).nickname, xp: s.scope === 'Weekly' ? p.attempts.filter((a) => a.day >= weekStart()).reduce((n, a) => n + a.xp, 0) : p.xp };
        })
        .sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
      return Page(
        { eyebrow: 'Learner workspace', title: 'Leaderboard', subtitle: 'Browser-local demo rankings; not a shared online leaderboard.' },
        `<div class="mb-4">${Pills('scope', ['Class', 'Weekly', 'Global'], s.scope)}</div>` +
          Split(
            {
              side: Card(
                { title: 'Class membership' },
                `<p class="muted text-sm">${classes().filter((c) => c.members.includes(state.user.id)).map((c) => esc(c.name)).join(', ') || 'Not joined'}</p><form data-form="join" class="mt-3">${Input({ label: 'Class invite code', name: 'code', required: true, value: s.code })}${Button('Join class', { type: 'submit', cls: 'mt-3' })}</form>${Button('Preferences', { to: '/privacy', variant: 'soft', cls: 'mt-3' })}`,
              ),
            },
            Table(['Rank', 'Nickname', 'XP'], rows.map((r, i) => ({ highlight: r.id === state.user.id, cells: [i + 1, `${esc(r.name)}${r.id === state.user.id ? ' (you)' : ''}`, r.xp] }))) +
              (rows.length ? '' : '<p class="muted">No visible learners in this scope.</p>'),
          ),
      );
    },
    (el, draw) => {
      bindFields(el, s, draw);
      bindPills(el, 'scope', (v) => { s.scope = v; draw(); });
      on(el, '[data-form=join]', 'submit', (e) => {
        e.preventDefault();
        const all = classes();
        const c = all.find((x) => x.code === s.code.trim().toUpperCase());
        if (!c) return toast.error('Unknown invite code.');
        if (!c.members.includes(state.user.id)) c.members.push(state.user.id);
        saveClasses(all);
        toast.success('Class joined.');
        draw();
      });
    },
  );
};
