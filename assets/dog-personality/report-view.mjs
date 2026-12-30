import { profiles } from './quiz-data.mjs';
import { situations } from './report-data.mjs';

const byId = id => document.getElementById(id);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function resultTraitRow(trait) {
  const article = element('article', '', 'trait-row');
  article.style.setProperty('--trait-color', trait.color);
  const top = element('div', '', 'trait-result-top');
  top.append(element('h3', trait.label), element('span', trait.count + ' / 3 scenes'));
  const meaning = trait.level === null ? 'Needs another observation or two' : trait.levels[trait.level];
  const meter = element('div', '', 'trait-meter');
  meter.setAttribute('aria-hidden', 'true');
  if (trait.mean !== null) {
    const marker = element('span');
    marker.style.setProperty('--position', (trait.mean / 3 * 100) + '%');
    meter.append(marker);
  } else {
    meter.classList.add('unobserved');
  }
  article.append(top, element('p', meaning), meter);
  return article;
}

function drawMap(scores) {
  const canvas = byId('behavior-map');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, canvas.width / 2, canvas.height / 2);
  const origin = [180, 125];
  const axes = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const radius = 96;
  const point = (index, fraction) => origin.map((coordinate, axis) => coordinate + axes[index][axis] * radius * fraction);
  const drawLine = (points, stroke, width, fill) => {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  for (const fraction of [1 / 3, 2 / 3, 1]) {
    const ring = axes.map((_, index) => point(index, fraction));
    drawLine([...ring, ring[0]], '#d5e6cb42', 1);
  }
  axes.forEach((_, index) => drawLine([origin, point(index, 1)], '#d5e6cb42', 1));
  const points = scores.map((score, index) => score.mean === null ? null : point(index, score.mean / 3));
  if (points.every(Boolean)) {
    drawLine(points, '#e6f6a8', 2, '#d9f18c4a');
  } else {
    for (const [index, current] of points.entries()) {
      const next = points[(index + 1) % points.length];
      if (current && next) drawLine([current, next], '#e6f6a8', 2);
    }
  }

  ctx.font = '600 14px system-ui';
  ctx.textAlign = 'center';
  const positions = [[180, 17], [305, 113], [180, 240], [52, 113]];
  scores.forEach((score, index) => {
    const marker = points[index];
    const [x, y] = positions[index];
    ctx.fillStyle = score.mean === null ? '#b0c4af' : '#f2f6ec';
    ctx.fillText(score.label, x, y);
    if (marker) {
      ctx.beginPath();
      ctx.arc(...marker, 5.5, 0, 2 * Math.PI);
      ctx.fillStyle = score.color;
      ctx.fill();
      ctx.strokeStyle = '#1b352c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillText('—', x, y + 15);
    }
  });
}

function patternCard(pattern) {
  const article = element('article', '', 'pattern-card');
  article.append(element('h3', pattern.title));
  const pair = element('div', '', 'pattern-pair');
  pattern.labels.forEach((label, index) => {
    const moreOften = index === (pattern.direction > 0 ? 0 : 1);
    const observation = element('div', '', 'pattern-observation');
    observation.append(element('span', label), element('strong', moreOften ? 'More often' : 'Less often'));
    observation.classList.toggle('more-often', moreOften);
    pair.append(observation);
  });
  article.append(pair, element('p', pattern.explanation));
  return article;
}

function renderSituations(guide) {
  const picker = byId('situation-picker');
  const buttons = situations.map(situation => {
    const button = element('button', situation.label, 'situation-option');
    button.type = 'button';
    button.dataset.situation = situation.id;
    button.setAttribute('aria-controls', 'situation-detail');
    button.addEventListener('click', () => pick(situation.id));
    return button;
  });
  function pick(id) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.situation === id));
    const content = guide[id];
    byId('situation-title').textContent = content.title;
    byId('situation-try').textContent = content.try;
    byId('situation-watch').textContent = content.watch;
  }
  picker.replaceChildren(...buttons);
  pick('home');
}

function renderPractice(practice) {
  byId('practice-heading').textContent = practice.title;
  byId('practice-setup').textContent = practice.setup;
  byId('practice-why').textContent = practice.why;
  byId('practice-measure').textContent = practice.measure;
  byId('practice-steps').replaceChildren(...practice.steps.map(([days, title, details]) => {
    const step = element('li', '', 'practice-step');
    step.append(element('span', days), element('h3', title), element('p', details));
    return step;
  }));
}

export function renderAnalysis(report) {
  const { scores, patterns, profile, guide, practice, coverage, known } = report;
  const hasPattern = patterns.length > 0;
  const lead = patterns[0];
  byId('lead-label').textContent = hasPattern ? 'What stands out' : 'Where to start';
  byId('lead-title').textContent = lead?.title ?? practice.title;
  byId('lead-text').textContent = lead?.takeaway ?? profiles[profile].next;
  const coverageNote = `${coverage} of 12 situations observed.`;
  byId('coverage-note').textContent = known < scores.length ? `${coverageNote} Each trait needs two observations.` : coverageNote;
  byId('map-note').textContent = known ? 'Farther out means more often.' : 'The map will fill in as you add observations.';
  byId('trait-results').replaceChildren(...scores.map(resultTraitRow));
  drawMap(scores);
  byId('pattern-note').textContent = hasPattern ? 'These comparisons show where you noticed a clear difference across two everyday situations.' :
    'Your answers do not show a clear contrast in the situations we can compare. Use the practice plan to observe one behavior in a repeatable setting.';
  byId('patterns').replaceChildren(...patterns.map(patternCard));
  renderSituations(guide);
  renderPractice(practice);
  byId('practice-reward').textContent = report.startingPoint;
}
