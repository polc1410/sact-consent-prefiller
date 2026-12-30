// Double-click strike-through of single words ("*delete as appropriate"), checked on the live CRUK Abemaciclib form.
// Also checks that the "If you are pre or peri-menopausal" item is read as its own line (a line-grouping fault fixed in 0.1.1),
// and that the filled PDF records the tool version in its properties.
// Run:   npm run build && node tests/strike.test.js
const {chromium} = require('playwright');
const {PDFDocument} = require('pdf-lib');
const path = require('path'), fs = require('fs');
const version = require('../package.json').version;
(async () => {
  const proxy = process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY} : undefined;
  const browser = await chromium.launch({proxy});
  const ctx = await browser.newContext({viewport:{width:1400, height:1000}, acceptDownloads:true});
  await ctx.route(/version\.json/, r => r.abort());   // keep the update check out of this test
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  let failed = 0;
  const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) failed++; };
  await page.goto('file://' + path.resolve(__dirname, '../dist/sact-consent-prefiller.html'));
  await page.click('#openCruk');
  await page.waitForFunction(() => /forms,|reach/.test(document.getElementById('crukStatus').textContent), null, {timeout:60000});
  await page.fill('#crukSearch', 'Abemaciclib');
  await page.locator('#crukList .it', {hasText:'Abemaciclib'}).first().click();
  await page.waitForFunction(() => /tick boxes|Couldn't find/.test(document.getElementById('formmeta').textContent), null, {timeout:60000});

  const L = () => page.evaluate(() => window.__sact.layout);
  const lay = await L();
  const meno = lay.boxes.find(b => /^☐ If you are pre or peri-menopausal/.test(b.label));
  const tamox = lay.boxes.find(b => /Tamoxifen\)\.$/.test(b.label));
  check(meno && tamox && tamox.segs.length === 1, 'menopausal item is its own line, not part of the Tamoxifen item');

  const word = t => lay.words.findIndex(w => w.text === t);
  const targets = ['Anastrazole*', 'Exemestane*', 'Fulvestrant*'];
  check(targets.every(t => word(t) >= 0) && word('Letrozole*') >= 0, 'the "*delete as appropriate" drugs are found as words');
  const dbl = async t => {
    const w = lay.words[word(t)];
    const cv = page.locator('#pages canvas').nth(w.page); await cv.scrollIntoViewIfNeeded(); const bb = await cv.boundingBox();
    const [W, H] = await page.evaluate(p => window.__sact.meta.sizes[p], w.page);
    await page.mouse.dblclick(bb.x + (w.x0 + w.x1) / 2 / W * bb.width, bb.y + (H - (w.y + w.size * 0.35)) / H * bb.height);
    await page.waitForTimeout(900);
  };
  for (const t of targets) await dbl(t);
  check(/3 words struck out/.test(await page.innerText('#markCount')), 'double-click strikes three words');
  await dbl('Fulvestrant*');
  check(/2 words struck out/.test(await page.innerText('#markCount')), 'double-click again restores a word');

  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
  const file = path.join(__dirname, 'output', 'abemaciclib-struck.pdf'); fs.mkdirSync(path.dirname(file), {recursive:true}); await dl.saveAs(file);
  const pdf = await PDFDocument.load(fs.readFileSync(file), {updateMetadata:false});
  check((pdf.getProducer() || '').startsWith(`SACT consent pre-filler ${version}`), `PDF Producer records version ${version} (${pdf.getProducer()})`);

  page.once('dialog', d => d.accept()); await page.click('#clearMarks'); await page.waitForTimeout(900);
  check(!/struck out/.test(await page.innerText('#markCount')), '"Clear ticks & typing" clears struck words');

  if (errors.length) { console.log('Page errors:', errors); failed++; }
  await browser.close();
  console.log(failed ? `${failed} problem(s)` : 'All passed. The struck-through PDF is in tests/output for a visual check.');
  process.exit(failed ? 1 : 0);
})();
