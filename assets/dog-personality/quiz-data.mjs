export const scale = [
  { value: 0, label: 'Never or rarely' },
  { value: 1, label: 'Sometimes' },
  { value: 2, label: 'Often' },
  { value: 3, label: 'Almost every time' },
  { value: -1, label: 'I haven’t seen this yet' },
];

export const traits = [
  { id: 'social', label: 'Social style', color: '#da956f', levels: ['Enjoys their own space', 'Social on their terms', 'Seeks out company'] },
  { id: 'curious', label: 'Curiosity', color: '#799b63', levels: ['Likes familiar territory', 'Explores at their own pace', 'Investigates new things'] },
  { id: 'play', label: 'Play drive', color: '#dfb853', levels: ['Prefers quiet moments', 'Plays when the mood fits', 'Often starts a game'] },
  { id: 'focus', label: 'Shared focus', color: '#819eb9', levels: ['Likes to do their own thing', 'Checks in sometimes', 'Often tunes in to you'] },
];

export const questions = [
  { trait: 'social', text: 'When someone your dog knows arrives, how often do they get up to greet them?' },
  { trait: 'curious', text: 'On a familiar walk, how often does your dog pause to investigate a new smell?' },
  { trait: 'play', text: 'On an ordinary day at home, how often does your dog invite you to play?' },
  { trait: 'focus', text: 'In a quiet room, how often does your dog look your way when you say their name?' },
  { trait: 'social', text: 'When a familiar guest settles in, how often does your dog choose to sit nearby?' },
  { trait: 'curious', text: 'When a new everyday object appears in a familiar room, how often does your dog go over to check it out?' },
  { trait: 'play', text: 'After a short pause in a favorite game, how often does your dog ask for another round?' },
  { trait: 'focus', text: 'During a familiar walk, how often does your dog glance back at you on their own?' },
  { trait: 'social', text: 'When your household is relaxing, how often does your dog choose to join the group?' },
  { trait: 'curious', text: 'In a new, quiet place, how often does your dog start looking or sniffing around on their own?' },
  { trait: 'play', text: 'When a favorite toy is within reach, how often does your dog pick it up and start playing on their own?' },
  { trait: 'focus', text: 'During a familiar activity together, how often does your dog watch you for the next step?' },
];

export const profiles = {
  social: {
    title: 'The Friendly Host', tint: '#f9e6d9',
    description: 'In your observations, time with familiar people stands out. Your dog often chooses to greet people or stay close when the group settles in.',
    next: 'During your next quiet evening, notice when your dog chooses company and when they choose a little space.'
  },
  curious: {
    title: 'The Little Explorer', tint: '#e2edcc',
    description: 'Your answers point to a dog who often investigates their surroundings. A new scent or a small change in a familiar place tends to get their attention.',
    next: 'On a familiar walk, notice which scents or spots your dog chooses to investigate when there is time to pause.'
  },
  play: {
    title: 'The Play Starter', tint: '#f8ebbb',
    description: 'Play shows up often in your dog’s everyday routine. They tend to start something themselves or check whether there’s time for one more round.',
    next: 'Notice which game your dog starts when they can choose, and how they let you know when they are done.'
  },
  focus: {
    title: 'The Attentive Sidekick', tint: '#e0eaf4',
    description: 'Your dog often tunes in during familiar moments together. You noticed them looking back, checking your cues, or following what you do next.',
    next: 'On a familiar walk, notice one moment when your dog checks in with you on their own, and what was happening just before it.'
  },
  balanced: {
    title: 'The All-Rounder', tint: '#e5ebd5',
    description: 'Several traits show up with similar frequency in your answers. Your dog’s result is a mix of habits that can come forward in different situations.',
    next: 'Compare a quiet day at home with a familiar outing. Which habits show up in both places?'
  },
  quiet: {
    title: 'The Quiet Observer', tint: '#ede6f4',
    description: 'The more outgoing behaviors in this quiz came up less often in your observations. Your dog may show their preferences in quieter ways.',
    next: 'When there is time to do their own thing, notice where your dog settles or what they choose to look at.'
  },
  incomplete: {
    title: 'A Profile in Progress', tint: '#e9edde',
    description: 'You recorded a few early clues. Give each trait a chance to show up on ordinary days, then add what you notice.',
    next: 'Leave unfamiliar situations skipped and check back after you have seen more everyday behavior.'
  }
};

function levelFor(mean) {
  if (mean < 1) return 0;
  if (mean < 2) return 1;
  return 2;
}

export function scoreQuiz(answers) {
  const observations = traits.map(trait => {
    const values = answers.filter((value, index) => questions[index]?.trait === trait.id && Number.isInteger(value) && value >= 0 && value <= 3);
    return [values.length, values.length >= 2 ? values.reduce((total, value) => total + value, 0) : null];
  });
  return scoreObservations(observations);
}

export function scoreObservations(observations) {
  const scores = traits.map((trait, index) => {
    const [count, total] = observations[index];
    const mean = total === null ? null : total / count;
    return { ...trait, count, mean, level: mean === null ? null : levelFor(mean) };
  });
  const known = scores.filter(trait => trait.mean !== null).sort((a, b) => b.mean - a.mean);
  let profile = 'incomplete';
  if (known.length >= 3) {
    if (known[0].mean < 1) profile = 'quiet';
    else if (known[0].mean < 1.5 || known[0].mean - known[1].mean < 0.5) profile = 'balanced';
    else profile = known[0].id;
  }
  return { observations, scores, known: known.length, profile };
}

export const sampleAnswers = [3, 3, 1, 3, 1, 3, 2, 1, 1, 1, 1, 1];
