const test = require('node:test');
const assert = require('node:assert/strict');
const {splitText,vectors,cosine,rank,summarize}=require('./engine.js');
test('punctuation and newlines',()=>assert.deepEqual(splitText('One. Two?\nThree'),['One.','Two?','Three']));
test('Unicode and case folding',()=>{
  const [a,b]=vectors(['شہر SKY','شہر sky']);
  assert.ok(Math.abs(cosine(a,b)-1)<1e-12);
});
test('disjoint terms',()=>assert.equal(cosine(...vectors(['cat','dog'])),0));
test('isolated nodes redistribute mass',()=>{
  const scores=rank([[0,1,0],[1,0,0],[0,0,0]]);
  assert.ok(Math.abs(scores.reduce((a,b)=>a+b)-1)<1e-10);
  assert.ok(scores[0]>scores[2]);
});
test('bridge outranks endpoints',()=>assert.equal(summarize('dog\ndog cat\ncat',1).summary,'dog cat'));
test('penalty avoids a repeat',()=>{
  const text='blue\nblue\nblue red';
  assert.equal(summarize(text,2,0).summary,'blue blue');
  assert.equal(summarize(text,2,1).summary,'blue blue red');
});
test('retains source order and clamps count',()=>assert.equal(summarize('A. B. C.',6).summary,'A. B. C.'));
test('invalid input',()=>{
  assert.throws(()=>summarize(''));
  assert.throws(()=>summarize('x',0));
  assert.throws(()=>summarize('x',2,2));
});
