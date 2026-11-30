# Email Age

Paste an email. Find out what decade it reads like.

Analyzes 50+ style signals — greetings, sign-offs, punctuation habits, corporate jargon, emoji use, abbreviation density, and more — to classify your email against five decade profiles from the 1990s to the 2030s.

## How it works

The analyzer scans for signals across 13 categories:

- **Greetings** — "Dear Sir/Madam" vs "hey" vs nothing at all
- **Sign-offs** — "Yours sincerely" vs "Cheers" vs just… ending
- **Corporate jargon** — "per my last email", "please advise", "circle back"
- **Punctuation** — semicolons, ALL CAPS, ellipsis overuse, exclamation marks!!!
- **Emoji** — none, text emoticons :), or full unicode 🎉
- **Abbreviations** — FYI/ASAP (formal) vs lmk/ty (casual)
- **Structure** — long paragraphs vs one-liners vs bullet points
- **Signatures** — fax numbers, legal disclaimers, "Sent from my iPhone"
- **AI indicators** — "AI-drafted", TL;DR sections, voice memo references

Each signal pulls toward one or more decades with weighted scores. The result is a year estimate, confidence level, visual timeline, and breakdown of every signal detected.

## Features

- 50 signals across 13 categories
- 5 decade profiles (1990s–2030s)
- Visual timeline with continuous year estimate
- "Time Traveler" badge for emails mixing eras
- 4 pre-loaded example emails
- Dark mode first, light mode support
- Fully client-side — no data leaves your browser

## Run locally

Open `index.html` in a browser (via a local server for ES module support):

```bash
npx serve .
```

## Run tests

```bash
node test.js
```

## Live

[Try it here](https://noontech-ops.github.io/email-age/)

## License

MIT
