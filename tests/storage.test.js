// "Clear all my settings from this computer" removes everything the tool stores (#5). No internet needed.
// Run:   npm run build && node tests/storage.test.js
const {chromium} = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(); await ctx.route(/version\.json/, r => r.abort());
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  let failed = 0;
  const check = (ok, what) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`); if (!ok) failed++; };
  await page.goto('file://' + path.resolve(__dirname, '../dist/sact-consent-prefiller.html'));
  // what a user would have stored
  await page.evaluate(async () => {
    localStorage.setItem('sactConsentPrefill.v2', JSON.stringify({name:'Test Person', title:'Test title'}));
    localStorage.setItem('sactConsentPrefill.crukList', '[]'); localStorage.setItem('sactConsentPrefill.piList', '[]');
    await new Promise(res => { const r = indexedDB.open('sactConsentPrefill', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { const tx = r.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put('x', 'formsFolder'); tx.oncomplete = () => { r.result.close(); res(); }; }; });
  });
  await page.reload(); await page.waitForTimeout(800);
  check(await page.inputValue('#sName') === 'Test Person', 'settings are loaded before clearing');
  await page.evaluate(() => { document.getElementById('settingsBox').open = true; });
  page.once('dialog', d => d.accept());
  await Promise.all([page.waitForEvent('load'), page.click('#clearAll')]); await page.waitForTimeout(800);
  const left = await page.evaluate(async () => ({
    keys:Object.keys(localStorage).filter(k => k.startsWith('sactConsentPrefill')),
    // the page reopens its (empty) database at start-up to look for a saved folder: check the record itself is gone
    folder:await new Promise(res => { const r = indexedDB.open('sactConsentPrefill', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('kv')) { db.close(); return res(undefined); }
        const q = db.transaction('kv').objectStore('kv').get('formsFolder'); q.onsuccess = () => { db.close(); res(q.result); }; }; }),
  }));
  check(await page.inputValue('#sName') === '', 'settings are gone after clearing');
  // the page writes fresh defaults when it starts again, so only the settings key may come back
  check(left.keys.every(k => k === 'sactConsentPrefill.v2') && !left.keys.includes('sactConsentPrefill.crukList') && !left.keys.includes('sactConsentPrefill.piList'), `saved CRUK lists removed (left: ${left.keys.join(', ') || 'none'})`);
  check(left.folder === undefined, 'saved forms folder (IndexedDB) removed');
  if (errors.length) { console.log('Page errors:', errors); failed++; }
  await browser.close();
  console.log(failed ? `${failed} problem(s)` : 'All passed.');
  process.exit(failed ? 1 : 0);
})();
