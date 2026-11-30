# HelpReader

HelpReader is a local-first reading practice app for kids with ADHD or reading
difficulties. It measures **reading speed together with understanding**, offers
research-backed supports, and helps each reader find out which supports work
best for them. No account is needed and no data leaves the device.

Every feature is linked to published research — see the in-app **Why it works**
tab or [`../RESEARCH_EVIDENCE.md`](../RESEARCH_EVIDENCE.md).

## Run the app

```bash
npm install
npm run dev      # development server
npm test         # unit tests for the reading logic
npm run build    # production build in dist/
```

The frontend runs on its own; the FastAPI service is not required.

## Kid mode and grown-up area

The app opens in **kid mode**: the story is first on the screen, with large
buttons (at least 44 px, per WCAG 2.5.5) and only a few choices —
**Read**, **My text**, **My helpers**, **Focus**, and **❓ How to use**.
**My helpers** opens a drawer with big switches for each support, four quick
styles, and text-size and font buttons.

Adult features are behind **🔒 Grown-ups**, which asks a simple
multiplication question:

- **Supports & level** – every support with its research note, reading level, and comfort settings.
- **Reading Lab & study** – progress charts, CSV export, device check, and study mode.
- **Why it works** – the evidence and references.

During a study, kids cannot change supports in **My helpers** (they can still
change text size and font).

## What the app measures

- **Words per minute (WPM)** – timed only on parts the reader reads silently
  themselves. Parts read with read-aloud, or "read" faster than 600 WPM
  (skimming), are not timed.
- **Comprehension** – percent of questions answered correctly.
- **Effective reading rate = WPM × comprehension** – speed only counts when it
  comes with understanding.
- **Reading level** moves up after 3 stories with ≥ 80% correct and down after
  2 stories below 60%. Levels are based on accuracy, not speed.

## Reading supports

Readers can switch each support on or off, or pick a quick setup:

| Quick setup | Supports |
|---|---|
| Plain text (control) | The whole story, then the questions |
| Listen & read | Short parts, read-aloud with word highlighting, pictures |
| Phrase & pace | Short parts, phrase chunks, pacing guide |
| Focus kit | Short parts, instant feedback and stars, focus check-ins, movement breaks |

Supports that can be mixed into a custom setup: short parts, phrase chunks,
pacing guide, read to me, extra letter spacing, instant feedback and points,
focus check-ins, movement breaks, and story pictures.

The **pacing guide** highlights phrases slightly faster (+5%) than the reader's
recent comfortable speed. It speeds up only after a story with ≥ 80%
comprehension and slows down (−10%) after one below 60%.

Fonts (Lexend, OpenDyslexic) and text size are **comfort choices**: research
does not show that special dyslexia fonts improve reading.

## Story library

Each grade (KG–6) has 13–14 stories, all 5 parts and about 40–50 words, so
results are not affected by children re-reading or memorizing stories. Every
story's length and Flesch-Kincaid readability are measured automatically
(`src/lib/library.js`). New stories live in `src/studyStories.js`.

Outside a study, HelpReader always serves the next unread story at the reader's
level, then the least recently read one.

## My text

Paste any text (homework, an article). HelpReader splits it into short parts and
creates fill-in-the-blank (maze) questions to check understanding.

## Reading Lab

Shows speed, comprehension, and effective rate over time, and compares the
setups a reader has used (at least 2 sessions each) to show which one gives the
best effective rate. Data can be downloaded or copied as CSV.

### Study mode (science fair)

In **Grown-ups → Reading Lab & study → Run a science-fair study**, enter a participant code (for
example `P01`), the reading level, the conditions, and the number of rounds.
HelpReader then:

- assigns the conditions in a random, balanced order (alternating-treatments design);
- gives every session a **different story** from a pool matched for length and
  readability, dealt so each condition gets a similar mix of easier and harder
  stories (the app refuses a design that would need more stories than exist);
- locks the supports, holds the reading level constant, and hides results from
  the reader until a researcher ends the study;
- records each story's ID, word count, and readability in the CSV so you can
  check the balance yourself.

### Device check

**Grown-ups → Reading Lab & study → Check this device** tests storage, screen size, fonts, voices,
read-aloud, word highlighting, and offline support. Run it on every school
Chromebook or iPad before the study. If a browser does not report word
positions while speaking, HelpReader estimates the highlight by timing instead.

> Before testing anyone, get IRB approval, written parent permission, and the
> child's agreement, following the ISEF human-participant rules. Never use
> names as participant codes.

## Local data and privacy

Sessions, level, supports, and study settings are stored in this browser's local
storage. **Grown-ups → Reading Lab & study → Clear my data** removes them. No camera or microphone
is used. Sessions saved by earlier versions are migrated automatically.

## Offline use

- `npm run build` creates the installable web app in `dist`. Serve it over
  HTTPS (or localhost) to enable the service worker, and open it once while
  online so its files are cached.
- `npm run build:offline` also creates `dist/offline.html`, a self-contained
  file that can be opened without a web server.
