import { profiles, questions, sampleAnswers, scale } from './quiz-data.mjs';
import { buildReport, parseReportHash, readSharedReport } from './report-data.mjs';
import { renderAnalysis } from './report-view.mjs';
import { cleanName } from './share-format.mjs';

const storageKey = 'dog-personality-test-v1';
const validAnswers = new Set(scale.map(option => option.value));
const byId = id => document.getElementById(id);
const screens = ['landing', 'quiz', 'result'].map(byId);
const nameInput = byId('dog-name');
const quizForm = byId('quiz-form');
const quizPath = '/dog-personality-test/';
const shortPath = /^\/s\/[A-Za-z0-9_-]{8}$/;

function freshState() {
  return { answers: Array(questions.length).fill(null), cursor: 0, name: '', started: false, complete: false };
}

function readState() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (!stored || !Array.isArray(stored.answers)) return freshState();
    const answers = questions.map((_, index) => validAnswers.has(stored.answers[index]) ? stored.answers[index] : null);
    return {
      answers,
      cursor: Math.max(0, Math.min(Number.isInteger(stored.cursor) ? stored.cursor : 0, questions.length - 1)),
      name: cleanName(stored.name),
      started: Boolean(stored.started),
      complete: Boolean(stored.complete) && answers.every(answer => answer !== null),
    };
  } catch {
    return freshState();
  }
}

let state = readState();
let activeResult = null;
let pendingLink = null;

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Browsing modes that restrict local storage can still run the quiz in memory.
  }
}

function showScreen(id, heading, scroll = true) {
  for (const screen of screens) screen.hidden = screen.id !== id;
  if (scroll) window.scrollTo({ top: 0, behavior: 'auto' });
  if (heading) byId(heading).focus({ preventScroll: true });
}

function leaveSharedPage() {
  if (location.pathname.startsWith('/s/') || location.hash.startsWith('#result=')) {
    history.replaceState(null, '', quizPath);
  }
}

function showLanding(scroll = true, clearSharedLink = true) {
  if (clearSharedLink) leaveSharedPage();
  activeResult = null;
  closeShareLink();
  byId('landing-feedback').textContent = '';
  const label = state.complete ? 'View my result' : 'Start the test';
  byId('start-button').textContent = label;
  showScreen('landing', scroll ? 'landing-title' : undefined, scroll);
}

function begin() {
  leaveSharedPage();
  state.started = true;
  persist();
  showQuestion();
}

function makeAnswer(option, current) {
  const label = document.createElement('label');
  label.className = 'answer';
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'answer';
  input.value = String(option.value);
  input.checked = option.value === current;
  const text = document.createElement('span');
  text.textContent = option.label;
  label.append(input, text);
  return label;
}

function showQuestion() {
  const question = questions[state.cursor];
  const current = state.answers[state.cursor];
  byId('question-title').textContent = question.text;
  byId('progress-text').textContent = `Question ${state.cursor + 1} of ${questions.length}`;
  byId('quiz-progress').value = state.cursor + (current !== null ? 1 : 0);
  byId('answers').replaceChildren(...scale.map(option => makeAnswer(option, current)));
  byId('previous-button').hidden = state.cursor === 0;
  byId('next-button').textContent = state.cursor === questions.length - 1 ? 'See my result' : 'Continue';
  byId('next-button').disabled = current === null;
  showScreen('quiz', 'question-title');
}

function resultCardLabels(scores) {
  return scores.filter(trait => trait.mean !== null)
    .sort((a, b) => b.mean - a.mean)
    .slice(0, 2)
    .map(trait => trait.levels[trait.level]);
}

function showProfileName(name) {
  const profileName = byId('profile-name');
  profileName.textContent = name;
  profileName.hidden = !name;
}

function showResult(mode = 'own', shared = null, sharePath = '') {
  if (mode !== 'shared') leaveSharedPage();
  const example = mode === 'example';
  const own = mode === 'own';
  const report = shared?.report ?? buildReport(example ? sampleAnswers : state.answers);
  const name = shared?.name ?? (example ? 'Miso' : state.name);
  const profile = profiles[report.profile];
  activeResult = { mode, report, name, sharePath };

  byId('result-title').textContent = profile.title;
  byId('result-status').textContent = example ? 'Example result' : mode === 'shared' ? 'Shared result' : `${report.coverage} of 12 situations observed`;
  byId('report-kicker').textContent = name ? `${name}’s behavior report` : own ? 'Your dog’s behavior report' : 'Dog behavior report';
  byId('result-description').textContent = profile.description;
  renderAnalysis(report);

  byId('profile-card').style.setProperty('--card', profile.tint);
  byId('profile-caption').textContent = example ? 'EXAMPLE PROFILE' : 'DOG PERSONALITY PROFILE';
  byId('share-heading').textContent = profile.title;
  showProfileName(name);
  byId('profile-tags').replaceChildren(...resultCardLabels(report.scores).map(label => {
    const tag = document.createElement('span');
    tag.className = 'profile-tag';
    tag.textContent = label;
    return tag;
  }));

  byId('personalize').hidden = !own;
  byId('review-button').hidden = !own;
  byId('retake-button').hidden = !own;
  byId('sample-start').hidden = own;
  nameInput.value = state.name;
  byId('include-name').checked = false;
  byId('include-name').disabled = !state.name;
  byId('share-feedback').textContent = '';
  closeShareLink();
  showScreen('result', 'result-title');
}

