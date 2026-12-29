# CLAUDE.md

Blokk (formerly CV Blocks): public, open-source drag-and-drop CV builder. Electron app for macOS and Windows, released from this repo (github.com/alimleahat/cv-blocks).

## Stack
- Electron, no framework, no UI build step. `index.html` holds the whole UI (CSS in `<style>`, vanilla JS in `<script>`).
- `main.js`: window, menu, PDF export (`printToPDF`), network lockdown, single-instance handling. `preload.js` exposes `window.cvApp`.
- `fonts/`: bundled CMU Serif (Classic) and Lato (Timeline), both OFL. `build/`: icons and ad-hoc signing.
- Releases: push a tag `v*`; `.github/workflows/release.yml` builds the Mac .dmg and Windows .exe into a draft release.

## Commands
- `npm start`: run in development. `npm run dist:mac`: build into `dist.noindex/` (the `.noindex` name stops Spotlight/Launchpad listing a second copy).
- `npm run build:web`: build the website into `dist-web/` (git-ignored) from the same `index.html`; `scripts/build-web.js` adds the web-only title, description and link preview tags. `.github/workflows/pages.yml` publishes it to https://alimleahat.github.io/cv-blocks/ on every push to main. The web version is the main product.
- In a browser `window.cvApp` is missing: export uses the print window (Safari gets a short instruction first) and `.web-only` text shows. Never mention the desktop app in the web version. Below 860px wide a "Best on a computer" message replaces the app.

## Rules
- **Privacy:** CV content is user data. It lives only in localStorage (key `cvblocks.v1`) inside the app data folder `CV Blocks` (kept from the old name, set in main.js) and in backups the user saves. Never ship anyone's real CV in the code; the starter content is the fictional "Jake Ryan" from Jake's Resume (MIT). Never add network calls to `index.html`: main.js cancels every non-local request and the page has a strict Content-Security-Policy. The one exception is the website's anonymous counter, which `scripts/build-web.js` adds at the `web:` comment markers and allows in the CSP for one GoatCounter address. It may only send fixed words (`/`, `export-started`, `import-completed`), never anything from the CV.
- Saving: `save()` waits 250ms, `saveNow()` also runs when the page is hidden or closed. `syncFromStore()` takes on what another browser tab saved, so an old tab never overwrites newer work. Unreadable saved data is kept under `cvblocks.v1.damaged` and the user is told.
- `fit()` must run before anything prints and must skip while the page is hidden: `#page.one-page` trims whatever does not fit.
- Do not change the storage key, the data folder or `appId` (com.alimleahat.cvblocks): existing users would lose their CVs or get a second app on Windows.
- Templates: `TEMPLATES` in index.html (name, description, `padY` = top+bottom page padding in pt) plus a `.tpl-<id>` CSS block; all templates share one markup from `itemInner()`/`renderCV()`. Each version tab stores its own `template`; default `classic`.
- Motion: transform/opacity only, 100-250ms ease-out, none on keyboard actions, `prefers-reduced-motion` fallback. Sounds: Web Audio, light and under 150ms, mute stored in `blokk.sound`. Visual system: DESIGN.md.
- Import CV: Blokk never calls an AI. `IMPORT_PROMPT` is copied by the user, and `readAnswer()`/`cleanCV()` read what they paste back. Treat that text as untrusted: whitelist fields, our own ids, `safeLink()` for links, `esc()`/`md()` when shown. Changing the format means changing the prompt, the reader and `test/import.test.js` together.
- `npm test` covers the import reader and the backup check (`validBackup()`, which refuses files with unsafe ids, kinds or colours). Check other UI changes in a browser or the running app; check each template still exports a one-page PDF.
