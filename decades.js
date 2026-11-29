const DECADES = {
  '1990s': {
    label: '1990s',
    year: 1995,
    color: '#7c3aed',
    tagline: 'The Dawn of Email',
    description: 'When email was formal mail that happened to be electronic',
    personality: 'You learned email from a corporate IT department in {year}. Every email is a legal document to you.',
  },
  '2000s': {
    label: '2000s',
    year: 2005,
    color: '#2563eb',
    tagline: 'Peak Corporate Email',
    description: 'Reply-all wars, BlackBerry thumb, and "per my last email"',
    personality: 'You were forged in the fires of a 2005 open-plan office. Your BlackBerry was an extension of your hand.',
  },
  '2010s': {
    label: '2010s',
    year: 2015,
    color: '#0891b2',
    tagline: 'The Gmail Era',
    description: 'Casual but polished — "Hope this finds you well" on autopilot',
    personality: 'You grew up on Gmail and learned email etiquette from "just following up" threads.',
  },
  '2020s': {
    label: '2020s',
    year: 2025,
    color: '#059669',
    tagline: 'Slack Killed the Email Star',
    description: 'One-liners, no greeting, no sign-off — email as texting',
    personality: 'You treat email like a slower Slack. Greetings are wasted bandwidth. "lmk" is a complete sentence.',
  },
  '2030s': {
    label: '2030s',
    year: 2035,
    color: '#d97706',
    tagline: 'Post-Human Email',
    description: 'AI-drafted, human-approved — if a human is involved at all',
    personality: 'Your AI wrote this email. You maybe skimmed it. The future is efficient and slightly unsettling.',
  },
};

