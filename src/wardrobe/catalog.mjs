import {newShoes} from "./shoe-catalog.mjs";
import {charms} from "./charms/catalog.mjs";
import {newHands} from "./hand-catalog.mjs";
import {newHeadwear} from "./head-catalog.mjs";
// Each ID addresses both a wardrobe thumbnail and an independently fitted 3D piece.
export const slots = [
  {id:"head", name:"头饰", icon:"BaseballCap", items:[
    ["noelHat","圣诞绒帽"],
    ["beret","雏菊贝雷帽"], ["straw","蝴蝶结草帽"], ["knit","毛球帽"],
    ["cap","星星棒球帽"], ["bow","格纹蝴蝶结"], ...newHeadwear
  ]},
  {id:"body", name:"服装", icon:"TShirt", items:[
    ["noelCoat","雪花红袄"],
    ["cardigan","奶油开衫"], ["denim","牛仔背带裤"], ["gingham","草莓格裙"],
    ["sailor","海军衫"], ["coat","青苔连帽衫"]
  ]},
  {id:"accessory", name:"配饰", icon:"Handbag", items:[
    ...charms.map(([id,name])=>[id,name]),
    ["scarf","莓红围巾"], ["bowtie","波点领结"], ["satchel","小橘子包"],
    ["cape","花边披肩"], ["pack","蜂蜜背包"]
  ]},
  {id:"hand", name:"手持", icon:"MagicWand", items:[
    ["handCane","拐杖糖"],
    ...newHands,
    ["sunflower","向日葵"], ["bread","小法棍"], ["wand","星星棒"],
    ["berry","小草莓"], ["camera","蓝莓相机"]
  ]},
  {id:"feet", name:"鞋子", icon:"Sneaker", items:[
    ["noelBoots","铃铛雪靴"],
    ...newShoes,
    ["rain","柠檬雨靴"], ["maryjane","小红皮鞋"], ["sneakers","蓝莓球鞋"],
    ["boots","羊羔绒靴"], ["bunny","兔耳拖鞋"]
  ]}
];

export const christmas = ["noelCoat","noelHat","noelBoots","handCane"];
export const featured = [
  ...christmas,
  "beret","denim","satchel","cardigan",
  "sunflower","bunny","straw","gingham",
  "scarf","camera","rain","knit",
  "sailor","cape","berry","sneakers",
  "bow","pack","bread","maryjane"
];
export const items = new Map(slots.flatMap(slot=>slot.items.map(([id,name])=>
  [id,{id,name,slot:slot.id}]
)));
