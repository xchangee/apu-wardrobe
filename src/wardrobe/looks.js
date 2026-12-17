import {christmas} from "./catalog.mjs";

// Curated combinations, in visual order. The keys also name the fitted previews.
export const suggestions=[
  {key:"christmas", name:"圣诞套装", ids:christmas},
  {key:"panda", ids:["city022","panda"]},
  {key:"dino", ids:["city308","rain"]},
  {key:"fish", ids:["city330","koi"]}
];

const store="cloud-lamb:wardrobe-v1";
export const outfitKey=ids=>[...ids].sort().join("|");

// Persist only item IDs and outfit names. The signature stays in memory.
export function openLibrary(items){
  let local=true, data;
  try{data=JSON.parse(localStorage.getItem(store));}catch{local=false;}
  const ids=list=>Array.isArray(list)?[...new Set(list.filter(id=>items.has(id)))]:[];
  const lib={
    favorites:ids(data?.favorites),
    recent:ids(data?.recent).slice(0,50),
    outfits:[],
    get persistent(){return local},
    write(){
      try{
        const {favorites,recent,outfits}=this;
        localStorage.setItem(store,JSON.stringify({favorites,recent,outfits}));
        local=true;
      }catch{local=false;}
    },
    remember(newIds){
      if(!newIds.length)return;
      this.recent=[...new Set([...newIds,...this.recent])].slice(0,50);
      this.write();
    },
    save(name,ids){
      const key=outfitKey(ids);
      this.outfits=this.outfits.filter(look=>outfitKey(look.ids)!==key);
      this.outfits.unshift({name,ids:[...ids]});
      this.write();
    },
    find(ids){const key=outfitKey(ids);return this.outfits.find(look=>outfitKey(look.ids)===key)}
  };
  if(Array.isArray(data?.outfits)){
    for(const look of data.outfits){
      if(typeof look?.name!=="string"||!look.name.trim())continue;
      const pieces=ids(look.ids);
      if(!pieces.length||pieces.length!==look.ids.length||
         new Set(pieces.map(id=>items.get(id).slot)).size!==pieces.length)continue;
      lib.outfits.push({name:look.name.trim().slice(0,24),ids:pieces});
    }
  }
  return lib;
}

