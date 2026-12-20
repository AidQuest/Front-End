/* Role 9 — Deterministic Gamification Engine (NFR-G-01, NFR-G-02, NFR-AI-08).
   Preserves all integration signatures defined in docs/ROLE9_HANDOFF.md. */

const GAME_RULES = {
  lessonComplete: 25,   // Complete Lesson (+25 XP)
  passMark: 60,         // Quiz & scenario pass threshold (60%)
  masteryMark: 90,      // Quiz mastery threshold (>=90%)
  quizPass: 50,         // Pass Quiz Standard (60%–89%: +50 XP)
  quizMastery: 75,      // Pass Quiz Mastery (>=90%: +75 XP)
  correct: 15,          // Optimal Scenario Step (+15 XP / step)
  hinted: 10,           // Hinted Optimal Step (reduced XP per FR17)
  scenarioBonus: 100,   // Scenario Resolved completion bonus (+100 XP; Failed = 0 XP)
  daily: 10,            // Daily Streak Bonus multiplier (+10 XP x streak)
  levelStep: 100,       // +1 Learner.level per 100 cumulative XP
  levels: [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000],
};

const DIFFICULTY_TIERS = ['Beginner', 'Intermediate', 'Advanced'];

const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayBefore = (d = new Date()) => {
  const p = new Date(d);
  p.setDate(p.getDate() - 1);
  return localDay(p);
};
const weekStart = (d = new Date()) => {
  const p = new Date(d);
  p.setDate(p.getDate() - ((p.getDay() + 6) % 7));
  return localDay(p);
};

/* Every 100 cumulative XP advances Learner.level by 1 (0–99 => L1, 100–199 => L2, ...). */
const getLevel = (xp) => Math.floor(Math.max(0, Number(xp) || 0) / GAME_RULES.levelStep) + 1;
const nextLevelXp = (xp) => getLevel(xp) * GAME_RULES.levelStep;
const levelProgressPct = (xp) => Math.round(((Math.max(0, Number(xp) || 0) % GAME_RULES.levelStep) / GAME_RULES.levelStep) * 100);

const defaultProgress = () => ({
  attempts: [],
  completed: [],
  started: [],
  completedLessons: [],
  earnedBadges: [],
  difficultyTier: 'Beginner',
  recentScenarioScores: [],
  xp: 0,
  streak: 0,
  best: 0,
  lastDay: '',
  days: [],
});

const normalizeProgress = (raw) => {
  const base = defaultProgress();
  const p = raw && typeof raw === 'object' ? { ...base, ...raw } : base;
  if (!Array.isArray(p.attempts)) p.attempts = [];
  if (!Array.isArray(p.completed)) p.completed = [];
  if (!Array.isArray(p.started)) p.started = [];
  if (!Array.isArray(p.completedLessons)) p.completedLessons = [];
  if (!Array.isArray(p.earnedBadges)) p.earnedBadges = [];
  if (!DIFFICULTY_TIERS.includes(p.difficultyTier)) p.difficultyTier = 'Beginner';
  if (!Array.isArray(p.recentScenarioScores)) p.recentScenarioScores = [];
  if (!Array.isArray(p.days)) p.days = [];
  return p;
};

const progressFor = (id) => normalizeProgress(load(`aidquest-progress-v2-${id}`, null));
const myProgress = () => progressFor(state.user.id);
const saveProgress = (p) => save(`aidquest-progress-v2-${state.user.id}`, p);

const accuracy = (attempts) => {
  const scored = (attempts || []).filter((a) => a.total > 0);
  const total = scored.reduce((n, a) => n + a.total, 0);
  return total ? Math.round((scored.reduce((n, a) => n + a.correct, 0) * 100) / total) : null;
};

