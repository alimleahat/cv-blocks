// Tests for the CV import reader in index.html. Run with: npm test
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const code = html.slice(html.indexOf('const IMPORT_PROMPT'), html.indexOf('// True while the library still holds'));
const { readAnswer, safeLink, IMPORT_PROMPT } = new Function(code + '; return { readAnswer, safeLink, IMPORT_PROMPT };')();

const GOOD = {
  name: 'Jake Ryan', location: 'Georgetown, TX',
  contacts: [{ text: 'jake@su.edu', link: '' }, { text: 'github.com/jake', link: 'github.com/jake' }],
  sections: [
    { title: 'Experience', type: 'entries', entries: [{ title: 'Research Assistant', note: '', subtitle: 'Texas A&M University', location: 'College Station, TX', dates: 'June 2020 – Present', link: '', tools: '', details: '', bullets: ['Developed a "REST" API, with {braces}', 'Explored ways to visualize data'] }] },
    { title: 'Education', type: 'entries', entries: [{ title: 'Southwestern University', note: 'GPA 3.9', subtitle: 'BA Computer Science', location: '', dates: '2018 – 2021', link: '', tools: '', details: 'Classes: Algorithms, Databases', bullets: [] }] },
    { title: 'Skills', type: 'skills', entries: [{ group: 'Languages', items: 'Java, Python' }] },
    { title: 'Profile', type: 'text', entries: [{ text: 'Computer Science graduate.' }] }
  ]
};
const good = JSON.stringify(GOOD, null, 2);
const read = t => { const r = readAnswer(t); assert.ok(r.cv, r.error); return r.cv; };

