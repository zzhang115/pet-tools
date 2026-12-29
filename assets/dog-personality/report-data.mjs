import { scoreObservations, scoreQuiz } from './quiz-data.mjs';
import { validateShareSummary } from './share-format.mjs';

const comparisons = [
  {
    questions: [3, 7], labels: ['Looks at you when called indoors', 'Checks in unprompted on walks'],
    positive: 'Attention at home may not travel yet',
    negative: 'Spontaneous check-ins are a useful starting point',
    takeaway: 'Teach one easy check-in, then see how it carries over to a quiet walk.',
    explanation: 'These observations involve different cues as well as different settings. Try rewarding an unprompted glance in an easy setting first, then look for the same behavior on a quiet stretch of a familiar walk.',
    practice: 'check-in',
  },
  {
    questions: [1, 9], labels: ['Investigates scents on familiar walks', 'Explores a new, quiet place'],
    positive: 'Curiosity shows up more on familiar ground',
    negative: 'New places bring out more exploring',
    takeaway: 'Give exploring its own time and choose a quiet, familiar place when you want to practice together.',
    explanation: 'How much a dog explores can change with the setting. Give your dog time and room to choose what to investigate. Take a quiet, familiar route if you want to practice a skill together.',
    practice: 'sniff',
  },
  {
    questions: [0, 4], labels: ['Greets a familiar visitor at arrival', 'Chooses to sit near a seated visitor'],
    positive: 'A warm hello may be enough',
    negative: 'Settled visitors get more company',
    takeaway: 'Let your dog choose what happens after the hello. Where they settle tells you more about the kind of company they want.',
    explanation: 'Greeting someone and choosing to stay nearby are different choices. Keep the doorway low-key, then see whether your dog chooses to rejoin once everyone is seated.',
    practice: 'greeting',
  },
  {
    questions: [6, 10], labels: ['Asks for another round with you', 'Starts playing alone with a toy'],
    positive: 'Playing together gets more interest',
    negative: 'Solo play comes more easily',
    takeaway: 'Try offering one short round and see whether your dog asks for more or takes the break.',
    explanation: 'A toy by itself and a game with you offer different rewards. Pause after a short round and see whether your dog initiates the next one. Their choice is more informative than how many toys they own.',
    practice: 'play',
  },
];