const topicAccuracy = (p) => TOPICS.map((topic) => [topic, accuracy(p.attempts.filter((a) => a.topic === topic))]);
const weakTopic = (p) => topicAccuracy(p).filter(([, v]) => v !== null && v < 100).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
const currentStreak = (p) => ([localDay(), dayBefore()].includes(p.lastDay) ? p.streak : 0);

/* Duplicate-safe Role 9 milestone badge catalog (UC-GAM-01 / UC-25). */
const hasThreeConsecutiveHighScenarios = (attempts) => {
  let run = 0;
  for (const a of attempts) {
    if (a.type !== 'scenario') continue;
    const pct = a.failed ? 0 : a.total ? (a.correct / a.total) * 100 : 0;
    if (pct >= 90) {
      run += 1;
      if (run >= 3) return true;
    } else {
      run = 0;
    }
  }
  return false;
};

const BADGE_CATALOG = [
  {
    name: 'First Responder',
    xp: 50,
    criteria: 'Complete first emergency scenario with score >= 60%',
    check: (p) => p.attempts.some((a) => a.type === 'scenario' && !a.failed && a.total > 0 && (a.correct / a.total) * 100 >= 60),
  },
  {
    name: 'Protocol Master',
    xp: 150,
    criteria: 'Achieve >= 90% score across 3 consecutive scenarios',
    check: (p) => hasThreeConsecutiveHighScenarios(p.attempts),
  },
  {
    name: '7-Day Lifesaver',
    xp: 100,
    criteria: 'Reach 7 consecutive calendar days streak',
    check: (p) => p.best >= 7 || p.streak >= 7,
  },
  {
    name: 'Quiz Ace',
    xp: 75,
    criteria: 'Complete 5 quizzes with overall accuracy >= 85%',
    check: (p) => p.attempts.filter((a) => a.type === 'quiz' && a.passed).length >= 5 && (accuracy(p.attempts) ?? 0) >= 85,
  },
];

const badgesFor = (p) => BADGE_CATALOG.map((b) => [b.name, p.earnedBadges.includes(b.name) || b.check(p)]);
const badgeDetailsFor = (p) =>
  BADGE_CATALOG.map((b) => ({
    name: b.name,
    xp: b.xp,
    criteria: b.criteria,
    earned: p.earnedBadges.includes(b.name) || b.check(p),
  }));

const markStarted = (id) => {
  const p = myProgress();
  if (!p.started.includes(id)) {
    p.started.push(id);
    saveProgress(p);
  }
};

/* Adaptive difficulty tier update (NFR-AI-08 / UC-22):
   Shift difficulty up after 3 consecutive scenario runs > 90%, or down after 3 consecutive runs < 50%. */
const updateDifficultyTier = (p, scorePct) => {
  p.recentScenarioScores = [...p.recentScenarioScores, scorePct].slice(-3);
  if (p.recentScenarioScores.length < 3) return null;
  const idx = DIFFICULTY_TIERS.indexOf(p.difficultyTier);
  if (p.recentScenarioScores.every((s) => s > 90) && idx < DIFFICULTY_TIERS.length - 1) {
    const prev = p.difficultyTier;
    p.difficultyTier = DIFFICULTY_TIERS[idx + 1];
    p.recentScenarioScores = [];
    return { from: prev, to: p.difficultyTier, direction: 'up' };
  }
  if (p.recentScenarioScores.every((s) => s < 50) && idx > 0) {
    const prev = p.difficultyTier;
    p.difficultyTier = DIFFICULTY_TIERS[idx - 1];
    p.recentScenarioScores = [];
    return { from: prev, to: p.difficultyTier, direction: 'down' };
  }
  return null;
};

/* Duplicate-safe badge evaluation (UC-25): awards bonus XP once per badge. */
const awardNewBadges = (p) => {
  const newlyAwarded = [];
  for (const b of BADGE_CATALOG) {
    if (!p.earnedBadges.includes(b.name) && b.check(p)) {
      p.earnedBadges.push(b.name);
      newlyAwarded.push({ name: b.name, xp: b.xp });
    }
  }
  return newlyAwarded;
};

