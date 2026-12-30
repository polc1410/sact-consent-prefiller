// The "newer version available" check, against made-up version.json answers. No internet needed.
// Run:   npm run build && node tests/update-check.test.js
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const built = fs.readFileSync(path.resolve(__dirname, '../dist/sact-consent-prefiller.html'), 'utf8');
// copies of the built page claiming to be a given version
const copyAs = v => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sact-')), `v${v}.html`);
  fs.writeFileSync(f, built.replace(/const APP = \{"version":"[^"]*"/, `const APP = {"version":"${v}"`)); return f;
};
const rel = v => ({version:v, date:'2027-01-10', notes:'Notes for ' + v, download:'https://example.org/' + v});
const sec = {version:'0.1.0', notes:'Old copies are unsafe.'};
const DEV = copyAs('0.1.3'), STABLE = copyAs('0.1.4');
// [what, page, version.json answer, expected banner: 'none' | 'warn <version>' | 'bad <version>', options]
const CASES = [
  ['development copy, nothing newer', DEV, {stable:rel('0.1.2'), development:rel('0.1.3'), security:sec}, 'none'],
  ['development copy, newer development build', DEV, {stable:rel('0.1.2'), development:rel('0.1.5'), security:sec}, 'warn 0.1.5'],
  ['development copy, newer stable', DEV, {stable:rel('0.1.4'), development:null, security:sec}, 'warn 0.1.4'],
  ['stable copy ignores development builds', STABLE, {stable:rel('0.1.4'), development:rel('0.1.5'), security:sec}, 'none'],
  ['stable copy, newer stable', STABLE, {stable:rel('0.1.6'), development:rel('0.1.7'), security:sec}, 'warn 0.1.6'],
  ['security fix newer than the copy', STABLE, {stable:rel('0.1.6'), development:null, security:{version:'0.1.6', notes:'Fixes X.'}}, 'bad 0.1.6'],
  ['dismissed banner stays dismissed', STABLE, {stable:rel('0.1.6'), development:null, security:sec}, 'warn 0.1.6', {dismiss:'none'}],
  ['security banner returns after hiding', STABLE, {stable:rel('0.1.6'), development:null, security:{version:'0.1.6'}}, 'bad 0.1.6', {dismiss:'bad 0.1.6'}],
  ['network blocked: silent', STABLE, 'abort', 'none'],
  ['file missing: silent', STABLE, 404, 'none'],
  ['check turned off in Settings', STABLE, {stable:rel('0.9.0')}, 'none', {off:true}],
];
(async () => {
  const browser = await chromium.launch();
  let failed = 0;
  for (const [what, file, answer, want, opt = {}] of CASES) {
    const ctx = await browser.newContext(); const page = await ctx.newPage(); const errors = []; let asked = 0;
    page.on('pageerror', e => errors.push(e.message));
    await ctx.route(/version\.json/, r => { asked++;
      if (answer === 'abort') return r.abort();
      if (answer === 404) return r.fulfill({status:404, body:''});
      return r.fulfill({status:200, contentType:'application/json', headers:{'access-control-allow-origin':'*'}, body:JSON.stringify(answer)}); });
    if (opt.off) await ctx.addInitScript(() => localStorage.setItem('sactConsentPrefill.v2', JSON.stringify({updateCheck:false})));
    const banner = async () => { await page.waitForTimeout(2200); return page.$eval('#updBanner', e => e.hidden ? 'none' : `${e.classList.contains('bad') ? 'bad' : 'warn'} ${(e.textContent.match(/\d+\.\d+\.\d+/) || [''])[0]}`); };
    await page.goto('file://' + file);
    let got = await banner(), ok = got === want && !errors.length && (!opt.off || asked === 0);
    if (opt.dismiss) { await page.click('#updDismiss'); await page.reload(); const again = await banner(); ok = ok && again === opt.dismiss; got += ` / after reload: ${again}`; }
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}  (${got}${errors.length ? '; errors: ' + errors.join('; ') : ''})`);
    if (!ok) failed++;
    await ctx.close();
  }
  await browser.close();
  console.log(failed ? `${failed} problem(s)` : 'All passed.');
  process.exit(failed ? 1 : 0);
})();