function closeShareLink() {
  pendingLink?.abort();
  pendingLink = null;
  byId('share-link-toggle').setAttribute('aria-expanded', 'false');
  byId('result-link-panel').hidden = true;
  byId('result-link-row').hidden = true;
  byId('share-button').hidden = true;
  byId('share-url').value = '';
  byId('link-feedback').textContent = '';
}

async function getResultLink(result, signal) {
  const { mode, report, name, sharePath } = result;
  if (sharePath) return new URL(sharePath, location.origin).href;
  const includeName = mode !== 'own' || byId('include-name').checked;
  const response = await fetch('/api/personality-share', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify([report.observations, report.gaps, includeName ? name : '']),
    signal,
  });
  if (!response.ok) throw new Error('Short link unavailable');
  const { path } = await response.json();
  if (typeof path !== 'string' || !shortPath.test(path)) throw new Error('Invalid short link');
  return new URL(path, location.origin).href;
}

async function toggleShareLink() {
  if (!activeResult) return;
  const panel = byId('result-link-panel');
  if (!panel.hidden) {
    closeShareLink();
    return;
  }

  const request = new AbortController();
  pendingLink = request;
  const feedback = byId('link-feedback');
  byId('share-link-toggle').setAttribute('aria-expanded', 'true');
  panel.hidden = false;
  feedback.textContent = 'Getting your short link…';

  try {
    const url = await getResultLink(activeResult, request.signal);
    if (pendingLink !== request) return;
    byId('share-url').value = url;
    byId('result-link-row').hidden = false;
    byId('share-button').hidden = typeof navigator.share !== 'function';
    feedback.textContent = '';
  } catch {
    if (pendingLink === request) {
      feedback.textContent = 'The short link could not be created. Close this panel and try again.';
    }
  } finally {
    if (pendingLink === request) pendingLink = null;
  }
}

async function shareResultLink(useSystemShare = false) {
  const field = byId('share-url');
  const url = field.value;
  if (!url) return;
  const feedback = byId('link-feedback');
  try {
    if (useSystemShare) {
      await navigator.share({ url, title: 'Dog behavior report' });
    } else {
      await navigator.clipboard.writeText(url);
      if (field.value === url) feedback.textContent = 'Short link copied.';
    }
  } catch (error) {
    if ((useSystemShare && error.name === 'AbortError') || field.value !== url) return;
    field.focus();
    field.select();
    feedback.textContent = 'Copy the selected link to share this result.';
  }
}

function canvasLabel(ctx, label, x, y, maxWidth, perLine, style) {
  let size = perLine;
  ctx.font = style(size);
  while (ctx.measureText(label).width > maxWidth && size > 22) {
    size -= 2;
    ctx.font = style(size);
  }
  ctx.fillText(label, x, y, maxWidth);
}

async function renderDownloadCard({ report, name }) {
  const { scores, profile: profileId } = report;
  const profile = profiles[profileId];
  const board = document.createElement('canvas');
  board.width = 1080;
  board.height = 1350;
  const ctx = board.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable.');

  ctx.fillStyle = '#f6f7ee';
  ctx.fillRect(0, 0, board.width, board.height);
  ctx.fillStyle = profile.tint;
  ctx.beginPath();
  ctx.roundRect(45, 45, 990, 1260, 49);
  ctx.fill();
  ctx.strokeStyle = '#385a4355';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#3a5742';
  ctx.textAlign = 'center';
  ctx.font = '700 29px system-ui, sans-serif';
  ctx.fillText('DOG PERSONALITY PROFILE', 540, 137);

  const dog = document.querySelector('#profile-card img');
  try {
    await dog.decode();
    ctx.strokeStyle = '#45694655';
    ctx.beginPath();
    ctx.arc(540, 475, 280, 0, Math.PI * 2);
    ctx.stroke();
    ctx.drawImage(dog, 215, 153, 650, 650);
  } catch {
    // The result remains readable when the illustration cannot load.
  }
  ctx.fillStyle = '#202d23';
  canvasLabel(ctx, profile.title, 540, 866, 900, 84, size => `500 ${size}px Georgia, serif`);
  if (name) {
    ctx.fillStyle = '#425a4b';
    canvasLabel(ctx, name, 540, 932, 880, 44, size => `650 ${size}px system-ui, sans-serif`);
  }
  const labels = resultCardLabels(scores);
  labels.forEach((label, index) => {
    const y = 988 + 82 * index;
    ctx.font = '600 35px system-ui, sans-serif';
    const width = Math.min(880, ctx.measureText(label).width + 65);
    ctx.fillStyle = '#ffffff80';
    ctx.beginPath();
    ctx.roundRect(540 - width / 2, y, width, 60, 30);
    ctx.fill();
    ctx.fillStyle = '#243d2d';
    ctx.fillText(label, 540, y + 41, width - 20);
  });
  ctx.fillStyle = '#385843';
  ctx.font = '650 28px system-ui, sans-serif';
  ctx.fillText('Dog Personality Test', 540, 1235);

  return await new Promise((resolve, reject) => board.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error('Image export failed.'));
  }, 'image/png'));
}

