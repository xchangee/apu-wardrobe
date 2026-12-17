import {previewCard} from "./collection-card.js";
import {BufferTarget, CanvasSource, getFirstEncodableVideoCodec, Mp4OutputFormat, Output, WebMOutputFormat} from "mediabunny";
import {createDownloadName} from "./download-name.mjs";

const fps=30, bitrate=14_000_000;
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));

// Use explicit presentation times. A slow GPU should increase the export time,
// never drop a view of the outfit or stretch the resulting turntable.
async function movie(canvas,draw,signal,progress,duration){
  const seconds=duration||6;
  const {width,height}=canvas;
  const codec=await getFirstEncodableVideoCodec(["avc","vp9","vp8"],{width,height,bitrate,frameRate:fps});
  signal.throwIfAborted();
  if(!codec)return recordLive(canvas,draw,signal,progress,seconds);
  const format=codec==="avc"?new Mp4OutputFormat({fastStart:"in-memory"}):new WebMOutputFormat();
  const output=new Output({format,target:new BufferTarget()});
  const source=new CanvasSource(canvas,{codec,bitrate,keyFrameInterval:1});
  output.addVideoTrack(source,{frameRate:fps});
  try {
    await output.start();
    const count=Math.round(seconds*fps);
    for(let i=0;i<count;i++){
      await nextFrame();
      signal.throwIfAborted();
      draw(i/(duration?count:count-1));
      await source.add(i/fps,1/fps);
      progress(i/count);
    }
    signal.throwIfAborted();
    await output.finalize();
    return new Blob([output.target.buffer],{type:format.mimeType});
  } finally {
    if(output.state==="started")await output.cancel();
  }
}

// Older browsers sometimes expose only the real-time canvas recorder.
async function recordLive(canvas,draw,signal,progress,seconds){
  const mimeType=window.MediaRecorder && canvas.captureStream &&
    ["video/mp4;codecs=avc1.42002a","video/mp4","video/webm;codecs=vp9","video/webm"]
      .find(type=>MediaRecorder.isTypeSupported(type));
  if(!mimeType)throw new Error("当前浏览器无法录制视频，请用新版 Chrome 打开。");
  draw(0);
  const stream=canvas.captureStream(fps),chunks=[];
  const onHide=()=>{if(document.hidden&&recorder.state==="recording")recorder.stop()};
  let recorder;
  try {
    recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:bitrate});
    const stopped=new Promise(resolve=>recorder.onstop=resolve);
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.start();
    document.addEventListener("visibilitychange",onHide);
    const start=await nextFrame();
    for(let f=0;f<1;){
      const now=await nextFrame();
      signal.throwIfAborted();
      if(recorder.state==="inactive")throw Error("录制中断，请保持页面可见并重试。");
      f=Math.min(1,(now-start)/(seconds*1000));
      draw(f);
      progress(f);
    }
    await nextFrame();
    if(recorder.state==="inactive")throw Error("录制中断，请保持页面可见并重试。");
    recorder.stop();
    await stopped;
    return new Blob(chunks,{type:mimeType.split(";")[0]});
  } finally {
    document.removeEventListener("visibilitychange",onHide);
    if(recorder?.state==="recording")recorder.stop();
    stream.getTracks().forEach(track=>track.stop());
  }
}

