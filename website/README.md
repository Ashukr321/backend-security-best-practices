# Docs website

A Next.js site that renders the markdown notes in the repo root. The notes are read at build time; every page is prerendered.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npx vitest run     # content loader tests (run against the real notes)
```

- Content root: the repo root (`..`), or set `CONTENT_DIR`.
- Categories are top-level folders with a number prefix (`01-authentication`, `01_Intro`).
- Images and `*.html` visualizations are served from `/content/<repo path>`.
- Icons: `src/app/icon.svg` is the source; the PNGs in `public/icons` and `src/app/apple-icon.png` were rendered from it with `sharp`.

## Deploy

- **Vercel:** set Root Directory to `website`.
- **Docker** (build context is the repo root):

    ```bash
    cd website
    NEXT_PUBLIC_APP_URL=https://your-domain docker compose up --build
    ```
