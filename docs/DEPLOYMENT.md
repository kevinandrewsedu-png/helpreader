# Deploying HelpReader

HelpReader is a static website — no server, database, or login. Any static host works.

## Option A — Netlify Drop (easiest)

1. Build:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
2. Go to **app.netlify.com/drop** and sign in (Google/GitHub; a parent can help if under 13).
3. Drag the **`frontend/dist`** folder onto the page.
4. **Site configuration → Change site name** → `helpreader` → link becomes `https://helpreader.netlify.app`
   (choose another name if taken).
5. Open the link on a phone and tablet; run **Grown-ups → Reading Lab & study → Check this device**.

### Updating
Change code → `npm run build` → Netlify site → **Deploys** → drag the new `dist` folder.

## Option B — Netlify CLI
```bash
cd frontend
npx netlify-cli login          # approve in the browser
npx netlify-cli deploy --dir=dist --prod
```

## Adding the feedback form
1. Create the form using [`templates/GOOGLE_FORM_FEEDBACK.md`](templates/GOOGLE_FORM_FEEDBACK.md).
2. Put the short link in `frontend/src/config.js` → `FEEDBACK_URL`.
3. Rebuild and redeploy. A **💬 Give feedback** button appears in the Grown-ups area.

## Do I need authentication?
No. Each visitor's data stays in their own browser; nothing is stored on a server.
Adding child accounts would collect personal data about minors (COPPA) and complicate IRB approval.
The 🔒 Grown-ups math question is enough to keep children out of settings.

## Security headers
`frontend/public/_headers` (copied into `dist`) sets:
- no camera, microphone, or location access
- no embedding in other sites
- no referrer leakage

## Offline use
- After the first online visit, the site works offline and can be installed ("Add to Home Screen").
- `npm run build:offline` also creates `dist/offline.html`, a single file that runs without a server.

## Before sharing publicly
- Ask your teacher/fair coordinator whether public feedback needs IRB review.
- Share mainly with adults (parents, teachers).
- Keep the formal study on your own devices with signed consent.
