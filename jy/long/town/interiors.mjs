// Each footprint uses the same one-tile collision and walking rules as the
// street. A door shared by several scenes keeps one plan, even after a visit.
import {at,distance} from '../roam/terrain.mjs';
import {dress} from './roomPieces.mjs';
import {prepareGathering} from './gatherings.mjs';
import {prepareAudience} from './audience.mjs';
import {prepareBirthday} from './banquet-halls.mjs';
import {prepareLodge} from './beast-lodge.mjs';
import {preparePractice,training} from './palace-practice.mjs';
import {prepareWen,wenSeating} from './wen-hall.mjs';
import {prepareManor} from './iron-manor.mjs';
import {wallArt} from './roomWalls.mjs';

const named={'151.5':'bambooHut','153.1':'feast','153.3':'snowInn',
    '145.2':'guesthouse','157.1':'partition','151.s1.2':'duel',
    '144.6':'hermitage','154.s1.2':'hermitage','148.7':'sanctuary','157.2':'sanctuary','155.5':'buddhist',
    '152.3':'tower','152.s2.3':'moonLoft','155.1':'riverFeast',
    '150.3':'scrollRoom','150.4':'silkStudy','153.s3.1':'infirmary',
    '154.4':'fieldHall','156.s1.1':'fieldHall','147.7':'fieldHall',
    '144.s1.1':'guestGarden','152.s1.1':'guestGarden','157.s1.3':'guestGarden','156.2':'guestGarden',
    '146.1':'wan','146.2':'prison','146.5':'westStudy','146.s3.2':'eastLoft',
    '148.s2.1':'riverFeast','148.1':'winterHut',
    'bj-sword':'swordhall','bj-tea':'teahouse','hz-mask':'maskshop','hz-stove':'kitchen',
    '148.s2.2':'countryInn','145.s1.2':'music','145.s2.1':'fireside',
    '145.s2.2':'teaSeat','145.4':'chamber','145.3':'backInn',
    '152.2':'yamen','152.6':'prayer','150.2':'wrestling','150.s1.1':'stoneRoom',
    '153.s5.1':'bower','155.6':'chamber','154.1':'bakery','149.4':'winterHut',
    '151.1':'goldBasin','147.3':'feast','144.1':'ironhall','144.5':'reception',
    '157.3':'wan','148.2':'inn','148.6':'lakeHall','153.s4.1':'memorial','147.s1.1':'watermill','147.s1.2':'buddhist',
};
function useOf(place,d,identity,s){
    if(Object.hasOwn(named,identity))return named[identity];
    const title=[d.roomName,s?.title,d.name].filter(Boolean).join(' ');
    if(s?.landmark==='boat'||d.arch==='barge')return 'barge';
    if(d.arch==='camp')return 'camp';
    if(/大牢|牢房|地牢|牢狱/.test(title))return 'prison';
    if(/县衙|官府|知府|提督|衙门/.test(title)||d.arch==='yamen')return 'yamen';
    if(/御厨|膳房|灶间/.test(title))return 'kitchen';
    if(/面具/.test(title))return 'maskshop';
    if(/茶馆|茶楼|茶席/.test(title))return 'teahouse';
    if(/客店|客栈|野店|酒楼|酒家|三元楼|回雁楼|醉仙楼|炉边/.test(title))return 'inn';
    if(/牛家村|民居|村舍/.test(title)||d.arch==='cottage')return 'village';
    if(/寺|庙|祠|禅|庵|六和塔/.test(title)||s?.biome==='temple')return 'shrine';
    if(/水阁|花亭|亭阁|后园|花园|屋脊/.test(title)||d.arch==='pavilion')return 'pavilion';
    if(/书|字画|侧厅|文房/.test(title))return 'study';
    if(/卧房|内室|闺房|养伤|藏身/.test(title))return 'chamber';
    if(/市集|商号|铺子|药局/.test(title)||d.kind==='shop'||d.arch==='shop')return 'market';
    if(/宫中|宫苑|宫城|皇宫/.test(title)||d.arch==='imperial')return 'palace';
    if(/大堂|总舵|英雄|大厅|帮|庄前厅/.test(title))return 'reception';
    if(/宅|房|厅|阁|府/.test(title)&&place.id!=='xiang')return 'salon';
    return 'court';
}

