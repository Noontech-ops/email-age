import { DECADES, SIGNALS } from './decades.js';

function analyze(text) {
  if (!text || !text.trim()) return null;

  const matched = [];
  const missed = [];

  for (const signal of SIGNALS) {
    try {
      if (signal.test(text)) {
        matched.push(signal);
      } else {
        missed.push(signal);
      }
    } catch {
      missed.push(signal);
    }
  }

  const scores = {};
  for (const key of Object.keys(DECADES)) {
    scores[key] = 0;
  }

  for (const signal of matched) {
    for (const [decade, weight] of Object.entries(signal.weights)) {
      scores[decade] += weight;
    }
  }

  // Normalize scores to 0–100 range
  const minScore = Math.min(...Object.values(scores));
  const maxScore = Math.max(...Object.values(scores));
  const range = maxScore - minScore || 1;

  const normalized = {};
  for (const [decade, score] of Object.entries(scores)) {
    normalized[decade] = Math.round(((score - minScore) / range) * 100);
  }

  // Find the winning decade
  const winner = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  const winnerKey = winner[0];
  const winnerRaw = winner[1];

  // Calculate confidence: how far ahead is the winner?
  const sorted = Object.values(scores).sort((a, b) => b - a);
  const gap = sorted[0] - (sorted[1] || 0);
  const totalSpread = sorted[0] - sorted[sorted.length - 1] || 1;
  const confidence = Math.min(95, Math.max(25, Math.round((gap / totalSpread) * 80 + 20)));

  // Calculate the continuous year position (weighted average)
  let totalWeight = 0;
  let weightedYear = 0;
  for (const [decade, score] of Object.entries(scores)) {
    const positiveScore = Math.max(0, score);
    weightedYear += DECADES[decade].year * positiveScore;
    totalWeight += positiveScore;
  }
  const estimatedYear = totalWeight > 0 ? Math.round(weightedYear / totalWeight) : DECADES[winnerKey].year;

  // Detect time-traveler: signals from very different decades
  const timeTraveler = detectTimeTraveler(matched);

  // Generate description
  const desc = generateDescription(winnerKey, estimatedYear, confidence, matched, timeTraveler);

  // Group signals by category
  const signalsByCategory = {};
  for (const signal of matched) {
    if (!signalsByCategory[signal.category]) {
      signalsByCategory[signal.category] = [];
    }
    signalsByCategory[signal.category].push({
      ...signal,
      strongestDecade: Object.entries(signal.weights).sort((a, b) => b[1] - a[1])[0][0],
    });
  }

  return {
    winner: winnerKey,
    decade: DECADES[winnerKey],
    confidence,
    estimatedYear,
    scores: normalized,
    rawScores: scores,
    matched,
    signalsByCategory,
    timeTraveler,
    description: desc,
    signalCount: matched.length,
    totalSignals: SIGNALS.length,
  };
}

function detectTimeTraveler(matched) {
  if (matched.length < 3) return null;

  const decadeHits = {};
  for (const signal of matched) {
    const strongest = Object.entries(signal.weights).sort((a, b) => b[1] - a[1])[0];
    if (strongest[1] >= 3) {
      decadeHits[strongest[0]] = (decadeHits[strongest[0]] || 0) + 1;
    }
  }

  const hitDecades = Object.keys(decadeHits);
  if (hitDecades.length < 2) return null;

  const years = hitDecades.map(d => DECADES[d].year);
  const span = Math.max(...years) - Math.min(...years);

  if (span >= 20 && hitDecades.length >= 2) {
    const minDecade = hitDecades.reduce((a, b) => DECADES[a].year < DECADES[b].year ? a : b);
    const maxDecade = hitDecades.reduce((a, b) => DECADES[a].year > DECADES[b].year ? a : b);
    return {
      span,
      from: minDecade,
      to: maxDecade,
      description: `This email has strong signals from both the ${minDecade} and the ${maxDecade} — a ${span}-year spread. Someone is mixing eras.`,
    };
  }

  return null;
}

function generateDescription(winnerKey, year, confidence, matched, timeTraveler) {
  const decade = DECADES[winnerKey];

  if (timeTraveler && timeTraveler.span >= 30) {
    return `This email is a temporal anomaly. ${timeTraveler.description} It's like finding a fax number next to an emoji.`;
  }

  if (matched.length <= 2) {
    return `Not much to go on — this email is unusually neutral. But if pressed, it leans ${winnerKey}.`;
  }

  const templates = {
    '1990s': [
      `This email was written by someone who thinks "Reply All" is reckless behavior. Learned email in ${year} and never looked back.`,
      `The formality, the disclaimers, the structure — this email could have a wax seal on it. Classic ${decade.label}.`,
      `Whoever wrote this treats email like registered mail. The ${decade.label} called, they want their etiquette manual back.`,
    ],
    '2000s': [
      `Peak corporate email energy. This was composed on a BlackBerry at 11pm while "circling back" on "action items." Pure ${year}.`,
      `"Per my last email" and "please advise" in the same message is ${decade.label} DNA. Someone learned email in a cubicle farm.`,
      `This email was forged in the fires of a ${year} open-plan office. Reply-all was their weapon of choice.`,
    ],
    '2010s': [
      `"Hope this finds you well" — the ${decade.label} autopilot opener. Friendly, organized, and exactly one "Thanks!" away from being done. Email circa ${year}.`,
      `Gmail-era polish. Casual enough to be human, structured enough to be professional. This email peaked in ${year}.`,
      `The bullet points, the "quick call" offer, the first-name basis — textbook ${decade.label} email culture.`,
    ],
    '2020s': [
      `This email treats formality like an unnecessary dependency. No greeting, no sign-off, just vibes. Pure ${year}.`,
      `"lmk" is doing a lot of heavy lifting here. This email was clearly written by someone who thinks Slack is too formal. ${decade.label} energy.`,
      `Why use ten words when three will do? This email is ${year} in its purest form — fast, stripped-down, and vaguely urgent.`,
    ],
    '2030s': [
      `This email might not have been written by a human. The AI indicators, the efficiency, the clinical precision — welcome to ${year}.`,
      `AI-drafted, human-skimmed, possibly never read. This is ${decade.label} email: the medium is barely alive, and the machines are driving.`,
      `If this was written by a person, they've fully internalized robot efficiency. ${decade.label} called — they already optimized this interaction.`,
    ],
  };

  const options = templates[winnerKey] || templates['2010s'];
  const idx = matched.length % options.length;
  return options[idx];
}

const CATEGORY_LABELS = {
  greeting: 'Greetings',
  signoff: 'Sign-offs',
  punctuation: 'Punctuation',
  emoji: 'Emoji & Emoticons',
  abbreviations: 'Abbreviations',
  jargon: 'Corporate Jargon',
  structure: 'Structure',
  signature: 'Signatures',
  reply: 'Reply Style',
  formality: 'Formality',
  links: 'Links & Attachments',
  ai: 'AI Indicators',
  meta: 'Meta / References',
};

export { analyze, CATEGORY_LABELS };
