// End-to-end check against live CRUK forms (the forms themselves are not stored in this repository).
// Needs: npm install, then `npx playwright install chromium` if you have no Chromium, and internet access.
// Run:   npm run build && npm test
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs');
const FORMS = ['Oxaliplatin and Capecitabine (CAPOX)', 'Carboplatin, Paclitaxel and EC with Pembrolizumab',
  'ATRA', 'Midostaurin (+/- chemotherapy)'];   // haematology layouts (#6)
(async () => {
  const proxy = process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY} : undefined;
  const browser = await chromium.launch({proxy});
  const page = await browser.newPage({viewport:{width:1400, height:1000}});
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '../dist/sact-consent-prefiller.html'));
  fs.mkdirSync(path.join(__dirname, 'output'), {recursive:true});
  let failed = 0;
  for (const name of FORMS) {
    await page.click('#openCruk');
    await page.waitForFunction(() => /forms,|reach/.test(document.getElementById('crukStatus').textContent), null, {timeout:60000});
    await page.fill('#crukSearch', name);
    const exact = new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '$');   // the form with exactly this name in CRUK's list
    await page.locator('#crukList .it').filter({has:page.locator('span', {hasText:exact})}).first().click();
    await page.waitForFunction(() => /tick boxes|Couldn't find/.test(document.getElementById('formmeta').textContent), null, {timeout:60000});
    await page.fill('#epr', 'TESTPATIENT, Alex (Mx)\nDOB: 01-Feb-1960   NHS No: 943 476 5919');
    await page.click('#tickAll'); await page.waitForTimeout(2500);
    const meta = await page.innerText('#formmeta'), parsed = await page.inputValue('#pNhs');
    const ok = /All fields found/.test(meta) && parsed === '943 476 5919';
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  |  ${meta.replace(/\n/g, ' | ')}`);
    if (!ok) failed++;
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
    await dl.saveAs(path.join(__dirname, 'output', dl.suggestedFilename()));
  }
  if (errors.length) { console.log('Page errors:', errors); failed++; }
  await browser.close();
  console.log(failed ? `${failed} problem(s)` : 'All passed. Filled PDFs are in tests/output for a visual check.');
  process.exit(failed ? 1 : 0);
})();
