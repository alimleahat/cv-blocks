// Builds the website into dist-web/ from the same index.html the desktop app uses. Run: npm run build:web
// Only what the site needs is copied: the page, its fonts (with their licences) and the link preview image.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist-web');
const URL = 'https://alimleahat.github.io/cv-blocks/';
const TITLE = 'Blokk: free CV builder', DESC = 'Build your CV by dragging blocks onto a page that resizes itself to fit one A4 sheet. Free, no account, and your CV stays in your browser.';

const HEAD = `<title>${TITLE}</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="${URL}">
<meta property="og:type" content="website">
<meta property="og:url" content="${URL}">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESC}">
<meta property="og:image" content="${URL}preview.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A CV being built from blocks in Blokk">
<meta name="twitter:card" content="summary_large_image">`;

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (html.split('<title>Blokk</title>').length !== 2) throw new Error('index.html must contain <title>Blokk</title> once');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
fs.writeFileSync(path.join(out, 'index.html'), html.replace('<title>Blokk</title>', () => HEAD));
fs.cpSync(path.join(root, 'fonts'), path.join(out, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(root, 'web', 'preview.png'), path.join(out, 'preview.png'));
console.log('Built dist-web/');
