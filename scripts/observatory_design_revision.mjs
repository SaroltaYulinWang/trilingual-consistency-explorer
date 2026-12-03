/** Exact reversible Phase IV presentation authorization. Publication remains pending. */
import fs from'node:fs/promises';import path from'node:path';import crypto from'node:crypto';import assert from'node:assert/strict';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export async function observatoryPredecessor(name,bytes,root=process.cwd()){
 const file=path.join(root,'config/observatory_design_revision_2026-11-30.json');try{await fs.access(file);}catch{return bytes;}
 const m=JSON.parse(await fs.readFile(file,'utf8'));assert.equal(m.revision_id,'semantic-observatory-integration-2026-11-30');assert.equal(m.status,'IMPLEMENTATION_AUTHORIZED_PUBLICATION_PENDING');assert.equal(m.baseline_commit,'b53bb08f899ab835b47fc461dbbf5f1c6d3075a8');assert.equal(m.baseline_app_sha256,'094e85024a8577869a929b675f784438a1d5144f3438e1b3284d4db3c6def6eb');
 assert.deepEqual(m.changes.map(c=>c.function).sort(),['icon','commonHeader','commonFooter','home','grid','explorer','visualizations','codebook','learningReport','about'].sort());
 const app=await fs.readFile(path.join(root,'web/app.js'),'utf8');assert.equal(sha(app),m.current_app_sha256,'exact Phase IV render bytes');let old=app;
 for(const c of [...m.changes].reverse()){assert.ok(c.before.startsWith('function '+c.function+'('));assert.ok(c.after.startsWith('function '+c.function+'('));assert.equal(old.split(c.after).length-1,1,'unique rendering replacement');old=old.replace(c.after,c.before);}assert.equal(sha(old),m.baseline_app_sha256,'whole non-presentation application and exact predecessor');
 for(const[n,h]of Object.entries(m.presentation_files))assert.equal(sha(await fs.readFile(path.join(root,n))),h,n+' exact authorized presentation');
 assert.deepEqual(Object.keys(m.asset_changes),['web/favicon.svg']);for(const[n,c]of Object.entries(m.asset_changes)){assert.equal(sha(c.before),c.previous_sha256);assert.equal((await fs.readFile(path.join(root,n),'utf8')),c.after);assert.equal(sha(c.after),c.current_sha256);if(name===n)return Buffer.from(c.before);}
 if(name==='web/app.js')return Buffer.from(old);
 if(name==='web/index.html'){assert.equal(bytes.toString(),m.index_after);assert.equal(sha(m.index_before),m.baseline_index_sha256);return Buffer.from(m.index_before)}
 return bytes;
}
