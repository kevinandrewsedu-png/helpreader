# HelpReader — What Changed and Why

This document records the redesign of HelpReader, a 9th-grade science project that helps
children with ADHD and reading difficulties read faster **while still understanding**.
Every change links to evidence in [`../RESEARCH_EVIDENCE.md`](../RESEARCH_EVIDENCE.md).

---

## 1. Summary

| Area | Before | After | Why |
|---|---|---|---|
| Goal measurement | Only % correct | **Words per minute (WPM)**, comprehension %, and **effective rate = WPM × comprehension** | Speed only matters with understanding (Fuchs 2001; Rayner 2016) |
| Reading modes | 4 fixed modes (A–D) | 9 individual **supports** + 4 quick setups | Lets each reader find what helps *them* |
| "Attention score" | Started at 100, only went down, penalised read-aloud | Removed; replaced with **focus check-ins** (self-monitoring) | An app can't measure attention; self-monitoring has strong evidence (Gaastra 2016) |
| Stories | 3 per grade | **13–14 per grade**, matched for length and readability | Prevents memorisation; fair comparisons |
| Study design | Child chose mode | **Study mode**: random balanced order, unique matched stories, results hidden | Removes bias (Kratochwill 2013; ISEF rules) |
| Fonts | Presented as helpful | Labelled **comfort choices** with evidence note | Dyslexia fonts show no benefit (Azzarello 2026 meta-analysis) |
| Layout | Settings before the story; ~30 controls; small buttons | **Kid mode** (story first, 9 big controls) + **Grown-ups area** behind a math question | Child-friendly, WCAG 2.5.5 touch targets |
| Labels | "For kids with ADHD…" on landing page | Neutral, strengths-based wording on child screens | Avoid stigma; app does not diagnose |
| Pasted text | Not supported | **My text** with fill-in-the-blank (maze) questions | Practise on real homework (Shin 2000) |
| Devices | Untested | **Device check** + read-aloud highlight fallback | iPads/Chromebooks often lack word-position events |
| Data | Local storage, basic CSV | Local storage, richer CSV, no server | Privacy; easy review-board approval |
| Hosting | Local only | Static site ready for Netlify, security headers, feedback link | Share for feedback without accounts |

---

## 2. Changes in detail

### 2.1 Measuring speed *and* understanding
- **What:** Each part is timed from "Start/next part" to "I read it ✓". WPM = words ÷ minutes.
  Effective rate = WPM × (correct ÷ total).
- **Rules:** Parts read with **Read to me** are not timed (listening ≠ reading). Parts faster
  than **600 WPM** are treated as skipping and not timed.
- **Why:** Reading fluency predicts comprehension (Fuchs 2001); speed-reading without
  understanding is not real progress (Rayner 2016).
- **Code:** `frontend/src/ReadingSession.jsx`, `calculateWpm` / `effectiveRate` in `frontend/src/lib/reading.js`.

### 2.2 Evidence-based supports
| Support | What it does | Evidence |
|---|---|---|
| One short part at a time | 5 short parts, narrow lines (44 characters) | Schneps 2013 |
| Phrase chunks | Soft “/” between meaningful phrases; never splits “the / bikes” | LeVasseur 2006, 2008 |
| Pacing guide | Green highlight a little faster than the child’s usual speed; +5% after ≥80% correct, −10% after <60% | Horowitz-Kraus 2014; Rayner 2016 |
| Read to me | Text-to-speech with word highlighting; timing fallback when the browser gives no word positions | Wood 2018; Stevens 2017 |
| Extra letter spacing | Wider letter and word spacing | Zorzi 2012 |
| Instant feedback & stars | Right/wrong shown at once; stars earned | Gaastra 2016 |
| Focus check-ins | “Was your mind on the story?” 😀 😐 😕 after each part | Gaastra 2016; Sulu 2023 |
| Movement breaks | 30-second break every 2 parts or after “Not really” | Watson 2017; Mahar 2006 |
| Story pictures | Picture per part (comfort, not claimed to help speed) | — |

**Deliberately not included:** Bionic Reading (Snell 2024), flashing words / RSVP
(Benedetto 2015), coloured overlays (Griffiths 2016), clinical attention scores.

### 2.3 Reading level
- Moves **up** after 3 stories in a row with ≥80% correct; **down** after 2 below 60%.
- Based on **accuracy, not speed** — accuracy-based levelling had a large effect (ES 1.03)
  vs speed-based (0.29) (Burns 2024).
