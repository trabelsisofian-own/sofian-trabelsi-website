// Update the public request-status list (only SHA-256 hashes of reference numbers are stored).
//   node tools/mawadda_status.mjs set <MW-XXXXX> <received|review|need|confirmed|issued> ["Arabic note"] ["German note"]  (notes without names)
//   node tools/mawadda_status.mjs remove <MW-XXXXX>
// then commit and push assets/mawadda/status.json.
import fs from 'fs'; import crypto from 'crypto';
const [,, cmd, ref, state, note, noteDe] = process.argv;
const f = new URL('../assets/mawadda/status.json', import.meta.url);
const ok = ['received', 'review', 'need', 'confirmed', 'issued'];
if (!['set', 'remove'].includes(cmd) || !ref || (cmd === 'set' && !ok.includes(state))) { console.log('usage: set <ref> <' + ok.join('|') + '> [note]  |  remove <ref>'); process.exit(1); }
const h = crypto.createHash('sha256').update(ref.replace(/[\s-]/g, '').toUpperCase()).digest('hex');
const db = JSON.parse(fs.readFileSync(f, 'utf8'));
if (cmd === 'remove') delete db[h]; else db[h] = {s: state, n: note || '', nd: noteDe || '', d: new Date().toISOString().slice(0, 10)};
fs.writeFileSync(f, JSON.stringify(db, null, 1) + '\n');
console.log(cmd, ref.toUpperCase(), state || '', '->', Object.keys(db).length, 'entries');
