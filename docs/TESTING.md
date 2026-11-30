# HelpReader — How to Test

Use this checklist before sharing the app, before each study day, and after any change.
Tick each box and note the device and date.

---

## 1. Automated tests (developer)

```bash
cd frontend
npm install        # first time only
npm test           # expect: pass 15, fail 0
npm run build      # expect: ✓ built
```

The tests cover: WPM and effective rate, phrase chunking, pacer rules, level changes,
fill-in-the-blank questions, own-text splitting, balanced condition order, story library
validity, matched story pools, unique story assignment, and next-story selection.

Run locally: `npm run dev`, then open the address shown (e.g. `http://localhost:5173`).

---

## 2. Manual test checklist

Start each run with fresh data: **Grown-ups → Reading Lab & study → Clear my data**.

### A. First visit and onboarding
- [ ] Landing page loads; no mention of ADHD or dyslexia.
- [ ] **Start reading** → 3 questions → a suggested setup appears.
- [ ] Tutorial shows 4 steps; **Skip** works; **❓** reopens it.

### B. Kid mode reading
- [ ] Story title and **▶ Start reading** are visible without scrolling (tablet and phone).
- [ ] Each part shows text; **I read it ✓** shows the question.
- [ ] Answer buttons are large and easy to tap.
- [ ] End screen shows stars and “You understood X of 5 … words a minute”.
- [ ] **Next story →** loads a *different* story; counter shows “N of 13 stories read”.

### C. Each support (switch on in **My helpers**)
| Support | Expected | ✓ |
|---|---|---|
| Phrase chunks | Grey “/” between phrases, not after “the/their/to” | [ ] |
| Pacing guide | Green highlight moves; 🐢 / 🐇 change speed; ▶/⏸ pause | [ ] |
| Read to me | Voice reads; words highlight in yellow; ⏹ stops | [ ] |
| Extra letter spacing | Letters visibly wider apart | [ ] |
| Instant feedback & stars | “You got it!” / “Good try!” and ⭐ count | [ ] |
| Focus check-ins | 😀 😐 😕 must be chosen before Check answer | [ ] |
| Movement breaks | Break card after part 2 and 4, or after “Not really” | [ ] |
| Story pictures | Picture above each part | [ ] |
| Plain text | Whole story in one paragraph, all questions at the end | [ ] |

### D. Speed rules
- [ ] Read a part normally (~5+ seconds) → WPM appears at the end.
- [ ] Click through very fast → speed shows “—” (skimming not counted).
- [ ] Use **Read to me** for every part → speed not counted.

### E. Reading level
- [ ] 3 stories with ≥4/5 correct → “Level up!” button.
- [ ] 2 stories with ≤2/5 correct → level goes down.

### F. My text
- [ ] Paste 30+ words → **Start reading** works.
- [ ] Questions say “Which word fits in the blank?” with 3 choices.
- [ ] Level does not change after own-text sessions.

### G. Grown-ups area
- [ ] **🔒 Grown-ups** asks a multiplication question.
- [ ] Wrong answer → new question; right answer → Supports & level.
- [ ] Each support has **Why?** with a citation link that opens doi.org.
- [ ] **Why it works** lists references and the “Who is it for?” note.
- [ ] Disclaimer appears at the bottom; **Give feedback** appears once `FEEDBACK_URL` is set.
- [ ] **Back to reading** returns to kid mode.

### H. Reading Lab
- [ ] After 2+ setups × 2 sessions each, “What helps me most?” names a setup.
- [ ] Charts show speed/effective rate and understanding.
- [ ] **Download CSV** saves a file; it opens in Sheets/Excel with all columns.

### I. Study mode
- [ ] Set code `P99`, grade, 4 conditions, 3 rounds → shows “12 sessions”.
- [ ] Choose 5 rounds → warning that there aren’t enough stories; Start is disabled.
- [ ] In kid mode: banner “Reading 1 of 12”; helpers locked (size/font still work).
- [ ] Each session uses a different story; end screen says “All done! Thank you…”.
- [ ] Level does not change during the study.
- [ ] CSV rows show `participant = P99` and different `story_id` values.
- [ ] **End study mode** returns everything to normal.

### J. Device check (every study device)
- [ ] Grown-ups → Reading Lab & study → **Run device check**.
- [ ] You hear “Testing read aloud on this device.”
- [ ] Result is “ready” (✅) or “ready with warnings” (⚠️); no ❌.

| Device | Browser | Result | Highlight exact or estimated? | Date |
|---|---|---|---|---|
| | | | | |
| | | | | |

### K. Accessibility and display
- [ ] Phone (≈390 px wide): no sideways scrolling.
- [ ] Every button can be reached with **Tab** and shows a blue outline.
- [ ] Dark mode (device setting): text readable.
- [ ] Reduce motion (device setting): no sliding animations.
- [ ] Text size A / A+ / A++ changes the story text.

### L. Privacy
- [ ] Turn off Wi-Fi after first load → app still works (installed or `offline.html`).
- [ ] Browser asks for no camera/microphone/location permissions.
- [ ] **Clear my data** removes all sessions.

---

## 3. Pilot test with a child (with permission)

1. Use a sibling or volunteer, with parent permission.
2. Say only: “Read the story and answer the questions. Tell me if anything is confusing.”
3. Don’t help unless they are stuck for 30 seconds.
4. Note in [`templates/PILOT_OBSERVATION.md`](templates/PILOT_OBSERVATION.md): where they hesitate,
   what they tap by mistake, what they say.
5. Fix the top 3 problems before the real study.

---

## 4. After deploying

- [ ] Open the Netlify link on a phone, tablet and computer.
- [ ] Repeat sections B, C (Read to me), G and J on the live site.
- [ ] Submit one test response through **Give feedback**; check it appears in the Google Sheet.
- [ ] Delete the test response.
