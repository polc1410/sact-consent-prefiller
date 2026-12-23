// Builds one self-contained, offline-capable HTML file from template.html.
//   node build.js            -> dist/sact-consent-prefiller.html (generic defaults)
//   node build.js --personal personal-defaults.js out.html  -> a copy with your own defaults baked in
const fs = require('fs'), path = require('path');
const dir = __dirname;
const esc = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
let t = fs.readFileSync(path.join(dir, 'template.html'), 'utf8');
const lib = f => esc(fs.readFileSync(require.resolve(f, {paths:[dir, path.join(dir, '..')]}), 'utf8'));
const put = (marker, src) => { t = t.replace(marker, () => src); };
put('/*PDFLIB*/', lib('pdf-lib/dist/pdf-lib.min.js'));
put('/*PDFJS*/', lib('pdfjs-dist/build/pdf.min.js'));
put('/*PDFWORKER*/', lib('pdfjs-dist/build/pdf.worker.min.js'));
const args = process.argv.slice(2);
// stamp the version (package.json), build date and personal/public into the page
const version = JSON.parse(fs.readFileSync(path.join(dir, '..', 'package.json'), 'utf8')).version;
const app = {version, built:new Date().toISOString().slice(0, 10), personal:args[0] === '--personal'};
const appLine = /const APP = \{[^\n]*\}; \/\/ APPINFO/;
if (!appLine.test(t)) throw new Error('APPINFO line not found in template.html');
t = t.replace(appLine, () => `const APP = ${JSON.stringify(app)}; // APPINFO`);
let out = path.join(dir, '..', 'dist', 'sact-consent-prefiller.html');
if (args[0] === '--personal') {
  const defaults = fs.readFileSync(path.resolve(args[1]), 'utf8').trim();
  t = t.replace(/\/\/ DEFAULTS-START[\s\S]*?\/\/ DEFAULTS-END/, () => '// DEFAULTS-START\n' + defaults + '\n// DEFAULTS-END');
  out = path.resolve(args[2]);
}
fs.mkdirSync(path.dirname(out), {recursive:true});
fs.writeFileSync(out, t);
console.log(`${out} (${(t.length / 1e6).toFixed(2)} MB, version ${version}${app.personal ? ', personal' : ''})`);