const SIGNALS = [
  // ── Greetings ──
  {
    id: 'greeting_dear_sir',
    name: 'Formal salutation',
    description: '"Dear Sir/Madam", "To Whom It May Concern"',
    category: 'greeting',
    test: text => /\b(dear\s+(sir|madam|sir\/madam|sir\s+or\s+madam)|to\s+whom\s+it\s+may\s+concern|respected\s+(sir|madam))/i.test(text),
    weights: { '1990s': 5, '2000s': 2, '2010s': -1, '2020s': -3, '2030s': -4 },
  },
  {
    id: 'greeting_dear_name',
    name: 'Dear [Name]',
    description: 'Formal but personal: "Dear John"',
    category: 'greeting',
    test: text => /^dear\s+[A-Z][a-z]+/im.test(text),
    weights: { '1990s': 3, '2000s': 3, '2010s': 0, '2020s': -2, '2030s': -3 },
  },
  {
    id: 'greeting_hi_name',
    name: 'Hi [Name]',
    description: 'Friendly: "Hi Sarah", "Hello Team"',
    category: 'greeting',
    test: text => /^(hi|hello)\s+[A-Z][a-z]+/im.test(text),
    weights: { '1990s': -2, '2000s': 1, '2010s': 4, '2020s': 1, '2030s': 0 },
  },
  {
    id: 'greeting_hey',
    name: 'Hey / Yo',
    description: 'Ultra-casual: "Hey", "Yo", "Sup"',
    category: 'greeting',
    test: text => /^(hey|yo|sup|heya|hiya)\b/im.test(text),
    weights: { '1990s': -3, '2000s': -1, '2010s': 1, '2020s': 4, '2030s': 3 },
  },
  {
    id: 'greeting_none',
    name: 'No greeting',
    description: 'Jumps straight into the message',
    category: 'greeting',
    test: text => {
      const first = text.trim().split('\n')[0].trim().toLowerCase();
      return first.length > 30 && !/^(dear|hi|hello|hey|good\s+(morning|afternoon|evening)|greetings|to\s+whom)/i.test(first);
    },
    weights: { '1990s': 2, '2000s': -1, '2010s': -1, '2020s': 3, '2030s': 4 },
  },
  {
    id: 'greeting_good_time',
    name: 'Good morning/afternoon',
    description: 'Time-of-day greeting',
    category: 'greeting',
    test: text => /^good\s+(morning|afternoon|evening|day)/im.test(text),
    weights: { '1990s': 2, '2000s': 3, '2010s': 1, '2020s': -1, '2030s': -2 },
  },

  // ── Sign-offs ──
  {
    id: 'signoff_regards',
    name: 'Best regards / Kind regards',
    description: 'The corporate classic',
    category: 'signoff',
    test: text => /\b(best|kind|warm)\s+regards/i.test(text),
    weights: { '1990s': 2, '2000s': 5, '2010s': 1, '2020s': -2, '2030s': -3 },
  },
  {
    id: 'signoff_sincerely',
    name: 'Sincerely / Yours truly',
    description: 'Letter-era formality',
    category: 'signoff',
    test: text => /\b(sincerely|yours\s+(truly|faithfully)|respectfully)/i.test(text),
    weights: { '1990s': 5, '2000s': 2, '2010s': -1, '2020s': -3, '2030s': -4 },
  },
  {
    id: 'signoff_thanks',
    name: 'Thanks! / Thank you!',
    description: 'Casual gratitude as sign-off',
    category: 'signoff',
    test: text => /\b(thanks!?|thank\s+you!?|thx|ty)\s*$/im.test(text),
    weights: { '1990s': -1, '2000s': 1, '2010s': 4, '2020s': 2, '2030s': 0 },
  },
  {
    id: 'signoff_cheers',
    name: 'Cheers / Best',
    description: 'Breezy one-word closer',
    category: 'signoff',
    test: text => /\b(cheers|best|all\s+the\s+best)\s*[,!]?\s*$/im.test(text),
    weights: { '1990s': -2, '2000s': 0, '2010s': 4, '2020s': 2, '2030s': 0 },
  },
  {
    id: 'signoff_none',
    name: 'No sign-off',
    description: 'Email just… ends',
    category: 'signoff',
    test: text => {
      const lines = text.trim().split('\n').filter(l => l.trim());
      if (lines.length < 2) return false;
      const last = lines[lines.length - 1].trim().toLowerCase();
      return last.length > 15 && !/\b(regards|sincerely|thanks|cheers|best|yours|respectfully|take\s+care)/i.test(last);
    },
    weights: { '1990s': -1, '2000s': -2, '2010s': 0, '2020s': 4, '2030s': 5 },
  },

  // ── Punctuation patterns ──
  {
    id: 'punct_exclaim_excess',
    name: 'Excessive exclamation marks',
    description: 'More than 3 exclamation marks total',
    category: 'punctuation',
    test: text => (text.match(/!/g) || []).length > 3,
    weights: { '1990s': 1, '2000s': 4, '2010s': 1, '2020s': -1, '2030s': -2 },
  },
  {
    id: 'punct_ellipsis',
    name: 'Ellipsis overuse',
    description: 'Multiple "..." in the email',
    category: 'punctuation',
    test: text => (text.match(/\.{3,}/g) || []).length >= 2,
    weights: { '1990s': 3, '2000s': 2, '2010s': 0, '2020s': -1, '2030s': -1 },
  },
  {
    id: 'punct_semicolon',
    name: 'Semicolons',
    description: 'Using semicolons in email (literary)',
    category: 'punctuation',
    test: text => /;/.test(text) && (text.match(/;/g) || []).length >= 2,
    weights: { '1990s': 4, '2000s': 2, '2010s': -1, '2020s': -3, '2030s': -3 },
  },
  {
    id: 'punct_all_caps',
    name: 'ALL CAPS sections',
    description: 'Words or phrases in ALL CAPS (not acronyms)',
    category: 'punctuation',
    test: text => {
      const capsWords = text.match(/\b[A-Z]{4,}\b/g) || [];
      const acronyms = /^(FYI|ASAP|TBD|CEO|CTO|CFO|COO|HR|IT|VP|USA|UK|EU|FAQ|PDF|URL|API|HTML|CSS|SMS|ATM|PIN|ID|AM|PM|RE|FW|CC|BCC|PS|ETA|EOD|WFH|OOO|IMO|BTW|TBH|RSVP|DOB|SSN|LLC|INC|LTD|PTO)$/;
      return capsWords.filter(w => !acronyms.test(w)).length >= 2;
    },
    weights: { '1990s': 5, '2000s': 1, '2010s': -2, '2020s': -2, '2030s': -1 },
  },

  // ── Emoji ──
  {
    id: 'emoji_present',
    name: 'Emoji used',
    description: 'Contains emoji characters',
    category: 'emoji',
    test: text => /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(text),
    weights: { '1990s': -4, '2000s': -2, '2010s': 2, '2020s': 4, '2030s': 5 },
  },
  {
    id: 'emoji_heavy',
    name: 'Emoji-heavy',
    description: '5+ emoji in the email',
    category: 'emoji',
    test: text => (text.match(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu) || []).length >= 5,
    weights: { '1990s': -5, '2000s': -4, '2010s': 0, '2020s': 3, '2030s': 5 },
  },
  {
    id: 'emoticon_text',
    name: 'Text emoticons',
    description: ':) ;) :( :D :-) etc',
    category: 'emoji',
    test: text => /[:;][-']?[)(DPp|/\\]/.test(text),
    weights: { '1990s': 1, '2000s': 3, '2010s': 1, '2020s': -1, '2030s': -2 },
  },

  // ── Abbreviations & slang ──
  {
    id: 'abbrev_formal',
    name: 'Formal abbreviations',
    description: 'FYI, ASAP, TBD, ETA, EOD',
    category: 'abbreviations',
    test: text => /\b(FYI|ASAP|TBD|ETA|EOD|COB|NB|RE:|FW:)\b/.test(text),
    weights: { '1990s': 1, '2000s': 4, '2010s': 2, '2020s': 0, '2030s': -1 },
  },
  {
    id: 'abbrev_casual',
    name: 'Casual abbreviations',
    description: 'lmk, ty, np, nvm, idk, tbh, imo',
    category: 'abbreviations',
    test: text => /\b(lmk|ty|np|nvm|idk|tbh|imo|imho|ngl|fr|rn|btw|brb|omg|smh)\b/i.test(text),
    weights: { '1990s': -4, '2000s': -2, '2010s': 1, '2020s': 5, '2030s': 4 },
  },
  {
    id: 'abbrev_pls',
    name: 'Abbreviated please/thanks',
    description: 'pls, plz, thx, tks',
    category: 'abbreviations',
    test: text => /\b(pls|plz|thx|tks|k\b|kk)\b/i.test(text),
    weights: { '1990s': -3, '2000s': -1, '2010s': 1, '2020s': 4, '2030s': 3 },
  },

  // ── Corporate jargon ──
  {
    id: 'jargon_per_my_last',
    name: '"Per my last email"',
    description: 'The passive-aggressive classic',
    category: 'jargon',
    test: text => /\bper\s+my\s+(last|previous)\s+(email|message)/i.test(text),
    weights: { '1990s': 0, '2000s': 5, '2010s': 2, '2020s': 0, '2030s': -2 },
  },
  {
    id: 'jargon_please_advise',
    name: '"Please advise"',
    description: 'The email equivalent of a mic drop',
    category: 'jargon',
    test: text => /\bplease\s+advise\b/i.test(text),
    weights: { '1990s': 2, '2000s': 5, '2010s': 1, '2020s': -2, '2030s': -3 },
  },
  {
    id: 'jargon_going_forward',
    name: '"Going forward" / "Moving forward"',
    description: 'Corporate time travel',
    category: 'jargon',
    test: text => /\b(going|moving)\s+forward\b/i.test(text),
    weights: { '1990s': 0, '2000s': 4, '2010s': 2, '2020s': 0, '2030s': -1 },
  },
  {
    id: 'jargon_loop_in',
    name: '"Looping in" / "Adding"',
    description: '"Looping in Sarah from Legal"',
    category: 'jargon',
    test: text => /\b(loop(ing)?\s+in|adding\s+\w+\s+(from|to\s+this))/i.test(text),
    weights: { '1990s': -1, '2000s': 2, '2010s': 5, '2020s': 1, '2030s': 0 },
  },
  {
    id: 'jargon_follow_up',
    name: '"Just following up"',
    description: 'The gentle nudge',
    category: 'jargon',
    test: text => /\b(just\s+)?(following|checking)\s+(up|in)\b/i.test(text),
    weights: { '1990s': -1, '2000s': 2, '2010s': 5, '2020s': 2, '2030s': 0 },
  },
  {
    id: 'jargon_hope_well',
    name: '"Hope this finds you well"',
    description: 'The email autopilot opener',
    category: 'jargon',
    test: text => /\bhope\s+(this|you('re|\s+are))\s+(finds?\s+you\s+)?well\b/i.test(text),
    weights: { '1990s': 0, '2000s': 2, '2010s': 5, '2020s': 1, '2030s': -1 },
  },
  {
    id: 'jargon_circle_back',
    name: '"Circle back" / "Touch base"',
    description: 'Corporate meeting disguised as email',
    category: 'jargon',
    test: text => /\b(circle\s+back|touch\s+base|sync\s+up|align\s+on|take\s+offline)\b/i.test(text),
    weights: { '1990s': 0, '2000s': 4, '2010s': 3, '2020s': 1, '2030s': -1 },
  },
  {
    id: 'jargon_quick_question',
    name: '"Quick question"',
    description: 'Never actually quick',
    category: 'jargon',
    test: text => /\bquick\s+(question|ask|one)\b/i.test(text),
    weights: { '1990s': -1, '2000s': 1, '2010s': 2, '2020s': 4, '2030s': 2 },
  },
  {
    id: 'jargon_bump',
    name: '"Bumping this"',
    description: 'The 2020s nudge',
    category: 'jargon',
    test: text => /\b(bump(ing)?(\s+this)?|nudge|friendly\s+reminder)\b/i.test(text),
    weights: { '1990s': -2, '2000s': 0, '2010s': 1, '2020s': 5, '2030s': 3 },
  },

  // ── Structure ──
  {
    id: 'structure_long_paragraphs',
    name: 'Long paragraphs',
    description: 'Paragraphs averaging 50+ words',
    category: 'structure',
    test: text => {
      const paras = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
      if (paras.length === 0) return false;
      const avg = paras.reduce((s, p) => s + p.split(/\s+/).length, 0) / paras.length;
      return avg > 50;
    },
    weights: { '1990s': 4, '2000s': 2, '2010s': -1, '2020s': -3, '2030s': -4 },
  },
  {
    id: 'structure_one_liner',
    name: 'One-liner email',
    description: 'Entire email is one sentence',
    category: 'structure',
    test: text => {
      const clean = text.replace(/^(>.*|sent\s+from.*|--|__.*|on\s+\w+.*wrote:)$/gim, '').trim();
      return clean.split(/[.!?]\s/).length <= 2 && clean.length < 100;
    },
    weights: { '1990s': -2, '2000s': -1, '2010s': 0, '2020s': 5, '2030s': 4 },
  },
  {
    id: 'structure_bullet_points',
    name: 'Bullet points / numbered lists',
    description: 'Organized with bullets or numbers',
    category: 'structure',
    test: text => (text.match(/^[\s]*[-•*]\s|^[\s]*\d+[.)]\s/gm) || []).length >= 3,
    weights: { '1990s': 0, '2000s': 2, '2010s': 4, '2020s': 2, '2030s': 1 },
  },

  // ── Signatures ──
  {
    id: 'sig_sent_from_phone',
    name: '"Sent from my iPhone/Android"',
    description: 'Mobile excuse for typos',
    category: 'signature',
    test: text => /sent\s+from\s+my\s+(iphone|ipad|android|galaxy|pixel|mobile|phone|samsung)/i.test(text),
    weights: { '1990s': -4, '2000s': -1, '2010s': 3, '2020s': 4, '2030s': 2 },
  },
  {
    id: 'sig_sent_from_blackberry',
    name: '"Sent from my BlackBerry"',
    description: 'Peak 2000s power move',
    category: 'signature',
    test: text => /sent\s+from\s+my\s+blackberry/i.test(text),
    weights: { '1990s': -1, '2000s': 5, '2010s': 0, '2020s': -3, '2030s': -4 },
  },
  {
    id: 'sig_legal_disclaimer',
    name: 'Legal disclaimer',
    description: 'Confidentiality notice at the bottom',
    category: 'signature',
    test: text => /\b(confidential|privileged|intended\s+recipient|unauthorized|dissemination|retransmission)\b/i.test(text),
    weights: { '1990s': 5, '2000s': 3, '2010s': 0, '2020s': -2, '2030s': -3 },
  },
  {
    id: 'sig_long_signature',
    name: 'Long signature block',
    description: 'Name, title, phone, fax, address, quote',
    category: 'signature',
    test: text => {
      const lines = text.split('\n');
      const dashIdx = lines.findIndex(l => /^[-_]{2,}/.test(l.trim()));
      if (dashIdx === -1) return false;
      return (lines.length - dashIdx) > 5;
    },
    weights: { '1990s': 4, '2000s': 3, '2010s': 1, '2020s': -2, '2030s': -3 },
  },

  // ── Reply / forwarding ──
  {
    id: 'reply_excessive_quoting',
    name: 'Excessive quoting',
    description: 'Multiple levels of > > > quoting',
    category: 'reply',
    test: text => /^>{2,}/m.test(text),
    weights: { '1990s': 5, '2000s': 2, '2010s': -1, '2020s': -2, '2030s': -3 },
  },
  {
    id: 'reply_inline',
    name: 'Inline replies',
    description: 'Responding point-by-point within quoted text',
    category: 'reply',
    test: text => {
      const lines = text.split('\n');
      let quoted = false, unquoted = false, alternations = 0;
      for (const line of lines) {
        const isQuoted = /^>/.test(line.trim());
        if (isQuoted && !quoted) alternations++;
        if (!isQuoted && line.trim() && quoted) alternations++;
        quoted = isQuoted;
      }
      return alternations >= 4;
    },
    weights: { '1990s': 4, '2000s': 2, '2010s': 0, '2020s': -1, '2030s': -2 },
  },
  {
    id: 'reply_top_post',
    name: 'Top-posting',
    description: 'Reply above the quoted original',
    category: 'reply',
    test: text => {
      const lines = text.split('\n');
      const firstQuote = lines.findIndex(l => /^>/.test(l.trim()));
      const firstContent = lines.findIndex(l => l.trim().length > 10 && !/^>/.test(l.trim()));
      return firstQuote > 3 && firstContent < firstQuote && firstContent >= 0;
    },
    weights: { '1990s': -1, '2000s': 3, '2010s': 2, '2020s': 1, '2030s': 0 },
  },

  // ── Formality ──
  {
    id: 'formal_vocabulary',
    name: 'Formal vocabulary',
    description: 'Words like "herewith", "aforementioned", "pursuant"',
    category: 'formality',
    test: text => /\b(herewith|aforementioned|pursuant|hereafter|therein|hereby|forthwith|notwithstanding|undersigned|duly)\b/i.test(text),
    weights: { '1990s': 5, '2000s': 2, '2010s': -2, '2020s': -4, '2030s': -4 },
  },
  {
    id: 'formal_contractions',
    name: 'No contractions',
    description: '"I will" instead of "I\'ll", "do not" instead of "don\'t"',
    category: 'formality',
    test: text => {
      const expanded = (text.match(/\b(I will|I am|do not|does not|cannot|will not|would not|should not|could not|is not|are not|was not|have not|has not)\b/gi) || []).length;
      const contracted = (text.match(/\b(I'll|I'm|don't|doesn't|can't|won't|wouldn't|shouldn't|couldn't|isn't|aren't|wasn't|haven't|hasn't)\b/gi) || []).length;
      return expanded >= 3 && expanded > contracted * 2;
    },
    weights: { '1990s': 4, '2000s': 2, '2010s': -1, '2020s': -3, '2030s': -3 },
  },

  // ── Links & attachments ──
  {
    id: 'links_present',
    name: 'Contains links',
    description: 'URLs or hyperlinks in the email',
    category: 'links',
    test: text => /https?:\/\/\S+/i.test(text),
    weights: { '1990s': -1, '2000s': 1, '2010s': 3, '2020s': 2, '2030s': 2 },
  },
  {
    id: 'attachment_ref',
    name: 'Attachment references',
    description: '"Please find attached", "see attachment"',
    category: 'links',
    test: text => /\b(please\s+find\s+attached|see\s+attached|attached\s+(is|are|please|you)|attaching|pfa)\b/i.test(text),
    weights: { '1990s': 3, '2000s': 4, '2010s': 2, '2020s': 0, '2030s': -1 },
  },

  // ── 2030s / AI indicators ──
  {
    id: 'ai_drafted',
    name: 'AI-drafted indicator',
    description: '"AI-drafted", "generated by", "written with AI"',
    category: 'ai',
    test: text => /\b(ai[- ]drafted|ai[- ]generated|generated\s+by|written\s+(with|by)\s+ai|ai[- ]assisted|human[- ]approved)\b/i.test(text),
    weights: { '1990s': -5, '2000s': -5, '2010s': -3, '2020s': 1, '2030s': 5 },
  },
  {
    id: 'ai_summary',
    name: 'Summary / TL;DR',
    description: 'Starts with a summary or TL;DR',
    category: 'ai',
    test: text => /\b(tl;?dr|summary:|key\s+points?:|action\s+items?:)\b/i.test(text),
    weights: { '1990s': -2, '2000s': -1, '2010s': 1, '2020s': 3, '2030s': 5 },
  },
  {
    id: 'ai_voice_memo',
    name: 'Voice memo reference',
    description: '"See voice memo", "voice note attached"',
    category: 'ai',
    test: text => /\b(voice\s+(memo|note|message)|audio\s+(message|attached)|listen\s+to\s+the\s+attached)\b/i.test(text),
    weights: { '1990s': -3, '2000s': -2, '2010s': 0, '2020s': 2, '2030s': 5 },
  },

  // ── CC / meta ──
  {
    id: 'cc_mention',
    name: 'CC/BCC mentions',
    description: '"CC\'ing", "copying", "+[name]"',
    category: 'meta',
    test: text => /\b(cc'?i?n?g?|copying|bcc'?i?n?g?)\b|\+\s*[A-Z][a-z]+/i.test(text),
    weights: { '1990s': 1, '2000s': 4, '2010s': 2, '2020s': 0, '2030s': -1 },
  },
  {
    id: 'as_discussed',
    name: '"As discussed" / "Per our call"',
    description: 'Referencing a prior conversation',
    category: 'meta',
    test: text => /\b(as\s+(discussed|per\s+our|mentioned|agreed)|per\s+(our|your|the)\s+(call|conversation|meeting|discussion))\b/i.test(text),
    weights: { '1990s': 1, '2000s': 4, '2010s': 2, '2020s': 1, '2030s': 0 },
  },
  {
    id: 'fax_reference',
    name: 'Fax reference',
    description: '"Please fax", fax number in signature',
    category: 'meta',
    test: text => /\b(fax|facsimile)\b/i.test(text),
    weights: { '1990s': 5, '2000s': 2, '2010s': -2, '2020s': -4, '2030s': -5 },
  },
];

const EXAMPLE_EMAILS = {
  '1990s': {
    label: '1990s Corporate',
    text: `Dear Sir/Madam,

I am writing to you with regards to the matter we discussed on the telephone last Thursday afternoon. Please find attached herewith the documentation that was requested pursuant to our agreement.

I would kindly request that you review the enclosed materials at your earliest convenience and revert back to the undersigned with any questions or concerns. Please do not hesitate to contact me should you require any further clarification on the aforementioned items.

The deadline for submission is forthwith; I trust you will give this matter your prompt attention.

Yours sincerely,

Robert J. Henderson III
Senior Vice President, Operations
Henderson & Associates, LLC
Tel: (415) 555-0142
Fax: (415) 555-0143
---
CONFIDENTIAL: This email and any attachments are intended solely for the named recipient. If you have received this email in error, please notify the sender immediately and delete this message. Unauthorized dissemination, distribution, or copying is strictly prohibited.`,
  },
  '2000s': {
    label: '2000s Reply-All',
    text: `Hey Team!!

Just following up on our discussion from the all-hands this morning. Per my last email, we need to align on the go-forward strategy ASAP before EOD Friday.

FYI — I'm looping in Sarah from Legal and Dave from Finance so everyone is on the same page going forward. Please advise on your availability for a sync-up call this week.

Action items:
1. Review the attached deck (see attached)
2. Send your feedback to the group by Thursday COB
3. Circle back with your team leads re: resource allocation

Let's touch base again Monday. If you have any questions, don't hesitate to reach out!!!

Best regards,

Jennifer Martinez
Director of Strategic Initiatives
Global Solutions Division
O: (212) 555-0198
M: (917) 555-0234
Sent from my BlackBerry`,
  },
  '2010s': {
    label: '2010s Gmail Era',
    text: `Hi Alex,

Hope this finds you well! Just wanted to check in on the project timeline we discussed last week.

A few quick things:
- The mockups look great — nice work on the mobile views
- Can we bump the launch date to the 15th? The QA team needs a few more days
- I'm adding Jamie to this thread since she'll be handling the rollout

Also, I saw that blog post you shared — really interesting stuff. We should grab coffee and chat about it sometime.

Let me know if you have any questions. Happy to hop on a quick call if easier!

Thanks!
Sarah

Sarah Chen | Product Lead
Acme Digital | sarah@acme.co
LinkedIn: linkedin.com/in/sarahchen`,
  },
  '2020s': {
    label: '2020s Slack-ified',
    text: `hey

quick question — are we still shipping thursday or did that change

also bumping the design review thing from last week, lmk if you got the figma link

ty 🙏

Sent from my iPhone`,
  },
};

export { DECADES, SIGNALS, EXAMPLE_EMAILS };
