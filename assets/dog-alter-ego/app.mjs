import { exampleScores, profileFor, questions, scoreChoices, scoresFromCode, shortCode, traits, validChoices } from './profiles.mjs';

const get = id => document.getElementById(id);
const draftKey = 'pawsmartmate-dog-alter-ego-v1';
const sections = ['overview', 'quiz', 'result'];
let choices = Array(questions.length).fill(null);
let step = 0;
let resultScores;

try {
  const draft = JSON.parse(localStorage.getItem(draftKey));
  if (validChoices(draft, true)) choices = draft;
} catch {
  // Continue with a new draft when storage is unavailable.
}

function openSection(view, heading, focus = true) {
  sections.forEach(id => { get(id).hidden = id !== view; });
  get('method').hidden = view === 'quiz';
  if (focus) {
    window.scrollTo(0, 0);
    get(heading).focus({ preventScroll: true });
  }
}

function setPageHash(hash = '') {
  history.replaceState(null, '', location.pathname + location.search + hash);
}

function showOverview(focus = true, unavailable = false) {
  const feedback = get('overview-feedback');
  feedback.hidden = !unavailable;
  feedback.textContent = unavailable ? 'This result isn’t available here. Take the quiz to find your match.' : '';
  openSection('overview', 'page-title', focus);
}

function showQuestion() {
  const { prompt, choices: options } = questions[step];
  get('question-title').textContent = prompt;
  get('progress-label').textContent = `Question ${step + 1} of ${questions.length}`;
  get('progress').value = step + 1;
  get('previous').disabled = step === 0;
  get('next').textContent = step === questions.length - 1 ? 'See my result' : 'Continue';
  get('next').disabled = choices[step] === null;
  get('answers').innerHTML = options.map(([text], index) =>
    `<label class="answer"><input type="radio" name="choice" value="${index}" ${choices[step] === index ? 'checked' : ''}><span>${text}</span></label>`
  ).join('');
  openSection('quiz', 'question-title');
}

function startQuiz(review = false) {
  const firstBlank = choices.indexOf(null);
  step = review || firstBlank < 0 ? 0 : firstBlank;
  setPageHash();
  showQuestion();
}

function renderResult(scores, view, focus = true) {
  resultScores = scores;
  const profile = profileFor(scores);
  get('result-card').dataset.tone = profile.color;
  get('result-label').textContent = { yours: 'Your dog alter ego', shared: 'Shared dog alter ego', example: 'Sample result' }[view];
  get('result-title').textContent = profile.breed;
  get('result-name').textContent = profile.name;
  get('result-line').textContent = profile.line;
  get('result-photo').src = '/images/dog-breeds/' + profile.image + '.webp';
  get('result-photo').alt = profile.breed;
  get('group-style').textContent = profile.group;
  get('weekend-style').textContent = profile.weekend;
  get('result-action').textContent = view === 'yours' ? 'Review my answers' : 'Find my match';
  get('result-action').onclick = () => startQuiz(view === 'yours');
  get('share-feedback').textContent = '';
  get('trait-list').innerHTML = traits.map(({ label, low, high }, i) => {
    const leaning = scores[i] > 0 ? high : low;
    return `<li class="ego-trait">
      <strong>${label}</strong><span class="visually-hidden"> tends toward ${leaning}</span>
      <div class="trait-track" style="--trait-position: ${(scores[i] + 9) / 18 * 100}%" aria-hidden="true"></div>
      <div class="trait-ends" aria-hidden="true"><span>${low}</span><span>${high}</span></div>
    </li>`;
  }).join('');
  openSection('result', 'result-title', focus);
}

function readLocation(focus = true) {
  const hash = location.hash;
  if (hash === '#example') return renderResult(exampleScores, 'example', focus);
  if (hash === '#result') {
    return validChoices(choices) ? renderResult(scoreChoices(choices), 'yours', focus) : showOverview(focus, true);
  }
  if (hash.startsWith('#r=')) {
    const scores = scoresFromCode(hash.slice(3));
    return scores ? renderResult(scores, 'shared', focus) : showOverview(focus, true);
  }
  showOverview(focus);
}

get('start').disabled = false;
get('start').addEventListener('click', () => startQuiz());
for (const id of ['back-to-overview', 'result-back']) {
  get(id).addEventListener('click', () => {
    setPageHash();
    showOverview();
  });
}
get('previous').addEventListener('click', () => {
  if (step > 0) {
    step--;
    showQuestion();
  }
});
get('answers').addEventListener('change', event => {
  choices[step] = Number(event.target.value);
  try { localStorage.setItem(draftKey, JSON.stringify(choices)); } catch { /* Keep the in-memory draft. */ }
  get('next').disabled = false;
});
get('question-form').addEventListener('submit', event => {
  event.preventDefault();
  if (choices[step] === null) return;
  if (step < questions.length - 1) {
    step++;
    showQuestion();
    return;
  }
  if (!validChoices(choices)) return;
  setPageHash('#result');
  renderResult(scoreChoices(choices), 'yours');
});
get('share').addEventListener('click', async () => {
  const url = new URL('/u/#' + shortCode(resultScores), location.origin).href;
  const feedback = get('share-feedback');
  try {
    await navigator.clipboard.writeText(url);
    feedback.textContent = 'Copied';
  } catch {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My dog alter ego', url });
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
