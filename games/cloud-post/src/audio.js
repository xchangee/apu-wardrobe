// Small original waltz, glassy chimes and soft percussion. Audio begins on
// user interaction and never changes the device's volume or mute preferences.
export function soundscape(store){
  let ctx,master,melody,hush,time=0,next=0,beat=0,fast=false,offset=0,area=0;
  let lastSong=-1;
  const pitch=m=>440*2**((m-69)/12);
  function unlock(){
    if(!ctx&&window.AudioContext){
      ctx=new AudioContext();
      master=ctx.createGain();master.gain.value=.47;master.connect(ctx.destination);
      melody=ctx.createGain();melody.gain.value=store.music?.48:0;melody.connect(master);
      // A low, band-limited brush is the common source for paper, snow
      // and muted percussion. No external sound files or autoplay.
      hush=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.5),ctx.sampleRate);
      const samples=hush.getChannelData(0);
      let deep=0;
      for(let i=0;i<samples.length;i++){
        deep=.91*deep+.09*(2*Math.random()-1);
        samples[i]=deep;
      }
      next=ctx.currentTime+.1;
    }
    if(ctx?.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{});
  }
  function note(m,t,len,gain,type='sine',bus=master,slide=0){
    if(!ctx)return;
    const oscillator=ctx.createOscillator(),amp=ctx.createGain();
    oscillator.type=type;
    oscillator.frequency.setValueAtTime(pitch(m),t);
    if(slide)oscillator.frequency.exponentialRampToValueAtTime(pitch(m+slide),t+len*.84);
    amp.gain.setValueAtTime(.00001,t);
    amp.gain.exponentialRampToValueAtTime(gain,t+.013);
    amp.gain.exponentialRampToValueAtTime(.00001,t+len);
    oscillator.connect(amp);amp.connect(bus);
    oscillator.start(t);oscillator.stop(t+len+.02);
  }
  function rustle(t,len,hz,level,bus=master){
    const src=ctx.createBufferSource(),amp=ctx.createGain(),shape=ctx.createBiquadFilter();
    shape.type='bandpass';shape.frequency.value=hz;shape.Q.value=.78;
    src.buffer=hush;src.connect(shape);shape.connect(amp);amp.connect(bus);
    amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+len*.18);
    amp.gain.exponentialRampToValueAtTime(.00001,t+len);
    src.start(t);src.stop(t+len+.002);
  }
  const tunes={
    ready:[76,79,83,88],light:[72,79,84,88,91,96],
    send:[72,74,76,81,79],tap:[81],ring:[79,83,86,91],jump:[69],spring:[72,79,84],dash:[65,72],stamp:[72,79,84,88],
    mail:[76,79,83,84],guard:[88,83,79],hurt:[57,50],clear:[65,77],
    win:[72,76,79,83,84,88,91],fail:[65,64,60,55],dress:[79,84],buy:[74,79,86]
  };
  function play(key,combo=1){
    if(!ctx||!store.sound)return;
    time=ctx.currentTime;
    if(['send','dash','light','spring'].includes(key))rustle(time,key==='send'?.6:.29,1350,.6);
    if(key==='dress')rustle(time,.28,2190,.31);
    if(key==='tap')note(53,time,.082,.084,'triangle',master,-12);
    const notes=key==='star'?[([72,74,76,79,81,84,86,88])[(combo-1)%8]]:tunes[key];
    notes?.forEach((m,i)=>{
      const d=key==='win'||key==='fail'?.135:.068;
      const t=time+i*d;
      m+=offset;
      note(m,t,key==='tap'?.119:key==='jump'?.294:.57,key==='star'?.127:.16,'sine',master,
        key==='jump'?13:key==='dash'?18:key==='hurt'?-7:0);
      if(key!=='tap')note(m+12,t,.165,.033,'triangle');
    });
  }
  const chords=[[48,55,64],[43,55,62],[45,52,60],[41,53,60],[48,55,64],[47,55,62],[41,53,60],[43,55,59]];
  const line=[76,0,79,0,81,79,74,0,0,71,74,0,72,0,76,79,76,0,69,0,0,72,74,0,76,79,84,0,83,79,79,0,74,0,71,0,69,72,76,0,74,72,71,0,74,0,79,0];
  const themes=[
    line,
    [72,76,79,0,84,79, 83,0,79,74,0,71, 69,0,76,0,81,79, 77,0,72,76,77,0, 79,0,84,79,76,0, 74,0,71,0,79,74, 72,0,69,72,77,76, 74,0,0,79,0,0],
    [64,0,67,69,72,0, 71,0,74,0,67,0, 69,0,72,76,0,74, 72,0,69,0,65,0, 64,67,72,0,76,0, 74,71,0,67,0,62, 65,0,69,72,69,0, 67,0,71,0,74,0],
    [79,0,0,84,0,0, 83,0,79,0,74,0, 76,0,0,72,0,69, 72,0,77,0,0,0, 76,0,79,84,0,0, 83,0,79,0,74,0, 77,0,76,72,0,69, 71,0,0,74,0,0]
  ];
  function update(){
    if(!ctx||ctx.state!=='running')return;
    const t=ctx.currentTime;
    if(next<t-.5)next=t+.05;
    if(!store.music){next=t+.1;return;}
    while(next<t+.22){
      const i=beat%48,k=i%6,chord=chords[Math.floor(i/6)];
      if(!k)note(chord[0]+offset,next,1.22,.13,'triangle',melody);
      if(k===2||k===4)for(const n of chord.slice(1))note(n+offset,next,.59,.069,'sine',melody);
      const phrase=Math.floor(beat/48)%3;
      const voice=themes[area];
      const tone=voice[i];
      if(tone&&phrase!==2){
        const m=tone+offset-(phrase===1?12:0);
        note(m,next,area===3?1.4:.82,.073,area===2?'triangle':'sine',melody);
        note(m+12,next,.36,area===3?.033:.018,'sine',melody);
        note(m,next+.26,.56,.026,'sine',melody);
      }else if(phrase===2&&k%2===1){
        note(chord[k===1?1:2]+offset+(k===5?12:0),next,1.15,.076,'sine',melody);
      }
      if(k===0&&area===1)rustle(next,1.36,641,.425,melody);
      if(k===3&&fast)rustle(next,.164,1584,.18,melody);
      if(k===0&&i===30&&area===0){
        note(92,next+.07,.173,.026,'sine',melody,6);
        note(95,next+.229,.156,.027,'sine',melody,-7);
      }
      beat++;
      next+=fast?[.211,.193,.222,.236][area]:[.298,.256,.319,.346][area];
    }
  }
  function song(inPlay,region=0){
    fast=inPlay;area=region;offset=[0,2,-3,3][region];
    if(lastSong!==area){beat=0;lastSong=area;}
    if(ctx)melody.gain.setTargetAtTime(store.music?.48:0,ctx.currentTime,.076);
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)ctx?.suspend().catch(()=>{});else if(ctx)unlock();
  });
  return {unlock,play,update,song};
}