/* Deterministic reward recording (UC-GAM-01 / UC-23).
   Duplicate attempt IDs are ignored. Failed critical-error/timeout scenarios record 0 XP. */
const recordActivity = (a) => {
  const p = myProgress();
  const existing = p.attempts.find((x) => x.id === a.id);
  if (existing) return existing;

  const total = Number(a.total) || 0;
  const correct = Number(a.correct) || 0;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const failed = Boolean(a.failed);
  const today = localDay();

  let passed = false;
  let stepXP = 0;
  let completionBonus = 0;
  let baseXP = 0;
  let difficultyChange = null;

  if (a.type === 'lesson') {
    passed = true;
    const alreadyDone = p.completedLessons.includes(a.activityId);
    baseXP = alreadyDone ? 0 : GAME_RULES.lessonComplete;
    if (!alreadyDone) p.completedLessons.push(a.activityId);
  } else if (a.type === 'quiz') {
    passed = scorePct >= GAME_RULES.passMark;
    const targetXP = scorePct >= GAME_RULES.masteryMark ? GAME_RULES.quizMastery : passed ? GAME_RULES.quizPass : 0;
    const prevBestXP = p.attempts
      .filter((x) => x.type === 'quiz' && x.activityId === a.activityId)
      .reduce((m, x) => Math.max(m, x.baseXP || 0), 0);
    baseXP = Math.max(0, targetXP - prevBestXP);
    if (passed && !p.completed.includes(a.activityId)) p.completed.push(a.activityId);
  } else if (a.type === 'scenario') {
    if (failed) {
      passed = false;
      stepXP = 0;
      completionBonus = 0;
      baseXP = 0;
    } else {
      passed = scorePct >= GAME_RULES.passMark;
      const alreadyRewarded = p.attempts.some((x) => x.type === 'scenario' && x.activityId === a.activityId && (x.baseXP || 0) > 0);
      stepXP = alreadyRewarded ? 0 : Number(a.earned) || 0;
      completionBonus = alreadyRewarded ? 0 : GAME_RULES.scenarioBonus;
      baseXP = stepXP + completionBonus;
    }
    difficultyChange = updateDifficultyTier(p, failed ? 0 : scorePct);
  }

  /* Daily streak bonus (+10 XP x streak) on first completed activity of a new local calendar day. */
  const countsForStreak = !failed && (a.type === 'lesson' || (a.type === 'quiz' && passed) || a.type === 'scenario');
  let daily = 0;
  if (countsForStreak && p.lastDay !== today) {
    p.streak = p.lastDay === dayBefore() ? p.streak + 1 : 1;
    p.best = Math.max(p.best, p.streak);
    p.lastDay = today;
    if (!p.days.includes(today)) p.days.push(today);
    daily = GAME_RULES.daily * p.streak;
  }

  const result = {
    ...a,
    scorePct,
    failed,
    passed,
    stepXP,
    completionBonus,
    baseXP,
    daily,
    badgeXP: 0,
    newBadges: [],
    xp: baseXP + daily,
    day: today,
    difficultyChange,
  };

  p.attempts.push(result);

  /* Award any newly unlocked milestone badges (duplicate-safe) except on critical-error/timeout failure. */
  if (!failed) {
    const newBadges = awardNewBadges(p);
    const badgeXP = newBadges.reduce((sum, b) => sum + b.xp, 0);
    result.newBadges = newBadges;
    result.badgeXP = badgeXP;
    result.xp += badgeXP;
  }

  p.xp += result.xp;
  saveProgress(p);
  return result;
};

const completeLesson = (lessonId, topic) =>
  recordActivity({
    id: `lesson-${lessonId}-${Date.now()}`,
    type: 'lesson',
    activityId: lessonId,
    topic,
    correct: 0,
    total: 0,
  });

const newId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
