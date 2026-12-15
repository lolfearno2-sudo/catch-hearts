import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advance, freshRound, nextNote, phrases} from '../round.js';

function run(s,time,radius,steer=()=>({}),events=[],rng=()=>.5){
  for(let i=0;i<time*120;i++)
    advance(s,1/120,steer(s),radius,(item,hit)=>events.push({gold:item.gold,hit}),rng);
  return events;
}
test('A new round starts in the centre. One catch counts exactly once.',()=>{
  const s=freshRound();
  assert.deepEqual([s.x,s.lives,s.score],[.5,3,0]);
  const events=run(s,3.92,.08);
  assert.deepEqual([events.length,s.lives,s.score],[1,3,1]);
});
test('After three misses scoring stops, including on subsequent frames.',()=>{
  const s=freshRound();
  const events=run(s,20,.08,()=>({target:0}));
  assert.equal(s.lives,0);
  assert.equal(events.filter(e=>!e.hit).length,3);
  const snapshot=JSON.stringify(s);
  run(s,5,.08);
  assert.equal(JSON.stringify(s),snapshot);
});
test('Uninterrupted arrow input cannot take the basket outside the screen.',()=>{
  const s=freshRound();
  run(s,.82,.1,()=>({direction:1}));
  assert.equal(s.x,1);
  run(s,1.1,.1,()=>({direction:-1}));
  assert.equal(s.x,0);
});
test('The narrowest landing window is reachable at full speed and gold gives 3 points.',()=>{
  let seed=24;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for (let i=0;i<15;i++){
    const s=freshRound();
    const follow=s=>({direction:Math.sign((s.items[0]?.x??s.x)-s.x)});
    const events=run(s,110,.045,follow,[],rng);
    assert.equal(s.lives,3);
    assert.ok(events.length>100);
    assert.equal(s.caught,events.length);
    assert.equal(s.score,events.reduce((sum,e)=>sum+(e.gold?3:1),0));
    assert.ok(events[4].gold);
  }
});
test('Every phrase appears once per set and the next set starts differently.',()=>{
  const seen=[];
  let last;
  for(let i=0;i<60;i++){
    const cards=phrases.map(()=>nextNote(seen));
    assert.notEqual(cards[0],last);
    assert.equal(new Set(cards).size,7);
    last=cards.at(-1);
  }
});
