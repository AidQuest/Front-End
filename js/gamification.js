/* Replace these provisional rules with Role 9's approved specification. */
const GAME_RULES = { correct: 20, hinted: 10, quizPass: 50, daily: 25, passMark: 70, levels: [0,100,300,500,1000] };
const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dayBefore = (d = new Date()) => { const p = new Date(d); p.setDate(p.getDate()-1); return localDay(p); };
const weekStart = (d = new Date()) => { const p = new Date(d); p.setDate(p.getDate()-((p.getDay()+6)%7)); return localDay(p); };
const getLevel = xp => GAME_RULES.levels.filter(n => xp >= n).length;
const progressFor = id => load(`aidquest-progress-v2-${id}`, { attempts: [], completed: [], started: [], xp: 0, streak: 0, best: 0, lastDay: '', days: [] });
const myProgress = () => progressFor(state.user.id);
const saveProgress = p => save(`aidquest-progress-v2-${state.user.id}`, p);
const accuracy = attempts => { const total = attempts.reduce((n,a)=>n+a.total,0); return total ? Math.round(attempts.reduce((n,a)=>n+a.correct,0)*100/total) : null; };
const topicAccuracy = p => TOPICS.map(topic=>[topic, accuracy(p.attempts.filter(a=>a.topic===topic))]);
const weakTopic = p => topicAccuracy(p).filter(([,v])=>v!==null&&v<100).sort((a,b)=>a[1]-b[1])[0]?.[0] ?? null;
const currentStreak = p => [localDay(), dayBefore()].includes(p.lastDay) ? p.streak : 0;
const badgesFor = p => [ ['First mission',p.attempts.some(a=>a.type==='scenario')], ['First quiz passed',p.completed.length>0], ['Perfect score',p.attempts.some(a=>a.correct===a.total)], ['5 lessons completed',p.completed.length>=5], ['7-day streak',p.best>=7] ];
const markStarted = id => { const p=myProgress(); if(!p.started.includes(id)){p.started.push(id);saveProgress(p);} };
/* One award per unique activity, but a failed quiz may be retried. All attempts count toward accuracy. */
const recordActivity = a => {
  const p=myProgress(); if(p.attempts.some(x=>x.id===a.id)) return p.attempts.find(x=>x.id===a.id);
  const alreadyRewarded=p.attempts.some(x=>x.type===a.type&&x.activityId===a.activityId&&x.baseXP>0);
  const passed=a.type==='quiz'&&a.correct/a.total*100>=GAME_RULES.passMark;
  const baseXP=alreadyRewarded?0:a.type==='quiz'?(passed?GAME_RULES.quizPass:0):a.earned;
  const today=localDay(); const daily=p.lastDay!==today?GAME_RULES.daily:0;
  if(daily){p.streak=p.lastDay===dayBefore()?p.streak+1:1;p.best=Math.max(p.best,p.streak);p.lastDay=today;p.days.push(today);}
  const result={...a,passed,baseXP,daily,xp:baseXP+daily,day:today};
  p.xp+=result.xp;p.attempts.push(result);
  if(passed&&!p.completed.includes(a.activityId))p.completed.push(a.activityId);
  saveProgress(p);return result;
};
const newId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
