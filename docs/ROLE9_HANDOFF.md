# Role 9 integration handoff

`js/gamification.js` is intentionally **unchanged** from the previous integrated prototype. It remains an executable placeholder so the front-end demo can run now. Do not count it as Role 9's final deliverable. No changes were made to the scoring formula in `evaluateAnswer` or to the existing XP/level/badge/streak rules.

## Files to deliver

- Final AI & Gamification Design Specification: selection/difficulty rules, expected responses, rewards, anti-repeat behavior, badges, streak rules, accuracy, class/weekly/global ranking, and acceptance tests.
- Reviewed scenario bank and source references (fictional educational use; qualified review required before real training).
- Replacement `gamification.js` preserving agreed signatures below; if changing a signature or data schema, document it first. The front-end can then be adapted deliberately.
- Optional replacement `aiEngine.js` for mock scenario selection/feedback. The current file now randomly selects an eligible prewritten variant; this is not an AI model.

## Integration contract

| Identifier | Inputs / output |
|---|---|
| `GAME_RULES` | `{correct, hinted, quizPass, daily, passMark, levels}`; existing provisional keys |
| `progressFor(id)`, `myProgress()` | `{attempts, completed, started, xp, streak, best, lastDay, days}` |
| `recordActivity(a)` | `{id,type,activityId,topic,correct,total,earned?}` → `{...a,passed,baseXP,daily,xp,day}` |
| `getLevel(xp)` | Numeric level |
| `accuracy(attempts)` | Percent or `null` |
| `topicAccuracy(p)`, `weakTopic(p)` | Array of `[topic, accuracy]`; topic name or `null` |
| `currentStreak(p)`, `badgesFor(p)` | Numeric days; array of `[badgeName, unlockedBoolean]` |
| `localDay()`, `weekStart()`, `newId()` | Local date strings and unique ID |
| `generateScenario(topic,p,previous)` | Scenario object or `null` |
| `evaluateAnswer(step,choice,hint)` | `{correct,xp,feedback}` |
| `getRun()`, `saveRun(r)`, `startRun(topic)` | Persisted attempt per signed-in account |

Scenario structure: `{id, topic, difficulty, title, steps:[{question,context,options,answer,hint,right,wrong,ideal}]}`. `answer` is zero-based; identifiers must be stable. Keep feedback grounded in approved content. Existing mock scenarios outside the CPR scene-safety sample are generic awareness placeholders, not topic-specific clinical training.

Progress views, reports, Analytics and ranking consume these data. Ranking presentation currently uses local accounts and weekly activity entries in `pages-learner.js`; Role 9 should coordinate any final ranking changes with front-end developer. Never embed API credentials in browser JavaScript. If the team elects to use live AI, it needs a suitable backend and safeguards, which are outside this ZIP.
