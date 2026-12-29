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

// Anonymous usage counter (GoatCounter), website only: index.html itself never contains it.
const CODE = 'alimleahat'; // the first part of alimleahat.goatcounter.com
const ENDPOINT = `https://${CODE}.goatcounter.com/count`;
// Our own few lines instead of GoatCounter's script, which also sends the page title (the person's name during export).
// Only the fixed names passed to countUse() are ever sent. Opening the site with #toggle-goatcounter skips this browser.
const COUNTER = `<script>
function countUse(name, event){
  try{
    if (location.hostname !== '${new globalThis.URL(URL).hostname}' || localStorage.getItem('skipgc') === 't') return;
    navigator.sendBeacon('${ENDPOINT}?' + new URLSearchParams({p:name, t:name, ...(event && {e:'true'}), rnd:Math.random().toString(36).slice(2,7)}));
  }catch(e){} // blocked or offline: Blokk carries on
}
function toggleCounting(){
  if (location.hash !== '#toggle-goatcounter') return;
  history.replaceState(null, '', location.pathname);
  try{
    const off = localStorage.getItem('skipgc') !== 't';
    off ? localStorage.setItem('skipgc','t') : localStorage.removeItem('skipgc');
    alert(off ? 'Your visits from this browser are no longer counted.' : 'Your visits from this browser are counted again.');
  }catch(e){}
}
toggleCounting(); addEventListener('hashchange', toggleCounting);
if (document.visibilityState === 'visible') countUse('/');
else document.addEventListener('visibilitychange', ()=>countUse('/'), {once:true});
</script>`;
const PRIVACY = '<div class="pop-empty">Your CV is never sent to us. We only count visits, exports started and imports completed, anonymously.</div>';

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function swap(from, to, times){
  if (html.split(from).length !== times + 1) throw new Error(`index.html must contain ${from} ${times} time(s)`);
  html = html.replaceAll(from, () => to);
}
swap('<title>Blokk</title>', HEAD + '\n' + COUNTER, 1);
swap('<!--web:privacy-->', PRIVACY, 1);
swap('/*web:count export-started*/', "countUse('export-started', true);", 2);
swap('/*web:count import-completed*/', "countUse('import-completed', true);", 1);
swap("connect-src 'none'", `connect-src ${ENDPOINT}`, 1);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.cpSync(path.join(root, 'fonts'), path.join(out, 'fonts'), { recursive: true });
fs.copyFileSync(path.join(root, 'web', 'preview.png'), path.join(out, 'preview.png'));
console.log(`Built dist-web/ with counter ${CODE}.goatcounter.com`);
