import {loadBytes} from '../../shared/files.js';
// No streaming and no frame-rate-driven music. A decoded song is scheduled on
// the audio context; paused play resumes from a sample offset with a count-in.
export function studioSound(cfg){
  let ctx,master,music,fx,live,preview,anchor=0,offset=0,paused=0,launchAt;
  const buffers=new Map();
  async function arm(){
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;
      ctx=new AC({latencyHint:'interactive'});
      master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();
      master.connect(ctx.destination);music.connect(master);fx.connect(master);
      setVolume(true);
    }
    if(ctx.state!=='running')await ctx.resume();
  }
  function setVolume(immediate=false){
    if(!ctx)return;
    for(const [node,v] of [[master,cfg.mute?0:.9],[music,cfg.music/100],[fx,cfg.sounds/100]]){
      node.gain.cancelScheduledValues(ctx.currentTime);
      if(immediate)node.gain.value=v;
      else node.gain.setTargetAtTime(v,ctx.currentTime,.013);
    }
  }
  async function load(song){
    await arm();
    if(buffers.has(song.id))return buffers.get(song.id);
    const promise=(async()=>{
      const audio=await loadBytes('music/'+song.id+'.mp3');
      return ctx.decodeAudioData(audio);
    })().catch(e=>{buffers.delete(song.id);throw e;});
    buffers.set(song.id,promise);
    if(buffers.size>2)buffers.delete(buffers.keys().next().value);
    return promise;
  }
  function beep(freq,len=.08,amp=.096,delay=0,out=fx){
    if(!ctx||cfg.mute)return;
    const when=ctx.currentTime+delay;
    const o=ctx.createOscillator(),v=ctx.createGain();
    o.type='sine';o.frequency.setValueAtTime(freq,when);
    o.frequency.exponentialRampToValueAtTime(freq*.987,when+len);
    v.gain.setValueAtTime(.00001,when);v.gain.linearRampToValueAtTime(amp,when+.004);
    v.gain.exponentialRampToValueAtTime(.00001,when+len);
    o.connect(v);v.connect(out);o.start(when);o.stop(when+len+.02);
  }
  const tap=()=>beep(813,.069,.072);
  function playHit(grade,lane,cue){
    if(grade==='miss'||grade==='empty')return;
    const pitch=[523.25,659.25,783.99,1046.5][lane];
    beep(pitch,.067,.051);
    beep(pitch*2,.037,.028);
    if(cue>=0){
      [659.25,783.99,1046.5,1318.5].forEach((hz,k)=>beep(hz,.245,.083,.064*k));
    }
  }
  function stop(node){
    if(!node)return;
    const now=ctx.currentTime;
    node.vol.gain.cancelScheduledValues(now);
    node.vol.gain.setTargetAtTime(0,now,.008);
    node.src.onended=null;node.src.stop(now+.06);
  }
  function endPreview(){stop(preview);preview=null;}
  function hear(buffer,start,onended){
    endPreview();
    const src=ctx.createBufferSource(),vol=ctx.createGain();
    src.buffer=buffer;src.connect(vol);vol.connect(music);
    const now=ctx.currentTime,duration=Math.min(13.1,buffer.duration-start);
    vol.gain.setValueAtTime(0,now);vol.gain.linearRampToValueAtTime(.84,now+.18);
    vol.gain.setValueAtTime(.84,now+duration-.72);vol.gain.linearRampToValueAtTime(0,now+duration);
    src.onended=()=>{if(preview?.src===src){preview=null;onended();}};
    src.start(now,start,duration);preview={src,vol};
  }
  function start(buffer,from=0,count=0){
    endPreview();stop(live);
    const src=ctx.createBufferSource(),vol=ctx.createGain();
    src.buffer=buffer;src.connect(vol);vol.connect(music);
    const latency=Math.min(.24,(ctx.baseLatency||0)+(ctx.outputLatency||0));
    const when=ctx.currentTime+count+.075;
    // Visual zero is the downbeat heard at the output, not buffer submission.
    launchAt=when+latency;
    anchor=launchAt-from;
    offset=from;paused=from;
    vol.gain.setValueAtTime(.0001,when);
    vol.gain.linearRampToValueAtTime(1,when+(from?.029:.002));
    src.start(when,Math.min(from,buffer.duration));
    live={src,vol};
    if(count)for(let j=0;j<3;j++)beep(j===2?992:744,.102,.091,.074+count*j/3,vol);
  }
  function time(){return live?Math.max(offset,ctx.currentTime-anchor):paused;}
  function pause(){paused=time();stop(live);live=null;return paused;}
  function end(){endPreview();stop(live);live=null;paused=0;}
  function transport(event){
    // Ignore wall-clock timestamps from older Safari releases.
    const delay=event&&event.timeStamp?Math.min(.085,Math.max(0,(performance.now()-event.timeStamp)/1000)):0;
    return time()-delay-cfg.timing*.001;
  }
  function endSound(success){
    const melody=success?[523,659,784,1046,1318]:[659,523,392];
    melody.forEach((hz,i)=>beep(hz,.43,.135,i*.105));
  }
  return {arm,load,setVolume,playHit,tap,end,hear,endPreview,start,pause,time,transport,
    beep,endSound,get now(){return ctx?.currentTime||0;},get context(){return ctx;},
    get remaining(){return live?Math.max(0,launchAt-ctx.currentTime):0;},
    get active(){return !!live;},get previewing(){return !!preview;}};
}
