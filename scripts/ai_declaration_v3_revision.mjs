/** Exact, reversible researcher-authorized disclosure update. Historical hashes remain intact. */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const parse=s=>JSON.parse(s.match(/export const aiDeclaration = ([\s\S]*?);\s*\nexport const examplePrompts/)[1]);
export async function verifyAiDeclarationOrder(root=process.cwd()) {
 let m;
 try{m=JSON.parse(await fs.readFile(path.join(root,'config/ai_declaration_v3_order_2026-12-01.json'),'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}
 assert.equal(m.revision_id,'researcher-authorized-ai-v3-section-order-2026-12-01');
 assert.equal(m.status,'LOCAL_ONLY_PUBLICATION_PENDING');
 assert.deepEqual(Object.keys(m.files),['web/content.js','docs/AI_Use_Declaration_v3_EN.md','docs/AI_Use_Declaration_v3_ZH.md']);
 const predecessors={};let currentContent;
 for(const [name,c]of Object.entries(m.files)) {
  const text=await fs.readFile(path.join(root,name),'utf8');assert.equal(sha(text),c.current_sha256,name+' exact authorized order');
  assert.equal(text.split(c.after).length-1,1);const old=text.replace(c.after,c.before);assert.equal(sha(old),c.previous_sha256,name+' exact pre-order bytes');
  predecessors[name]=old;if(name==='web/content.js')currentContent=text;
 }
 const before=parse(predecessors['web/content.js']),after=parse(currentContent);
 for(const lang of ['en','zh']) {
  assert.deepEqual(before[lang].map(s=>s.id),['verification','tools','prompts','learning']);
  assert.deepEqual(after[lang],[before[lang][1],before[lang][0],...before[lang].slice(2)],'only complete section order changes');
 }
 for(const n of ['docs/AI_Use_Declaration_v3_EN.md','docs/AI_Use_Declaration_v3_ZH.md']) {
  const parts=predecessors[n].split('\n## ');assert.equal(parts.length,5);[parts[1],parts[2]]=[parts[2],parts[1]];
  assert.equal(await fs.readFile(path.join(root,n),'utf8'),parts.join('\n## '),'document order only');
 }
 return {revision:m,predecessors,currentContent};
}
export async function verifyAiDeclarationV3(root=process.cwd()) {
 const m=JSON.parse(await fs.readFile(path.join(root,'config/ai_declaration_v3_revision_2026-12-01.json'),'utf8'));
 assert.equal(m.revision_id,'researcher-authorized-ai-disclosure-v3-2026-12-01');
 assert.equal(m.recorded_date,'2026-12-01');
 assert.equal(m.status,'RESEARCHER_AUTHORIZED_LOCAL_REVISION_PUBLICATION_PENDING');
 assert.equal(m.file,'web/content.js');
 const amendment=JSON.parse(await fs.readFile(path.join(root,'config/editorial_amendment_2026-11-25.json'),'utf8'));
 assert.equal(m.previous_sha256,amendment.current_sha256,'v3 must extend the exact prior approved publication');
 const order=await verifyAiDeclarationOrder(root);
 const current=order?.predecessors[m.file]??await fs.readFile(path.join(root,m.file),'utf8');
 assert.equal(sha(current),m.current_sha256,'exact authorized AI v3 content');
 assert.equal(m.changes.length,1);assert.equal(m.changes[0].component,'aiDeclaration');
 const c=m.changes[0];
 for(const s of [c.before,c.after])assert.match(s,/^export const aiDeclaration = \{[\s\S]*\};\s*$/);
 assert.equal(current.split(c.after).length-1,1,'one exact declaration replacement');
 const predecessor=current.replace(c.after,c.before);
 assert.equal(sha(predecessor),m.previous_sha256,'complete predecessor; all other content bytes unchanged');
 const d=parse(current),old=parse(predecessor);
 assert.deepEqual(d.en.map(s=>s.title),['My Research Contributions','AI Tools and Their Roles','Effective Prompt Design','Critical Evaluation and Reflection']);
 assert.deepEqual(d.zh.map(s=>s.title),['我的研究貢獻','AI 工具及其角色','有效的提示語設計','批判性評估與反思']);
 assert.deepEqual(d.en.map(s=>s.id),['verification','tools','prompts','learning']);
 for(const [i,s]of d.en.entries()){assert.equal(s.id,d.zh[i].id);assert.equal(s.paragraphs.length,d.zh[i].paragraphs.length);}
 for(const [i,s]of m.approved_english_opening.entries()){
  assert.equal(d.en[i].id,s.id);assert.equal(d.en[i].title,s.title);
  assert.deepEqual(d.en[i].paragraphs.slice(0,3),s.paragraphs,'exact six researcher-supplied English paragraphs');
 }
 const prompt=old.en.find(s=>s.id==='prompts').paragraphs[1];assert.equal(m.authentic_prompt,prompt);
 for(const lang of ['en','zh'])assert.equal(d[lang][2].paragraphs[1],prompt,'authentic quoted prompt unchanged');
 assert.ok((await fs.readFile(path.join(root,'config/annotation_prompt.md'),'utf8')).includes(prompt.slice(2,-2)));
 assert.equal(d.en[2].paragraphs[3],old.en.find(s=>s.id==='prompts').paragraphs[3],'documented technical prompt example unchanged');
 assert.ok(d.en[1].paragraphs[1].endsWith('For AI-assisted annotation, I used `gpt-6.1-sol` through Codex CLI.'));
 assert.ok(d.en[1].paragraphs[3].includes('post-unblinding qualitative analysis'));
 for(const [lang,source]of Object.entries(m.sources)) {
  const b=order?Buffer.from(order.predecessors[source.path]):await fs.readFile(path.join(root,source.path));assert.equal(sha(b),source.sha256,lang+' v3 source');
  const sections=[...b.toString().matchAll(/^## (.+)\n\n([\s\S]*?)(?=\n## |$(?![\s\S]))/gm)].map((x,i)=>({id:d[lang][i].id,title:x[1],paragraphs:x[2].trim().split(/\n\n/)}));
  assert.deepEqual(sections,d[lang],lang+' exact document/rendered content equivalence');
 }
 return {revision:m,declaration:order?parse(order.currentContent):d,predecessor,currentSha256:sha(order?.currentContent??current)};
}
export async function aiDeclarationV3Predecessor(bytes,root=process.cwd()) {
 const checked=await verifyAiDeclarationV3(root);
 assert.equal(sha(bytes),checked.currentSha256,'same current declaration input');
 return Buffer.from(checked.predecessor);
}
