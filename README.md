# Mirsad · مرصاد (prototype)

Frontend-only clickable prototype (Vite + React + TypeScript).
No backend, no API keys, no live AI calls. All figures in the app are illustrative data.

## Publish on GitHub Pages (5 steps)

1. **Create a repo.** On GitHub click **New repository**, give it a name (e.g. `mirsad-prototype`), leave it empty (no README), and create it.
2. **Push this folder.** Unzip, open a terminal inside the `mirsad-prototype` folder, and run:
   ```
   git init
   git add .
   git commit -m "Mirsad prototype"
   git branch -M main
   git remote add origin https://github.com/<your-user>/<repo-name>.git
   git push -u origin main
   ```
   Make sure the hidden `.github` folder is pushed too (it holds the deploy workflow).
3. **Turn on Pages.** In the repo go to **Settings → Pages**, and under **Build and deployment → Source** choose **GitHub Actions**.
4. **Wait for the build.** Open the **Actions** tab. "Deploy to GitHub Pages" takes about 1–2 minutes. If it ran before Pages was turned on and failed, open it and click **Re-run all jobs**.
5. **Open the link.** It is `https://<your-user>.github.io/<repo-name>/` (also shown in Settings → Pages). Share that link.

Every later push to `main` redeploys automatically.

Notes: anyone with the link can view the site. Pages from a private repo needs a paid GitHub plan.

## Run locally (optional)

Needs Node.js 18 or newer.

```
npm ci
npm run dev      # development server
npm run build    # production build into dist/
npm run preview  # serve the build
```

The app uses hash routes (`/#/page`) and a relative base path, so it works under any repo subpath and pages survive a refresh.