async function saveResult() {
  const result = activeResult;
  if (!result) return;
  const feedback = byId('share-feedback');
  const control = byId('download-button');
  control.disabled = true;
  feedback.textContent = 'Making your card…';
  try {
    const blob = await renderDownloadCard(result);
    const prefix = result.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = prefix ? `${prefix}-dog-personality.png` : 'dog-personality.png';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    feedback.textContent = 'Card downloaded.';
  } catch {
    feedback.textContent = 'The card could not be created. Please try again.';
  } finally {
    control.disabled = false;
  }
}

byId('start-button').addEventListener('click', () => state.complete ? showResult() : begin());
byId('see-example').addEventListener('click', () => showResult('example'));
byId('pause-button').addEventListener('click', () => showLanding());
byId('result-home').addEventListener('click', () => showLanding());
byId('sample-start').addEventListener('click', () => {
  showLanding(false);
  if (state.complete) showResult();
  else begin();
});
for (const link of document.querySelectorAll('[data-landing-link]')) {
  link.addEventListener('click', () => {
    showLanding(false);
    if (link.hash === '#research') byId('research').open = true;
  });
}

quizForm.addEventListener('change', event => {
  if (event.target.name !== 'answer') return;
  const answer = Number(event.target.value);
  if (!validAnswers.has(answer)) return;
  state.answers[state.cursor] = answer;
  byId('quiz-progress').value = state.cursor + 1;
  byId('next-button').disabled = false;
  persist();
});

quizForm.addEventListener('submit', event => {
  event.preventDefault();
  if (state.answers[state.cursor] === null) return;
  if (state.cursor < questions.length - 1) {
    state.cursor += 1;
    persist();
    showQuestion();
    return;
  }
  const firstMissing = state.answers.indexOf(null);
  if (firstMissing >= 0) {
    state.cursor = firstMissing;
    persist();
    showQuestion();
    return;
  }
  state.complete = true;
  persist();
  showResult();
});

byId('previous-button').addEventListener('click', () => {
  if (state.cursor <= 0) return;
  state.cursor -= 1;
  persist();
  showQuestion();
});
byId('review-button').addEventListener('click', () => {
  state.complete = false;
  state.cursor = 0;
  begin();
});
byId('retake-button').addEventListener('click', () => {
  const name = state.name;
  state = { ...freshState(), name };
  begin();
});
nameInput.addEventListener('input', () => {
  state.name = cleanName(nameInput.value);
  activeResult.name = state.name;
  showProfileName(state.name);
  const includeName = byId('include-name');
  includeName.disabled = !state.name;
  if (!state.name) includeName.checked = false;
  closeShareLink();
  persist();
});
byId('include-name').addEventListener('change', closeShareLink);
byId('download-button').addEventListener('click', saveResult);
byId('share-link-toggle').addEventListener('click', toggleShareLink);
byId('copy-link').addEventListener('click', () => shareResultLink());
byId('share-button').addEventListener('click', () => shareResultLink(true));
byId('jump-plan').addEventListener('click', () => {
  byId('practice-heading').focus({ preventScroll: true });
  byId('practice-section').scrollIntoView({ block: 'start' });
});

function openSharedResult() {
  if (location.pathname.startsWith('/s/')) {
    const data = byId('shared-result');
    const shared = data && readSharedReport(JSON.parse(data.textContent));
    if (shared) showResult('shared', shared, location.pathname);
    else showInvalidLink();
    return true;
  }
  if (!location.hash.startsWith('#result=')) return false;
  const shared = parseReportHash(location.hash);
  if (shared) showResult('shared', shared);
  else showInvalidLink();
  return true;
}

function showInvalidLink() {
  showLanding(false, false);
  byId('landing-feedback').textContent = 'This result link could not be opened. Check that the whole link was copied.';
}

function followEntryLink() {
  const entry = location.hash;
  if (entry !== '#start' && entry !== '#example') return false;
  history.replaceState(null, '', quizPath);
  if (entry === '#example') showResult('example');
  else showLanding(false);
  return true;
}

window.addEventListener('hashchange', event => {
  if (!openSharedResult() && !followEntryLink() && new URL(event.oldURL).hash.startsWith('#result=')) showLanding();
});
if (location.hash === '#research') byId('research').open = true;
if (!openSharedResult() && !followEntryLink()) showLanding(false);
