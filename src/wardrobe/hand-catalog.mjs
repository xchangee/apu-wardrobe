// Shared IDs must remain unambiguous even when a hat and a toy share a motif.
export const newHands=[
  ['tulips','郁金香花束'],['koi','锦鲤旗'],['pinwheel','彩纸风车'],['hydrangea','绣球花'],['butterfly','蝶舞团扇'],
  ['gelato','樱桃冰淇淋'],['boba','珍珠奶茶'],['dango','三色团子'],['candy','旋纹棒棒糖'],['popsicle','小熊雪糕'],
  ['suitcase','复古旅行箱'],['basket','野餐花篮'],['lantern','锦绣灯笼'],['watering','小象洒水壶'],['radio','迷你收音机'],
  ['moonbell','月兔摇铃'],['rocket','飞天火箭'],['balloon','小熊热气球'],['microphone','复古话筒'],['whale','喷水小鲸']
].map(([key,name])=>['hand'+key,name]);
