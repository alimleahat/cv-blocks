<p align="center"><img src="build/icon.png" width="128" alt="Blokk icon"></p>

<h1 align="center">Blokk</h1>

<p align="center">A free drag-and-drop CV builder. Snap sections and entries in and out, pick a template, let it auto-fit to one page, and save a clean PDF.</p>

<h3 align="center"><a href="https://alimleahat.github.io/cv-blocks/">Open Blokk in your browser</a></h3>

<p align="center">No install needed. No account. Best on a computer.</p>

<p align="center"><img src="web/preview.png" width="720" alt="A CV being built from blocks in Blokk"></p>

---

## Your CV stays with you

- **Your CV content is never sent to us or uploaded.** In the web version it's saved only in your browser; in the desktop app, only in the app's data folder.
- **Import CV** never contacts an AI. You copy a prompt into the AI you choose, so what you share there is between you and that AI.
- **The web version counts anonymous usage** with [GoatCounter](https://www.goatcounter.com/help/privacy): page visits, exports started and imports completed. It never sends names, CV content, file names or tab names, and uses no cookies. As with any website, the servers see your IP address and browser type: GoatCounter turns them into totals such as country and browser and doesn't store the IP address, while GitHub, which hosts the site, logs IP addresses for security. If you block the counter, Blokk works the same.
- **The desktop app sends nothing.** It has no counter, its pages can only load their own local files, and no permissions (camera, location, etc.) are ever granted. One exception on Windows: the built-in spell checker may download a dictionary file from Google. What you type is never sent.
- **Keep a backup.** Clearing your browser data deletes a CV saved in the web version. Use **⋯ → Download backup** now and then, and **⋯ → Restore from backup** to bring it back or move to another computer.

## Using it

- **Import your CV:** **Import my CV** gives you a prompt to copy into ChatGPT, Claude or another AI along with your CV. Paste its answer back, check it, and your blocks are ready.
- **Library (left):** all your content. Drag a single block, or a whole section by its header, onto the page.
- **Remove:** drag a block back to the library, or hover it and click **×**. It stays in your library.
- **Reorder:** drag blocks within a section, or drag a section heading to move the whole section.
- **Edit:** click any block. Untick a bullet, or the whole "Classes" line, to hide it in the current version only; the text stays shared. Wrap words in `**double stars**` for bold.
- **Auto-fit:** spacing (and, if needed, text size) adjusts so the CV fills exactly one page.
- **Version tabs:** the tabs above the page are different versions of your CV (e.g. "Embedded roles", "Product"). They all share the same library: edit a block once and every version that uses it updates. Each tab remembers its own layout, which blocks are on the page and in what order, and saves automatically. **+** starts a new version as a copy of the current one; double-click a tab to rename it.
- **Duplicate:** make a variant of a block to keep two different wordings of the same job.
- **Templates:** the template button in the toolbar switches the look: **Classic** (LaTeX style), **Blue Accent**, **Timeline** (dates in a left column) or **Executive** (traditional centred format). Your content stays the same; each version tab remembers its own template.
- **Export PDF:** button at the top right, then choose **Save as PDF** in the print window. In Safari, also set the paper size to A4.
- **Start fresh:** Blokk opens with a sample CV (the fictional "Jake Ryan") so you can see how blocks work. **⋯ → Start a blank CV** clears it so you can enter your own details.

Your work is saved automatically as you go.

## For developers

```bash
npm install
npm test            # test the import reader and backup check
npm run build:web   # build the website into dist-web/
npm start           # run the desktop app
npm run dist:mac    # build .dmg files into dist.noindex/
npm run dist:win    # build the Windows installer into dist.noindex/
```

The whole interface is in `index.html`, shared by the website and the desktop app. `scripts/build-web.js` turns it into the website (title, link preview and usage counter), and every push to `main` publishes it to GitHub Pages. `main.js` is the desktop shell.

### Publishing a desktop release

Pushing a version tag builds the Mac and Windows installers on GitHub Actions and attaches them to a draft release:

```bash
npm version patch      # bumps package.json, e.g. 1.0.0 → 1.0.1, and creates tag v1.0.1
git push --follow-tags
```

Then open **Releases** on GitHub, review the draft and click **Publish**.

## Credits

The Classic template and the sample content are adapted from [Jake's Resume](https://github.com/jakegut/resume) by Jake Gutierrez (MIT). The Timeline template is inspired by [moderncv](https://github.com/moderncv/moderncv)'s classic style. Fonts: CMU Serif by Andrey V. Panov and Lato by Łukasz Dziedzic (both SIL OFL 1.1). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Blokk is released under the [MIT License](LICENSE).

## Desktop version (optional)

You don't need this to use Blokk. It works offline and keeps your CV in its own folder, but it's updated less often than the web version. To move your CV across, use **Download backup** and **Restore from backup**.

Go to the **[Releases page](../../releases/latest)** and download the file for your computer:

| Computer | File |
| --- | --- |
| Mac with Apple chip (M1 or later) | `Blokk-x.x.x-mac-arm64.dmg` |
| Mac with Intel chip | `Blokk-x.x.x-mac-x64.dmg` |
| Windows | `Blokk-Setup-x.x.x.exe` |

Not sure which Mac you have? Apple menu → **About This Mac** → look at "Chip".

### Mac
1. Open the `.dmg` and drag **Blokk** into **Applications**.
2. Open it from Applications. The first time, macOS will say it can't verify the developer (the app isn't signed with a paid Apple certificate). Click **Done**.
3. Open **System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to Blokk. You only have to do this once.

### Windows
1. Run `Blokk-Setup-x.x.x.exe`.
2. If Windows SmartScreen appears, click **More info → Run anyway** (the app isn't signed with a paid certificate).
3. Follow the installer. It adds Desktop and Start Menu shortcuts.
