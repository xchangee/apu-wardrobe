import {imageURL} from '../../shared/files.js';
import {songs,looks,FINALE,points,modes,pad,clock,inks,keys} from './collection.mjs';
import {rank} from './engine.mjs';
import {completed,canPlay,cleared} from './save.mjs';

export const icon=name=>`<svg class="ico" focusable="false" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
export const button=(action,content,label,cls='',extra='')=>
  `<button type="button" class="${cls}" data-do="${action}" ${label?`aria-label="${label}"`:""} ${extra}>${content}</button>`;
const circle=(action,glyph,label,cls='')=>button(action,icon(glyph),label,'circle '+cls,'title="'+label+'"');
export const record=(s,num=s.cover)=>`<span class="cover" style="--sleeve:${s.pink};--press:${s.sky}"><img alt="" draggable="false" src="${imageURL('cast/'+num+'.webp')}"></span>`;
const modesUI=level=>`<div class="modes" role="group" aria-label="难度">${modes.map((m,i)=>
  button('level:'+i,`<span class="bars" aria-hidden="true">${'<i></i>'.repeat(i+1)}</span>${m}`,m,
    i===level?'selected':'','aria-pressed="'+(i===level)+'"')).join('')}</div>`;
const counters=(state)=>`<nav class="shortcuts">${
  button('songs',icon('VinylRecord')+'<span>巡演曲库</span><b>'+completed(state)+'/6</b>','巡演曲库 '+completed(state)+'/6','tool')
  }${button('looks',icon('CoatHanger')+'<span>造型间</span><b>'+state.unlocked.length+'/18</b>','造型间 '+state.unlocked.length+'/18','tool')}</nav>`;
const speaker=cfg=>circle('mute',cfg.mute?'SpeakerSlash':'SpeakerHigh',cfg.mute?'打开声音':'静音','speaker');
export const tools=cfg=>`<nav class="tools">${speaker(cfg)}
  ${circle('settings','GearSix','游戏设置')}${document.fullscreenEnabled?circle('screen',
    document.fullscreenElement?'CornersIn':'CornersOut',document.fullscreenElement?'退出全屏':'全屏','fullscreen'):''}</nav>`;

export function home(state,s,spec){
  const rec=state.record[s.id][state.level];
  return `<div class="top">${counters(state)}${tools(state.options)}</div>
    <section class="home-menu">
      <h1 class="title"><img src="${imageURL('title.webp')}" width="1170" height="780" alt="小阿噗 节拍秀" draggable="false"></h1>
      <div class="console">
        <div class="now">
          ${circle('step:-1','CaretLeft','上一首','prev')}
          ${button('preview',record(s)+'<i class="listen">'+icon('Play')+'</i>','试听'+s.name,'preview','aria-pressed="false"')}
          ${button('songs',`<strong>${s.name}${icon('CaretDown')}</strong>
            <small>${s.bpm} BPM <i></i> ${clock(spec.seconds)} <i></i> ${s.genre}</small>`,'','song-title','title="选择曲目" data-info="'+s.bpm+' BPM · '+clock(spec.seconds)+'"')}
          ${circle('step:1','CaretRight','下一首','next')}
        </div>
        ${modesUI(state.level)}
        <div class="launch">
          ${button('start',icon('Play')+'开始演出','开始演出','primary')}
          ${button('lesson',icon('HandTap')+'<span>新手练习</span>','新手练习','practice')}
        </div>
      </div>
    </section>
    <div class="home-best">${rec.plays?
        `<b class="tiny-rank">${rank(rec.score)}</b><span>最高分 <strong>${points(rec.score)}</strong></span>${rec.full?icon('Crown'):''}`:
        `<span class="guide-keys">${keys.map(k=>'<kbd>'+k+'</kbd>').join('')}</span><span class="desk">跟着节拍按键</span><span class="touch">跟着节拍，轻点对应音轨</span>`}</div>`;
}

export function album(state,program){
  return `<section class="panel library">
    <div class="section-heading">${circle('back','ArrowLeft','返回舞台')}<h2>巡演曲库</h2>
      <strong>${icon('VinylRecord')} ${completed(state)} / ${FINALE}</strong></div>
    ${modesUI(state.level)}
    <div class="scroll playlist">
      ${songs.map((s,i)=>{
        const rec=state.record[s.id][state.level],available=canPlay(state,s),done=cleared(state,s);
        return button('track:'+i,`<span class="track-no">${pad(i+1)}</span>
          ${record(s)}<span class="track-info"><b>${s.name}${done?icon('CheckCircle'):''}</b>
          <small>${available?s.bpm+' BPM　'+clock(program[i].seconds):'通过前 6 首解锁'}</small></span>
          <span class="track-score">${!available?icon('LockSimple'):rec.plays?`<b>${rank(rec.score)}${rec.full?icon('Crown'):''}</b>${points(rec.score)}`:
            i===state.track?icon('Waveform'):icon('CaretRight')}</span>`,'',
            'track'+(i===state.track?' selected':'')+(available?'':' locked'),'aria-current="'+(i===state.track)+'"');
      }).join('')}
    </div>
    <p class="context">${cleared(state,songs[FINALE])?'全部演出已通过，试着拿下全连击吧！':'每首拿到 60 万分就能通过，难度任选。'}</p>
  </section>`;
}
export function closet(state,id,items){
  const owned=state.unlocked.includes(id),o=looks[id],s=songs[o.track];
  const active=state.outfit[state.track]===id;
  const note=owned?(active?'已设为开场造型':'设为开场造型'):'去挑战《'+s.name+'》';
  const detail=Object.values(o.parts).map(k=>items[k]).join(' / ');
  return `<section class="panel closet">
    <div class="section-heading">${circle('back','ArrowLeft','返回舞台')}<h2>造型间</h2>
      <strong>${icon('CoatHanger')} ${state.unlocked.length} / 18</strong></div>
    <div class="scroll closet-grid">
      ${looks.map(l=>{
        const has=state.unlocked.includes(l.id);
        return button('look:'+l.id,
          `${record(songs[l.track],l.id)}<span>${l.name}</span>${
            !has?icon('LockSimple'):l.id===state.outfit[state.track]?icon('CheckCircle'):''}`,
          (has?'试穿':'预览')+l.name,'outfit'+(l.id===id?' selected':'')+(has?'':' locked'),'aria-pressed="'+(l.id===id)+'"');
      }).join('')}
    </div>
    <div class="look-description">
      <h3>${o.name}</h3><p>${owned?detail:`打中《${s.name}》第 ${o.cue} 个换装拍，演出结束后获得。`}</p>
    </div>
    ${button(owned?'equip':'track:'+o.track,icon(active?'Check':owned?'TShirt':'MusicNotes')+note,note,'primary')}
  </section>
  <div class="turn-guide">${icon('HandTap')} 拖动阿噗，看看背面</div>`;
}

export function lanes(state,s,practice=false){
  return `<header class="playing-tools">${speaker(state.options)}${
    practice?circle('back','X','结束练习'):circle('pause','Pause','暂停演出','pause')}</header>
    <div class="play-info">
      <div class="track-label">${icon(practice?'HandTap':'MusicNotes')}
        <span>${practice?'跟拍练习':s.name}</span><strong>${practice?'1 / 4':modes[state.level]}</strong>
      </div>
      <span class="song-time" id="time"></span>
    </div>
    <section class="machine">
      <div class="hud">
        <div class="score"><span>${practice?'练习进度':'得分'}</span>
          <b id="score">${practice?'0 / 4':'000,000'}</b>
        </div>
        <div class="feedback"><div id="reaction" role="status"></div><div class="countdown" id="count"></div></div>
        <div class="tally"><div class="combo"><b id="combo">0</b><span>连击</span></div>
        <div class="wear-count" aria-label="换装拍">${icon('TShirt')}<span id="swaps">0 / ${practice?1:s.changes.length}</span></div></div>
      </div>
      <div id="progress"><i></i></div>
      <div class="keybed" id="bed">
        <canvas id="fall" role="img" aria-label="音符从上方落下，到达亮线时按对应键"></canvas>
        <div class="pads">${keys.map((key,i)=>button('pad:'+i,'<b>'+key+'</b>',key+' 音轨','pad',
          `style="--tone:${inks[i]}" aria-keyshortcuts="${key}" data-lane="${i}"`)).join('')}</div>
      </div>
    </section><div class="coach" id="coach" aria-live="polite"></div>
    <div class="swap-tag" id="swapTag" role="status"></div>`;
}
export const lessonWords=[
  ['单击','音符到亮线时，按一次 D','音符到亮线时，点一下粉色音轨'],
  ['长按','按住 F，等长条走完','按住黄色音轨，等长条走完'],
  ['双键','同时按下 D 和 K','两指同时按粉色和紫色音轨'],
  ['换装拍','衣服图标到亮线时按 J','衣服图标到亮线时，点青色音轨'],
];

export function result(state,s,res,award,next){
  const {score,rank:grade,maxCombo,full,counts:c,pass,swaps,total}=res;
  const copy=award.finale?'巡演圆满落幕':award.encore?'特别返场已解锁':!pass?'再来一遍吧':full?'全连击！':'演出成功';
  const tip=res.median!==null&&Math.abs(res.median)>=52?
    '击打普遍偏'+(res.median>0?'晚':'早')+Math.abs(res.median)+' 毫秒，可在设置中校准。':
    c.empty?'多按了 '+c.empty+' 次，每多按一次会扣少量分。':
    c.miss?'漏拍后也可以继续，长音要按住到底。':'所有音符都接住了！';
  return `<section class="panel result ${pass?'win':'lose'}">
    <div class="section-heading">${circle('home','House','返回首页')}<h2>${s.name}</h2><strong>${modes[state.level]}</strong></div>
    <div class="result-title">
      <div class="grade">${grade}</div>
      <div><h3>${copy}</h3><b>${points(score)}</b>${award.high?'<small>新纪录</small>':''}</div>
    </div>
    <div class="result-grid">${[['完美',c.perfect],['很棒',c.good],['接住',c.ok],['错过',c.miss]].map(
      ([word,n])=>`<div><b>${n}</b><span>${word}</span></div>`).join('')}</div>
    <div class="details"><span>最高连击 <b>${maxCombo} / ${total}</b></span>
      <span>换装拍 <b>${swaps.length} / ${s.changes.length}</b></span></div>
    ${award.added.length?
      button('rewards',`<span>${award.added.slice(0,2).map(id=>record(songs[looks[id].track],id)).join('')}</span>
        <span>新造型<b>${award.added.length>2?'获得 '+award.added.length+' 套演出造型':award.added.map(id=>looks[id].name).join('、')}</b></span>${icon('CaretRight')}`,'','loot','title="查看新造型"'):
      `<p class="context">${award.finale?'七场全部通过！回到曲库，看看每首曲目的新纪录。':!pass?'达到 60 万分即可通过。'+(c.perfect+c.good+c.ok?tip:'音符落到亮线上时，按对应的键。'):tip}</p>`}
    <div class="result-actions">
      ${button('songs',icon('VinylRecord')+'曲库','巡演曲库','sub')}
      ${pass?button('start',icon('ArrowCounterClockwise')+'重演','重演','sub'):''}
      ${pass?button(next?'next':'home',icon(next?'SkipForward':'House')+(next?next.i===FINALE?'返场演出':'下一首':'回到首页'),next?next.i===FINALE?'返场演出':'下一首':'回到首页','primary'):
        button('start',icon('ArrowCounterClockwise')+'再试一次','再试一次','primary')}
    </div>
  </section>`;
}

const dialogHeader=(title,closer='关闭')=>`<div class="section-heading"><h2 id="popTitle">${title}</h2>${circle('close','X',closer)}</div>`;
export function popMarkup(name,state,info){
  const cfg=state.options;
  const slider=(id,label,min,max,step,val,format)=>`<label class="setting" for="${id}">
    <span>${label}</span><input id="${id}" type="range" value="${val}" min="${min}" max="${max}" step="${step}">
    <output for="${id}">${format}</output></label>`;
  const toggle=(id,label)=>button('toggle:'+id,`<span>${label}</span><i></i>`,label,'toggle',
    'role="switch" aria-checked="'+cfg[id]+'"');
  if(name==='settings')return dialogHeader('游戏设置')+
    `<div class="sliders">${slider('music','音乐',0,100,1,cfg.music,cfg.music+'%')}
      ${slider('sounds','音效',0,100,1,cfg.sounds,cfg.sounds+'%')}
      ${slider('speed','下落速度',.7,1.5,.05,cfg.speed,cfg.speed.toFixed(2)+'×')}
      ${slider('timing','判定偏移',-260,260,5,cfg.timing,cfg.timing+' ms')}
    </div>
    <div class="toggles">
      ${button('calibrate',icon('Metronome')+'跟拍校准'+icon('CaretRight'),'跟拍校准','settings-link')}
      ${toggle('reduced','减少舞台动效')}
      ${toggle('light','轻量舞台')}
    </div>
    <p class="context">${cfg.light?'轻量舞台使用实机定格，节奏和换装照常进行。':'音符下落速度不会改变歌曲速度。'}${cfg.mute?'当前处于静音。':''}</p>
    <div class="dialog-actions">${button('help',icon('Question')+'玩法','玩法说明','sub')}${button('close','完成','完成','primary')}</div>`;
  if(name==='calibrate')return dialogHeader('跟拍校准')+
    `<p class="read">听到每一声节拍时，按空格或点下方圆盘。前两拍用来熟悉节奏，之后取 8 次击打的中间值。</p>
     ${button('pulse',`${icon('Metronome')}<b id="pulseValue">准备</b>`,'跟拍','pulse-pad')}
     <p id="feedback" class="context">请打开声音，跟着听到的节拍点击。</p>
     <div class="dialog-actions">${button('settings','返回','返回设置','sub')}${button('apply','采用结果','采用结果','primary','disabled')}</div>`;
  if(name==='paused')return dialogHeader('演出暂停','继续演出')+
    `<p class="pause-song">${info.name} <small>${modes[state.level]}</small></p>
     ${button('continue',icon('Play')+'继续演出','继续演出','primary wide')}
     <div class="dialog-actions">${button('restart',icon('ArrowCounterClockwise')+'重来','重新开始','sub')}
     ${button('quit',icon('House')+'退出','退出演出','sub')}</div>`;
  if(name==='quit'||name==='restart'){
    const retry=name==='restart';
    return dialogHeader(retry?'重新开始这首歌？':'要退出演出吗？')+
      `<p class="read">这次演出的得分和新造型还没有结算。之前的记录会保留。</p>
       <div class="dialog-actions">${button('returnPause','取消','取消','sub')}
        ${button(retry?'start':'home',retry?'重新开始':'退出演出',retry?'重新开始':'退出演出','primary')}</div>`;
  }
  if(name==='trained')return dialogHeader('练习完成')+
    `<p class="read">单击、长按、双键、换装拍都学会了。正式演出中，拿到 60 万分就能通过。</p>
      <div class="dialog-actions">${button('home','返回首页','返回首页','sub')}
        ${button('start',icon('Play')+'开始演出','开始演出','primary')}</div>`;
  if(name==='help')return dialogHeader('怎么玩')+
    `<div class="rules">
        <p><b>跟着亮线打拍子</b>音符落到亮线时按 D、F、J、K，或点对应的音轨。长条按住到尾端，两枚并排的音符要一起按。</p>
        <p><b>衣服图标是换装拍</b>打中时阿噗会当场变装。演出结束后，新造型会加入造型间，可以用来开场。</p>
        <p><b>通关与返场</b>满分 100 万。完美、很棒、接住分别计单音分值的 100%、80%、50%。多按会扣分，达到 60 万分通过。完成六首解锁特别返场。</p>
        <p><b>暂停与保存</b>Esc 或空格暂停。进度保存在当前浏览器，清除站点数据会删除本地记录。</p>
      </div>
      <div class="dialog-actions">${button('settings','返回设置','返回设置','sub')}
      ${button('lesson',icon('HandTap')+'新手练习','新手练习','primary')}</div>`;
  return dialogHeader('舞台没有准备好')+`<p class="read">${info}</p>${button('reload','重新加载','重新加载','primary wide')}`;
}
