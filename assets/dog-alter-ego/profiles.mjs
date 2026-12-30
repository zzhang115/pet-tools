export const traits = [
  { label: 'Social style', low: 'Small circle', high: 'Open invitation' },
  { label: 'Energy', low: 'Slow mornings', high: 'Full calendar' },
  { label: 'Curiosity', low: 'Favorite spots', high: 'New routes' },
];

export const questions = [
  { trait: 0, prompt: 'You arrive at a party and know one person. What’s your first move?', choices: [
    ['Find my person and settle in.', -3],
    ['Join a conversation if someone waves me over.', -1],
    ['Ask whoever’s nearby how they know the host.', 1],
    ['Introduce myself to the room and learn three names.', 3],
  ] },
  { trait: 1, prompt: 'Saturday is completely clear. How much are you putting on the calendar?', choices: [
    ['A brisk start, then as many plans as will fit.', 3],
    ['One proper outing and room for another.', 1],
    ['One easy plan, with plenty of downtime.', -1],
    ['Nothing. A slow morning is the plan.', -3],
  ] },
  { trait: 2, prompt: 'You’re meeting a friend for lunch. Where are you going?', choices: [
    ['Our usual place. I already know my order.', -3],
    ['The usual place, but I’ll try a new dish.', -1],
    ['A new spot a friend recommended.', 1],
    ['A place we’ve never heard of. We can decide when we get there.', 3],
  ] },
  { trait: 0, prompt: 'You have good news. Who hears it first?', choices: [
    ['The group chat, complete with a voice note.', 3],
    ['A few people who’ll want to celebrate.', 1],
    ['One good friend, probably in a text.', -1],
    ['I keep it to myself until I’ve had time to enjoy it.', -3],
  ] },
  { trait: 1, prompt: 'You finish work early. What sounds best?', choices: [
    ['A snack and a quiet hour to myself.', -3],
    ['An easy walk, then home.', -1],
    ['Use the extra time for a workout or an outing.', 1],
    ['Squeeze in the thing I usually save for the weekend.', 3],
  ] },
  { trait: 2, prompt: 'Your usual route is closed. How do you pick a detour?', choices: [
    ['Follow the side street that looks interesting.', 3],
    ['Try a new way that still gets me there on time.', 1],
    ['Take a route I’ve used once or twice.', -1],
    ['Stick to the streets I already know.', -3],
  ] },
  { trait: 0, prompt: 'What kind of Thursday night are you most likely to say yes to?', choices: [
    ['Dinner with whoever wants to come.', 3],
    ['A small gathering where I might meet someone new.', 1],
    ['Coffee with one or two people I know well.', -1],
    ['A quiet night in. We can catch up another day.', -3],
  ] },
  { trait: 1, prompt: 'Halfway through a weekend trip, you get an unexpected free afternoon. Now what?', choices: [
    ['Put my feet up and enjoy the break.', -3],
    ['Take a short walk and call it a day.', -1],
    ['Head out for another activity.', 1],
    ['There’s time for a second adventure before dinner.', 3],
  ] },
  { trait: 2, prompt: 'What makes a hobby worth coming back to?', choices: [
    ['There’s always a different thing to try.', 3],
    ['A familiar starting point with room to experiment.', 1],
    ['I get to practice a skill I already like.', -1],
    ['It becomes a comforting part of my routine.', -3],
  ] },
];

