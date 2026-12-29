import test from "node:test";
import assert from "node:assert/strict";
import {EDITIONS,DEFAULT,normalize,arrange,createBench} from "../site/model.mjs";
function oracle(n,direction,first){
  const physical=Array.from({length:n},(_,i)=>i+1);
  const frontPhysical=direction==="ltr"?physical:[...physical].reverse();
  const backPhysical=[...frontPhysical].reverse();
  const logical=new Map();
  for(const [i,p] of frontPhysical.entries()) logical.set("front:"+p,i+1);
  for(const [i,p] of backPhysical.entries()) logical.set("back:"+p,n+i+1);
  const front=physical.map(p=>logical.get("front:"+p));
  const back=[...physical].reverse().map(p=>logical.get("back:"+p));
  const kinds=[];
  for(let i=0;i<n-1;i++) kinds.push(i%2?(first==="valley"?"mountain":"valley"):first);
  const reverse=kinds.slice().reverse().map(k=>k==="valley"?"mountain":"valley");
  return {front,back,kinds,reverse,logical};
}
test("independent logical permutation and physical mirror oracle",()=>{
  let cases=0;
  for(const edition of Object.keys(EDITIONS))
  for(let n=3;n<=6;n++)
  for(const direction of ["ltr","rtl"])
  for(const first of ["valley","mountain"]){
    const m=arrange({edition,panels:n,direction,first}),x=oracle(n,direction,first);
    assert.deepEqual(m.front.panels.map(p=>p.logical),x.front);
    assert.deepEqual(m.back.panels.map(p=>p.logical),x.back);
    assert.deepEqual(m.front.hinges.map(h=>h.kind),x.kinds);
    assert.deepEqual(m.back.hinges.map(h=>h.kind),x.reverse);
    assert.deepEqual(m.reading.map(p=>p.logical),Array.from({length:2*n},(_,i)=>i+1));
    for(let physical=1;physical<=n;physical++){
      const front=m.front.panels.find(p=>p.physical===physical);
      const back=m.back.panels.find(p=>p.physical===physical);
      assert.equal(front.slot+back.slot,n+1);
      assert.equal(front.logical,x.logical.get("front:"+physical));
      assert.equal(back.logical,x.logical.get("back:"+physical));
      assert.equal(front.logical+back.logical,2*n+1);
    }
    for(let i=0;i<n-1;i++){
      const front=m.front.hinges[i],back=m.back.hinges[n-i-2];
      assert.equal(front.physical,back.physical);
      assert.notEqual(front.kind,back.kind);
    }
    for(const p of m.reading) assert.equal(p.label,EDITIONS[edition][p.logical-1]);
    cases++;
  }
  assert.equal(cases,64);
});
test("exact default, bounds and complete state restoration",()=>{
  const m=arrange(DEFAULT);
  assert.deepEqual(m.front.panels.map(p=>p.logical),[1,2,3,4]);
  assert.deepEqual(m.back.panels.map(p=>p.logical),[5,6,7,8]);
  assert.deepEqual(normalize({edition:"__proto__",panels:99,first:"bad"}),
    {edition:"letter",panels:6,direction:"ltr",first:"valley"});
  const b=createBench();
  assert.equal(b.apply(DEFAULT),false);
  assert.ok(b.apply({edition:"folio",panels:5,direction:"rtl",first:"mountain"}));
  assert.ok(b.undo());
  assert.deepEqual(b.state,DEFAULT);
  for(let i=0;i<40;i++) b.apply({...DEFAULT,panels:3+i%4});
  assert.equal(b.depth,32);
  b.reset();
  assert.deepEqual(b.state,DEFAULT);
  assert.equal(b.depth,0);
});