export function initExport(capture,exportModel){
  const nextName=createDownloadName();
  const ui=id=>document.getElementById("export-"+id);
  const tools=ui("tools"),open=ui("open"),menu=ui("menu"),cancel=ui("cancel");
  const job=ui("job"),notice=ui("notice"),meter=job.querySelector("progress");
  const art=document.getElementById("closet-art").content;
  for(const [id,icon] of [["open","DownloadSimple"],["image","ImageSquare"],["card","Cards"],["video","VideoCamera"],["motion","VideoCamera"],["rig","Cube"]]){
    ui(id)?.prepend(art.querySelector('[data-glyph="'+icon+'"]').cloneNode(true));
  }
  document.getElementById("card-close").append(art.querySelector('[data-glyph="X"]').cloneNode(true));
  const retryDuration=8000;
  let task=null,timer;
  function dismiss(){
    clearTimeout(timer);
    notice.hidden=true;
    notice.replaceChildren();
  }
  // A previous user's file must not remain available through “再次保存”.
  document.getElementById("identity").addEventListener("signaturechange",dismiss);
  function showMenu(visible){
    menu.hidden=!visible;
    open.setAttribute("aria-expanded",String(visible));
    dismiss();
  }
  function announce(text,link){
    notice.textContent=text;
    if(link)notice.append(link);
    notice.hidden=false;
    timer=setTimeout(dismiss,retryDuration);
  }
  function save(file,perform,cardName){
    if(!file?.size)throw Error("未生成文件，请重新导出。");
    const ext={"model/gltf-binary":"glb","image/png":"png","video/mp4":"mp4","video/webm":"webm"}[file.type];
    const link=document.createElement("a");
    const url=URL.createObjectURL(file);
    // Several dressed GLBs can fill the browser's blob storage. Keep
    // the retry link live, with a second interval for a late download.
    setTimeout(()=>URL.revokeObjectURL(url),ext==="glb"?2*retryDuration:60000);
    link.href=url;
    // Both automatic download and “再次保存” activate this same link.
    link.addEventListener("click",()=>{const name=nextName(ext,perform?document.getElementById("motion-name").textContent:undefined);
      link.download=cardName?name.replace("-搭配-","-"+cardName+"-"):name;});
    link.textContent="再次保存";
    announce(ext.toUpperCase()+" 已生成",link);
    link.click();
  }
  async function run(video,perform=false,rig=false,card=false){
    if(task)return;
    const returnTo=document.activeElement?.id==='studio-shutter'?document.activeElement:open;
    showMenu(false);
    task=new AbortController();
    const {signal}=task;
    const progress=f=>{
      meter.value=f;
      ui("label").textContent=rig?"正在导出角色 "+Math.floor(f*100)+"%":video?"正在导出视频 "+Math.floor(f*100)+"%":"正在导出图片";
    };
    progress(0);
    job.hidden=false;
    open.setAttribute("aria-disabled","true");
    cancel.focus({preventScroll:true});
    try {
      const file=rig?await exportModel(signal,progress):await capture(video,async(canvas,draw,duration)=>{
        if(video)return movie(canvas,draw,signal,progress,duration);
        draw(0);
        return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
      },signal,perform,card);
      if(!signal.aborted){
        if(card)previewCard(file.picture,file.look,file.profile,file.scene,save);
        else save(file,perform);
      }
    } catch(error) {
      if(!signal.aborted){
        const message=String(error.message);
        if(/^[\u4e00-\u9fff]/.test(message))announce(message);
        else {
          console.error(error);
          announce("导出失败，请重试或使用新版 Chrome。");
        }
      }
    } finally {
      task=null;
      job.hidden=true;
      open.removeAttribute("aria-disabled");
      if(!document.getElementById("card-editor").open)returnTo.focus({preventScroll:true});
    }
  }
  open.addEventListener("click",()=>{if(!task)showMenu(menu.hidden)});
  cancel.addEventListener("click",()=>task?.abort());
  if(ui("rig")&&exportModel){
    ui("rig").hidden=false;
    ui("rig").addEventListener("click",()=>run(false,false,true));
  }
  ui("card").addEventListener("click",()=>run(false,false,false,true));
  ui("image").addEventListener("click",()=>run(false));
  ui("motion")?.addEventListener("click",()=>run(true,true));
  ui("video").addEventListener("click",()=>run(true));
  document.addEventListener("pointerdown",e=>{if(!tools.contains(e.target))showMenu(false)});
  tools.addEventListener("focusout",e=>{
    if(!menu.hidden&&!tools.contains(e.relatedTarget))showMenu(false);
  });
  document.addEventListener("keydown",e=>{
    if(e.key!=="Escape"||(!task&&menu.hidden&&notice.hidden))return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(task)task.abort();
    else {showMenu(false);open.focus({preventScroll:true})}
  },true);
  tools.hidden=false;
}