test('good answer: every field lands in the right place', () => {
  const cv = read(good);
  assert.deepEqual(cv.header, { name: 'Jake Ryan', location: 'Georgetown, TX', contacts: [{ t: 'jake@su.edu', u: 'mailto:jake@su.edu' }, { t: 'github.com/jake', u: 'https://github.com/jake' }] });
  assert.deepEqual(cv.sections.map(s => [s.title, s.kind, s.items.length]), [['Experience', 'entries', 1], ['Education', 'entries', 1], ['Skills', 'skills', 1], ['Profile', 'text', 1]]);
  assert.deepEqual(cv.sections[0].items[0].bullets, GOOD.sections[0].entries[0].bullets);
  assert.equal(cv.sections[1].items[0].detailLabel, 'Classes:');
  assert.equal(cv.sections[1].items[0].detail, 'Algorithms, Databases');
  assert.deepEqual(cv.skipped, []);
});
test('messy: code fences and chat around it', () => assert.deepEqual(read('Sure! Here is {your CV} as JSON [1]:\n\n```json\n' + good + '\n```\nLet me know {if} you need changes!'), read(good)));
test('messy: trailing commas and curly quotes', () => {
  assert.deepEqual(read(good.replace(/\]\n/g, '],\n').replace(/\}\n/g, '},\n')), read(good));
  assert.equal(read('{“name”:“Jake”,“contacts”:[],“sections”:[{“title”:“Work”,“type”:“entries”,“entries”:[{“title”:“Dev”}]}]}').sections[0].items[0].title, 'Dev');
});
test('messy: raw line break inside a value', () => assert.equal(read('{"sections":[{"title":"P","type":"text","entries":[{"text":"one\ntwo"}]}]}').sections[0].items[0].text, 'one two'));
test('messy: only the sections list', () => assert.equal(read(JSON.stringify(GOOD.sections)).sections.length, 4));
test('missing fields and nulls are left empty', () => {
  const cv = read('{"name":null,"sections":[{"title":"Work","entries":[{"title":"Dev","dates":null},{"title":""},null]}]}');
  assert.equal(cv.header, null); assert.equal(cv.sections[0].items.length, 1); assert.equal(cv.sections[0].items[0].date, '');
});
test('fields Blokk does not know are reported, not lost silently', () => {
  const cv = read('{"name":"J","hobbies":["chess"],"sections":[{"title":"Work","type":"entries","entries":[{"title":"Dev","salary":"1"}]}]}');
  assert.deepEqual(cv.skipped.sort(), ['hobbies', 'salary']);
});
test('broken answers give a clear message and import nothing', () => {
  assert.match(readAnswer('').error, /Paste/);
  assert.match(readAnswer('I cannot read your file, sorry.').error, /no CV data/);
  assert.match(readAnswer(good.slice(0, good.length - 60)).error, /cut off/);
  assert.match(readAnswer(good.replace('"type": "skills"', '"type" "skills"')).error, /mistake/);
  assert.match(readAnswer('{"foo":1}').error, /no CV data/);
  assert.match(readAnswer('x'.repeat(300001)).error, /too long/);
});
test('hostile: huge nesting does not hang or crash', () => {
  const t = Date.now();
  for (const s of ['{'.repeat(250000), '['.repeat(250000), '['.repeat(100000) + ']'.repeat(100000), '{"sections":' + '['.repeat(50000) + '1' + ']'.repeat(50000) + '}', ','.repeat(1) + '{' + ','.repeat(250000)]) assert.ok(readAnswer(s).error);
  assert.ok(Date.now() - t < 5000, 'took ' + (Date.now() - t) + 'ms');
});
test('hostile: only safe links survive', () => {
  for (const bad of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', 'data:text/html,<script>1</script>', 'vbscript:x', 'file:///etc/passwd', '//evil', 'javascript.x:alert(1)']) assert.equal(safeLink(bad), '', bad);
  assert.equal(safeLink('https://a.b/c'), 'https://a.b/c'); assert.equal(safeLink('linkedin.com/in/jake'), 'https://linkedin.com/in/jake'); assert.equal(safeLink('+44 123'), '');
});
test('hostile: ids and prototype keys from the paste are ignored', () => {
  const cv = read('{"__proto__":{"polluted":"x"},"name":"J","sections":[{"id":"\\"><img>","title":"Work","type":"constructor","entries":[{"id":"x","title":"Dev","__proto__":{"a":"b"}}]}]}');
  assert.equal({}.polluted, undefined); assert.ok(!('id' in cv.sections[0]) && !('id' in cv.sections[0].items[0])); assert.equal(cv.sections[0].kind, 'entries');
});
test('the prompt carries the rules', () => { for (const p of [/exactly/, /Do not invent, improve/, /leave anything out/, /empty/, /link icon/, /only the JSON/]) assert.match(IMPORT_PROMPT, p); });

// Restore from backup: a file may come from someone else, so anything that could break out of the page is refused.
const from = html.indexOf('function validBackup');
const validBackup = new Function(html.slice(from, html.indexOf("$('#restoreFile').addEventListener", from)) + '; return validBackup;')();
const backup = f => { const s = { header: { name: 'Jake', contacts: [{ t: 'a', u: '' }] }, sections: [{ id: 'exp', title: 'Experience', kind: 'entries', color: '#3b82f6' }], items: { a1: { id: 'a1', sec: 'exp', title: 'Dev', bullets: [{ id: 'b1', t: 'x' }] } }, libOrder: { exp: ['a1'] }, tabs: [{ id: 't1', name: 'Main', cv: [{ sec: 'exp', items: ['a1'] }] }] }; f?.(s); return s; };
test('backup: real ones are accepted, with or without tabs', () => { assert.ok(validBackup(backup())); assert.ok(validBackup(backup(s => { delete s.tabs; s.versions = {}; }))); });
test('backup: unsafe or broken ones are refused', () => {
  const Q = '"><img src=x onerror=alert(1)>';
  for (const f of [s => { s.sections[0].id = Q; }, s => { s.sections[0].color = Q; }, s => { s.sections[0].kind = Q; }, s => { s.items[Q] = { ...s.items.a1, id: Q }; }, s => { s.items.a1.id = 'other'; }, s => { s.items.a1.bullets = [null]; }, s => { s.tabs[0].id = Q; }, s => { delete s.header; }, s => { s.tabs[0].cv = [null]; }, s => { s.sections[0].id = 'constructor'; }]) assert.ok(!validBackup(backup(f)), f.toString());
  for (const s of [null, [], 'x', {}]) assert.ok(!validBackup(s));
});

test('the desktop app contains no counter', () => {
  for (const f of ['index.html', 'main.js', 'preload.js']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), /goatcounter|sendBeacon|countUse/i, f);
  assert.match(html, /connect-src 'none'/);
});

test('an empty contact in the answer is skipped, not an error', () => {
  const cv = read('{"name":"A B","contacts":[null,{"text":"a@b.co","link":null}],"sections":[{"title":"W","type":"entries","entries":[{"title":"x"}]}]}');
  assert.deepEqual(cv.header.contacts, [{ t: 'a@b.co', u: 'mailto:a@b.co' }]);
});