// All coordinates are walk-grid positions. Each group belongs to the same
// activity; mirrored seats and shelves follow the wall they stand against.
// An asterisk turns a piece to face the other isometric axis.
const plan=(entry,start,seats,groups,extent=[9,9])=>({entry,start,seats,groups,extent});
// Edges use tile boundaries, with (0,0) the far corner of the first
// walkable cell. The same polygon is consumed by the painter below the
// actors and by the collision map. Only occupied units can take a prop.
const wings={
    '146.1':{
        outline:[[0,1],[2,1],[2,0],[7,0],[7,3],[9,3],[9,6],[7,6],[7,9],[2,9],[2,8],[0,8]],
        groups:[['screen',1,5],['armchair',2,4],['armchair',2,6],['teapot',2,5],
            ['vase',1,2],['vase',1,8],['lantern',3,1],['lantern',3,9],
            ['bench*',5,1],['banquet',5,2],['bench*',5,3],
            ['bench*',5,7],['banquet',5,8],['bench*',5,9],
            ['porcelain',7,1],['porcelain',7,9],['fret*',3,3],['fret*',3,7]]
    },
    '146.5':{
        outline:[[0,2],[3,2],[3,0],[8,0],[8,7],[7,7],[7,9],[4,9],[4,8],[0,8]],
        start:[6,6],
        groups:[['folioCabinet*',2,3],['scrollCoffer',4,1],['curlShelf*',8,1],
            ['windowSeat*',6,1],['armchair',3,5],['vase',1,8],['paperPress',8,3],
            ['cushion',7,3],['scrollJar',8,2]]
    },
    '146.2':{
        outline:[[0,0],[5,0],[5,1],[9,1],[9,5],[8,5],[8,8],[6,8],[6,9],[0,9]],
        entry:[8,7],start:[6,6],
        groups:[['bars',5,1],['jamb',5,2],['jamb',5,5],['jamb',5,6],['jamb',5,9],
            ['bars*',1,5],['bars*',2,5],['bars*',3,5],['joint*',4,5],['gateLeaf*',4,2],['gateLeaf*',4,6],
            ['bucket',1,1],['bowl',2,4],['rushBed',2,8],['watchRack*',7,2],['watchDesk*',7,4],['bench*',7,3],
            ['rack',9,2],['brazier',9,3],['crock',6,9]]
    }
};
// A band [left, right, lastRow] specifies a usable span of floor through
// lastRow, inclusive. Trace one perimeter instead of painting rectangles,
// so the sill, wall shadow, cut stone and walk mask agree at each return.
function spans(...bands){
    const right=[],left=[];
    let row=0;
    for(const [a,b,end]of bands){
        if(!left.length||left.at(-1)[0]!==a-1)left.push([a-1,row]);
        else left.pop();
        if(!right.length||right.at(-1)[0]!==b)right.push([b,row]);
        else right.pop();
        row=end;
        left.push([a-1,row]);right.push([b,row]);
    }
    return [left.shift(),...right,...left.reverse()];
}
function court(name,style,...bands){return {name,style,outline:spans(...bands)}}
const courts={
    // The central aisle stays clear all the way from the front steps
    // through the audience hall. The side bays open behind the lanterns.
    palace:court('御座与东西暖阁','royal',[2,8,2],[1,9,6],[3,7,8],[4,6,9]),
    fieldHall:court('点将正堂','command',[1,9,6],[2,8,7],[3,7,9]),
    reception:court('前廊会厅','hall',[1,9,3],[1,8,4],[1,9,7],[3,7,9]),
    yamen:court('签押房与仪门','official',[1,9,2],[1,8,3],[1,9,6],[1,7,7],[1,9,9]),
    shrine:court('神龛与侧廊','shrine',[3,7,2],[1,9,6],[2,8,7],[4,6,9]),
    buddhist:court('佛殿与斋席','shrine',[3,7,1],[1,9,7],[3,7,9]),
    sanctuary:court('庵堂与旁舍','shrine',[1,7,2],[1,9,7],[1,7,8],[1,5,9]),
    hermitage:court('孤庙偏厦','shrine',[2,7,1],[1,6,3],[1,7,6],[2,6,7]),
    // Loft dining, a landing above a shop, and tables along the water.
    riverFeast:court('水榭双席','gallery',[1,9,2],[1,8,3],[1,9,6],[1,8,8],[1,6,9]),
    lakeHall:court('临湖长廊','gallery',[1,8,2],[1,9,3],[1,6,4],[1,9,7],[1,6,8]),
    guestGarden:court('花厅与园阶','garden',[2,6,1],[1,8,3],[1,7,4],[1,8,6],[2,8,7]),
    duel:court('楼外曲栏','tavern',[2,9,3],[1,7,4],[1,9,7],[2,6,8]),
    teahouse:court('茶座与临街包间','tea',[1,9,3],[1,7,4],[1,9,7],[1,7,8]),
    inn:court('临街酒肆','tavern',[1,8,3],[1,9,8],[4,7,9]),
    countryInn:court('后灶与柴房','village',[1,9,2],[1,8,4],[1,9,8],[1,7,9]),
    // At the northern inn the two curtained bunks are separated by a
    // small recess; the rear door serves wood and cooking supplies.
    guesthouse:court('双卧间客店','north',[1,7,3],[1,8,4],[2,8,5],[1,8,6],[1,7,8]),
    backInn:court('客店后灶','north',[1,7,2],[1,8,5],[1,7,6],[2,7,8]),
    snowInn:court('围炉避风间','snow',[3,7,1],[1,7,3],[1,8,7],[2,6,8]),
    winterHut:court('藏柴暖舍','snow',[3,6,1],[1,8,6],[1,7,7]),
    partition:court('隔帘旅舍','north',[1,9,3],[2,7,4],[1,9,8]),
    // Separate wet / dry work, merchandise, steam and the patient bed.
    infirmary:court('床帷与煎药间','sickroom',[2,7,1],[1,8,2],[1,6,3],[1,8,6],[1,7,7]),
    kitchen:court('双灶与备膳间','cook',[3,9,2],[1,7,3],[1,9,7],[1,5,8]),
    bakery:court('火房与前铺','baker',[2,7,2],[1,6,5],[2,7,6],[3,7,8]),
    watermill:court('碾盘与粮仓','mill',[5,8,1],[1,8,3],[1,9,6],[1,8,7],[3,7,8]),
    market:court('通街货栈','mart',[1,9,2],[1,8,3],[1,9,6],[1,7,7],[1,9,9]),
    maskshop:court('看样间与货台','mart',[1,8,4],[1,6,6],[2,8,8],[4,7,9]),
    camp:{
        name:'八面军帐',style:'felt',
        outline:[[0,2.5],[2.5,0],[6.5,0],[9,2.5],[9,6.5],[6.5,9],[2.5,9],[0,6.5]],
        groups:[['rack',1,4],['longswords*',4,1],['armchair*',5,2],['rack*',7,2],
            ['crock',8,2],['brazier',2,4],['brazier',8,4],['sack',2,7],
            ['bench',3,7],['bench',7,7],['crate',8,7]]
    }
};
const byDoor={
    // Keep the shared entrance. The rear corner in the prince's hall is
    // occupied by one cage, drawn and sorted once on its front square.
    '147.7':{...court('皮囊与铁笼','prince',[1,9,5],[1,8,6],[2,8,7],[3,7,8],[4,6,9]),
        seats:[[5,4,'wine']],footprint:[[1,1],[2,1],[1,2]],
        groups:[['lionCage',2,2],['fatCandle',1,3],['skinRack',1,4],['skinRack',1,5],['fatCandle',1,6],
            ['skinRack*',4,1],['skinRack*',5,1],['fatCandle',6,1],['skinRack*',8,1],['skinRack*',9,1],
            ['fatCandle',9,3],['lances*',9,4],['fatCandle',8,6],['skinRest',2,7],
            ['fatCandle',3,8],['skinRest*',7,8]]},
    '154.4':{...court('长乐帮夜宴','changle',[3,7,1],[1,9,7],[2,8,8],[3,7,9]),
        seats:[[5,4,'board*']],groups:[
            ['armchair*',5,1],['screen*',3,1],['screen*',7,1],['highLamp',1,2],['highLamp',9,2],
            ...[2,8].flatMap(x=>[['supper',x,3],['supper',x,4],['supper',x,5],
                ['roundSeat',x,2],['roundSeat',x,6],['roundSeat',x===2?3:7,3],['roundSeat',x===2?3:7,5]]),
            ['tea',5,2],['highLamp',2,8],['highLamp',8,8],['wine',3,8],['wine',7,8]]},
    '156.s1.1':{...court('金龙帮会客厅','jinlong',[1,9,4],[1,8,6],[1,9,8],[2,7,9]),
        seats:[[5,4,'writing']],groups:[
            ['armchair',1,4],['armchair',1,6],['tea',1,5],['tallPot',1,2],['tallPot',1,8],
            ['armchair*',4,1],['armchair*',6,1],['tea*',5,1],['screen*',8,1],
            ['letterTable',4,4],['shattered',6,2],['tea*',8,3],['armchair*',9,3],
            ['armchair',3,8],['tea',3,7],['tallPot',7,9],['swordstand*',9,8]]},
    '147.3':{...court('聚贤庄大厅','brothers',[2,8,1],[1,9,7],[2,8,9]),
        seats:[[4,5,'board']],groups:[
            ['screen',1,4],['armchair',2,4],['armchair',2,6],['screen',1,6],
            ['banquet',3,2],['stool',2,2],['bench',4,2],['board*',6,2],['bench*',6,1],['stool*',6,3],
            ['bench',3,8],['banquet',4,8],['bench',5,8],['stool',4,7],
            ['wine',1,7],['wine*',2,8],['wine',7,9],['lantern',8,1],['lantern',8,9]]},
    '153.1':{...court('英雄大宴正厅','tournament',[1,9,9]),
        seats:[[4,5,'board']],groups:[
            ['armchair',1,4],['armchair',1,5],['armchair',1,6],
            ['headTable',2,5],['candles',1,2],['candles',1,8],
            ['banquet',2,1],['banquet*',5,1],['banquet*',8,1],
            ['bench',1,1],['stool',3,1],['bench*',2,2],['bench*',5,2],['bench*',8,2],
            ['banquet',2,9],['banquet*',5,9],['banquet*',8,9],
            ['bench',1,9],['stool',3,9],['bench*',2,8],['bench*',5,8],['bench*',8,8],
            ['candles',4,1],['candles',7,1],['candles',4,9],['candles',7,9]]},
    '150.2':{...court('月洞门旁小屋','leather',[1,8,7]),
        seats:[[4,4,'snack*']],groups:training},
    '156.3':{...court('三开间练武厅','practice',[1,9,9]),
        seats:[[5,4,'armchair*']],groups:wenSeating},
    '152.3':{...court('六和塔临江阁','high',[2,7,1],[1,8,7],[2,8,8]),
        groups:[['rail',1,3],['rail',1,5],['armchair*',4,2],['armchair',3,3],
            ['bench',4,3,'towerTray'],['rail*',6,1],['silkcase',7,1],['lantern',2,8]]},
    '144.5':{...court('福府锦障下','brocade',[1,9,3],[2,8,4],[1,9,7],[3,7,9]),
        groups:[['tigerSeat*',3,1],['tigerSeat*',4,1],['tigerSeat*',5,1],['tigerSeat*',6,1],
            ['lampStand',2,1],['lampStand',7,1],['redCandle',2,4],['redCandle',8,4],
            ['companySeat',2,2],['companySeat*',8,2],
            ['companySeat',2,6],['companySeat*',8,6],
            ['crock',1,7],['crock',9,7],
            ['bench',3,8],['bench',7,8]]},
    '144.1':{...court('铁门与比刀场','forge',[1,9,9]),seats:[[4,5,'board*']],
        groups:[['longswords',1,2],['armchair',2,3],['armchair',2,7],['rack',1,8],
            ['bench*',3,1],['redCandle',5,1],['bench*',7,1],['crock',9,1],
            ['bench*',3,9],['redCandle',5,9],['bench*',7,9],['bench',8,3],['bench',8,7]]},
    // A book-lined east wing with a single screen before the candle.
    '145.4':{...court('东厢藏书间','north',[1,6,1],[1,8,3],[2,8,4],[1,8,7]),
        groups:[['folioCabinet',1,2],['curlShelf*',4,1],['scrollCoffer*',6,1],
            ['folioChest',1,6],['vase',5,7],['tea',1,5],['armchair',2,6],
            ['lampStand',5,3],['screen',6,3],['folioCabinet*',8,2],['bench',7,4]]},
    // A lacquered desk at the foot of a wide embroidered bed.
    '154.3':{...court('绣帐与朱漆案','sickroom',[1,7,1],[1,8,2],[1,7,4],[1,8,7]),
        groups:[['brocadeBed',2,4],['incense',2,2],['silkcase*',4,1],
            ['armchair*',4,3],['armchair',3,5],['washbasin',1,7],['remedies',1,2],
            ['porcelain',7,1],['screen',7,3],['cushion',7,4],['vase',6,1]]},
    // The feast is across the courtyard from the lodgings, not a bedroom.
    '155.6':{...court('精舍对面厢房','shrine',[2,7,2],[1,8,3],[1,7,4],[1,8,6],[3,8,7]),
        groups:[['fret*',4,1],['fret*',6,1],['bench',3,4],['stool',4,3],['bench',5,4],
            ['meatStove',2,5],['splitwood',1,5],['bucket',1,6],
            ['crock',7,1],['rack',2,1],['kettle',6,2]]},
    '156.s2.1':{...court('御榻与煎药间','royal',[2,6,1],[1,7,4],[1,8,6],[3,8,7]),
        groups:[['stool',3,4,'silverMedicine'],['imperialBed*',4,2],['incense',6,2],['lampStand',2,2],['fret',6,3],
            ['fret',6,4],['remedies',1,4],['kettle',1,6],['brazier',2,6],['basin',3,7],
            ['porcelain',7,2]]},
    '153.s1.1':{...court('郭府卧间','command',[1,7,2],[1,9,4],[2,9,5],[1,9,7],[1,6,8],[2,6,9]),
        groups:[['cushion',3,4,'twinPillows'],['desk*',4,2],['bench*',4,1],['lampStand',1,4],['washbasin',1,2],
            ['screen',6,3],['screen',6,5],['silkcase*',7,2],['vase',8,3],
            ['bench*',4,8],['crock',2,8],['lantern',9,7]]},
    '153.4':{...court('庄内筵席','night-feast',[1,8,4],[1,9,7],[2,7,9]),
        groups:[['armchair',3,4],['bench',5,4],['stool',4,3],
            ['wineRack*',3,1],['crock',1,2],['brazier',2,6],
            ['stool',6,2],['banquet',7,2],['stool',8,2],['bench*',7,3],['lantern',9,5],
            ['bench*',4,7],['banquet',4,8],['bench*',4,9],['crock',7,8]]},
    '150.s1.2':{...court('后堂香案','hall',[2,6,1],[1,8,4],[1,9,7],[2,8,8],[3,5,9]),
        groups:[['screen',2,4],['cushion',3,4,'incenseOath'],['cushion',5,4],['armchair*',3,2],['armchair*',5,2],
            ['fret*',3,1],['fret*',5,1],['lantern',6,1],['bench*',7,3],['bench*',7,6],
            ['bench*',4,6],['rack',2,8],['crock',1,3],['tea',4,8],['bench',3,8]]},
    // The gallery and the snowbound cottage need different exterior ground.
    // Keep both former doorways, spawns and interaction tiles on the grid.
    '148.s2.1':{...court('红荷水阁','gallery',[1,7,2],[1,9,3],[1,7,4],[1,9,7],[2,6,9]),
        extent:[9,9],entry:[9,6],start:[7,6],seats:[[4,4,'inkcase']],
        groups:[['rail',1,2],['rail',1,4],['rail',1,6],['porcelain',1,7],
            ['porcelain',3,1],['rail*',5,1],['porcelain',7,1],['tea',6,3],['fanSeat',5,3],
            ['bench',3,8],['teapot',4,8],['bench',5,8]]},
    '148.1':{...court('雪夜围炉','snow',[2,6,1],[1,7,3],[1,8,6],[1,6,7]),
        extent:[8,7],entry:[8,5],start:[6,6],seats:[[4,4,'board']],
        groups:[['hearth',1,3],['pantry',1,5],['splitwood',1,7],['sack',2,7],
            ['rushBed*',5,1],['basket',3,1],['bench*',4,3],['stool',5,4],
            ['crock',7,2],['tools',7,3],['bench*',4,7]]},
    '148.2':{...court('酒楼临窗长席','upstairs',[2,9,2],[1,9,6],[1,7,8],[5,7,9]),
        groups:[['wineRack*',3,1],['ledger*',5,1],['crock',7,1],['jar',8,1],
            ['banquet',3,6],['bench',2,6],['bench',4,6],['stool',3,7],
            ['board*',7,4],['bench*',7,3],['bench*',7,5],['lantern',9,6],['rail',1,3],['rail',1,5]]},
    'hz-wine':{...court('三面雅座与酒柜','tavern',[1,8,2],[2,6,4],[1,9,8],[4,7,9]),
        groups:[['wineRack*',2,1],['pantry*',4,1],['crock',6,1],['hearth',8,1],
            ['counter*',3,3],['ledger*',5,3],['jar',2,3],['brazier',1,5],
            ['banquet',3,7],['bench',2,7],['bench',4,7],['stool',3,8],
            ['board*',7,6],['bench*',7,5],['bench*',7,7],['lantern',9,5]]}
};
function within(points,x,y){
    let inside=false;
    for(let i=0;i<points.length;i++){
        const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length];
        if((y1>y-.5)!==(y2>y-.5)&&x-.5<x1+(y-.5-y1)*(x2-x1)/(y2-y1))inside=!inside;
    }
    return inside;
}
const plans={
    // Separate settings used more than once in the same city. The private
    // tea gathering has a single circle of chairs, unlike the public shop.
    teaSeat:plan([8,5],[6,5],[[4,3,'teapot']],[
        ['screen',1,4],['armchair',2,3],['armchair',2,5],['tea',2,4],
        ['stool',4,5],['stool',4,4],['brazier',1,7],['kettle',2,7],
        ['vase',1,1],['curlShelf*',6,1],['bench*',6,7],['lantern',8,2]],[8,7]),
    tower:plan([7,8],[5,6],[[4,4,'cushion']],[
        ['rail',1,2],['rail',1,4],['rail',1,6],['armchair*',4,2],['armchair',3,3],
        ['tea',4,3],['bench',5,3],['screen',7,2],['vase',8,4],['lantern',2,8]],[8,8]),
    moonLoft:plan([6,8],[6,6],[[4,3,'jadePair']],[
        ['canopy',1,3],['screen',2,5],['screen',2,7],['vase',6,2],
        ['porcelain',4,1],['porcelain',6,1],['porcelain',8,2],
        ['silkcase',3,2],['tea*',4,6],['armchair*',4,5],['vase',8,6]],[8,8]),
    riverFeast:plan([9,5],[7,5],[[4,5,'teapot']],[
        ['rail',1,2],['rail',1,4],['rail',1,6],['rail',1,8],['vase',1,5],
        ['banquet',4,3],['bench*',4,2],['bench*',4,4],['stool',3,3],
        ['banquet',4,7],['bench*',4,6],['bench*',4,8],['stool',3,7],
        ['vase',7,2],['porcelain',8,8],['screen*',8,1]]),
    guesthouse:plan([8,5],[6,5],[[4,4,'board']],[
        ['canopy',1,2],['canopy',1,6],['blind',3,2],['blind',3,6],
        ['stool',4,3],['stool',4,5],['pantry*',6,1],['ledger*',7,2],
        ['barrel',7,1],['bucket',1,8],['hearth',5,8],['crock',7,7]],[8,8]),
    partition:plan([9,6],[7,6],[[5,5,'blind']],[
        ['blind',5,1],['blind',5,3],['canopy',1,2],['stool',3,4],['tea',2,4],
        ['rack',1,6],['barrel',6,1],['pantry*',8,1],['banquet',7,3],
        ['bench',6,3],['bench',8,3],['counter*',3,8],['crock',1,8],['lantern',9,8]],[9,8]),
    duel:plan([9,6],[7,6],[[4,4,'stool']],[
        ['bench*',4,1],['ledger*',6,1],['barrel',8,1],['jar',9,1],
        ['board',4,5],['armchair',3,5],['facing',5,5],['lantern',2,2],
        ['bench',1,6],['rail*',3,8],['rail*',5,8],['vase',9,3]],[9,8]),
    goldBasin:plan([9,5],[7,5],[[4,5,'tea']],[
        ['screen',1,5],['armchair',2,5],['basin',3,3],['vase',1,1],['vase',1,9],
        ['banquet',6,2],['bench',5,2],['bench',7,2],['stool',6,3],
        ['banquet',6,8],['bench',5,8],['bench',7,8],['stool',6,7],['lantern',9,8]]),
    infirmary:plan([8,5],[6,5],[[4,3,'kettle']],[
        ['canopy',1,3],['bench',2,3],['blind',3,2],['tea',6,1],
        ['armchair*',5,1],['vase',8,2],['remedies',1,6],['crock',1,7],
        ['washbasin',3,7],['screen*',6,7]],[8,7]),
    hermitage:plan([7,5],[5,5],[[3,4,'incense']],[
        ['altar',1,4],['lantern',1,2],['lantern',1,6],['prayerMat',3,5],
        ['curlShelf*',4,1],['bench*',5,7],['vase',7,1]],[7,7]),
    sanctuary:plan([9,5],[7,5],[[4,5,'incense']],[
        ['altar',2,5],['blind',2,3],['blind',2,7],['oblation',3,5],
        ['prayerMat',5,4],['prayerMat',5,6],['lantern',3,2],['lantern',3,8],
        ['brazier',7,2],['bench*',7,8],['vase',1,1]]),
    scrollRoom:plan([8,4],[6,5],[[4,4,'inkcase*']],[
        ['folioCabinet*',4,1],['armchair*',4,3],['curlShelf*',7,1],
        ['folioCabinet',1,3],['scrollCoffer',1,5],['vase',2,7],
        ['screen*',5,7],['cushion',7,6]],[8,7]),
    silkStudy:plan([6,8],[6,6],[[4,4,'inkcase']],[
        ['screen',1,4],['armchair',2,4],['folioChest',2,6],['canopy*',5,1],
        ['scrollCoffer',1,7],['silkcase*',7,3],['screen',8,5],['lantern',7,7]],[8,8]),
    winterHut:plan([8,5],[6,5],[[3,4,'brazier']],[
        ['hearth',1,2],['sack',1,5],['splitwood',1,7],['bucket',1,6],
        ['rushBed',4,1],['stool',4,4],['stool',3,3],['stool',4,5],
        ['board*',6,2],['bench*',6,1],['basket',8,2],['rack',7,7]],[8,7]),
    fieldHall:plan([5,9],[5,7],[[5,4,'desk*']],[
        ['banner',1,1],['banner',9,1],['armchair*',5,1],['longswords',1,4],
        ['rack',1,2],['swordstand',9,4],['tea',7,2],['bench*',3,3],
        ['bench*',7,3],['brazier',2,6],['brazier',8,6],['lantern',3,8],['lantern',7,8]]),
    guestGarden:plan([8,6],[6,6],[[3,4,'tea']],[
        ['porcelain',1,2],['porcelain',1,6],['vase',5,1],['bench*',3,1],
        ['cushion',3,5],['bench',2,4],['rail*',3,7],['rail',8,2],['lantern',7,4]],[8,7]),
    watermill:plan([9,5],[7,5],[[4,4,'rice']],[
        ['shaft',1,3],['mill',2,3],['sack',1,6],['sack',2,7],['sack',1,7],
        ['bucket',4,2],['basket',4,8],['bench',6,1],['sack',7,1],['strawBed',8,2],
        ['tools',8,1],['crock',8,7],['splitwood',7,8]],[9,8]),
    buddhist:plan([5,9],[6,7],[[5,5,'prayerMat']],[
        ['altar*',5,1],['oblation*',5,2],['porcelain',3,1],['porcelain',7,1],
        ['lantern',2,3],['lantern',8,3],['prayerMat',2,5],['prayerMat',3,5],
        ['prayerMat',7,5],['prayerMat',8,5],['screen*',7,8],['bench',1,7],['vase',1,2]]),
    lakeHall:plan([9,6],[7,6],[[4,4,'tea']],[
        ['rail',1,2],['rail',1,4],['rail',1,6],['rail',1,8],
        ['rail*',4,1],['rail*',6,1],['rail*',8,1],['vase',1,1],
        ['board*',4,3],['bench*',4,2],['teapot',4,7],['bench',3,7],
        ['bench',5,7],['lantern',9,3],['porcelain',6,7]],[9,8]),
    snowInn:plan([8,6],[6,6],[[4,3,'tea']],[
        ['hearth',1,4],['brazier',4,5],['stool',3,5],['stool',6,4],['stool',3,6],['stool',5,6],
        ['splitwood',1,2],['barrel',1,7],['canopy*',4,1],['pantry*',7,1],
        ['bench*',4,8],['counter',7,3],['crock',8,4]],[8,8]),
    bambooHut:plan([8,5],[6,5],[[4,3,'writing']],[
        ['qin*',4,5],['cushion',4,6],['vase',1,1],['blind',2,3],['blind',2,5],
        ['bench*',5,1],['tea*',7,2],['stool',7,3],['folioChest',1,7],['basket',8,7]],[8,7]),
    wrestling:plan([8,5],[6,6],[[4,4,'cushion']],[
        ['punchbag',2,2],['padded',2,5],['snack*',5,1],['armchair',7,1],['bench',1,7],['lantern',8,3],['teapot',3,7]],[8,7]),
    // Guests sit to either side of the receiving aisle, with tea between
    // the seats. Festooned beams, rather than bookshelves, frame the host.
    wan:plan([9,5],[7,6],[[4,5,'teapot']],[
        ['screen',1,5],['armchair',2,4],['armchair',2,6],['teapot',2,5],
        ['vase',1,2],['vase',1,8],['lantern',3,2],['lantern',3,8],
        ['bench*',5,1],['banquet',5,2],['bench*',5,3],
        ['bench*',5,7],['banquet',5,8],['bench*',5,9],
        ['porcelain',8,1],['porcelain',8,9]]),
    // Leave the white wall unbroken. The lamp sits on the desk, not on
    // the floor, and the two bookcases are on the paper-window wall.
    westStudy:plan([6,9],[6,7],[[4,5,'lampDesk']],[
        ['folioCabinet*',2,1],['scrollCoffer*',4,1],['curlShelf*',8,1],
        ['armchair',3,5],['vase',1,8],['screen',2,8],
        ['tea',7,3],['cushion',8,3],['cushion',7,4],['folioChest',8,7]],[8,9]),
    // The little east parlour is upstairs. The witness is the book on
    // the chair, not a copy displayed elsewhere as a shop good.
    eastLoft:plan([8,7],[6,6],[[3,5,'bookChair']],[
        ['thanksgiving',4,5],['armchair*',4,4],['vase',1,5],
        ['screen*',2,2],['washbasin',5,1],['remedies*',7,1],['porcelain',1,7],
        ['rail*',5,7],['rail*',3,7]],[8,7]),
    // Each cell has its own open gate on the same corridor. The leaves
    // fold inwards, leaving the way from the watch desk unobstructed.
    prison:plan([9,6],[7,6],[[2,3,'strawBed']],[
        ['bars',5,1],['jamb',5,2],['jamb',5,5],['jamb',5,6],['jamb',5,9],
        ['bars*',1,5],['bars*',2,5],['bars*',3,5],['joint*',4,5],['gateLeaf*',4,2],['gateLeaf*',4,6],['bucket',1,1],['bowl',2,4],['rushBed',2,8],
        ['watchRack*',7,1],['watchDesk*',7,3],['bench*',7,2],['rack',9,1],['brazier',9,4],['bench*',8,8],['crock',6,9]]),
    yamen:plan([9,5],[7,5],[[3,5,'docket'],[6,2,'tea']],[
        ['screen',1,5],['armchair',2,5],['folioCabinet',1,2],['curlShelf',1,8],
        ['lantern',3,3],['lantern',3,7],['armchair*',6,1],['bench*',7,2],
        ['writing*',5,8],['bench*',5,9],['longswords*',8,9],['rack',9,1]]),
    shrine:plan([5,9],[5,7],[[5,4,'incense'],[8,4,'writing']],[
        ['altar*',5,1],['oblation*',5,2],['lantern',3,2],['lantern',7,2],
        ['vase',2,4],['vase',8,4],['prayerMat',3,5],['prayerMat',5,5],['prayerMat',7,5],
        ['bench',1,5],['bench',9,5],['porcelain',2,7],['porcelain',8,7]]),
    memorial:plan([9,5],[7,5],[[4,4,'incense'],[3,7,'oblation']],[
        ['altar',1,5],['lantern',2,3],['lantern',2,7],['vase',1,2],['vase',1,8],
        ['cushion',4,6],['cushion',5,6],['scrolls*',7,1],['bench*',7,2],['porcelain',8,8]]),
    prayer:plan([9,5],[7,6],[[3,5,'writing']],[
        ['scrolls',1,1],['scrolls',1,9],['lantern',1,3],['lantern',1,7],
        ['prayerMat',4,2],['prayerMat',4,4],['prayerMat',4,6],['prayerMat',4,8],
        ['prayerMat',6,2],['prayerMat',6,4],['prayerMat',6,6],['prayerMat',6,8]]),
    kitchen:plan([9,6],[7,6],[[4,4,'kitchen']],[
        ['hearth',1,3],['hearth',1,5],['splitwood',1,7],['tools',1,8],
        ['pantry*',4,1],['wineRack*',6,1],['sack',8,1],['crock',9,1],
        ['mixing',4,3],['basket',3,7],['board*',7,4],['bench*',7,3],
        ['kettle',9,4],['bucket',1,6]],[9,8]),
    bakery:plan([6,8],[6,6],[[4,4,'tray']],[
        ['hearth',1,3],['splitwood',1,5],['tools',2,2],['pantry*',5,1],
        ['sack',7,1],['crock',7,2],['counter*',3,5],['counter*',5,5],
        ['basket',3,7],['stool',7,6]],[7,8]),
    maskshop:plan([6,9],[6,7],[[4,4,'maskrack']],[
        ['maskwall',1,2],['maskwall',1,4],['maskwall',1,6],['silkcase',2,8],
        ['maskwall*',4,1],['maskwall*',6,1],['lantern',8,1],
        ['counter',4,2],['silkcase*',7,3],['stool',8,4],['basket',8,7]],[8,9]),
    market:plan([9,5],[7,5],[[4,3,'silkcase']],[
        ['clothwall',1,2],['trader',3,2],['ledger',3,4],['trader*',2,5],
        ['pantry',1,7],['crock',1,9],['sack',3,9],['basket',3,7],['tray',4,8],
        ['silkcase*',6,1],['bench*',7,3],['silkcase*',6,8],['silkcase*',9,8],
        ['barrel',9,1],['lantern',7,9]]),
    inn:plan([6,9],[6,7],[[3,4,'teapot']],[
        ['wineRack*',2,1],['pantry*',4,1],['crock',6,1],['hearth',8,1],
        ['counter*',3,3],['ledger*',5,3],['jar',1,3],['brazier',1,5],
        ['banquet',3,7],['bench',2,7],['bench',4,7],['stool',3,8],
        ['board*',8,5],['bench*',8,4],['bench*',8,6],['lantern',9,8]]),
    countryInn:plan([9,6],[7,6],[[4,4,'teapot'],[7,3,'counter'],[2,6,'screen']],[
        ['hearth',1,2],['pantry*',4,1],['crock',6,1],['jar',8,1],['crock',9,1],
        ['screen',2,4],['barrel',1,8],['splitwood',1,9],['counter*',5,3],
        ['stool',4,5],['board',6,8],['bench',5,8],['bench',7,8],['lantern',9,8]]),
    backInn:plan([8,4],[6,5],[[4,4,'tea']],[
        ['canopy',1,3],['stool',2,4],['screen',3,2],['hearth',1,6],['bucket',2,8],
        ['pantry*',6,1],['jar',7,1],['sack',7,7],['board*',4,7],['bench*',4,8]],[8,8]),
    teahouse:plan([9,6],[7,6],[[4,4,'teapot']],[
        ['pantry',1,2],['hearth',1,4],['counter',3,2],['kettle',2,5],
        ['tea*',6,2],['cushion',5,2],['cushion',7,2],['vase',9,1],
        ['teapot',3,7],['bench',2,7],['bench',4,7],['stool',3,8],
        ['screen*',7,8],['porcelain',9,3]],[9,8]),
    fireside:plan([7,7],[5,6],[[3,4,'kettle']],[
        ['hearth',1,4],['splitwood',1,6],['rack',1,1],['canopy*',4,1],
        ['stool',3,3],['stool',3,5],['tea',6,3],['bench',7,3],['basket',7,1]],[7,7]),
    village:plan([8,5],[6,6],[[4,4,'board']],[
        ['hearth',1,3],['pantry',1,5],['splitwood',1,7],['sack',2,7],
        ['canopy*',5,1],['screen',4,2],['stool',5,4],['bench*',4,7],
        ['crock',7,1],['basket',8,1],['tools',8,6]],[8,7]),
    chamber:plan([8,6],[6,6],[[4,4,'writing']],[
        ['canopy',1,3],['kettle',1,5],['screen',3,2],['screen',3,4],
        ['cushion',2,3],['vase',1,7],['armchair*',5,1],['teapot*',6,2],
        ['books',8,1],['bench',7,3],['porcelain',8,7]],[8,7]),
    bower:plan([5,8],[6,6],[[5,4,'writing']],[
        ['canopy*',5,1],['cushion',5,2],['screen*',3,3],['screen*',1,3],
        ['porcelain',1,1],['scrolls',1,6],['vase',1,8],['armchair',4,4],
        ['silkcase',7,2],['tea',7,5],['basket',7,7]],[7,8]),
    stoneRoom:plan([7,5],[5,5],[[3,3,'tea']],[
        ['bench',1,3],['rack',1,1],['brazier',1,6],['armchair*',4,1],['lantern',7,1],['jar',7,7]],[7,7]),
    study:plan([8,6],[6,6],[[4,4,'inkcase']],[
        ['curlShelf',1,2],['folioCabinet',1,4],['scrollCoffer',1,6],['armchair',3,4],
        ['vase',2,8],['bench*',4,8],['scrolls*',5,1],['folioChest*',7,1],
        ['tea',7,3],['cushion',8,3],['screen*',7,8]],[8,8]),
    music:plan([6,8],[6,6],[[4,3,'qin*']],[
        ['screen*',4,1],['cushion',4,2],['vase',1,2],['vase',7,2],
        ['tea',2,6],['cushion',2,5],['cushion',2,7],['incense',7,5]],[7,8]),
    pavilion:plan([5,8],[5,6],[[3,4,'teapot']],[
        ['rail*',2,1],['rail*',4,1],['rail*',6,1],['vase',8,1],
        ['bench',1,4],['bench',1,6],['porcelain',2,8],['cushion',3,5],
        ['cushion',3,3],['tea',7,4],['bench',8,4]],[8,8]),
    swordhall:plan([9,6],[7,6],[[4,4,'cushion']],[
        ['swordstand',1,4],['longswords',4,1],['bench',1,8],['stool',3,8],
        ['bamboo',1,1],['teapot',1,6],['bench*',7,1],['goldflute',7,2],['pine',9,2],['plum',2,9],
        ['lantern',1,9],['lampstand',9,4],['lantern',9,7]]),
    barge:plan([8,5],[6,6],[[4,4,'tea']],[
        ['ropes',1,1],['ropes',8,1],['vase',1,4],['screen',2,2],['cushion',4,3],
        ['bench*',6,1],['silkcase',7,3],['porcelain',1,7],['basket',8,7]],[8,7]),
    camp:plan([5,9],[6,7],[[5,4,'desk*']],[
        ['rack',1,2],['longswords',3,1],['armchair*',5,2],['banner',7,1],
        ['barrel',9,2],['brazier',2,4],['brazier',8,4],['sack',1,8],
        ['bench',2,7],['bench',8,7],['crate',9,8]]),
    palace:plan([5,9],[6,7],[[5,4,'inkcase*']],[
        ['screen*',5,1],['armchair*',5,2],['scrolls*',3,1],['scrolls*',7,1],
        ['porcelain',3,2],['porcelain',7,2],['lantern',3,4],['lantern',7,4],
        ['teapot',2,5],['armchair',1,5],['armchair*',8,5],['tea',8,6],
        ['incense',3,7],['incense',7,7]]),
    feast:plan([9,5],[7,6],[[4,5,'board']],[
        ['screen',1,5],['armchair',2,5],['porcelain',1,1],['porcelain',1,9],
        ['banquet',3,2],['bench',2,2],['bench',4,2],['stool',3,3],
        ['banquet',3,8],['bench',2,8],['bench',4,8],['stool',3,7],
        ['board*',7,2],['bench*',7,1],['bench*',7,3],['board*',7,8],
        ['bench*',7,7],['bench*',7,9],['lantern',9,1],['lantern',9,9]]),
    ironhall:plan([9,5],[7,6],[[4,5,'board']],[
        ['longswords',1,2],['rack',1,4],['armchair',1,6],['rack',1,8],
        ['bench*',4,1],['bench*',6,1],['bench*',4,9],['bench*',6,9],
        ['brazier',3,3],['brazier',3,7],['barrel',9,1],['sack',9,9]]),
    reception:plan([5,9],[6,7],[[5,4,'teapot*']],[
        ['screen*',5,1],['armchair*',4,2],['armchair*',6,2],['tea',5,2],
        ['porcelain',2,1],['porcelain',8,1],['lantern',2,3],['lantern',8,3],
        ['bench',1,5],['bench',1,7],['bench',9,5],['bench',9,7],
        ['teapot',1,6],['teapot',9,6]]),
    salon:plan([8,5],[6,6],[[4,4,'teapot']],[
        ['scrolls',1,2],['screen',1,5],['porcelain',3,8],
        ['armchair',2,4],['tea',2,5],['armchair',2,6],
        ['bench*',5,1],['vase',8,1],['inkcase*',6,2],['screen*',6,8],['cushion',5,7]],[8,8]),
    court:plan([9,6],[7,6],[[4,4,'inkcase']],[
        ['screen',1,4],['armchair',2,4],['vase',1,1],['scrolls*',5,1],
        ['desk*',7,2],['bench*',7,1],['lantern',9,2],['vase',1,7],
        ['teapot',3,8],['bench',2,8],['bench',4,8],['porcelain',8,9]])
};

