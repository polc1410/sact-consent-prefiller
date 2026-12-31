// Pasting patient details from an EPR. A paste with more than one patient in it must fill in nothing.
// No internet needed. Run:   npm run build && node tests/paste.test.js
// Examples are made up (999 NHS numbers are never issued to real patients).
const {chromium} = require('playwright');
const path = require('path'), fs = require('fs');
const fixture = f => fs.readFileSync(path.join(__dirname, 'fixtures', f), 'utf8');
const list = fixture('epr-recent-list.txt');
const banner = list.slice(list.indexOf('EXAMPLE,MAUREEN'));
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({permissions:['clipboard-read', 'clipboard-write']}); await ctx.route(/version\.json/, r => r.abort());
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '../dist/sact-consent-prefiller.html'));
  let failed = 0;
  const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) failed++; };
  const paste = async txt => { await page.fill('#epr', txt);
    return page.evaluate(() => ({sur:pSurname.value, first:pFirst.value, dob:pDob.value, nhs:pNhs.value, msg:eprMsg.innerText})); };

  let r = await paste(list);
  check(!r.sur && !r.first && !r.dob && !r.nhs, 'recent patients list + open patient: nothing filled in');
  check(/4 different patients/.test(r.msg) && /SAMPLE, ALICE/.test(r.msg), `explains why (${r.msg.slice(0, 70)}…)`);

  r = await paste(banner);
  check(r.sur === 'EXAMPLE' && r.first === 'Maureen' && r.dob === '12/03/1976' && r.nhs === '999 999 9999' && !r.msg, `the open patient's banner alone: ${r.sur}, ${r.first}, ${r.dob}, ${r.nhs}`);

  r = await paste('EXAMPLE, Maureen   DOB: 12/03/1976   NHS No: 999 999 9999\nNHS Number 9999999999   Hosp No X999999');
  check(r.sur === 'EXAMPLE' && r.nhs === '999 999 9999' && !r.msg, 'same NHS number shown twice counts as one patient');

  r = await paste(fixture('epr-one-line.txt'));   // another EPR: surname first, title after, and the NHS number twice
  check(r.sur === 'EXAMPLE-SAMPLE' && r.first === 'Jane' && r.dob === '15/06/1974' && r.nhs === '999 999 9999' && !r.msg, `one-line banner, title after the name: ${r.sur}, ${r.first}, ${r.dob}, ${r.nhs}`);

  r = await paste(banner.replace('999 999 9999', '999 000 0018') + '\nNHS 999 999 9999');
  check(!r.nhs && /2 different patients/.test(r.msg), 'two different NHS numbers: nothing filled in');

  await page.fill('#epr', banner); await page.click('#newPt');
  check(!(await page.evaluate(() => eprMsg.innerText)) && !(await page.inputValue('#pSurname')), '"New patient" clears details and the message');

  // the clipboard route ("Paste from clipboard", and the automatic fill-in) must refuse too
  const fromClip = async txt => { await page.click('#newPt'); await page.evaluate(t => navigator.clipboard.writeText(t), txt);
    await page.click('#clipNow'); await page.waitForTimeout(400);
    return page.evaluate(() => ({sur:pSurname.value, nhs:pNhs.value, msg:clipBanner.innerText})); };
  r = await fromClip(list);
  check(!r.sur && !r.nhs && /4 different patients/.test(r.msg), 'clipboard with several patients: nothing filled in');
  r = await fromClip(banner);
  check(r.sur === 'EXAMPLE' && r.nhs === '999 999 9999', 'clipboard with one patient: filled in');

  if (errors.length) { console.log('Page errors:', errors); failed++; }
  await browser.close();
  console.log(failed ? `${failed} problem(s)` : 'All passed.');
  process.exit(failed ? 1 : 0);
})();
