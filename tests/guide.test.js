import test from 'node:test';
import assert from 'node:assert/strict';
import {lookup,retrieve,language} from '../site/guide.js';
test('questions map to portfolio evidence',()=>{
 for(const [q,id] of [['Show me the AI project','workspace'],['Jak testujesz frontend?','faultlab'],['Tell me about Growlo','growlo'],['What has Marcin built?','work'],['Jakie masz doświadczenie?','about']]) assert.equal(retrieve(q)?.id,id);
 assert.equal(retrieve('weather forecast'),null);assert.equal(language('Jak testujesz frontend?'),'pl');
});
test('uses only validated model selections and releases the session',async()=>{
 let disposed=false;
 const model={availability:async()=>'available',create:async()=>({prompt:async()=>'fake-link',destroy(){disposed=true;}})};
 const answer=await lookup('Who is Marcin?',new AbortController().signal,model);
 assert.equal(answer.record,null);assert.equal(disposed,true);
});
test('recovers from model errors',async()=>{
 const answer=await lookup('AI workspace',new AbortController().signal,{availability(){throw Error();}});
 assert.equal(answer.record.id,'workspace');assert.equal(answer.mode,'Local search');
});
