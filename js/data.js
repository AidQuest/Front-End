/* Mock data (same content as the React version). */
const TOPICS = ['CPR', 'Bleeding', 'Burns', 'Choking', 'Fractures'];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

const LESSONS = [
  { id: 'scene-safety', topic: 'CPR', minutes: 3, difficulty: 'Beginner', started: true,
    title: 'Before you give first aid', summary: 'Check for hazards before approaching.',
    ar: { title: 'قبل تقديم الإسعافات الأولية', summary: 'تحقّق من المخاطر قبل الاقتراب.' } },
  { id: 'bleeding', topic: 'Bleeding', minutes: 4, difficulty: 'Beginner',
    title: 'Bleeding control basics', summary: 'Learn the priorities for bleeding injuries.',
    ar: { title: 'أساسيات التعامل مع النزيف', summary: 'تعلّم الأولويات عند التعامل مع إصابات النزيف.' } },
  { id: 'burns', topic: 'Burns', minutes: 3, difficulty: 'Beginner',
    title: 'Recognizing burns', summary: 'Identify common burn types and severity.',
    ar: { title: 'التعرّف على الحروق', summary: 'التعرّف على أنواع الحروق وشدّتها.' } },
  { id: 'choking', topic: 'Choking', minutes: 4, difficulty: 'Intermediate',
    title: 'Recognizing choking', summary: 'Learn to identify the signs of choking.',
    ar: { title: 'التعرّف على الاختناق', summary: 'تعلّم كيفية التعرّف على علامات الاختناق.' } },
  { id: 'fractures', topic: 'Fractures', minutes: 4, difficulty: 'Intermediate',
    title: 'Recognizing fractures', summary: 'Spot common signs of a possible fracture.',
    ar: { title: 'التعرّف على الكسور', summary: 'تعرّف على العلامات الشائعة للكسور.' } },
];

const SCENE_CHECKS = [
  ['Observe from a safe position', 'Pause and look around before moving closer.'],
  ['Identify hazards', 'Look for risks such as traffic, fire, or electrical hazards.'],
  ['Do not enter an unsafe area', 'Call local emergency services if there is an immediate threat.'],
];

const QUIZ = {
  question: 'What should you do before approaching?',
  context: 'You notice someone needs help near a busy road.',
  options: ['Approach immediately.', 'Check for hazards and make sure the area is safe.', 'Move the person before assessing the scene.'],
  answer: 1,
  explanation: 'Checking for hazards helps you avoid putting yourself and others in danger.',
};

const SCENARIO = {
  title: 'An emergency at the sports hall',
  steps: [
    { question: 'What is your first action?',
      context: 'A person has collapsed near the entrance. A loose electrical cable is visible nearby.',
      options: ['Approach immediately.', 'Check for hazards before approaching.', 'Ask a bystander to move the person.'],
      answer: 1, ideal: 'Check the scene for hazards',
      hint: 'Think about whether it is safe to approach before choosing an action.',
      right: 'Checking from a safe position helps you identify hazards.',
      wrong: 'Approaching before checking the area exposes you to the same hazard. Check that the scene is safe first.' },
    { question: 'The area is now safe. What next?',
      context: 'The power has been switched off. The person is not responding to you.',
      options: ['Wait to see if they wake up.', 'Give them a drink of water.', 'Call emergency services or ask a bystander to call.'],
      answer: 2, ideal: 'Get appropriate emergency help',
      hint: 'Who else needs to know about this emergency?',
      right: 'Getting help early means trained responders arrive sooner.',
      wrong: 'Delaying the call delays trained help. Contact emergency services first.' },
    { question: 'The dispatcher is on the phone. What do you do?',
      context: 'The dispatcher asks you to describe the situation and stay on the line.',
      options: ['Follow the dispatcher’s instructions.', 'Hang up and search online.', 'Move the person to a chair.'],
      answer: 0, ideal: 'Follow approved first-aid guidance',
      hint: 'The dispatcher is trained to guide you.',
      right: 'Dispatchers give approved guidance for the situation in front of you.',
      wrong: 'Stay on the line and follow the dispatcher’s instructions.' },
  ],
};

const TOPIC_ACCURACY = [['Choking', 90], ['Bleeding', 82], ['CPR', 67], ['Burns', 60]];

const RANKINGS = {
  Class: [['RescueRobin', 720], ['TeamPulse', 640], ['SteadyHands', 520], ['NorthStar', 460], ['ReadyFox', 380]],
  Weekly: [['SteadyHands', 180], ['NorthStar', 140], ['RescueRobin', 120], ['ReadyFox', 90], ['TeamPulse', 70]],
  Global: [['PulsePilot', 2140], ['CalmHeron', 1985], ['RescueRobin', 720], ['TeamPulse', 640], ['NorthStar', 460]],
};

const CLASS_LEARNERS = [
  ['Nour Hassan', '78%', 'Burns', 4],
  ['Omar Adel', '86%', 'CPR', 5],
  ['Farah Ali', '69%', 'Bleeding', 3],
  ['Mariam Samir', '72%', 'Choking', 3],
];

const draft = (id, title, topic, status, author, extra = {}) => ({
  id, title, topic, status, author, difficulty: 'Beginner',
  authorId: author === 'Rami Saleh' ? 'u3' : 'u2',
  body: 'Pause and check the scene for hazards before approaching. Do not enter an unsafe area.',
  reference: 'Scene safety section of the instructor’s submitted first-aid guideline.',
  questions: [{ prompt: QUIZ.question, a: 'Check for hazards', b: 'Approach immediately', explanation: 'A scene check helps protect you and others from danger.' }],
  note: '', ...extra,
});

const CONTENT = [
  draft('c1', 'Before you give first aid', 'CPR', 'In review', 'Salma Amin'),
  draft('c2', 'Recognizing choking', 'Choking', 'Published', 'Salma Amin'),
  draft('c3', 'Bleeding essentials', 'Bleeding', 'Draft', 'Salma Amin', {
    body: 'Introduce the learning objectives and add the approved first-aid guidance here.', reference: '',
    questions: [{ prompt: 'What should you check before approaching?', a: 'Whether the area is safe', b: 'Whether someone is watching', explanation: 'Checking for hazards reduces risk to you and others.' }],
  }),
  draft('c4', 'Recognizing burns', 'Burns', 'Changes requested', 'Salma Amin', { note: 'Add a source reference to support the answer explanation.' }),
  draft('c5', 'Recognizing fractures', 'Fractures', 'In review', 'Rami Saleh'),
  draft('c6', 'Bleeding control basics', 'Bleeding', 'In review', 'Salma Amin'),
];

const USERS = [
  { id: 'u1', name: 'Nour Hassan', email: 'nour@example.com', role: 'Learner', status: 'Active' },
  { id: 'u2', name: 'Salma Amin', email: 'salma@example.com', role: 'Instructor', status: 'Active' },
  { id: 'u3', name: 'Rami Saleh', email: 'rami@example.com', role: 'Instructor', status: 'Active' },
  { id: 'u4', name: 'Hadi Farid', email: 'hadi@example.com', role: 'Learner', status: 'Suspended' },
  { id: 'u5', name: 'Admin', email: 'admin@example.com', role: 'Administrator', status: 'Active' },
];

const AUDIT = [
  ['User AQ-0104 · Account access restored', 'Admin AQ-0001 · 11 Dec 2026, 10:24'],
  ['User AQ-0128 · Role changed to Instructor', 'Admin AQ-0001 · 11 Dec 2026, 09:52'],
  ['Content AQ-L003 · Approved and published', 'Admin AQ-0002 · 11 Dec 2026, 09:15'],
];
