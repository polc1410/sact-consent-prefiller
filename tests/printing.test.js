// Leaving out the "Guidance for health professionals" page (#2) and starting patient information on a new sheet (#3),
// checked on the live CRUK "Bevacizumab with Oxaliplatin - Capecitabine (CAPOX)" form, which has a 6-page form and two leaflets.
// Run:   npm run build && node tests/printing.test.js
const {chromium} = require('playwright');
const {PDFDocument, PDFName} = require('pdf-lib');
const path = require('path'), fs = require('fs');
(async () => {
  const proxy = process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY} : undefined;
  const browser = await chromium.launch({proxy});
  const ctx = await browser.newContext({viewport:{width:1400, height:1000}, acceptDownloads:true});
  await ctx.route(/version\.json/, r => r.abort());
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  let failed = 0;
  const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) failed++; };
  await page.goto('file://' + path.resolve(__dirname, '../dist/sact-consent-prefiller.html'));
  await page.click('#openCruk');
  await page.waitForFunction(() => /forms,|reach/.test(document.getElementById('crukStatus').textContent), null, {timeout:60000});
  await page.fill('#crukSearch', 'Bevacizumab with Oxaliplatin');
  await page.locator('#crukList .it', {hasText:'CAPOX'}).first().click();
  await page.waitForSelector('#piList .pi input', {timeout:60000});
  const formPages = await page.evaluate(() => window.__sact.meta.sizes.length);
  fs.mkdirSync(path.join(__dirname, 'output'), {recursive:true});
  const out = async name => {
    await page.waitForTimeout(3000);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
    const file = path.join(__dirname, 'output', `printing-${name}.pdf`); await dl.saveAs(file);
    const doc = await PDFDocument.load(fs.readFileSync(file));
    return {doc, n:doc.getPageCount(), prefs:String(doc.catalog.lookup(PDFName.of('ViewerPreferences')) || '')};
  };
  const blank = p => !p.node.Contents();   // pages added by the tool for double-sided printing have no content

  check(await page.isChecked('#omitGuide') && await page.isChecked('#oddStart'), 'both options are on by default');
  let r = await out('form-only');
  check(r.n === formPages - 1, `guidance page left out (${r.n} of ${formPages} pages)`);
  const text = await page.evaluate(async b => {   // the note on the page before
    const d = await pdfjsLib.getDocument({data:new Uint8Array(b), isEvalSupported:false}).promise;
    const tc = await (await d.getPage(d.numPages)).getTextContent(); return tc.items.map(i => i.str).join(' ');
  }, [...fs.readFileSync(path.join(__dirname, 'output', 'printing-form-only.pdf'))]);
  check(/next page \(Guidance for health professionals\) has been omitted intentionally/.test(text) && /assets\.ctfassets\.net/.test(text), 'note on the page before, with the form\'s address');

  const boxes = page.locator('#piList .pi input');
  for (let i = 0; i < await boxes.count(); i++) { await boxes.nth(i).check(); await page.waitForTimeout(4000); }
  r = await out('with-leaflets');
  const starts = [];   // where each leaflet starts: the first page after a blank or after the form
  r.doc.getPages().forEach((p, i) => { if (i >= formPages - 1 && !blank(p) && (i === formPages - 1 || blank(r.doc.getPages()[i - 1]))) starts.push(i + 1); });
  check(starts.length >= 2 && starts.every(s => s % 2 === 1), `each leaflet starts on an odd page (pages ${starts.join(', ')})`);
  check(/DuplexFlipLongEdge/.test(r.prefs) && /PrintScaling \/None/.test(r.prefs), 'PDF asks for double-sided printing at full size');

  await page.uncheck('#omitGuide'); await page.uncheck('#oddStart');
  r = await out('options-off');
  check(!r.doc.getPages().some(blank) && !r.prefs, 'options off: guidance page kept, no blank pages, no print preferences');

  // an older template (CLL Bendamustine – Rituximab, v3): the heading is split over two lines and the footer says "Date of issue and version:"
  await page.check('#omitGuide');
  await page.click('#openCruk'); await page.fill('#crukSearch', 'Bendamustine');
  await page.locator('#crukList .it', {hasText:/Bendamustine . Rituximab/}).filter({has:page.locator('small', {hasText:/CLL|Chronic Lymphocytic/i})}).first().click();
  await page.waitForFunction(() => /Bendamustine/.test(document.getElementById('formmeta').textContent) && /tick boxes/.test(document.getElementById('formmeta').textContent), null, {timeout:60000});
  const old = await page.evaluate(() => ({pages:window.__sact.meta.sizes.length, version:window.__sact.meta.version, guide:!!window.__sact.layout.guide}));
  r = await out('older-template');
  check(old.guide && old.version && r.n === old.pages - 1, `older template: version ${old.version} read, guidance page left out (${r.n} of ${old.pages} pages)`);

  if (errors.length) { console.log('Page errors:', errors); failed++; }
  await browser.close();
  console.log(failed ? `${failed} problem(s)` : 'All passed. The PDFs are in tests/output for a visual check.');
  process.exit(failed ? 1 : 0);
})();