const practices = {
  'check-in': {
    title: 'Reward a voluntary check-in',
    setup: 'A quiet part of a familiar walk · 3 opportunities',
    why: 'This gives you one repeatable behavior you can observe in more than one place.',
    steps: [
      ['Days 1–2', 'Watch first', 'Pick one quiet stretch. At three natural pauses, keep the leash loose where safe and note whether your dog looks toward you without prompting.'],
      ['Days 3–5', 'Make the glance count', 'On the same stretch, say “yes” as your dog glances toward you, then offer a reward they like. Let them return to sniffing. Keep it to a few chances.'],
      ['Days 6–7', 'Compare the same walk', 'Count check-ins at three similar pauses again. If glances come easily and your dog stays relaxed, try one quiet change of location.'],
    ],
    measure: 'Count voluntary check-ins out of three similar chances. Note the setting and reward.',
  },
  sniff: {
    title: 'Give exploring its own moment',
    setup: 'A familiar, quiet route · one sniff stop',
    why: 'A predictable spot gives you room to notice which kind of exploring your dog chooses.',
    steps: [
      ['Days 1–2', 'Find a favorite stop', 'Let your dog choose where to pause on a familiar walk, with a loose leash where safe. Note the spot and what they investigate.'],
      ['Days 3–5', 'Build a sniff break', 'Return to that spot. Give your dog time to sniff and let them move on when they choose. If they look back at you, mark it and offer a reward they enjoy.'],
      ['Days 6–7', 'Change one small thing', 'Try a nearby, equally quiet spot if your dog has been exploring comfortably. If they pass by, keep the familiar stop available.'],
    ],
    measure: 'Note whether your dog chooses to investigate, passes by, or checks in with you at each stop.',
  },
  greeting: {
    title: 'Make greetings optional',
    setup: 'An ordinary visit with a familiar adult · one calm arrival',
    why: 'With room to come and go, your dog can show you which parts of a visit they actually enjoy.',
    steps: [
      ['Days 1–2', 'Find their quiet spot', 'During a normal evening, note where your dog chooses to rest. Keep that spot open and ask the household to give them space there.'],
      ['Days 3–5', 'Keep the arrival easy', 'If a familiar adult is already visiting, have them enter calmly and sit down. Give your dog space, reward relaxed behavior if your dog welcomes a reward, and allow them to move away.'],
      ['Days 6–7', 'Notice the choice', 'If there is a similar visit, note whether your dog chooses a quick hello, stays nearby, or rests elsewhere. Keep the option that worked for them.'],
    ],
    measure: 'Note where your dog chooses to settle and whether they approach again on their own. Skip visitor practice if your dog shows fear or aggression.',
  },
  play: {
    title: 'Try a one-round play invitation',
    setup: 'A quiet room · a familiar toy · about a minute',
    why: 'A short pause gives your dog a clear chance to ask for more or walk away.',
    steps: [
      ['Days 1–2', 'Notice the invitation', 'When your dog seems ready to play, offer one familiar toy. Watch which action they choose when you give them a moment.'],
      ['Days 3–5', 'Pause between rounds', 'Play briefly, then pause and give your dog space. Restart if they ask for more. If they wander off, let the game end.'],
      ['Days 6–7', 'Try one alternative', 'Keep the time and room similar. On one day, offer a quiet sniff game with part of their usual food instead, if appropriate for your dog.'],
    ],
    measure: 'Write down which activity your dog chooses and whether they come back after the pause.',
  },
  easy: {
    title: 'Find a reward your dog chooses',
    setup: 'A quiet room at home · a few short offers',
    why: 'This helps you pick a reward for future training based on what your dog comes back for.',
    steps: [
      ['Days 1–2', 'Notice what they seek', 'Look for an activity your dog already chooses, such as sitting nearby, playing, or searching for a little of their usual food.'],
      ['Days 3–5', 'Try it after an easy behavior', 'In a quiet room, wait for a glance toward you. Mark it with “yes” and offer the reward. End the session after a few relaxed chances.'],
      ['Days 6–7', 'See what brings them back', 'In the same room, try a different reward your dog enjoys. See whether they opt in again. Save whichever option they seem to prefer.'],
    ],
    measure: 'Note which reward your dog accepts and whether they choose to keep engaging.',
  },
};

const practiceForProfile = { social: 'greeting', curious: 'sniff', play: 'play', focus: 'check-in' };

export const situations = [
  { id: 'home', label: 'At home' },
  { id: 'walk', label: 'On walks' },
  { id: 'guest', label: 'With guests' },
];

const playAtHome = {
  title: 'Use one round of play as a reward',
  try: 'In a quiet room, reward a voluntary check-in with one short round of a game your dog already enjoys. Pause so they can choose whether to continue.',
  watch: 'Does your dog restart the game after the pause? If they leave, let the session end.',
};
const quietAtHome = {
  title: 'Start with a quiet reward trial',
  try: 'At a calm time of day, reward an easy glance with something your dog already chooses, such as a small piece of their usual food if appropriate. Keep it to a few chances.',
  watch: 'Keep the rewards your dog actively accepts and comes back for. Try again at a different time if they seem uninterested.',
};
const tryCheckIns = {
  title: 'Teach the check-in somewhere easy',
  try: 'Begin with unprompted glances in a quiet, familiar place. Mark the glance with “yes,” reward, and let your dog move on. On walks, start at a quiet spot with room to move away.',
  watch: 'Compare voluntary glances in similar moments. If your dog struggles to engage, make the setting easier.',
};
const chooseSniffing = {
  title: 'Make sniffing part of the routine',
  try: 'On a familiar route, give your dog time at a safe sniffing spot. If they check in with you, you can reward and then let them return to exploring.',
  watch: 'See which spots they choose and whether a brief check-in followed by more sniffing keeps the walk relaxed.',
};
const guestGreeting = {
  title: 'Set up a calm hello',
  try: 'Ask a familiar guest to enter calmly and let your dog approach when they choose. Keep a quiet resting spot available throughout the visit.',
  watch: 'A dog can choose a quick greeting and decide to move on. Let them end the interaction.',
};
const guestSpace = {
  title: 'Let the room settle first',
  try: 'Let guests get seated while your dog has a quiet place to rest. Allow your dog to approach at their own pace if the situation is comfortable and safe.',
  watch: 'Notice where they choose to be after things settle. Keep that space available.',
};

