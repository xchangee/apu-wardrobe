// The game has one clock, in seconds from the start of the audio buffer.
// Render frames sample this state. Inputs are timestamped independently.
export const limits=[
  {perfect:.094,good:.166,window:.238,tail:.135,lead:1.84},
  {perfect:.078,good:.142,window:.195,tail:.117,lead:1.56},
  {perfect:.062,good:.112,window:.157,tail:.094,lead:1.36}
];
export const PASS=600000;
export const rank=score=>score===1000000?'SS':score>=930000?'S':score>=820000?'A':score>=710000?'B':score>=PASS?'C':'D';
const walks=[
  [0,1,2,3,2,1,0,2], [3,2,1,0,1,2,3,1],
  [1,2,0,3,1,3,2,0], [0,2,1,3,2,0,3,1],
  [3,1,2,0,1,3,0,2], [2,0,3,1,0,2,1,3],
];
const beatAt=(x,swing)=>x+Math.min(x%1,1-x%1)*2*swing;

// The score stores the melody in sixteenths. Beginner follows the rhythm
// section. Groove follows the tune. Challenge adds pickups and chord accents.
export function chart(spec,level){
  const {swing,bpm,bars,changes,attacks}=spec;
  const pulse=60/bpm;
  const sec=(bar,q)=>beatAt((bar+1)*4+q*.25,swing)*pulse;
  const notes=[],busy=[-9,-9,-9,-9];
  let k=0,last=-1,previous=-3;
  const early=spec.id==='cherry';
  for(let bar=0;bar<bars;bar++){
    const melody=attacks.filter(a=>a[0]===bar);
    const byTick=new Map(melody.map(a=>[a[1],a]));
    const c=changes.indexOf(bar);
    const final=bar===bars-1;
    const intro=bar<4&&early;
    let ticks;
    if(level===0){
      ticks=bar<4?[0,8]:[[0,4,8],[0,8,12],[0,4,8,12],[0,8]][bar%4];
      if(bar===bars-2)ticks=[0,4,8,12];
    }else{
      ticks=[...new Set([0,8,...byTick.keys()])];
      if(level===2){
        if(bar%4===3||bar%4===1)ticks.push(4,12,14);
        if(bar%4===2)ticks.push(2,6,10);
      }
      ticks=[...new Set(ticks)].sort((a,b)=>a-b)
        .filter(q=>q<=14 && !(q>12 && (changes.includes(bar+1)||bar===bars-2)));
    }
    if(final)ticks=[0];
    // Long tails in the arrangement are safe places to sustain a key.
    const phrase=walks[(Math.floor(bar/2)+(early?0:level))%walks.length];
    for(const [ti,q] of ticks.entries()){
      const time=sec(bar,q);
      if(time-previous<(level===1?.202:level===2?.148:.255))continue;
      const cue=q===0?c:-1;
      const pitch=byTick.get(q)?.[2]??bar;
      const len=byTick.get(q)?.[3]??0;
      const distance=(ticks[ti+1]??16)-q;
      let hold=0;
      if(cue===-1 && (!intro||level>0)){
        if(final)hold=8;
        else if(level===0 && q===0 && distance>=8 && bar%4===3)hold=5;
        else if(level>0 && distance>=6 && (len>=5||bar%3===2))hold=distance-2;
        else if(level===2 && q===0 && bar%4===2)hold=5;
      }
      const chord=cue<0&&!final&&(
        (level===2 && (q===0 && bar%2 || q===8 && bar%4===3 || q===12 && bar%4===1)) ||
        (level===1 && bar>=4 && bar%4===3 && q===8));
      let lane=level===0?phrase[k%8]:(phrase[k%8]+Math.floor(pitch/3)+Math.floor(bar/4))%4;
      if(early&&bar<4&&level===0)lane=[0,1,2,3,3,2,1,0][k];
      const available=i=>time-busy[i]>[.39,.33,.29][level];
      const held=busy.findIndex(t=>time<=t+.095);
      const candidates=[lane,(lane+2)%4,(lane+1)%4,(lane+3)%4]
        .filter(i=>available(i)&&(held<0||(i<2)!==(held<2)));
      if(!candidates.length)continue;
      lane=candidates.find(i=>i!==last)??candidates[0];
      function add(i,span){
        const end=span?sec(bar,q+span):time;
        notes.push({id:notes.length,at:time,end,lane:i,cue,bar});
        busy[i]=end;
      }
      add(lane,chord?0:hold);
      if(chord&&held<0){
        const other=[3-lane,(lane+2)%4].find(available);
        if(other!==undefined)add(other,0);
      }
      previous=time;last=lane;k++;
    }
  }
  if(notes.filter(n=>n.cue>=0).length!==changes.length)throw Error('Missing outfit downbeat');
  return notes;
}