- Code: `calculateMastery` in `frontend/src/lib/reading.js`.

### 2.4 Story library
- 61 new stories in `frontend/src/studyStories.js`; each grade KG–6 now has 13–14 stories.
- All stories: 5 parts, ~40–50 words, 3 answer choices.
- Length and **Flesch-Kincaid readability** are calculated automatically (`frontend/src/lib/library.js`).
- Outside a study, the app always gives the **next unread story**, then the least recently read one.

### 2.5 Study mode (science-fair experiment)
- Grown-ups → Reading Lab & study → **Run a science-fair study**.
- Enter a participant code (e.g. `P01`), reading level, conditions, rounds.
- The app then:
  - orders conditions randomly but balanced (each once per round, never the same twice in a row);
  - gives each session a **different story** from a pool matched for length and readability;
  - spreads easier/harder stories evenly across conditions (best of 200 random deals);
  - locks the supports and the reading level;
  - hides results from the child (“All done! Thank you for reading.”);
  - refuses a design needing more stories than exist.
- **Why:** alternating-treatments designs are accepted for single-case research (Kratochwill 2013);
  ISEF rules forbid showing participants their results.
- Code: `makeConditionSchedule` (`lib/reading.js`), `assignStories` / `matchedPool` (`lib/library.js`), `ReadingLab.jsx`.

### 2.6 Kid mode and Grown-ups area
- **Kid mode** (default): story first; buttons ≥ 44 px; only Read, My text, My helpers, Focus, ❓, 🔒 Grown-ups.
- **My helpers** drawer: 4 picture presets, big on/off switches, A / A+ / A++ text size, font samples.
- **Grown-ups** (multiplication question): Supports & level, Reading Lab & study, Why it works,
  disclaimer and feedback link.
- **Why:** children reached the story only after ~1,600 px of scrolling on a tablet; 47 tap
  targets were under 44 px; research citations and data tools are for adults.

### 2.7 Wording about ADHD and dyslexia
- Removed diagnostic labels from screens children see.
- Kept them in adult areas (Why it works, research doc, project board, consent forms).
- The app never asks for, stores, or infers a diagnosis.

### 2.8 Data and privacy
- **No database or server.** All data stays in the browser’s local storage on that device.
- Stored: sessions, level, supports, display settings, study plan (see `frontend/src/lib/storage.js`).
- **CSV export** includes participant code, condition, story ID, story words, readability,
  correct/total, WPM, effective rate, timed words/seconds, listened and skipped parts,
  pacer speed, focus answers, breaks, stars, minutes, level decision.
- No camera, microphone, accounts, or names.

### 2.9 Hosting
- Static build in `frontend/dist`; works on Netlify, GitHub Pages, Cloudflare Pages.
- `frontend/public/_headers` adds security headers and blocks camera/mic/location.
- Feedback link set in `frontend/src/config.js` (`FEEDBACK_URL`).
- No authentication needed: nothing is stored on a server, and child accounts would raise COPPA issues.

---

## 3. File map

| File | Purpose |
|---|---|
| `frontend/src/App.jsx` | Landing page and routes |
| `frontend/src/ReadingOnboarding.jsx` | 3-question setup and kid tutorial |
| `frontend/src/HomePage.jsx` | Kid mode, Grown-ups area, story selection, saving sessions |
| `frontend/src/ReadingSession.jsx` | Reading, timing, pacer, read-aloud, questions, breaks, results |
| `frontend/src/HelpersDrawer.jsx` | Kid “My helpers” drawer |
| `frontend/src/ParentGate.jsx` | Grown-ups math lock |
| `frontend/src/SupportsPanel.jsx` | Adult supports panel with evidence notes |
| `frontend/src/ReadingLab.jsx` | Progress charts, comparison, CSV, study setup |
| `frontend/src/DeviceCheck.jsx` | Device readiness test |
| `frontend/src/EvidencePage.jsx`, `EvidenceNote.jsx`, `evidence.js` | Research notes and references |
| `frontend/src/studyStories.js`, `additionalStories.js`, `quizData.js` | Stories |
| `frontend/src/lib/reading.js` | WPM, chunking, pacer, mastery, maze questions, schedules |
| `frontend/src/lib/library.js` | Story library, readability matching, story assignment |
| `frontend/src/lib/storage.js` | Local storage and migration |
| `frontend/src/config.js` | Feedback form link |
| `frontend/src/lib/*.test.js` | Automated tests |