// The three bits represent higher social, energy, and curiosity scores, in that order.
export const profiles = [
  { breed: 'Whippet', image: 'whippet', name: 'The Quiet Regular', color: 'sage',
    line: 'A familiar route, a good seat, and no need to make a whole thing of it.',
    group: 'You’re the friend who makes a quiet hang feel like a real plan.',
    weekend: 'The usual coffee order, a favorite walk, and an early night.' },
  { breed: 'Golden Retriever', image: 'golden-retriever', name: 'The Easygoing Host', color: 'honey',
    line: 'There’s room for one more, and nobody has to dress up.',
    group: 'You make an invitation feel easy to accept. Expect a “come whenever” text and actual snacks.',
    weekend: 'A long lunch with familiar faces and no rush to clear the table.' },
  { breed: 'Border Collie', image: 'border-collie', name: 'The Focused Regular', color: 'mist',
    line: 'A familiar plan with enough room to get really good at it.',
    group: 'You’re happy to handle an important part of the plan and let someone else run the big group chat.',
    weekend: 'An early start, a favorite route, and a hobby you can lose two hours to.' },
  { breed: 'Australian Shepherd', image: 'australian-shepherd', name: 'The Crew Captain', color: 'sage',
    line: 'The usual crew, a meeting point, and somewhere to be by nine.',
    group: 'You turn “we should do that sometime” into an actual plan people can show up for.',
    weekend: 'Get everyone out the door for a favorite trail or a regular game.' },
  { breed: 'Standard Poodle', image: 'poodle-standard', name: 'The Curious Creative', color: 'lilac',
    line: 'A little room to experiment and plenty of time to get absorbed in it.',
    group: 'You tend to bring one unexpected idea into a conversation with people you know well.',
    weekend: 'Browse a shop you’ve never visited, then try out a new project at home.' },
  { breed: 'Bichon Frise', image: 'bichon-frise', name: 'The Social Wanderer', color: 'lilac',
    line: 'Good company, a new place to sit, and an afternoon with room to wander.',
    group: 'You suggest a change of scene that still gives everyone time to catch up.',
    weekend: 'Try the new café with a friend and see where the afternoon goes.' },
  { breed: 'Papillon', image: 'papillon', name: 'The Solo Adventurer', color: 'mist',
    line: 'A short guest list, a full day, and at least one turn you didn’t plan.',
    group: 'You come back with a tip for the rest of the group after trying something first yourself.',
    weekend: 'Head out early to explore a neighborhood you’ve only ever passed through.' },
  { breed: 'Beagle', image: 'beagle', name: 'The Detour Friend', color: 'honey',
    line: 'If there’s a side street with something interesting down it, everyone’s coming.',
    group: 'You’re the friend most likely to turn an errand into a “you had to be there” story.',
    weekend: 'Pick a new part of town, invite the group, and figure out lunch along the way.' },
];

export function validChoices(answers, allowBlank = false) {
  return Array.isArray(answers) && answers.length === questions.length &&
    questions.every((question, index) => {
      const answer = answers[index];
      return (allowBlank && answer === null) ||
        (Number.isInteger(answer) && answer >= 0 && answer < question.choices.length);
    });
}

export function scoreChoices(answers) {
  const scores = [0, 0, 0];
  questions.forEach(({ trait, choices }, i) => { scores[trait] += choices[answers[i]][1]; });
  return scores;
}

export function profileFor(scores) {
  const key = scores.reduce((sum, score, i) => sum + (score > 0 ? 2 ** i : 0), 0);
  return profiles[key];
}

const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';

// Each trait uses three odd-valued answers, yielding one of ten scores from −9 to +9.
export function shortCode(scores) {
  const numeric = scores.reduce((sum, score, i) => sum + ((score + 9) / 2) * 10 ** i, 0);
  return '1' + alphabet[Math.floor(numeric / 64)] + alphabet[numeric % 64];
}

export function scoresFromCode(code) {
  if (!/^1[0-9A-Za-z_-]{2}$/.test(code)) return null;
  const numeric = alphabet.indexOf(code[1]) * 64 + alphabet.indexOf(code[2]);
  if (numeric >= 1000) return null;
  return [0, 1, 2].map(i => (Math.floor(numeric / 10 ** i) % 10) * 2 - 9);
}

// A sample with an open invitation, a slower pace, and a preference for familiar plans.
export const exampleScores = [7, -5, -7];
