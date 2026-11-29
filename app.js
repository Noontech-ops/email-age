import { DECADES, EXAMPLE_EMAILS } from './decades.js';
import { analyze, CATEGORY_LABELS } from './analyzer.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

let currentResult = null;

function init() {
  const textarea = $('#email-input');
  const analyzeBtn = $('#analyze-btn');
  const clearBtn = $('#clear-btn');

  analyzeBtn.addEventListener('click', () => runAnalysis());
  clearBtn.addEventListener('click', () => clearAll());

  textarea.addEventListener('input', () => {
    analyzeBtn.disabled = !textarea.value.trim();
  });

  textarea.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (textarea.value.trim()) runAnalysis();
    }
  });

  renderExampleButtons();
}

function renderExampleButtons() {
  const container = $('#examples');
  for (const [key, example] of Object.entries(EXAMPLE_EMAILS)) {
    const btn = document.createElement('button');
    btn.className = 'btn-example';
    btn.textContent = example.label;
    btn.dataset.decade = key;
    btn.addEventListener('click', () => loadExample(key, btn));
    container.appendChild(btn);
  }
}

function loadExample(key, btn) {
  $$('.btn-example').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const textarea = $('#email-input');
  textarea.value = EXAMPLE_EMAILS[key].text;
  $('#analyze-btn').disabled = false;
  runAnalysis();
}

function clearAll() {
  $('#email-input').value = '';
  $('#analyze-btn').disabled = true;
  $('.results').classList.remove('visible');
  $$('.btn-example').forEach(b => b.classList.remove('active'));
  currentResult = null;
}

function runAnalysis() {
  const text = $('#email-input').value;
  const result = analyze(text);
  if (!result) return;

  currentResult = result;
  renderResults(result);
}

function renderResults(r) {
  const container = $('.results');
  container.classList.add('visible');

  // Verdict
  $('.verdict-year').textContent = r.estimatedYear;
  $('.verdict-year').style.color = r.decade.color;
  $('.verdict-decade').textContent = `${r.decade.tagline}`;
  $('.verdict-confidence').textContent = `${r.confidence}% confidence · ${r.signalCount} signals detected`;
  $('.verdict-description').textContent = r.description;

  // Time traveler
  const ttEl = $('.time-traveler');
  if (r.timeTraveler) {
    ttEl.classList.add('visible');
    ttEl.innerHTML = `<span class="time-traveler-badge">⚡ Time Traveler</span> — ${r.timeTraveler.description}`;
  } else {
    ttEl.classList.remove('visible');
  }

  // Timeline
  renderTimeline(r);

  // Scores
  renderScores(r);

  // Signals
  renderSignals(r);

  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderTimeline(r) {
  const bar = $('.timeline-bar');
  const markerEl = $('.timeline-marker');
  bar.innerHTML = '';

  const decadeKeys = Object.keys(DECADES);
  for (const key of decadeKeys) {
    const seg = document.createElement('div');
    seg.className = 'timeline-segment';
    seg.style.flex = r.scores[key] || 1;
    seg.style.background = DECADES[key].color;
    seg.style.opacity = key === r.winner ? 1 : 0.35;
    bar.appendChild(seg);
  }

  // Position marker based on estimated year
  const minYear = 1990;
  const maxYear = 2040;
  const pct = ((r.estimatedYear - minYear) / (maxYear - minYear)) * 100;
  markerEl.style.left = `${Math.max(2, Math.min(98, pct))}%`;
  markerEl.dataset.year = r.estimatedYear;
}

function renderScores(r) {
  const container = $('#score-bars');
  container.innerHTML = '';

  const decadeKeys = Object.keys(DECADES);
  for (const key of decadeKeys) {
    const isWinner = key === r.winner;
    const row = document.createElement('div');
    row.className = `score-row${isWinner ? ' winner' : ''}`;

    row.innerHTML = `
      <span class="score-label">${DECADES[key].label}</span>
      <div class="score-bar-bg">
        <div class="score-bar-fill" style="width: 0%; background: ${DECADES[key].color}; opacity: ${isWinner ? 1 : 0.5}"></div>
      </div>
      <span class="score-value">${r.scores[key]}%</span>
    `;

    container.appendChild(row);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        row.querySelector('.score-bar-fill').style.width = `${r.scores[key]}%`;
      });
    });
  }
}

function renderSignals(r) {
  const container = $('#signal-list');
  container.innerHTML = '';

  $('.signals-count').textContent = `${r.signalCount} of ${r.totalSignals}`;

  const categories = Object.entries(r.signalsByCategory);
  categories.sort((a, b) => b[1].length - a[1].length);

  for (const [catKey, signals] of categories) {
    const catDiv = document.createElement('div');
    catDiv.className = 'signal-category';

    const label = document.createElement('div');
    label.className = 'signal-category-label';
    label.textContent = CATEGORY_LABELS[catKey] || catKey;
    catDiv.appendChild(label);

    for (const signal of signals) {
      const card = document.createElement('div');
      card.className = 'signal-card';

      const decade = signal.strongestDecade;
      const color = DECADES[decade]?.color || '#888';

      card.innerHTML = `
        <div class="signal-dot" style="background: ${color}"></div>
        <div class="signal-info">
          <div class="signal-name">${signal.name}</div>
          <div class="signal-desc">${signal.description}</div>
        </div>
        <div class="signal-decade" style="color: ${color}">${decade}</div>
      `;

      catDiv.appendChild(card);
    }

    container.appendChild(catDiv);
  }
}

document.addEventListener('DOMContentLoaded', init);