export class Session{
  constructor(notes,level,emit=()=>{}){
    this.level=level;
    this.limit=limits[level];
    this.notes=notes.map(n=>({...n,state:'fall'}));
    this.lanes=[0,1,2,3].map(i=>this.notes.filter(n=>n.lane===i));
    this.holds=[null,null,null,null];
    this.down=[false,false,false,false];
    this.emit=emit;this.combo=0;this.maxCombo=0;
    this.counts={perfect:0,good:0,ok:0,miss:0,empty:0};
    this.earned=0;this.finishCount=0;this.swaps=[];
    this.deltas=[];this.cursor=0;
  }
  get score(){
    const p=(this.earned/100-.18*this.counts.empty)/this.notes.length;
    return Math.max(0,Math.min(1e6,Math.round(p*1e6)));
  }
  get done(){return this.finishCount===this.notes.length;}
  resolve(n,grade,t,why){
    if(n.state==='done')return;
    if(this.holds[n.lane]===n)this.holds[n.lane]=null;
    n.state='done';n.grade=grade;this.finishCount++;this.counts[grade]++;
    if(grade==='miss'){
      this.combo=0;
    }else{
      this.combo++;this.maxCombo=Math.max(this.combo,this.maxCombo);
      this.earned+=({perfect:100,good:80,ok:50})[grade];
      if(n.cue>=0)this.swaps.push(n.cue);
    }
    this.emit({grade,n,t,why,delta:n.delta});
  }
  tick(t){
    const {window}=this.limit;
    while(this.cursor<this.notes.length&&t>this.notes[this.cursor].at+window){
      const note=this.notes[this.cursor++];
      if(note.state==='fall')this.resolve(note,'miss',t,'late');
    }
    for(const n of this.holds){
      if(n&&t>=n.end){
        this.resolve(n,n.head,t);
      }
    }
  }
  press(lane,t){
    if(this.down[lane])return;
    this.tick(t);
    this.down[lane]=true;
    if(this.holds[lane])return;
    const {window,perfect,good}=this.limit;
    let best=null,gap=window+1e-7;
    for(const n of this.lanes[lane]){
      if(n.at>t+window)break;
      if(n.state!=='fall')continue;
      const offset=Math.abs(n.at-t);
      if(offset<gap){best=n;gap=offset;}
    }
    if(!best){
      if(t<this.notes[0].at-window||this.done)return;
      this.combo=0;this.counts.empty++;this.emit({grade:'empty',n:{lane},t});return;
    }
    best.delta=Math.round((t-best.at)*1000);
    this.deltas.push(best.delta);
    best.head=gap<=perfect?'perfect':gap<=good?'good':'ok';
    if(best.end>best.at){
      best.state='held';this.holds[lane]=best;
      this.emit({grade:'hold',n:best,t,delta:best.delta});
    }else this.resolve(best,best.head,t);
  }
  lift(lane,t){
    this.tick(t);
    this.down[lane]=false;
    const n=this.holds[lane];
    if(!n)return;
    if(t<n.end-this.limit.tail)this.resolve(n,'miss',t,'short');
    else this.resolve(n,n.head,t);
  }
  // A pause is an input boundary. The hold head has already been judged.
  // Resume protects the rest of that sustain even if the pointer was lost.
  releaseInputs(){this.down.fill(false);}
  result(){
    const score=this.score;
    const sorted=[...this.deltas].sort((a,b)=>a-b);
    return {score,pass:score>=PASS,rank:rank(score),counts:{...this.counts},
      full:this.done&&!this.counts.miss&&!this.counts.empty,maxCombo:this.maxCombo,
      swaps:[...this.swaps],median:sorted.length?sorted[Math.floor(sorted.length/2)]:null,
      total:this.notes.length};
  }
}
