# Google Form Template — HelpReader Public Feedback

**Who it's for:** parents, teachers and older students who try the public link.
**Not for:** the formal study (use the study forms below), and not for children under 13 to fill in alone.

---

## Setup (once)

1. Go to **forms.google.com** → **Blank form**.
2. ⚙️ **Settings → Responses**: Collect email addresses **Off**; Limit to 1 response **Off**.
3. ⚙️ **Settings → Presentation**: Show progress bar **On**; Confirmation message — paste the text from the end of this page.
4. **Responses** tab → **Link to Sheets** → Create a new spreadsheet.
5. **Send** → 🔗 → tick **Shorten URL** → **Copy**.
6. Paste the link into `frontend/src/config.js`:
   ```js
   export const FEEDBACK_URL = "https://forms.gle/XXXXXXX";
   ```
   Then `npm run build` and redeploy.

---

## Form title
**HelpReader feedback**

## Form description (copy/paste)
> Thank you for trying HelpReader, a 9th-grade science project that helps young readers
> read faster while still understanding.
> This form is **anonymous**. Please **do not** write names, schools, emails, or medical
> information. It takes about 3 minutes.

---

## Section 1 — About you

**1. Who are you?** *(Multiple choice, required)*
- Parent or guardian
- Teacher or tutor
- Student (13 or older)
- Other

**2. Age range of the reader who used it** *(Multiple choice)*
- 5–6
- 7–8
- 9–10
- 11–12
- 13+
- Prefer not to say

**3. What device did you use?** *(Checkboxes)*
- Phone
- Tablet / iPad
- Chromebook
- Laptop / desktop

**4. Browser** *(Multiple choice)*
- Chrome · Safari · Edge · Firefox · Not sure

---

## Section 2 — Ease of use

**5. How easy was it to start reading a story?** *(Linear scale 1–5, required)*
1 = Very hard · 5 = Very easy

**6. Could the reader use the app without much help?** *(Multiple choice)*
- Yes, on their own
- With a little help
- Needed a lot of help

**7. Were the buttons and text big enough?** *(Multiple choice)*
- Yes · Mostly · No

**8. Did anything confuse the reader?** *(Paragraph)*

---

## Section 3 — Helpers

**9. Which helpers did you try?** *(Checkboxes)*
- Read to me (voice)
- One short part at a time
- Phrase chunks ( / marks )
- Pacing guide (green highlight)
- Extra letter spacing
- Stars and instant feedback
- Focus check-ins (😀 😐 😕)
- Movement breaks
- Story pictures
- Bigger text
- OpenDyslexic font

**10. Which helper seemed MOST useful?** *(Short answer)*

**11. Which helper seemed LEAST useful or annoying?** *(Short answer)*

**12. Did "Read to me" work on your device?** *(Multiple choice)*
- Yes, and words lit up in time
- Yes, but highlighting was off
- No sound
- Didn't try

---

## Section 4 — Overall

**13. How much did the reader enjoy it?** *(Linear scale 1–5)*
1 = Not at all · 5 = A lot

**14. How likely are you to use HelpReader again?** *(Linear scale 1–5)*
1 = Not likely · 5 = Very likely

**15. Did anything not work or look broken?** *(Paragraph)*

**16. What one thing would make it better?** *(Paragraph)*

---

## Confirmation message (copy/paste)
> Thank you! Your feedback helps improve HelpReader. No personal information was collected.

---

## Things NOT to ask
- Names, emails, phone numbers, school name
- Exact birth date
- ADHD, dyslexia or any diagnosis
- Reading scores or results from the app

---

## Analysing responses
In the linked Google Sheet:
- Average Q5, Q13, Q14 → "Ease", "Enjoyment", "Would use again".
- Count ticks in Q9 → most-tried helpers.
- Group Q10 / Q11 answers into themes → top 3 improvements.
- Chart Q3/Q12 → which devices need fixes.
