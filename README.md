# app.exe · IgniteX

Interactive Astro 5 presentation deck for **IgniteX `app.exe`** by Anuvab Das.

## Commands

```bash
npm install
npm run dev      # Local dev server (http://localhost:4321)
npm run build    # Static production build to ./dist
npm run preview  # Preview the production build locally
```

## Keyboard Controls

- `Space` / `→` / `↓` / `PageDown` — Next step or slide
- `←` / `↑` / `PageUp` — Previous step or slide
- `Shift + →` / `Shift + ←` — Jump directly between slides
- `G` — Toggle slide grid overview
- `F` — Toggle fullscreen

## Deploy

Configured with `output: 'static'` in `astro.config.mjs`. Connect the repository to **Vercel**, **Netlify**, or **Cloudflare Pages** with:

- **Build command:** `npm run build`
- **Output directory:** `dist`
