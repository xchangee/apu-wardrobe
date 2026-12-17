// Repeatable checks on the actual chart files, timing windows and persistent
// rewards. The integration tests in live.mjs cover the HTML and audio clock.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {chart,limits,rank,Session,PASS} from '../src/engine.mjs';
import {songs,looks,FINALE,modes} from '../src/collection.mjs';
import {settle,restore,completed,canPlay,showOrder} from '../src/save.mjs';

const base=fileURLToPath(new URL('../',import.meta.url)),data=s=>JSON.parse(fs.readFileSync(path.join(base,'assets/music/'+s.id+'.json')));
const summary={scores:[],notes:0,holds:0,chords:0,cues:0,charts:0};
assert.equal(looks.length,18);
assert.equal(songs.length,7);
const single=(lane,at,span=0,cue=-1)=>({id:0,lane,at,end:at+span,cue,bar:0});
const timing=(n,d,t,release)=>{
  const s=new Session([n],d);
  s.press(n.lane,t);
  s.lift(n.lane,release??t+.012);
  s.tick(n.end+1);
  return s.result();
};
for(const [value,letter] of [[0,'D'],[PASS-1,'D'],[PASS,'C'],[710000,'B'],[820000,'A'],[930000,'S'],[999999,'S'],[1000000,'SS']])
  assert.equal(rank(value),letter);
for(const [d,l] of limits.entries()){
  const tap=single(2,4),hold=single(1,4,1);
  for(const dir of [-1,1])for(const [limit,score] of [
    [l.perfect-.001,1e6],[l.perfect+.001,800000],[l.good-.001,800000],
    [l.good+.001,500000],[l.window-.001,500000],[l.window+.001,0]]){
    assert.equal(timing(tap,d,4+dir*limit).score,score);
  }
  assert.equal(timing(hold,d,4,5-l.tail-.005).counts.miss,1);
  assert.equal(timing(hold,d,4,5-l.tail+.005).score,1e6);
  const test=new Session([hold,single(3,6)],d);
  test.press(1,4);test.press(1,4.01);test.releaseInputs();test.tick(5.1);
  assert.equal(test.combo,1);assert.equal(test.score,500000);
  test.press(0,5.4);test.lift(0,5.5);
  assert.equal(test.combo,0);
  test.press(3,6);
  assert.equal(test.result().full,false);assert.equal(test.score,910000);
}
const original=restore(),tour=restore();
assert.equal(original.unlocked.length,6);assert.equal(canPlay(tour,songs[FINALE]),false);
const fail=restore({level:-10,track:FINALE,options:{timing:1e6,music:'bad',light:'yes',speed:15},outfit:[1],record:null,unlocked:[-1,99]});
assert.deepEqual(fail,original);assert.deepEqual(restore(null),original);
for(const s of songs){
  const spec=data(s);
  assert.equal(spec.id,s.id);assert.equal(spec.bpm,s.bpm);
  assert.equal(canPlay(tour,s),true);
  const order=showOrder(tour,s),counts=[];
  const versions=modes.map((_,level)=>chart(spec,level));
  for(const [level,notes] of versions.entries()){
    assert.deepEqual(notes,chart(spec,level));
    assert.equal(notes[0].at,4*60/spec.bpm);
    assert(notes.at(-1).end<spec.seconds-.45);
    const home=[-1,-1,-1,-1],labels=[],desc=s.id+' '+level;
    let pairs=0;
    for(const [i,n] of notes.entries()){
      assert.equal(n.id,i);assert(n.lane>=0&&n.lane<4);
      assert(n.at>=0&&n.end>=n.at);
      if(i)assert(n.at>=notes[i-1].at);
      assert(n.at-home[n.lane]>.275,desc+' overlapping lane');
      home[n.lane]=n.end;
      const hands=home.flatMap((end,k)=>end>=n.at-.061?[k<2?0:1]:[]);
      assert(hands.length<=2,desc+' three fingers required');
      assert.equal(new Set(hands).size,hands.length,desc+' two fingers on one hand');
      if(n.at===notes[i-1]?.at)pairs++;
      if(n.cue>=0){
        assert.equal(n.at,n.end);labels.push(n.cue);
        assert.equal(n.bar,spec.changes[n.cue]);
      }
    }
    assert.deepEqual(labels,s.changes.map((_,i)=>i));if(!level)assert.equal(pairs,0);
    const session=new Session(notes,level);
    const actions=notes.flatMap(n=>[[n.at,n.lane,'press'],[Math.max(n.at+.063,n.end+.008),n.lane,'lift']]).sort((a,b)=>a[0]-b[0]);
    for(const [t,l,act] of actions)session[act](l,t);
    session.tick(spec.seconds);
    const perfect=session.result();
    assert(session.done);assert.equal(perfect.full,true);assert.equal(perfect.maxCombo,notes.length);
    assert.equal(perfect.score,1e6);assert.equal(perfect.counts.perfect,notes.length);assert.deepEqual(perfect.swaps,labels);
    const empty=new Session(notes,level);
    empty.tick(spec.seconds);assert(empty.done);assert.equal(empty.score,0);assert.equal(empty.counts.miss,notes.length);
    if(level===s.i%3){
      const award=settle(tour,s,level,perfect,order);
      assert.equal(award.encore,s.i===FINALE-1);
      assert.equal(award.finale,s.i===FINALE);
      assert.equal(award.added.length,s.i===FINALE?0:2);
      const retry=settle(tour,s,level,empty.result(),order);
      assert(!retry.high&&!retry.debut&&!retry.encore&&!retry.finale);
      assert.equal(tour.record[s.id][level].score,1e6);
    }
    counts.push(notes.length);
    summary.notes+=notes.length;summary.holds+=notes.filter(n=>n.end>n.at).length;
    summary.chords+=pairs;summary.cues+=labels.length;summary.charts++;
  }
  assert(counts[0]<counts[1]&&counts[1]<counts[2]);
  summary.scores.push([s.name,...counts]);
}
assert.equal(tour.unlocked.length,18);assert.equal(completed(tour),6);
const reload=restore(JSON.parse(JSON.stringify(tour)));
assert.equal(canPlay(reload,songs[FINALE]),true);assert.deepEqual(reload.record,tour.record);
for(const s of songs)for(const o of looks){
  reload.outfit[s.i]=o.id;
  const order=showOrder(reload,s);
  assert.equal(order[0],o.id);assert.equal(order.length,s.changes.length+1);
  assert.equal(new Set(order).size,order.length);
}
const lost=restore();
const cherry=songs[0],bonus=new Session(chart(data(cherry),0),0);
for(const n of bonus.notes)if(n.cue===1){bonus.press(n.lane,n.at);bonus.lift(n.lane,n.at+.02);}
bonus.tick(70);
assert.equal(bonus.result().pass,false);
assert.deepEqual(settle(lost,cherry,0,bonus.result(),showOrder(lost,cherry)).added,[2]);
assert.equal(completed(lost),0);
summary.ok=true;
const dir=path.resolve(base,'../../test-results/beat-show');fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'rules.json'),JSON.stringify(summary,null,2));
console.log(summary);
