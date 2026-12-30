import { breeds, questions } from './data.mjs';

export const dimensions = ['Activity', 'Quiet home', 'Coat care', 'Shedding', 'Training', 'Household'];
export const ratings = ['Fits your plans', 'Check the details', 'Needs a trade-off'];
export const tradeoffs = [
  'This breed usually needs more daily exercise or structured play than you picked.',
  'Ask how often the individual dog barks or bays in a home like yours.',
  'Budget for more brushing or grooming appointments than you planned.',
  'Expect more hair around the home than you prefer.',
  'Plan for more training support or experience than you have today.',
  'Ask how this individual dog behaves around young children or small pets in a home.',
];

const weights = [6, 4, 3, 2, 5, 5];
export const sampleAnswers = [1, 0, 0, 1, 0, 1, 0, 0];

export function validAnswers(answers, allowBlank = false) {
  return Array.isArray(answers) && answers.length === questions.length &&
    answers.every((value, i) =>
      (allowBlank && value === null) || (Number.isInteger(value) && value >= 0 && value < questions[i].options.length));
}

export function buildMatch(answers) {
  if (!validAnswers(answers)) return null;
  const [activity, quiet, alone, size, grooming, shedding, training, household] = answers;
  // Time alone informs the care plan for the shortlist, regardless of breed.
  const matches = breeds.filter(breed => breed.size <= size).map(breed => {
    const statuses = [
      Math.max(0, breed.activity - activity),
      Math.max(0, breed.noise - quiet),
      Math.max(0, breed.grooming - grooming),
      Math.max(0, breed.shedding - shedding),
      Math.max(0, breed.training - training),
      Number((household === 1 || household === 3) && breed.household.includes('children') ||
        (household === 2 || household === 3) && breed.household.includes('pets')),
    ];
    const cost = statuses.reduce((total, value, index) => total + value * weights[index], 0);
    return { breed, statuses, cost };
  });
  matches.sort((a, b) => a.cost - b.cost ||
    Math.abs(a.breed.activity - activity) - Math.abs(b.breed.activity - activity) ||
    a.breed.id - b.breed.id);
  return { matches: matches.slice(0, 3), carePlan: alone >= 2 };
}

// Version 1 stores only the shortlist and its six comparison labels per breed.
// The quiz answers and input preferences stay out of the shared URL.
export function packMatch({ matches, carePlan }) {
  const bytes = [Number(carePlan)];
  for (const { breed, statuses } of matches) {
    const value = statuses.reduce((sum, status, i) => sum + status * 3 ** i, 0);
    bytes.push(breed.id, value >> 8, value & 255);
  }
  return '1' + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export function unpackMatch(token) {
  if (!/^1(?:[A-Za-z0-9_-]{2}|[A-Za-z0-9_-]{14})$/.test(token)) return null;
  const bytes = Array.from(atob(token.slice(1).replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0));
  const [carePlan, ...shortlist] = bytes;
  if (carePlan > 1 || (!shortlist.length && !carePlan)) return null;
  const matches = [];
  for (let i = 0; i < shortlist.length; i += 3) {
    const [id, high, low] = shortlist.slice(i, i + 3);
    const breed = breeds.find(item => item.id === id);
    const value = high * 256 + low;
    if (!breed || matches.some(item => item.breed === breed) || value >= 3 ** dimensions.length) return null;
    const statuses = dimensions.map((_, index) => Math.floor(value / 3 ** index) % 3);
    matches.push({ breed, statuses });
  }
  const report = { matches, carePlan: Boolean(carePlan) };
  return packMatch(report) === token ? report : null;
}
