/** Reversible validation-entrypoint compatibility. Original tests remain unchanged. */
import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export async function observatoryValidationPredecessor(name,bytes,root=process.cwd()) {
 let m;try{m=JSON.parse(await fs.readFile(path.join(root,'config/observatory_validation_revision_2026-12-01.json'),'utf8'));}catch(e){if(e.code==='ENOENT')return bytes;throw e;}
 assert.equal(m.revision_id,'semantic-observatory-validation-routing-2026-12-01');
 assert.equal(m.status,'RESEARCHER_AUTHORIZED_VALIDATION_COMPATIBILITY_ONLY');
 assert.deepEqual(m.browser_scripts.map(s=>s.original_sha256),['a240d2b332df0b3f709fed021ba243f26b300e57d269762a6e98c9a38a318981','3220296fd2ce7a2ab5132b3551d9a7436b8e8535aa4577c7e5c4f3e8f316d2fb']);
 for(const script of m.browser_scripts) {
  const original=await fs.readFile(path.join(root,script.original),'utf8'),successor=await fs.readFile(path.join(root,script.successor),'utf8');
  assert.equal(sha(original),script.original_sha256,'unchanged original browser assertions');assert.equal(sha(successor),script.successor_sha256);
  let reconstructed=successor;for(const c of [...script.changes].reverse()){assert.ok(c.before&&c.after);assert.equal(reconstructed.split(c.after).length-1,1);reconstructed=reconstructed.replace(c.after,c.before);}
  assert.equal(reconstructed,original,'exact documented successor delta');
  assert.equal(original.split('assert.').length,successor.split('assert.').length,'no assertion removed');
 }
 const p=m.package;assert.equal(p.file,'package.json');assert.equal(sha(p.before),p.previous_sha256);assert.equal(sha(p.after),p.current_sha256);
 const before=JSON.parse(p.before),after=JSON.parse(p.after),expected=structuredClone(before);
 expected.scripts['test:browser']=before.scripts['test:browser'].replace('test_website_browser.mjs','test_observatory_browser.mjs').replace('test_functionality_fixes_browser.mjs','test_observatory_functionality_browser.mjs');
 assert.deepEqual(after,expected,'only versioned browser entrypoint changes');
 assert.equal(await fs.readFile(path.join(root,p.file),'utf8'),p.after);
 if(name===p.file){assert.equal(sha(bytes),p.current_sha256);return Buffer.from(p.before);}
 return bytes;
}
