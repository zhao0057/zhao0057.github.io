// An observation is written only after the interpreter changed the party,
// the pack, or displayed a result. No future events or player-supplied text.
import {itemName,partyName} from '../catalog.mjs';
import {battleTitles,battleVolumes,costs} from './battles.mjs';

// Positive means main story, negative means optional. Zero is shared travel.
// A cross-book object belongs to the volume in which the player can use it.
const relics={
    37:-147,76:-147,106:-153,107:-153,108:-153,109:-155,110:156,115:-146,116:144,117:155,
    124:153,125:151,126:-151,127:-151,128:-147,129:-147,130:147,131:147,132:154,
    133:144,134:153,135:145,136:154,137:144,138:-148,139:-148,140:-148,141:-148,142:-148,
    143:0,158:144,159:152,160:146,161:151,162:146,163:0,164:0,165:0,166:151,
    167:0,168:0,169:0,170:0,173:-144,175:-145,176:-148,177:151,178:151,179:151,180:151,
    181:-155,182:0,183:147,184:148,185:-151,187:157,188:157,189:0,190:155,191:155,192:-155,
    193:151,194:-151,195:151
};
for(let id=144;id<=157;id++)relics[id]=id;
const people={
    1:144,2:-144,9:-155,16:-155,17:-155,25:-150,26:151,28:-151,29:-151,
    35:-151,36:-151,37:-146,38:154,44:-147,45:-147,47:-147,48:-147,49:-147,
    51:147,53:147,54:-156,58:-153,59:-153,61:-148,63:-148,76:-147
};
const longNames={130:'大燕传国玉玺',131:'大燕皇帝世系图表',137:'苗人凤眼毒解药',176:'玉笛谁家听落梅',
    178:'刘仲甫呕血棋谱',179:'张旭率意帖',180:'溪山行旅图',183:'带头大哥书信',190:'明教铁焰令',193:'金盆洗手请帖'};
// The verb comes from the witnessed exchange. These lines describe no
// destination, item, invitation or later choice beyond that exchange.
const uses={
  10:'把两页刀法还给了胡斐。',32:'替苗人凤敷上了眼毒解药。',41:'把七心海棠交给了程灵素。',
  61:'把明教铁焰令交给了谢逊。',65:'把成昆的首级交给了谢逊。',71:'把一撮金毛递给了张无忌。',
  181:'递上金盆洗手请帖。',238:'请客人喝了烧刀子。',241:'开了一坛梨花酒。',242:'拿出翡翠杯盛酒。',
  335:'让少年喝下玄冰碧火酒。',350:'交出了赏善罚恶令。',396:'给杨过服下断肠草。',
  407:'把玉蜂浆留给了老顽童。',426:'出示了瑛姑的手帕。',462:'请洪七公尝了「玉笛谁家听落梅」。',
  493:'把大燕传国玉玺交给了慕容复。',496:'用紫钥匙打开了箱子。',531:'把带头大哥的书信交给了乔峰。',
  560:'把千年冰蚕交给了阿紫。',573:'把大燕皇帝世系图表交给了慕容复。',598:'用橙钥匙打开了牢门。',
  622:'归还了《可兰经》。',686:'交出了武林神杖。'
};
function exchange(k,id,name){
    if(k===276)return '醒来时，'+name+'已不在身边。';
    if(k===676)return '把'+name+'交给了厨子。';
    if(k===647||k===648)return '把鸳刀嵌进墙上的长刀孔。';
    if(k===649||k===650)return '把鸯刀嵌进墙上的短刀孔。';
    return uses[k]||'用去'+name+'。';
}
const numbered=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const valid=(action,id,k,room)=>{
    if(!numbered(action,6)||!numbered(id,199)||!Number.isInteger(k)||!Number.isInteger(room)||!numbered(k+1,1018)||!numbered(room+1,84))return false;
    switch(action){
        case 1:return Object.hasOwn(relics,id);
        case 2:return Object.hasOwn(relics,id)&&!!costs[k]?.includes(id);
        case 3:case 4:return Object.hasOwn(people,id)&&Object.hasOwn(partyName,id);
        case 5:case 6:return id<battleTitles.length&&!!battleTitles[id];
        default:return false;
    }
};
const maxEvents=4096;
export function validEvents(v){
    if(!Array.isArray(v.events)||v.events.length>maxEvents)return false;
    let speeches=0,stories=0;
    return v.events.every(e=>{
        if(!Array.isArray(e)||e.length!==6||!valid(...e))return false;
        if(!numbered(e[4],v.hearings.length)||!numbered(e[5],v.journal.length+v.outings.length)||
            e[4]<speeches||e[5]<stories)return false;
        speeches=e[4];stories=e[5];return true;
    });
}
export function observeEvent(v,a,id,k,p){
    if(!valid(a,id,k,p))return false;
    const events=v.events??=[];
    if(events.length>=maxEvents)return false;
    const company=a===3||a===4;
    // One entry per result. Keep genuine changes to the travelling party,
    // including later farewells and reunions, but never a repeated redraw.
    if(company){
        if(events.findLast(e=>e[1]===id&&(e[0]===3||e[0]===4))?.[0]===a)return false;
    }else if(events.some(e=>e[0]===a&&e[1]===id&&(a<=2||e[2]===k)))return false;
    events.push([a,id,k,p,v.hearings?.length||0,v.journal.length+v.outings.length]);
    return true;
}
export function describeEvent([a,id,k],bookName){
    const tag=a<=2?relics[id]:a<=4?people[id]:(battleVolumes[k]??0);
    let text;
    const book=id>=144&&id<=157&&a<=2;
    if(book){
        const name='《'+bookName(id)+'》';
        text=a===1?'得天书'+name+'。':'把'+name+'放回圣堂。';
    }else if(a<=2){
        const name=longNames[id]||itemName[id];
        text=a===1?'得到'+name+'。':exchange(k,id,name);
    }else if(a<=4)text=partyName[id]+(a===3?'加入队伍。':'离开队伍。');
    else text='「'+battleTitles[id]+'」'+(a===5?'一战得胜。':'一战落败。');
    return {volume:Math.abs(tag),side:tag<0,text,book:book&&a===1?id:null};
}