// Use the fitted garment's dye, trim and cut to coordinate pieces. Keep one
// accent family alongside the fabric; cream, tan and black work as neutrals.
// All five pieces can still be chosen manually.
const swatches={
  red:christmas.join(" ")+" beret cherry mushroom plumfan koi cherryPurse roseSash koiPouch berryBib scarf handkoi handlantern handgelato berry maryjane fraise gingham",
  pink:"bow rosebuds shortcake bunnybonnet macaron lilyCollar cape handtulips handdango handcandy ballet bunny",
  orange:"pumpkin satchel foxWrap rabbitPouch handballoon tabby rally",
  gold:"straw pudding pack sunCorsage sunflower wand handmoonbell rain apiary cub cardigan",
  green:"daisychain cloche tiara trailPack handsuitcase court frog trek lotus coat",
  blue:"sailorhat cap moon regatta cloudPurse starGazer collegeTie camera handwhale handrocket handwatering sneakers orbit sailor denim",
  purple:"knit witch butterfly morpho handhydrangea handbutterfly iris skate",
  neutral:"aviator newsboy seashell moonWatch tulipBasket pearlShell snowMantle acornCharm jadeKnot bowtie bread handbasket handradio handpopsicle boots oxford loafer pearl tartan meadow penguin"
};
const colors=new Map();
for(const [hue,ids] of Object.entries(swatches))for(const id of ids.split(" "))colors.set(id,hue);
const styles=[
  [/雪|冰|冬|绒|滑雪|护耳|棉袄|滑板|暖|毛衣/,"knit aviator bunnybonnet boots penguin cub handlantern scarf snowMantle"],
  [/球|跑|运动|棒|骑|跃|赛|冲浪|车/,"cap aviator court rally skate sneakers camera handradio"],
  [/海|鲸|帆|浪|港|岛|贝|船|滩|沙滩/,"seashell sailorhat straw pearl regatta handwhale camera sneakers rain"],
  [/鱼|鲤|锦鲤/,"koi handkoi koiPouch lotus pearl"],
  [/林|熊|竹|恐龙|稻|山|露营|草|野|湖/,"newsboy straw mushroom trailPack camera handbasket trek rain boots panda"],
  [/花|樱|莓|茉莉|园|茶|蝶|春|桃|莲/,"rosebuds butterfly bow daisychain cloche handtulips handbutterfly sunflower handbasket ballet meadow lotus"],
  [/戏|鼓|龙|灯|狮|凤|汉服|旗袍|宫|绣|舞|扇|古/,"plumfan tiara koi handlantern handbutterfly handmoonbell maryjane pearl lotus"],
  [/糖|甜|糕|果|奶|巧克力|瓜|冰淇淋|蛋/,"shortcake pudding cherry macaron handgelato berry handboba handdango bunny fraise"],
  [/星|月|航|太空|天文|宇宙/,"moon witch aviator handrocket wand handmoonbell orbit starGazer"],
  [/书|报|旅|学|街|巷|邮|城|火车|风/,"beret newsboy straw handsuitcase camera bread oxford loafer tartan"]
].map(([regex,keys])=>[regex,new Set(keys.split(" "))]);
const accents={red:"gold",orange:"gold",gold:"green",green:"gold",blue:"gold",purple:"pink",pink:"red",neutral:"gold"};
function hue(hex){
  if(!hex)return "neutral";
  const [r,g,b]=hex.slice(1).match(/../g).map(n=>parseInt(n,16));
  const a=Math.max(r,g,b),d=a-Math.min(r,g,b);
  if(d<26||a<49||d/a<.19)return "neutral";
  const h=((a===r?(g-b)/d:a===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360;
  if(h<14||h>=348)return g>105&&b>125?"pink":"red";
  return h<40?"orange":h<67?"gold":h<173?"green":h<249?"blue":h<302?"purple":"pink";
}
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const common={cardigan:"花园",denim:"旅",gingham:"莓",sailor:"帆",coat:"森林"};

// A city search may include a wearable scarf or brooch as well as clothes.
// In that case the accessory itself is the anchor, paired with plain clothing.
export function coordinate(selected,locked,cityIds,slots,patterns){
  const next=new Map([...selected].filter(([slot])=>locked.has(slot)));
  const available=slot=>slots.find(s=>s.id===slot).items.map(([id])=>id);
  const previous=new Set(selected.values());
  const other=list=>list.filter(id=>!previous.has(id));
  if(next.size>=4)return next;
  if(cityIds&&!next.has("body")){
    const scope=cityIds.filter(id=>!locked.has(["badge","scarf"].includes(patterns.get(id).type)?"accessory":"body"));
    const bodies=scope.filter(id=>!["badge","scarf"].includes(patterns.get(id).type));
    const choices=bodies.length?bodies:scope;
    const alternatives=other(choices);
    const city=pick(alternatives.length?alternatives:choices);
    if(city)next.set(bodies.length?"body":"accessory",city);
  }
  if(!next.has("body")){
    const choices=next.has("accessory")?["cardigan","coat","denim"]:available("body");
    next.set("body",pick(other(choices)));
  }
  const base=next.get("body"), pattern=patterns.get(base);
  const palette=suggestions.find(s=>s.ids.includes(base))?.ids;
  const theme=styles.find(([r])=>r.test(pattern?.title||common[base]))?.[1];
  const primary=pattern?hue(pattern.dye):colors.get(base);
  const trim=pattern?hue(pattern.trim):"neutral";
  const allowed=new Set(["neutral",primary]);
  for(const id of next.values()){
    if(patterns.has(id))allowed.add(hue(patterns.get(id).dye));
    else if(colors.has(id))allowed.add(colors.get(id));
  }
  if(allowed.size<3)allowed.add(trim!=="neutral"&&trim!==primary?trim:accents[primary]);
  // A printed chest, clasp or embroidery should remain unobstructed. With a
  // city design the interest comes from shoes, headwear or a handheld item.
  const options=["feet","head","hand"];
  if(!pattern&&base!=="sailor"&&base!=="noelCoat")options.push("accessory");
  const free=options.filter(slot=>!next.has(slot));
  const target=Math.max(locked.size+1,Math.random()<.3?2:3);
  while(free.length&&next.size<target){
    const i=free.splice(Math.floor(Math.random()*free.length),1)[0];
    const choices=other(available(i)).filter(id=>allowed.has(colors.get(id))||palette?.includes(id));
    let best,score=-1;
    for(const id of choices){
      const match=(palette?.includes(id)?5:0)+(theme?.has(id)?2.8:0)+(colors.get(id)===primary?1:0);
      const value=match+Math.random()*3.2;
      if(value>score){score=value;best=id;}
    }
    if(best)next.set(i,best);
  }
  return next;
}