function everydayGuide(scores, gaps) {
  const [social, curious, play] = scores;
  return {
    home: play.level === 2 || gaps[3] > 0 ? playAtHome : quietAtHome,
    walk: gaps[0] !== 0 || curious.level !== 2 ? tryCheckIns : chooseSniffing,
    guest: social.level === 2 && gaps[2] >= 0 ? guestGreeting : guestSpace,
  };
}

function trainingStartingPoint([social, curious, play, focus]) {
  if (curious.level === 2 && focus.mean !== null && curious.mean - focus.mean >= 0.5) {
    return 'Try rewarding a check-in with permission to go back to sniffing. Your dog showed more interest in exploring than in checking in, so the chance to explore is worth testing as a reward.';
  }
  if (play.level === 2) {
    return 'Try one short round of a favorite game as the reward for an easy behavior. Your dog often initiates or restarts play, so watch whether the game brings them back for another try.';
  }
  if (focus.level === 2) {
    return 'Use the glances your dog already offers as a starting point. Mark one as it happens, offer something they enjoy, and gradually try the same routine in a similarly quiet place.';
  }
  if (social.level === 2) {
    return 'Try starting in a room where your dog already chooses to spend time with you. Keep the invitation low-key and see whether they approach again after each short try.';
  }
  return 'Start with an activity your dog already chooses in a quiet place. Notice whether they come back for another try before you add time or distractions.';
}

function responseGap(answers, [first, second]) {
  const a = answers[first];
  const b = answers[second];
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || Math.abs(a - b) < 2) return 0;
  return Math.sign(a - b);
}

function makeReport(result, gaps) {
  const patterns = comparisons.flatMap((comparison, index) => {
    if (!gaps[index]) return [];
    return [{
      title: gaps[index] > 0 ? comparison.positive : comparison.negative,
      explanation: comparison.explanation,
      takeaway: comparison.takeaway,
      labels: comparison.labels,
      direction: gaps[index],
      practice: comparison.practice,
    }];
  });
  const practice = patterns[0]?.practice ?? practiceForProfile[result.profile] ?? 'easy';
  return {
    ...result, gaps, patterns,
    coverage: result.observations.reduce((total, [count]) => total + count, 0),
    guide: everydayGuide(result.scores, gaps),
    practice: practices[practice],
    startingPoint: trainingStartingPoint(result.scores),
  };
}

export function buildReport(answers) {
  return makeReport(scoreQuiz(answers), comparisons.map(comparison => responseGap(answers, comparison.questions)));
}

export function readSharedReport(payload) {
  const summary = validateShareSummary(payload);
  if (!summary) return null;
  const [observations, gaps, name] = summary;
  return { report: makeReport(scoreObservations(observations), gaps), name };
}

export function parseReportHash(hash) {
  const prefix = '#result=v1.';
  if (!hash.startsWith(prefix)) return null;
  const encoded = hash.slice(prefix.length);
  if (!/^[a-z0-9_-]{16,512}$/i.test(encoded)) return null;
  try {
    const bytes = Uint8Array.from(atob(encoded.replaceAll('-', '+').replaceAll('_', '/')), value => value.charCodeAt(0));
    return readSharedReport(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch {
    return null;
  }
}
