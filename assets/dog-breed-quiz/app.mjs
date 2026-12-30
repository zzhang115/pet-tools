import { questions } from './data.mjs';
import { buildMatch, dimensions, packMatch, ratings, sampleAnswers, tradeoffs, unpackMatch, validAnswers } from './match.mjs?v=weekday-care';

const get = id => document.getElementById(id);
const views = ['overview', 'quiz', 'result'];
const storageKey = 'pawsmartmate-breed-quiz-v1';
const questionsCount = questions.length;
const sizeLabels = ['Up to 25 lb', '26–55 lb', 'Over 55 lb'];
const visitQuestions = [
  'What did a typical day of walks, play, and settling look like in the dog’s current home?',
  'What usually triggers barking, and how long does the dog take to settle?',
  'What brushing, trimming, or salon visits does this dog actually need?',
  'How much does this dog shed day to day and during seasonal coat changes?',
  'Which skills are already reliable, and what will I need to practice first?',
  'What has the dog actually done around children, cats, or other small pets?',
];

let answers = Array(questionsCount).fill(null);
let step = 0;
let currentReport;
let reportMode;
try {
  const draft = JSON.parse(localStorage.getItem(storageKey));
  if (validAnswers(draft, true)) {
    answers = draft;
    const firstBlank = answers.indexOf(null);
    step = firstBlank < 0 ? 0 : firstBlank;
  }
} catch {
  // The quiz still works when storage is unavailable.
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(answers));
  } catch {
    // Keep the current in-memory answers.
  }
}

function showView(view, heading, focus = true) {
  for (const id of views) get(id).hidden = id !== view;
  get('method').hidden = view === 'quiz';
  if (focus) {
    window.scrollTo(0, 0);
    get(heading).focus({ preventScroll: true });
  }
}

function changeHash(hash = '') {
  history.replaceState(null, '', location.pathname + location.search + hash);
}

function showOverview(focus = true, invalid = false) {
  const feedback = get('overview-feedback');
  feedback.hidden = !invalid;
  feedback.textContent = invalid ? 'This result link couldn’t be opened. You can take the quiz here.' : '';
  showView('overview', 'breed-title', focus);
}

function showQuestion() {
  const question = questions[step];
  get('question-title').textContent = question.title;
  get('question-note').textContent = question.note || '';
  get('question-note').hidden = !question.note;

  get('progress-label').textContent = `Question ${step + 1} of ${questionsCount}`;
  get('progress').max = questionsCount;
  get('progress').value = step + 1;
  get('previous').disabled = step === 0;
  get('next').textContent = step === questionsCount - 1 ? 'See my matches' : 'Continue';
  get('next').disabled = answers[step] === null;
  get('answers').innerHTML = question.options.map((option, index) =>
    `<label class="answer"><input name="answer" type="radio" value="${index}" ${answers[step] === index ? 'checked' : ''}><span>${option}</span></label>`
  ).join('');

  showView('quiz', 'question-title');
}

function renderCard({ breed, statuses }, index) {
  const limits = statuses.flatMap((status, i) => status ? [tradeoffs[i]] : []);
  return `<article class="match-card">
    <img class="match-photo" src="/images/dog-breeds/${breed.slug}.webp" alt="${breed.name}" width="640" height="480" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async">
    <span class="size-label">${sizeLabels[breed.size]} · typical adult size group</span>
    <h3>${breed.name}</h3>
    <p>${breed.notes}</p>
    <dl>${dimensions.map((dimension, i) => `<div><dt>${dimension}</dt><dd><span class="rating rating-${statuses[i]}">${ratings[statuses[i]]}</span></dd></div>`).join('')}</dl>
    ${limits.length ? `<p><strong>What to check</strong> ${limits.join(' ')}</p>` : '<p><strong>What to check</strong> Ask about the individual dog’s daily routine and time alone.</p>'}
    <a class="feature-example" href="https://www.akc.org/dog-breeds/${breed.slug}/">AKC breed profile <span aria-hidden="true">↗</span><span class="visually-hidden"> for ${breed.name}</span></a>
  </article>`;
}