// Physical anchors are independent of unlock state. In particular a vacant
// chair can be occupied later without changing the route saved by the player.
const openWood=new Set(['winterHut','partition','guesthouse','duel','watermill','bambooHut','snowInn','inn','teahouse','market','kitchen','bakery','maskshop','countryInn','backInn','village','fireside']);
export function buildInterior(place,door,seed,{board,hash,hill,prop,reserve,finish,title}){
    const identity=door.alias||door.key;
    const members=door.members||[door.stop].filter(Boolean);
    const theme=useOf(place,door,identity,members[0]);
    const variant=wings[identity]||byDoor[identity]||(members.length?courts[theme]:null);
    const {extent:[cols,rows],entry,start,seats,groups,outline,name,style}={...plans[theme],...variant};
    const rustic=openWood.has(theme);
    const biome=theme==='barge'?'ship':rustic?'inn':['shrine','memorial','prayer','buddhist','hermitage','sanctuary'].includes(theme)?'temple':'court';
    const g=board(11,biome,seed^hash(identity));
    g.room=door.key;g.start=at(...start);
    g.interior={theme,identity,cols,rows,entry,outline,name,style,light:true,rustic};
    if(wallArt[identity])g.interior.wallArt=wallArt[identity];
    // The fixed 11×11 envelope preserves the camera and route map. Only
    // tiles inside the actual walls can be reached, including on resume.
    for(let x=1;x<=9;x++)for(let y=1;y<=9;y++)if(x>cols||y>rows||outline&&!within(outline,x,y))reserve(g,at(x,y));
    for(const [x,y]of variant?.footprint||[])reserve(g,at(x,y));
    hill(g,{role:'exit',key:'#door',x:entry[0],y:entry[1],kind:'threshold',name:'出门'});
    const spare=()=>{
        const choices=[];
        for(let x=3;x<cols-1;x++)for(let y=3;y<rows-1;y++){
            const a=at(x,y);
            if(g.blocked(x,y)||distance(a,g.start)<1.7)continue;
            reserve(g,a);const ok=g.connected();reserve(g,a,0,false);
            if(!ok)continue;
            const gap=Math.min(...g.spots.map(b=>distance(a,b)));
            choices.push({x,y,score:Math.min(gap,3)*3-Math.abs(x+y-9)-
                (groups.some(([,u,v])=>u===x&&v===y)?6:0)});
        }
        const {x,y}=choices.sort((a,b)=>b.score-a.score)[0];
        return [x,y,'writing'];
    };
    for(const [i,s]of members.entries()){
        // Jingzhou is investigated through objects. The original people
        // must not reappear here when their native event is still elsewhere.
        const evidence=['146.1','146.2','146.5','146.s3.2'].includes(s.key);
        const face=!evidence&&s.status!=='later'&&s.status!=='done'&&Number.isSafeInteger(s.face)&&s.face>=0?s.face:null;
        const [x,y,seat]=seats[i]||spare(),piece=s.key==='146.1'?'welcome':seat;
        const label=title(s).split('·').at(-1)||s.label;
        const spot=hill(g,{role:'stop',stop:s,key:s.key,kind:face===null?piece.replace('*',''):'speaker',
            flip:face===null&&piece.endsWith('*'),x,y,
            name:members.length===1&&face!==null&&s.speaker&&s.speaker!=='_'?s.speaker:label,
            seed:hash(s.key),indoor:true,face});
        if(face===null)dress(spot);
    }
    if(!members.length){
        const [x,y]=seats[0];
        hill(g,{role:'archive',key:'#archive',kind:'writing',x,y,name:'阅卷'});
        const [a,b]=spare();
        hill(g,{role:'light',key:'#light',kind:'lantern',x:a,y:b,name:'灯火'});
    }
    // A present speaker occupies the original event square. Their table
    // goes on a nearby stool's square so neither state changes the route.
    const host=g.spots.find(s=>s.role==='stop');
    const meeting=['ready','active','side'].includes(host?.stop?.status);
    const furnishing=identity==='150.2'&&host?.kind==='speaker'?[...groups,['snack*',4,3]]:groups;
    for(const [normal,x,y,beside]of furnishing){
        if(g.blocked(x,y)||x===g.start.x&&y===g.start.y)continue;
        const p=prop(g,x,y,normal.replace('*',''));
        p.indoor=true;p.flip=normal.endsWith('*');
        // A short return comes forward beside the left plant. Leave the
        // tile and sorting key alone and inset its stand within this tile.
        if(theme==='guestGarden'&&x===1&&y===6&&p.kind==='porcelain')p.design='garden-jamb';
        const piece=beside&&host?.kind==='speaker'?beside:
            p.kind==='companySeat'&&meeting?'seatedGuests':p.kind;
        dress(p,piece,identity,host?.kind==='speaker');
    }
    if(place.id==='anxi')prepareManor(g,host);
    if(theme==='feast')prepareGathering(g,host);
    if(theme==='fieldHall')prepareAudience(g,host);
    if(identity==='146.1'||identity==='157.3')prepareBirthday(g,host);
    if(identity==='156.3')prepareWen(g,host);
    if(identity==='153.4')prepareLodge(g,host);
    if(identity==='150.2')preparePractice(g,host);
    if(!g.connected())throw new Error('厅内通道受阻 '+door.key+' '+theme);
    return finish(g);
}

