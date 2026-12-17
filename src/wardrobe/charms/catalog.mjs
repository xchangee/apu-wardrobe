// One entry per pattern, shared by the rails, fitting tools and close-ups.
// The two angles are the catalogue camera in degrees (azimuth, elevation).
export const charms = [
  ["cherryPurse", "樱桃口金包", 30, 9],
  ["lilyCollar", "铃兰小披领", -9, 11],
  ["moonWatch", "星月怀表", -12, 7],
  ["foxWrap", "小狐狸围脖", -8, 8],
  ["tulipBasket", "花田藤篮", 24, 13],
  ["regatta", "海风水手巾", 9, 11],
  ["pearlShell", "贝壳珠链", -9, 9],
  ["morpho", "极光蝶翼", 174, 5],
  ["roseSash", "玫瑰绶带", -10, 7],
  ["rabbitPouch", "萝卜兔包", 28, 8],
  ["collegeTie", "学院领带", -7, 8],
  ["trailPack", "森林露营包", 155, 12],
  ["jadeKnot", "玉环盘扣", 7, 9],
  ["cloudPurse", "彩虹云朵包", 26, 6],
  ["snowMantle", "雪绒斗篷", -11, 11],
  ["acornCharm", "橡果项坠", 7, 10],
  ["koiPouch", "锦鲤福袋", 23, 10],
  ["berryBib", "草莓围兜", -8, 9],
  ["sunCorsage", "向日葵胸花", 12, 8],
  ["starGazer", "星空望远镜", -17, 17]
];
export const charmIds = new Set(charms.map(([id])=>id));
export const mantles = new Set(["lilyCollar","snowMantle"]);