function showReport(report, mode, focus = true) {
  currentReport = report;
  reportMode = mode;
  const closest = report.matches[0];
  const majorTradeoff = closest?.statuses.includes(2);
  get('report-type').textContent = { own: '', shared: 'Shared shortlist', sample: 'Sample result' }[mode];
  get('report-type').hidden = mode === 'own';
  get('result-title').textContent = !closest ? 'Weekday care note' :
    majorTradeoff || report.carePlan ? 'Closest breeds to explore' : mode === 'shared' ? 'Dog breed shortlist' : 'Your dog breed shortlist';
  get('result-description').textContent = closest
    ? 'Compare where each breed fits the routine and where daily life might need to change.'
    : 'This earlier result contains a care note. Take the quiz to get a breed shortlist.';

  get('care-note').hidden = !report.carePlan;

  const comparison = get('comparison');
  comparison.className = closest ? 'match-grid' : '';
  comparison.innerHTML = report.matches.map(renderCard).join('');
  get('visit').hidden = !closest;
  const areas = closest?.statuses.map((status, index) => ({ status, index }))
    .filter(area => area.status).sort((a, b) => b.status - a.status).slice(0, 2) || [];
  const prompts = [
    'How does this dog handle a few hours alone on an ordinary weekday?',
    ...(areas.length ? areas.map(area => visitQuestions[area.index]) : [visitQuestions[0], visitQuestions[5]]),
  ];
  get('visit-list').innerHTML = prompts.map(prompt => `<li>${prompt}</li>`).join('');
  get('result-action').textContent = mode === 'own' ? 'Review my answers' : 'Take the test';
  get('share-feedback').textContent = '';
  showView('result', 'result-title', focus);
}

function readLocation(focus = true) {
  const hash = location.hash;
  if (hash === '#example') {
    showReport(buildMatch(sampleAnswers), 'sample', focus);
  } else if (hash === '#result' && validAnswers(answers)) {
    showReport(buildMatch(answers), 'own', focus);
  } else if (hash.startsWith('#match=')) {
    const report = unpackMatch(hash.slice(7));
    if (report) showReport(report, 'shared', focus);
    else showOverview(focus, true);
  } else {
    showOverview(focus, hash === '#invalid');
  }
}

get('start').disabled = false;
get('start').addEventListener('click', () => {
  changeHash();
  showQuestion();
});
get('back-to-overview').addEventListener('click', () => showOverview());
get('result-back').addEventListener('click', () => {
  changeHash();
  showOverview();
});
get('result-action').addEventListener('click', () => {
  step = reportMode === 'own' ? 0 : Math.max(0, answers.indexOf(null));
  changeHash();
  showQuestion();
});
get('answers').addEventListener('change', event => {
  answers[step] = Number(event.target.value);
  save();
  get('next').disabled = false;
});
get('previous').addEventListener('click', () => {
  if (step > 0) {
    step--;
    showQuestion();
  }
});
get('question-form').addEventListener('submit', event => {
  event.preventDefault();
  if (answers[step] === null) return;
  if (step < questionsCount - 1) {
    step++;
    showQuestion();
    return;
  }
  const report = buildMatch(answers);
  if (!report) return;
  changeHash('#result');
  showReport(report, 'own');
});
get('share').addEventListener('click', async () => {
  const url = new URL('/m/#' + packMatch(currentReport), location.origin).href;
  const feedback = get('share-feedback');
  try {
    await navigator.clipboard.writeText(url);
    feedback.textContent = 'Copied';
  } catch {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Dog Breed Match', url });
        feedback.textContent = 'Shared';
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    feedback.textContent = 'Couldn’t copy. Try again.';
  }
});
window.addEventListener('hashchange', () => readLocation());
readLocation(false);
