// These keys belong to the local wardrobe. They refer to the actual fitted cuts.
const sets = [
  ['樱桃主唱', 'cherry', 'city350', 'handmicrophone', 'maryjane'],
  ['草莓糖心', 'bow', 'gingham', 'handcandy', 'fraise'],
  ['琴键公主', 'tiara', 'city347', 'handmicrophone', 'pearl'],
  ['汽水水手', 'sailorhat', 'sailor', 'handradio', 'sneakers'],
  ['风车假日', 'straw', 'city172', 'handpinwheel', 'rally'],
  ['香草冰球', 'macaron', 'city332', 'handgelato', 'iris'],
  ['月亮铃', 'moon', 'city336', 'handmoonbell', 'ballet'],
  ['梦游星河', 'witch', 'city141', 'wand', 'orbit'],
  ['冰晶舞者', 'butterfly', 'city063', 'handmicrophone', 'lotus'],
  ['锦鲤灯会', 'koi', 'city326', 'handlantern', 'tartan'],
  ['竹林电台', 'newsboy', 'city022', 'handradio', 'panda'],
  ['长安花火', 'plumfan', 'city313', 'handmicrophone', 'maryjane'],
  ['冬日颂歌', 'knit', 'city052', 'handmicrophone', 'penguin'],
  ['初雪绒球', 'bunnybonnet', 'city048', 'handmoonbell', 'bunny'],
  ['节日限定', 'noelHat', 'noelCoat', 'handCane', 'noelBoots'],
  ['霓虹主唱', 'cap', 'city150', 'handmicrophone', 'skate'],
  ['火箭队长', 'aviator', 'city307', 'handrocket', 'rally'],
  ['彩虹乐队', 'daisychain', 'city564', 'handmicrophone', 'court'],
];
export const looks = sets.map(([name,head,body,hand,feet],id)=>({
  id,name,parts:{head,body,hand,feet},track:Math.floor(id/3),cue:id%3,
}));
export const songs = [
  ['cherry','樱桃开麦','甜心流行',100,'#ff397e','#52ece4','#682571','#251743'],
  ['soda','柠檬汽水','海岛放克',112,'#ff9b31','#34f4d2','#136da2','#121e4e'],
  ['luna','月光八音盒','梦幻摇摆',92,'#a287ff','#7cdfec','#334ba5','#1c1647'],
  ['koi','锦鲤摇摆','国风律动',120,'#ff584d','#ffcd5d','#993849','#391536'],
  ['snow','雪夜铃铛','冬日叮咚',126,'#ff4076','#80ffdd','#216d81','#0e2246'],
  ['neon','霓虹安可','电子舞曲',138,'#d262ff','#55edff','#643ab2','#191338'],
  ['finale','闪耀终场','特别返场',128,'#ff4877','#ffcf4d','#9d3268','#301544'],
].map(([id,name,genre,bpm,pink,mint,sky,night],i)=>({
  i,id,name,genre,bpm,pink,mint,sky,night,cover:i*3,changes:[i*3+1,i*3+2],
}));
export const FINALE=songs.length-1;
Object.assign(songs[FINALE],{cover:2,changes:[5,8,11,14,17,0]});
export const modes=['轻松','律动','挑战'];
export const keys=['D','F','J','K'];
export const inks=['#ff73ab','#ffcf52','#4ae5da','#ac98ff'];
export const pad=n=>String(n).padStart(2,'0');
export const clock=sec=>Math.floor(Math.round(sec)/60)+':'+pad(Math.round(sec)%60);
export const points=n=>Math.floor(n).toLocaleString('en-US');
