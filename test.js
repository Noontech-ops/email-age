import { SIGNALS, EXAMPLE_EMAILS, DECADES } from './decades.js';
import { analyze } from './analyzer.js';

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL: ${msg}`);
  }
}

// Test that example emails score their own decade
console.log('=== Example Email Classification ===');
for (const [decade, example] of Object.entries(EXAMPLE_EMAILS)) {
  const result = analyze(example.text);
  assert(result.winner === decade, `${decade} example should classify as ${decade}, got ${result.winner}`);
  console.log(`${decade}: classified as ${result.winner} (confidence ${result.confidence}%, year ${result.estimatedYear}, ${result.signalCount} signals)`);
}

// Test individual signals
console.log('\n=== Signal Detection ===');
const signalTests = [
  ['greeting_dear_sir', 'Dear Sir/Madam,\n\nI am writing to inform you...', true],
  ['greeting_hey', 'hey\n\ncan you send me that file', true],
  ['signoff_regards', 'Please let me know.\n\nBest regards,\nJohn', true],
  ['signoff_sincerely', 'Thank you.\n\nYours sincerely,\nDr. Smith', true],
  ['punct_all_caps', 'URGENT: Please READ this IMMEDIATELY before the DEADLINE', true],
  ['emoji_present', 'Sounds good! 🎉 Let me know', true],
  ['abbrev_casual', 'lmk if that works, ty', true],
  ['jargon_per_my_last', 'Per my last email, we need to finalize this.', true],
  ['jargon_please_advise', 'The report is ready. Please advise.', true],
  ['jargon_hope_well', 'Hope this finds you well! Quick update on the project.', true],
  ['sig_sent_from_phone', 'ok sounds good\n\nSent from my iPhone', true],
  ['sig_sent_from_blackberry', 'Will review tonight.\n\nSent from my BlackBerry', true],
  ['sig_legal_disclaimer', 'CONFIDENTIAL: This email is intended solely for the named recipient.', true],
  ['ai_drafted', 'This message was AI-drafted and human-approved.', true],
  ['fax_reference', 'Please fax the signed documents to (415) 555-0143', true],
  ['jargon_bump', 'Bumping this — any update?', true],
  ['abbrev_formal', 'FYI the deadline is EOD Friday, ASAP if possible.', true],
];

for (const [signalId, text, expected] of signalTests) {
  const signal = SIGNALS.find(s => s.id === signalId);
  if (!signal) {
    assert(false, `Signal ${signalId} not found`);
    continue;
  }
  const result = signal.test(text);
  assert(result === expected, `Signal ${signalId}: expected ${expected}, got ${result}`);
}

// Test empty input
console.log('\n=== Edge Cases ===');
assert(analyze('') === null, 'Empty string returns null');
assert(analyze('   ') === null, 'Whitespace returns null');

const shortResult = analyze('ok');
assert(shortResult !== null, 'Very short input still works');
assert(shortResult.confidence <= 50, 'Very short input has low confidence');

// Test that all decades are reachable
console.log('\n=== Decade Coverage ===');
const allDecades = Object.keys(DECADES);
for (const decade of allDecades) {
  const hasPositiveSignal = SIGNALS.some(s => s.weights[decade] >= 4);
  assert(hasPositiveSignal, `Decade ${decade} has at least one strong signal (weight >= 4)`);
}

// Test signal count
console.log(`\n=== Stats ===`);
console.log(`Total signals: ${SIGNALS.length}`);
assert(SIGNALS.length >= 40, `Should have 40+ signals, has ${SIGNALS.length}`);

const categories = [...new Set(SIGNALS.map(s => s.category))];
console.log(`Categories: ${categories.length} (${categories.join(', ')})`);
assert(categories.length >= 10, `Should have 10+ categories, has ${categories.length}`);

// Test time traveler detection
console.log('\n=== Time Traveler ===');
const timeTravelerEmail = `Dear Sir/Madam,

Pursuant to our agreement, I am writing to inform you of the following action items going forward.

FYI the deadline is EOD Friday lmk 🎉

Yours sincerely,
Robert

Sent from my iPhone`;
const ttResult = analyze(timeTravelerEmail);
assert(ttResult.timeTraveler !== null, 'Mixed-era email triggers time traveler');
console.log(`Time traveler: ${ttResult.timeTraveler ? ttResult.timeTraveler.description : 'not detected'}`);

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
