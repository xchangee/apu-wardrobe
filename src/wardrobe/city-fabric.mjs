import {motifs} from './textiles/jacquard.mjs';
// Swatches are sized in the model's own bind-space units. Stretching a
// picture round a wider skirt must not stretch the wool or the stitches.
// id          [label,             tile width, roughness, sheen, nap, scan, relief]
export const fibres={
  slub:       ['竹节棉',             .43,.88,.26,.0056,'cotton_jersey',.61],
  ramie:      ['粗纱苎麻',          .424,.91,.26,.0047,'denmin_fabric_02',.614],
  burlap:     ['粗纺麻布',          .518,.93,.17,.0061,'caban',.594],
  crepe:      ['绉布',              .53,.79,.33,.0031,'cotton_jersey',.44],
  twill:      ['斜纹棉布',          .54,.81,.18,.0039,'denmin_fabric_02',.49],
  cord:       ['灯芯绒',            .39,.92,.46,.0082,'caban',.71],
  chunky:     ['粗针羊毛',          .644,.93,.51,.0144,'knitted_fleece',.668],
  curls:      ['卷圈羊羔绒',        .532,.97,.55,.0178,'wool_boucle',.69],
  suede:      ['仿麂皮绒',          .508,.92,.47,.0055,'caban',.34],
  flannel:    ['拉绒呢',            .60,.93,.46,.0094,'caban',.41],
  plush:      ['短毛绒',            .53,.95,.56,.0124,'terry_cloth',.53],
  boucle:     ['羊羔绒',            .62,.96,.55,.0157,'terry_cloth',.67],
  knit:       ['平针织物',          .47,.91,.43,.0096,'knitted_fleece',.52],
  rib:        ['罗纹针织',          .34,.88,.39,.0073,'knitted_fleece',.54],
  jersey:     ['棉针织',            .48,.83,.26,.0049,'cotton_jersey',.41],
  brocade:    ['织锦',              .46,.62,.31,.0033,'cotton_jersey',.39],
  satin:      ['缎面',              .37,.58,.34,.0022,'cotton_jersey',.27],
  linen:      ['棉麻平纹',          .63,.83,.21,.0044,'cotton_jersey',.53],
  velvet:     ['细绒',              .52,.84,.52,.0076,'caban',.39],
  canvas:     ['厚帆布',            .59,.85,.23,.0040,'denmin_fabric_02',.48],
  gauze:      ['细纱',              .44,.76,.27,.0028,'cotton_jersey',.34],
  shell:      ['细密防风布',        .49,.64,.16,.0019,'cotton_jersey',.23],
  cloudPile:  ['暗纹短毛绒',        .57,.938,.536,.0109,'terry_cloth',.54],
  petalTwill: ['同色小花提纹',      .55,.78,.28,.0046,'cotton_jersey',.49],
  plied:      ['捻股绣绳',          .071,.61,.34,.0008,'cotton_jersey',.51],
  floss:      ['绣线',              .16,.66,.29,.0015,'cotton_jersey',.29]
};
for(const [kind,[base,title,span]] of Object.entries(motifs))fibres[kind]=[title,span,...fibres[base].slice(2)];
export const dyeSize=512;
export const printScale=row=>row.type==='scarf'||(row.type==='cape'&&row.span<145)?.972:
  row.n===22?1.23:[307,326,299,344,301,351].includes(row.n)?.945:
  Math.min(1.28,Math.max(1.015,1.07+(row.span-209)*.0017+(185-row.width)*.0012+(row.type==='bib'?.14:0)));
