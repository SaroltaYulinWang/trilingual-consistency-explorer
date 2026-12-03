import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {verifyAiDeclarationV3,verifyAiDeclarationOrder} from '../scripts/ai_declaration_v3_revision.mjs';
import * as current from '../web/content.js';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
test('v3 bilingual publication matches exact source, order and researcher-supplied opening',async()=>{
 const v=await verifyAiDeclarationV3();assert.deepEqual(v.declaration,current.aiDeclaration);
 for(const lang of ['en','zh'])assert.equal(current.aiDeclaration[lang].length,4);
 assert.equal(current.aiDeclaration.en.find(s=>s.id==='verification').paragraphs.length,3);
 assert.ok(current.aiDeclaration.en.find(s=>s.id==='tools').paragraphs[3].includes('Only BR015'));
});
test('authorized first-two-section swap preserves both complete bilingual objects and all document text',async()=>{
 const v=await verifyAiDeclarationOrder();assert.ok(v);
 for(const lang of ['en','zh'])assert.deepEqual(current.aiDeclaration[lang].map(s=>s.id),['tools','verification','prompts','learning']);
});
test('all content exports outside the declaration retain exact prior values',async()=>{
 const v=await verifyAiDeclarationV3();
 // Self-contained content module has no imports. Load the checked predecessor in memory.
 const old=await import('data:text/javascript;base64,'+Buffer.from(v.predecessor).toString('base64'));
 assert.deepEqual(Object.keys(old),Object.keys(current));
 for(const key of Object.keys(current))if(key!=='aiDeclaration')assert.deepEqual(current[key],old[key],key);
 assert.deepEqual(current.learningSections.find(s=>s.id==='analysis').subsections,old.learningSections.find(s=>s.id==='analysis').subsections);
});
test('authentic quote and documented Heatmap prompt context remain unchanged',async()=>{
 const v=await verifyAiDeclarationV3();
 const old=await import('data:text/javascript;base64,'+Buffer.from(v.predecessor).toString('base64'));
 for(const lang of ['en','zh'])for(const i of [1,3])assert.equal(current.aiDeclaration[lang][2].paragraphs[i],old.aiDeclaration[lang].find(s=>s.id==='prompts').paragraphs[i]);
 assert.match(current.aiDeclaration.en[3].paragraphs[0],/^An independent audit identified/);
 assert.match(current.aiDeclaration.en[3].paragraphs[1],/not independent human linguistic validation/);
});
async function negative(mutate,expected){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'wtd-ai-v3-negative-'));
 try{
  for(const n of ['web/content.js','config/ai_declaration_v3_revision_2026-12-01.json','config/editorial_amendment_2026-11-25.json','config/annotation_prompt.md','docs/AI_Use_Declaration_v3_EN.md','docs/AI_Use_Declaration_v3_ZH.md']){await fs.mkdir(path.dirname(path.join(root,n)),{recursive:true});await fs.copyFile(n,path.join(root,n));}
  // Keep the original v3 negative assertions on their exact verified predecessor.
  // The separate order test above verifies the later complete-section swap.
  const order=await verifyAiDeclarationOrder();
  for(const [n,text]of Object.entries(order.predecessors))await fs.writeFile(path.join(root,n),text);
  const mPath=path.join(root,'config/ai_declaration_v3_revision_2026-12-01.json'),m=JSON.parse(await fs.readFile(mPath));
  await mutate(root,m);await fs.writeFile(mPath,JSON.stringify(m));
  await assert.rejects(verifyAiDeclarationV3(root),expected);
 }finally{await fs.rm(root,{recursive:true,force:true});}
}
test('refreshing a current hash cannot authorize an unrelated research-content edit',async()=>negative(async(root,m)=>{
 const n=path.join(root,'web/content.js'),s=await fs.readFile(n,'utf8'),t=s.replace('No second independent human annotator','A second independent human annotator');assert.notEqual(t,s);await fs.writeFile(n,t);m.current_sha256=sha(t);
},/complete predecessor/));
test('refreshing hashes and reversible text cannot authorize changing the authentic quote',async()=>negative(async(root,m)=>{
 const n=path.join(root,'web/content.js'),s=await fs.readFile(n,'utf8'),quote='Routine grammar and conventional idioms do not automatically create variation.',replacement='Routine grammar always creates variation.';
 const changedBlock=m.changes[0].after.replaceAll(quote,replacement),t=s.replace(m.changes[0].after,changedBlock);assert.notEqual(t,s);await fs.writeFile(n,t);m.current_sha256=sha(t);m.changes[0].after=changedBlock;
},/authentic quoted prompt/));
