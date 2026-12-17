import {underarm} from './wrist.js';
import {continuousBibs} from './city-trouser.js';
import {estuary,padding,shapedHem,shoulderDrape} from './city-forms.js';
import {ease,mix,sp,tau} from './city-seams.js';
import {printScale} from './city-fabric.mjs';
const {PI,abs,sin,cos,max,min,pow,exp,sign,floor}=Math;
const sections=[
  [.15,.468,.354],[.26,.506,.392],[.324,.523,.403],[.393,.538,.414],[.485,.543,.416],
  [.584,.534,.412],[.668,.524,.407],[.742,.512,.415],[.837,.51,.43],
  [.887,.51,.443],[.942,.497,.45],[1.046,.424,.391]
];
export function bodySize(y){
  const j=sections.findIndex(t=>t[0]>y);
  if(j===0)return sections[0].slice(1);
  if(j===-1)return sections.at(-1).slice(1);
  const a=sections[j-1],b=sections[j],t=(y-a[0])/(b[0]-a[0]);
  return [mix(a[1],b[1],t),mix(a[2],b[2],t)];
}
export function relief(data,u,v){
  const X=min(119,max(0,u*120-.5)),Y=min(47,max(0,(1-v)*48-.5));
  const i=min(118,floor(X)),j=min(46,floor(Y)),x=X-i,y=Y-j,k=j*120+i;
  return mix(mix(data.charCodeAt(k),data.charCodeAt(k+1),x),mix(data.charCodeAt(k+120),data.charCodeAt(k+121),x),y)/255;
}
const bell=t=>exp(-(t*t));
import {recutFront} from "./city-signature.js";
// Fitted through the seat, eased at each armhole, with a straighter grain
// over the motif. Darts finish before the turned hem so it can roll under.
export function cutTorso(row,data){
  const {n,type,finish}=row,{fabric,depth,neck}=finish;
  const shorts=row.features.includes('shorts')||(type==='bib'&&n!==206);
  const dress=n===379||['robe','dress','pleat'].includes(type),coat=type==='coat',cape=type==='cape';
  const short=cape&&row.span<145;
  const pleat=type==='pleat'||finish.edge==='pleat';
  const wrap=neck==='wrap',bib=type==='bib',apron=type==='apron',over=bib||apron;
  const scale=printScale(row);
  const rise=max(-.038,min(.095,(209-row.span)*.00133));
  const joined=continuousBibs.has(n);
  const bottom=n===161?.451:n===556?.346:n===557?.39:n===558?.465:n===559?.334:n===560?.286:n===561?.344:n===563?.384:n===564?.409:n===566?.306:n===567?.404:n===568?.434:n===569?.451:n===570?.491:n===542?.478:n===544?.326:n===546?.382:n===548?.381:n===553?.419:n===554?.427:n===555?.306:n===527?.459:n===529?.285:n===531?.47:n===537?.608:n===511?.44:n===513?.386:n===515?.398:n===518?.333:n===520?.431:n===522?.382:n===524?.418:n===499?.368:n===503?.465:n===506?.536:n===507?.411:n===508?.419:n===509?.512:n===482?.446:n===485?.413:n===487?.363:n===489?.412:n===490?.382:n===491?.36:n===495?.306:n===474?.408:n===436?.458:n===438?.442:n===441?.36:n===448?.419:n===430?.479:n===428?.487:n===420?.473:n===391?.645:n===395?.349:n===403?.575:joined?.374:n===382?.39:n===388?.304:n===375?.605:n===152?.558:n===61?.578:n===250?.633:short?.699:shorts?(n===308?.354:bib?.363:.377):max(.267,.323+rise-(dress?.014:0));
  const top=n===566&&apron?.811:n===523&&apron?.73:n===499?.822:bib?.811:apron?.845:n===63?.787:.977;
  const swing=finish.flare*.00092;
  const panels=pleat?(n===350?14:18):dress?12:10;
  const phase=(n%19)*.46;
  const open=({556:.009,558:.019,559:.009,561:.008,563:.011,564:.021,567:.007,568:.01,569:.021,541:.011,542:.009,550:.012,552:.01,553:.012,554:.019,526:.011,527:.01,528:.018,534:.01,535:.01,537:.021,539:.009,540:.011,515:.013,516:.016,519:.011,520:.019,524:.017,502:.009,503:.012,505:.025,507:.012,482:.01,487:.008,489:.013,492:.009,468:.008,470:.009,472:.012,474:.014,475:.011,453:.013,451:.014,456:.009,460:.01,436:.021,437:.008,445:.013,450:.022,423:.014,428:.013,429:.016,430:.033,431:.012,435:.016,417:.009,419:.014,391:.035,394:.018,395:0,397:.013,403:.026,363:.018,365:.022,371:.011,375:.025,61:.021,67:.026,85:.015,116:.135,117:.029,149:.084,204:.014,250:.019,275:.073,286:.023,309:.01,325:.023,342:.013,345:.012,357:.017,360:.009,152:.028,299:.365,301:.023,344:.017,351:.19})[n]||0;
  const cutAway=v=>n===559?.007*(1-v)**5:n===556?.019*(1-v)**5:n===558?.229*(1-v)**2.58:n===561?.036*(1-v)**5:n===564?.044*(1-v)**6:n===567?.008*(1-v)**7:n===568?.073*(1-v)**5:n===569?.259*v**4:n===541?.16*(1-v)**3.22:n===542?.078*(1-v)**3:n===550?.039*(1-v)**5:n===552?.013*(1-v)**6:n===554?.035*(1-v)**5:n===526||n===539?.007:n===527?.043*(1-v)**6:n===528?.136*(1-v)**3.81:n===534?.031*(1-v)**6:n===537?.359*(1-v)**3:n===540?.016*(1-v)**6:n===515?.126*(1-v)**3:n===519?.018*(1-v)**7:n===520?.091*(1-v)**5.71:n===524?.131*(1-v)**4:n===503?.18*(1-v)**4+.289*v**5:n===505?.561*(1-v)**2.063:n===507?.067*(1-v)**4:n===489?.081*(1-v)**5:n===492?.024*(1-v)**4:n===453?.272*sin(PI*v)**1.42:n===451?.113*(1-v)**3:n===436?.198*(1-v)**3.66:n===437?.097*(1-v)**4:n===450?.436*(1-v)**3.65:n===435?.132*(1-v)**6:n===428?.081*(1-v)**5+.204*v**6:n===430?.066*(1-v)**1.65:n===417?.324*max(0,1-v*3.74)**1.06:n===391?.193*(1-v)**1.07:n===394?.098*(1-v)**4:n===403?.764*(1-v)**1.59:n===375?.655*(1-v)**2.19:n===363||n===365?(n===365?.11:.164)*(1-v)**3.9+.045*v**6:n===342?.44*(1-v)**4:n===345?.049*(1-v)**4:n===360?.041*(1-v)**6:n===325?.16*(1-v)**7+.084*v**6:n===309?.061*(1-v)**3:n===286?.799*(1-v)**1.576:n===275?.093*(1-v)**5+.072*v**6:n===250?.977*(1-v)**1.7:n===204?.103*(1-v)**2:n===149?.022*(1-v)**4:n===152?.524*(1-v)**1.08:n===117?.963*(1-v)**.81:n===61?.235*Math.pow(Math.max(0,1-v*1.43),1.58):
    n===67?.235*(1-v)**1.31:n===85?.104*(1-v)**2.167:.067*(1-v)**6;
  const angle=(u,v)=>open?mix(open+cutAway(v),tau-open-cutAway(v),u):tau*(u-.5);
  const A=(u,v)=>{
    const a=angle(u,v);
    if(n===454&&abs(a)<.913){
      const shore=estuary((281-288.256*v)/255);
      const delta=sign(shore-400)*Math.asin((abs(shore-400)/(208*scale))**(1/.85));
      return a+delta*(1-abs(a)/.913);
    }
    return a>PI?a-tau:a;
  };
  const dip=({sport:.097,v:.107,cross:.067,crew:.079,knot:.096,tank:.092,high:.026,stand:.041,mantle:.043,open:.068,wrap:.044,sailor:.078})[neck]??.05;
  const silk=fabric==='gauze'||fabric==='satin';
  const soft=['plush','flannel','boucle','knit','velvet','chunky','suede','curls'].includes(fabric);
  const waistband=row.features.includes('belt')||pleat;
  const quilt=Number(finish.detail.find(k=>k.startsWith('quilt,'))?.split(',')[1]||0);
  const basis=(a,v,lift=0)=>{
    const t=1-v,k=abs(a),side=sin(a),front=max(0,cos(a)),rear=max(0,-cos(a)),l=abs(side);
    const under=bell((k-1.52)/.68),sideWeight=ease(k,.32,1.02);
    const rotation=panels*a+(.22*cos(a*4+phase)+.16*sin(3*a))*(1-v*.6);
    const neckline=n===168||n===169?.102*max(0,1-k/.963)+.033*rear**2+.013-.022*side**4:over?(.008+(row.sleeve?.166:.106)*side**6):neck==='v'?dip*max(0,1-k/1.13):
      (dip*front**3+.035*rear**2+.013-.031*side**4);
    const lip=pow(t,4),shoulder=pow(v,3.6);
    const drift=(.0039*sin(a*5+phase)+.0034*sin(3*a+1.24)+.0023*cos(a*7+phase))*(.49+.5*t);
    const scallop=n===319?.035*cos(11*a)*lip:finish.edge==='wave'?.015*cos(12*a)*lip:0;
    const curve=(dress?.021:coat?.014:.009)*l**2-(dress?.014:.006)*front**2;
    const layered=over&&finish.sleeve!=='none';
    const cutBack=layered?ease(l,.614,.953):0;
    const y=mix(bottom,mix(top,.578,cutBack),v)+shapedHem(n,a,t)-neckline*shoulder*(1-cutBack)+drift+scallop+curve*t*t
      +(n===499?.156*side**4*shoulder:0)
      +(short?(t*.017*cos(12*a)-.062*t*side**2+.021*v*side**2):0)
      +(pleat?.009*cos(rotation)*lip:0)+(n===301?.085*front**32*t**7:0)
      +(n===326?.024*front**35*t**7:0)+(over?.004*cos(2*a)*v:0);
    const [x,z]=bodySize(y);
    const skirt=1-ease(v,n===471?.023:n===399?.209:.005,n===471?.537:n===399?.316:pleat?.54:dress?.72:.64);
    const knife=.74*cos(rotation)-.27*sin(2*rotation)+.14*cos(3*rotation);
    const easeIn=n===399?.048*knife:pleat?.034*knife:(dress?.015:.0058)*(sin(rotation)+.36*sin(7*a+phase));
    const crease=(easeIn*skirt+(.0045+.0035*soft)*sin(7*a+.58+v*2.5)*sin(PI*v))*(.49+.51*sideWeight);
    const waist=n===471?-.029*bell((v-.501)/.118):waistband?-.014*bell((v-.492)/.073)+.005*cos(a*13)*bell((v-.36)/.155):0;
    const dart=k-.77-.31*v-.046*sin(7*v+phase)-.035*sign(a);
    const folds=(.011*bell((dart+.13)/.113)-.013*bell(dart/.069)+.008*bell((dart-.117)/.08))*abs(sin(PI*v))**1.16;
    const pinch=v-.543-.206*(k-1.42)-.026*sin(a*5+phase);
    const drag=under*(.013*bell(pinch/.056)-.012*bell((pinch-.064)/.041)+.005*bell((pinch+.10)/.04));
    const sideSeam=-.007*bell((k-1.65+.063*v)/.026)*ease(v,0,.12)*(1-ease(v,.41,.57));
    const centre=-.0036*bell((k-PI)/.031)*ease(v,0,.08);
    const puckers=.0018*sin(44*a+phase)*bell((v-.047)/.038)+.0024*sin(29*a+.2)*bell((v-.91)/.066);
    const roll=(joined?.001:shorts?.016:pleat?.006:.010)*bell((v-.063)/.063)-.0045*bell((v-.121)/.032);
    const dome=joined?.013*sin(PI*v)+.007*bell((v-.227)/.19):(n===340?.074:soft?.028:coat?.026:.016)*sin(PI*v)+(shorts?.024*bell((v-.22)/.21):0);
    const pleatAmount=(silk?1.25:soft?.94:1);
    const yoke=.005*bell((v-.77-.094*side**2)/.092)*rear;
    const spread=swing*(n===399?1-ease(v,.01,.44):skirt)*(joined?.218:1);
    const embroidery=recutFront(n)||n===125||n===126||n===161?0:.017*relief(data,.5+.26*sp(side)*scale,min(1,v*(top>.91?1.126:1)))*(1-ease(k,1.02,1.35));
    const quilting=quilt?(n===400?.048:.014)*abs(sin(PI*(v+.014*cos(4*a)-.036)*quilt))**(n===400?.85:2):0;
    const fly=joined?-.028*bell(min(k,abs(PI-k))/.079)*bell(v/.193):0;
    const r=lift+quilting+fly+padding(n,a,v)+.011+.00018*depth+roll+dome+yoke+waist+embroidery+sideSeam+centre+puckers+
      pleatAmount*(folds+drag+crease);
    const gap=shoulderDrape(n)?(n===558?.194:n===542?.208:n===537?.217:n===495?.162:n===395?.239:n===430||n===436||n===441?.209:.271)*side**2*(1-v**4)+.052*side**2*sin(PI*v)+.026*t:n===62?.064*sin(PI*v)**.78-.036*(1-v)**3:n===63?.166*(1-ease(v,0,.575)):short?.024+(n===61?.216:n===152?.179:.244)*(1-v**2.4):0;
    const sleeveRoom=cape&&!short?.026*side**2*(1-v):0;
    const roundHem=(joined?.002:shorts?.033:coat?.022:dress?.008:.016)*bell(v/.108);
    const rx=x+spread+r+gap-(n===61?.183*side**6*bell((v-.417)/.293):0)+sleeveRoom-roundHem-.009*side**2;
    const rz=z+spread*.597+r+gap*.31-roundHem*.39;
    // Terminate pleats and quilting before the armscye seam allowance.
    // This keeps both the lining and the folded cuff free of the ridges.
    const set=finish.sleeve!=='none';
    const arm=set?ease(l,.608,.82)*ease(y,.459,.597)*(1-ease(y,.859,.986)):0;
    const X=mix(rx,x+.032+lift,arm)*sp(side),Z=mix(rz,z+.041+lift,arm)*sp(cos(a));
    return [set?underarm(X,y,Z,lift):X,y,Z];
  };
  const pos=(u,v,lift=0)=>basis(A(u,v),v,lift);
  return {bottom,top,scale,A,pos,basis,open,shorts,short,pleat};
}
