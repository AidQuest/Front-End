/* Role 9 integration seam. No live AI; all responses are prewritten.
   The supplied CPR sample is a scene-safety demo, not clinical training.
   Other categories intentionally use generic safety-awareness placeholders. */
const SCENARIO_BANK = TOPICS.flatMap(topic => ['sports hall','community centre','campus library','training classroom'].map((setting,i)=>({
  id:`${topic.toLowerCase()}-${i}`, topic, difficulty:i%2?'Intermediate':'Beginner',
  title:`${topic} · Safety awareness at a ${setting}`,
  steps: topic==='CPR' && i===0 ? clone(SCENARIO.steps) : [
    {question:'What is the purpose of this practice?',context:`A fictional ${topic.toLowerCase()} training card is shown at a ${setting}. Topic-specific procedures are awaiting specialist review.`,options:['Replace professional training','Practice recognizing the limits of a training app','Diagnose a real patient'],answer:1,hint:'This is an educational prototype.',right:'Correct. A prototype is not a substitute for professional training.',wrong:'The app is a learning aid, not a diagnostic or treatment tool.',ideal:'Recognize the limits of the app'},
    {question:'Which content should the app publish?',context:'An instructor has submitted an unreviewed training card.',options:['Content reviewed by an appropriate specialist','Any generated response','An anonymous unverified tip'],answer:0,hint:'Consider content quality.',right:'Correct. Specialist review is important.',wrong:'Unverified material should not be presented as reliable training.',ideal:'Use reviewed learning material'},
    {question:'How should you use the feedback?',context:'The prototype has displayed a sample score.',options:['Treat it as a medical qualification','Use it to diagnose a patient','Use it to identify learning topics'],answer:2,hint:'A score tracks learning, not medical competency.',right:'Correct. Feedback helps guide learning.',wrong:'A demo score is not a medical qualification.',ideal:'Review your learning progress'}
  ]
})));
const adaptDifficulty = p => (accuracy(p.attempts)??0)>=80?'Intermediate':'Beginner';
const generateScenario = (topic,p,previous) => {
  const candidates=SCENARIO_BANK.filter(s=>s.topic===topic);
  const preferred=candidates.filter(s=>s.difficulty===adaptDifficulty(p)&&s.id!==previous);
  const pool=preferred.length?preferred:candidates.filter(s=>s.id!==previous);
  const available=pool.length?pool:candidates;
  if (!available.length) return null;
  return clone(available[Math.floor(Math.random()*available.length)]);
};
const evaluateAnswer = (step,choice,hint) => {const correct=choice===step.answer; return {correct, xp:correct?(hint?GAME_RULES.hinted:GAME_RULES.correct):0, feedback:correct?step.right:step.wrong};};
const runKey = () => `aidquest-run-v2-${state.user.id}`;
const getRun = () => load(runKey(),null);
const saveRun = r => save(runKey(),r);
const startRun = topic => {const scenario=generateScenario(topic,myProgress(),getRun()?.scenario.id);if(!scenario)return null;const r={id:newId(),scenario,step:0,answers:[],hint:false,selected:null,confirmed:false};saveRun(r);return r;};
