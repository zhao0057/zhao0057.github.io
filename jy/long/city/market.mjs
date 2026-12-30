import {tour,btn,done,shuffled} from './_stage.mjs';
import {mask,names} from './_masks.mjs';
import {plate} from '../art/places/source.mjs';

const style=`
.art{background:radial-gradient(ellipse 70% 90% at 53% 10%,#ab673dc4,#55291cca),repeating-linear-gradient(90deg,#271a15,#391f18 3px,#603321 4px,#492921 14%);box-shadow:inset 0 0 70px #110b0bd9}
.mask-rack{position:absolute;inset:5% 5.5%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,minmax(0,1fr));
 gap:7% 3%;border-inline:5px ridge #8e5032;padding-inline:2%;
 background:repeating-linear-gradient(0deg,#321c19e0 0 1.3%,#a76c43b5 1.3% 1.8%,transparent 1.8% 49%,#34201b 49% 49.8%,#b07949 49.8% 50%,#492419 50% 52%)}
.mask-rack:before,.mask-rack:after{content:"";position:absolute;left:-3%;width:106%;top:-1.3%;height:2.1%;
 background:linear-gradient(#bd8653 0 11%,#803926 15% 65%,#46241b 65% 83%,#210e0c);box-shadow:0 .9vh 1.3vh #1a0b0b7d}
.mask-rack:after{top:auto;bottom:-1.1%}
.art .mask{min-width:0;min-height:0;position:relative;flex-direction:column;display:grid;grid-template-rows:minmax(0,1fr) auto;
 justify-items:center;align-items:center;padding:4.3% 5% 8%;gap:3%;
 border:0;box-shadow:none;background:transparent;width:100%;height:100%;color:#341d17}
.mask svg{width:100%;height:100%;filter:drop-shadow(2px 5px 3px #240d0c9f);transform-origin:50% 8%}
.mask:before{content:"";position:absolute;top:0;left:calc(50% - 1.5px);height:26%;width:3px;background:#e2a269;box-shadow:1px 1px #201409}
.art .mask b{position:relative;min-width:4.4em;font:600 clamp(17px,1.6vw,35px)/1 var(--serif);letter-spacing:.1em;padding:.23em .25em .27em;
 border:1px solid #3c2119;outline:1px solid #ecc28c8a;outline-offset:-3px;
 background:linear-gradient(145deg,#fae0a6,#d09455);box-shadow:inset 0 0 0 2px #734128,1px 3px 6px #230d0c98}
.art .mask:hover svg{transform:rotate(3deg)}
.art .mask.known{background:radial-gradient(ellipse at 50% 39%,#fabc5c55,transparent 70%)}
.art .mask.known b{background:#a03420;color:#fff0be;box-shadow:inset 0 0 0 2px #ffc98298}
.art .mask:disabled{opacity:1}
.art .mask.known:after{content:"✓";position:absolute;left:7%;bottom:21%;width:1.62em;height:1.62em;border:1px solid #f6dca2;display:grid;place-items:center;border-radius:50%;font:bold 1.1em var(--ui);color:var(--paper);background:#225145;box-shadow:0 1px 2px #190d0d}
.art .mask.wrong b{background:#902d20;color:#ffe8ae}
@media(max-width:745px),(max-height:480px){
 .mask-rack{inset:4% 3%;gap:6% 0;padding-inline:1%}.art .mask{padding:3px 3px 8px}
 .art .mask b{font-size:16px;min-width:3.65em}
}
@media(max-height:380px){.art .mask b{font-size:14px}.art .mask{padding-bottom:4px}}
@media(prefers-reduced-motion:no-preference){.art .mask svg{animation:unpack .14s ease-out}@keyframes unpack{from{transform:scaleX(.3)}}}
`;
function rack(faces,hidden,known,wrong=-1,guess=false){
 return `<div class="mask-rack">${faces.map((v,k)=>{
    const back=hidden&&!known.includes(v)&&v!==wrong;
    const name=back?'第'+'一二三四五六'[k]+'位':guess&&!known.includes(v)?'甲乙丙丁戊己'[k]:names[v];
    return `<button type="button" aria-label="${name}" class="mask${known.includes(v)?' known':''}${wrong===v?' wrong':''}" data-op="mask-${k}" ${known.includes(v)?'disabled':''}>${mask(v,back)}<b>${name}</b></button>`
 }).join('')}</div>`;
}
const masksHelp=`<p>这是一次记脸游戏。先看清六张脸摆在哪儿，点「合上纸包」把脸翻过去。照提示依次点回三张脸。</p><p>随时可再看一眼。五钱银子是黄蓉当时花的，不会扣行囊里的钱。</p>`;
const masksGame=({d,render,message,cue})=>{
 const faces=shuffled([0,1,2,3,4,5]),order=shuffled([0,3,...shuffled([1,2,4,5]).slice(0,1)]);
 const found=[];
 let study=true,peek=-1;
 function draw(){
    if(found.length===order.length){
       render(rack(faces,false,found),'御街 · 五钱银子','纸包里的百相',
         `<p class="lead">钟馗、判官、灶君、土地……黄蓉挑了十来张面具，足够老顽童换着玩。</p>
          <p>店伴才拿纸来包，隔壁一阵酒香，勾得两人又走不动了。</p>`,done('去找三元楼'));
       return;
    }
    const target=order[found.length];
    render(rack(faces,!study,found,peek),'中瓦子 · 武林园前',study?'一墙好脸谱':'找出「'+names[target]+'」',
      study?`<p class="lead">黄蓉答应给周伯通买玩意儿。眼前这几张脸，眉眼画得活灵活现。</p>
      <p class="tip">记一记挂在什么位置。翻过去后，照提示找出三张脸。想看哪张，可以先点点它。</p>`:
        `<p class="lead">${found.length?'还要认出 '+(order.length-found.length)+' 张。':'六张脸都翻了过去。'}</p>
        <p class="tip">${order.map((v,i)=>i<found.length?'✓ '+names[v]:i===found.length?'<b>'+names[v]+'</b>':names[v]).join('　')}</p>`,
      study?btn('cover',found.length?'接着找':'合上纸包',true):btn('peek','再看一眼'));
 }
 function handle(op){
    if(op==='cover'||op==='peek'){study=op==='peek';peek=-1;cue(3);draw();return}
    if(!op.startsWith('mask-')||found.length===order.length)return;
    const id=faces[Number(op.slice(5))];
    if(study){message(names[id]+'。'+['蓝靛眼，朱砂胡子。','浓眉黑髯。','额前一点红珠。','一副白胡子。','盔上有一道金锋。','弯角朝天。'][id]);return}
    if(id!==order[found.length]){
        peek=id;draw();message('这张是'+names[id]+'。再找找。',false);
    }else if(!found.includes(id)){
        found.push(id);peek=-1;cue(3);draw();
    }
 }
 return {draw,handle};
};
const ghostHelp=`<p>透过小孔听见的说法并不一样。先照侯通海记住的颜色找脸，再选出沙通天起疑的缘由。</p><p>面具样式由画师设计。判官眼睛与胡须的颜色，正是侯通海记得最牢的两件事。</p>`;
const ghostGame=({render,message,cue})=>{
 const faces=shuffled([0,1,2,3,4,5]);
 let mode=0,miss=-1;
 function draw(){
    const art=rack(faces,false,mode?[0]:[],miss,true);
    if(!mode)return render(art,'牛家村 · 密室','隔墙说鬼',
       `<p class="lead">逃回野店的侯通海一口咬定，自己在宫里撞见了鬼。那双眼睛是蓝靛色，胡子红得像朱砂。</p>
        <p class="tip">黄蓉从隔板的小孔看着他们。可还认得铺里哪张脸合他说的模样？</p>`,btn('hint','回想面具'));
    if(mode===1)return render(art,'野店 · 第二个说法','同一张脸',
      `<p class="lead">他认得庙里的判官，师兄沙通天也看见了。偏偏师兄连半句鬼话也不肯信。</p>
       <p class="tip">让沙通天起疑的，是哪件事？</p>`,btn('color','脸上的颜色')+btn('hands','交手的三招'));
    render(art,'牛家村 · 纸包的下落','五钱银子的威风',
       `<p class="lead">沙通天跟那人拆过三招。脸像神像，手上却是实实在在的武功。</p>
       <p>后面几人也赶回来，各人竟撞见了不同的“鬼”。黄蓉这才知道，自己买给老顽童的那包面具，有了这番用场。</p>`,done());
 }
 function handle(op){
   if(!mode&&op==='hint'){message('留意靛蓝的眼珠，还有一整片朱红的胡子。');return}
   if(!mode&&op.startsWith('mask-')){
     const id=faces[Number(op.slice(5))];
     if(id!==0){miss=id;draw();message('这张是'+names[id]+'，再看胡子和眼睛。',false);return}
     miss=-1;mode=1;cue(3);draw();return;
   }
   if(mode===1&&op==='color')message('师兄弟都见过那张脸。再想想他们各自动过什么手。',false);
   if(mode===1&&op==='hands'){mode=2;cue(3);draw()}
 }
 return {draw,handle};
};


// Hearing and sight are separate interactions. Everything spoken can be read at any time.
const still=(key,inside='')=>`<div class="wine" style="--picture:url(&quot;${plate(null,key)}&quot;)">${inside}</div>`;
const wineStyle=`
.art{background:radial-gradient(ellipse at 50% 33%,#704828,#1a120f);box-shadow:inset 0 0 0 1px #d0af7d}
.wine{position:absolute;inset:0;overflow:hidden;isolation:isolate;container-type:size;
 background-image:linear-gradient(174deg,#160d0824,transparent 37%,#7227030c 79%,#120a074a),var(--picture);
 background-position:56% center;background-size:cover}
.wine:before{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 3px #2c1b1599,inset 0 0 0 4px #ffe49355,inset 0 0 48px #280e0b47;pointer-events:none}
.wine .panel{display:flex;position:absolute;flex-direction:column;gap:.46em;
 width:max(12cqw,102px);height:max(17cqh,96px);background:none;border:none;border-radius:8px;box-shadow:none;
 align-items:center;justify-content:center;transform:translate(-50%,-50%);z-index:1;padding:0;user-select:none}
.panel .caption{white-space:nowrap;letter-spacing:.08em;font:600 clamp(15px,2.22cqw,32px)/1.54 var(--serif);
 color:#fff2cb;text-shadow:0 1px 1px #120d08;background:#1b2421eb;border:1px solid #f0c685be;padding:0 .46em;box-shadow:0 3px 7px #190f0b7a}
.panel .ear{position:relative;display:grid;place-items:center;width:max(2em,3.5cqw);aspect-ratio:1;border:1.7px solid #ffdda1;border-radius:50%;
 color:#ffcf8d;background:#352216ed;box-shadow:0 0 0 .13em #21181273,0 0 0 .23em #ffe6ac71,0 .75em 1.3em #2e140c6a}
.panel:not(.loud) .ear:after{content:"";width:26%;height:26%;background:#ffcf8d;transform:rotate(45deg)}
.panel:not(.loud) .caption{font-size:clamp(14px,1.9cqw,26px)}
.panel.loud .ear{width:max(3em,6.4cqw);background:#7d321ced}
.panel.loud .caption{background:#852e1beb;color:#fff2d2}
.panel .ear svg{width:58%;height:58%;stroke:#ffdd90;fill:none;stroke-width:2.3;stroke-linecap:round}
.panel:hover .ear,.panel:focus-visible .ear{background:#98301d;color:#ffda8f}
.panel:hover .caption,.panel:focus-visible .caption{border-color:#ffe19c;box-shadow:0 0 0 1px #f1b15b,0 1px 8px #3019118a}
.panel:focus-visible{outline:0}
.wine .panel[data-op="panel-0"]{left:26%;top:22%}
.wine .panel[data-op="panel-1"]{left:88%;top:32%}
.wine .panel[data-op="panel-2"]{left:56%;top:58%}
@media(prefers-reduced-motion:no-preference){
 .panel.loud .ear:after,.panel.loud .ear:before{content:"";position:absolute;inset:0;opacity:0;border-radius:50%;border:2px solid #fff1b6;animation:echo 2.2s ease-out infinite}
 .panel.loud .ear:after{animation-delay:1.1s}@keyframes echo{0%{opacity:0;transform:scale(.94)}15%{opacity:.97}100%{opacity:0;transform:scale(1.85)}}}
`;
const wineHelp=`<p>隔壁阁子来了客人。点发亮的声纹，听清前后的三段话。其余两处也可以查看。</p><p>没有倒计时，所有对话都有文字。最后想一想，哪一句让郭靖又气又急？</p>`;
function wineGame({render,message,cue}){
 const words=[
    ['牙板','一阵牙板轻响。《望海潮》唱罢，完颜洪烈和杨康齐声喝彩。'],
    ['称呼','完颜洪烈问起柳永这首词的旧事。杨康请他细说，开口竟还叫他爹爹。'],
    ['吴山','由西湖的风景说到吴山，完颜洪烈讲起当年金主南征的志向。欧阳锋也插了话。']
 ];
 let seen=0,finished=false;
 function draw(){
    const panels=['廊外','侧耳听','纸包'].map((name,i)=>{
       const current=i===1;
       const pulse=Array.from({length:3},(_,k)=>`<path d="M${14+6*k} ${14-4*k}q${9+4*k} ${7+4*k} 0 ${14+8*k}"/>`).join('');
       const icon=`<svg viewBox="0 0 44 44" aria-hidden="true">${pulse}<circle fill="#ffe49b" cx="8" cy="21" r="2"/></svg>`;
       return `<button class="panel ${current?'loud':''}" data-op="panel-${i}" type="button" aria-label="${name}">
        <span class="ear">${current?icon:''}</span><span class="caption">${name}</span></button>`
    }).join('');
    const board=still('hz-wine',seen<3?panels:'');
    if(finished)return render(board,'临安 · 三元楼','那一声爹爹',
       `<p class="lead">杨康叫得亲热，郭靖却又气又难过。黄蓉点燃后园柴草。趁众人救火，二人追着完颜洪烈一行，摸到了冠盖居。</p>
        <p>回锦华居时，老顽童正和孩童掷钱吵嘴。新面具一到，他才喜笑颜开。入夜，还得陪师父去一趟御厨。</p>`,done());
    const history=words.slice(0,seen).reverse().map(([k,t],i)=>`<p class="${i?'tip':'lead'}"><em>${k}</em>　${t}</p>`).join('');
    const first=`<p class="lead">从面具铺出来，转眼就见楼头一盏栀子花灯。才坐下，隔壁传来一个熟人的声音。</p>
     <p class="tip">点隔扇处的声纹，听人声。廊外、桌上的纸包也能查看。</p>`;
    render(board,'三元楼 · '+seen+' / 3',seen===3?'哪一句刺痛了郭靖？':'一墙之隔',history||first,
       seen===3?btn('poem','说起南征')+btn('call','那声称呼'):btn('listen','循声听去',true));
 }
 function handle(op){
    if(finished)return;
    if(seen<3){
       if(op==='listen')op='panel-1';
       if(!op.startsWith('panel-'))return;
       if(op==='panel-0'){message('廊边有人手执牙板，进了隔壁阁子。');return}
       if(op==='panel-2'){message('纸包还没拆，里头是答应带给老顽童的面具。');return}
       if(op!=='panel-1')return;
       seen++;cue(3);draw();return
    }
    if(op==='call'){finished=true;cue(3);draw()}
    if(op==='poem')message('在说起南征以前，郭靖已经听得难受了。',false);
 }
 return {draw,handle};
}

const stoveStyle=`
.art{background:radial-gradient(ellipse 90% 93%,#25484b,#0f2127 81%);box-shadow:inset 0 0 51px #041417, inset 0 0 0 4px #16292b,inset 0 0 0 5px #cfaf7452}
.moonboard{position:absolute;inset:0;display:grid;place-items:center;container-type:size}
.lanes{width:min(93%,115cqh);height:min(88%,72cqw);display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(5,minmax(0,1fr));
 box-shadow:0 14px 24px #04161a80,0 0 0 5px #2c4141,0 0 0 7px #ad925f8a,0 0 0 11px #12252b}
.lanes .tile{min-width:0;min-height:0;padding:0;display:block;position:relative;
 border:1px solid #203233;border-left:1px solid #79908a66;border-top:1px solid #8aa19c66;background:
  linear-gradient(171deg,#7f969062,#1524231a),repeating-linear-gradient(0deg,#465e5d 0 26%,#384e4c 26% 27%,#4e6561 27% 54%,#3c5150 54% 55%);
 box-shadow:none;border-radius:0}
.lanes .tile[data-type=roof]{background:linear-gradient(180deg,#17222b,#395055 43%,#1f3237 45%,#2e424b 56%,#23393c 100%);opacity:1}
.lanes .tile[data-type=roof]:before{position:absolute;content:"";inset:4% 0 8%;
 background:linear-gradient(180deg,transparent 39%,#947756 42%,#f6d690 44%,#48382b 47%,transparent 49%),
 repeating-linear-gradient(90deg,#172c33 0%,#38555b 5%,#759294 6%,#1c373d 10%);box-shadow:0 4px 7px #192427a8;border-block:3px ridge #cead75}
.lanes .tile .name{position:absolute;inset:0;display:grid;place-items:center;font:bold clamp(13px,min(2.56cqw,3.3cqh),27px)/1.22 var(--serif);color:#ffe3a2;text-shadow:0 1px 1px #111,1px 0 5px #211810,0 0 9px #221810}
.lanes .tile.active:after{content:"";position:absolute;inset:2%;border:2px solid #ffcf83;background:#fab85340}
.lanes .tile.off:after{content:"";position:absolute;inset:0;background:#600f1196;border:2px solid #be5d3b}
.lanes .tile .step{position:absolute;width:17%;aspect-ratio:1;border:1px solid #ffe4a0;border-radius:50%;left:41%;top:40%;background:#ffcc845e}
.lanes .tile[data-type=target]{background:#9f5f2a;box-shadow:inset 0 0 0 .2em #dfac67,0 0 16px #ffbe6b}
.lanes .tile .watch,.lanes .tile .arrive{position:absolute;inset:0;display:grid;place-items:center;font:600 clamp(13px,2.1cqw,28px) var(--serif);z-index:1;color:#fcdbab}
.lanes .tile .watch span{background:#962f21;border:3px double #ffcb84;display:grid;place-items:center;border-radius:50%;width:min(55%,10cqh);aspect-ratio:1;box-shadow:0 0 15px #ff9444c7}
.lanes .tile .arrive{font:600 clamp(18px,3cqw,40px) var(--ui);color:#ffd492}
.lanes .tile .warn{display:grid;place-items:center;position:absolute;top:3%;right:4%;font:600 clamp(16px,2cqw,27px)/1 var(--serif);color:#ffccb2;text-shadow:0 2px 3px #2c1513}
.lanes .tile.advice,.lanes .tile.advice:hover{box-shadow:inset 0 0 0 4px #ffeb8d;background-color:#746123}
@media(prefers-reduced-motion:no-preference){
 .lanes .tile.advice:before{position:absolute;background:#ffda7368;content:"";inset:9%;border:2px solid #ffdd77;animation:guide .8s ease alternate infinite}
 @keyframes guide{from{opacity:.6}to{opacity:1}}
}
.lanes .hero{position:absolute;left:50%;width:auto;height:117%;bottom:8%;transform:translateX(-50%);pointer-events:none;z-index:3;filter:drop-shadow(0 3px 3px #111b1b)}
.lanes .tile:not([data-type=roof]):hover{box-shadow:inset 0 0 0 3px #e3f0bf;z-index:1}
.lanes .tile:focus-visible{z-index:2}
@media(max-height:420px){.lanes .tile .name{font-size:12px}}
`;
const stoveHelp=`<p>按方向键或点金边砖，一次走一格。两名巡卫也跟着走一格。守卫所在和将要走到的格子都有标记，遇上红格先绕开。</p>
 <p>按空格或点「等一步」可原地等候。遇到巡卫临近，趁早换个位置。可在右侧按「指路」查看安全的下一步。</p>
 <p>砖道和巡逻路线用于演示这次潜入。御厨方位依照书中那一夜洪七公的指引。</p>`;
const hero=new URL('../art/standing/56.webp',import.meta.url).href;
const rows=5,cols=6;
const roofs=new Map([[0,'六部山'],[1,''],[2,''],[3,''],[5,''],[6,''],[9,'嘉明殿'],[12,''],[11,''],[4,''],[25,''],[26,'宫墙'],[29,'']]);
const target=10,start=24;
const guard=(i,t)=>{
 const path=i?[18,19,20,21,22,23,22,21,20,19]:[7,8,14,13,7,8,14,13];
 return path[t%path.length];
};
const options=(p,t)=>{
 const off=new Set([guard(0,t),guard(1,t),guard(0,t+1),guard(1,t+1)]);
 return [p-cols,p+1,p+cols,p-1,p].filter(q=>q>=0&&q<cols*rows&&!roofs.has(q)&&!off.has(q)&&
    Math.abs(q%cols-p%cols)+Math.abs(Math.floor(q/cols)-Math.floor(p/cols))<=1);
};
function guide(p,t){
 const visited=new Set(),front=[{p,t,first:null}];
 for(let i=0;i<front.length;i++){
    const a=front[i],id=a.p*20+(a.t%20);
    if(visited.has(id))continue;
    visited.add(id);
    for(const q of options(a.p,a.t)){
       const initial=a.first??q;
       if(q===target)return initial;
       front.push({p:q,t:a.t+1,first:initial});
    }
 }
}
function stoveGame({render,message,cue,art,ctx}){
 let pos=start,t=0,returned=!!ctx.returning;
 const revisit=()=>render(still('hz-stove'),'第三十三回 · 来日大难','原来吃了四回',`<p class="lead">回想黄蓉问起那顿御膳，洪七公一口气报了好些菜名。光是心心念念的鸳鸯五珍脍，竟给他连吃了四次。</p><p>菜一碗碗地不见，厨子们当是狐狸作祟。等八名侍卫来捉狐狸，老叫化早就搬到梅树环绕的萼绿华堂养伤去了。</p>`,btn('again','重走宫墙')+done('记下后话'));
 const handle=op=>{
   if(returned&&op==='again'){returned=false;draw();return}
   if(pos===target||returned)return;
   if(op==='help-step'){
      const q=guide(pos,t);
      if(q==null){message('巡卫已经合围，点「重来」再走。',false);return}
      const dest=art.querySelector('[data-op="tile-'+q+'"]');
      dest?.focus({preventScroll:true});
      message(q===pos?'先原地等一步。':'下一步可以走到亮边的格子。');
      dest?.classList.add('advice');return;
   }
   const q=op==='wait'?pos:Number(op.split('-')[1]);
   const allowed=options(pos,t);
   if(!allowed.includes(q)){
      message(q===pos?'巡卫正在走近，换个位置。':!allowed.length?'路被堵住了，点「重来」再走。':'点相邻的金边砖，避开巡卫和红格。',false);return
   }
   t++;pos=q;cue(3);draw();
 };
 function draw(){
    if(returned){revisit();return}
    const safe=options(pos,t),won=pos===target;
    const tiles=Array.from({length:cols*rows},(_,i)=>{
       const type=roofs.has(i)?'roof':i===target?'target':'road';
       const live=i!==pos&&safe.includes(i);
       const who=[0,1].find(a=>guard(a,t)===i);
       const after=[0,1].some(a=>guard(a,t+1)===i);
       const seat=who!=null?'巡卫':i===pos?'所在':after?'将有巡卫':type==='roof'?roofs.get(i):i===target?'御厨':live?'可走':'砖道';
       const deco=who!=null?'<b class="watch"><span>卫</span></b>':after?i===pos?'<b class="warn">！</b>':'<b class="arrive">×</b>':
            i===target||type==='roof'?'<span class="name">'+(i===target?'御厨':roofs.get(i))+'</span>':live?'<i class="step"></i>':'';
       return `<button data-op="tile-${i}" data-type="${type}" class="tile ${live?'active':''} ${after?'off':''}" type="button"
        aria-label="${seat} ${Math.floor(i/cols)+1}行${i%cols+1}列" ${type==='roof'?'disabled':''} tabindex="${i===pos?0:-1}">${deco}${i===pos?'<img class="hero" src="'+hero+'" alt="黄蓉">':''}</button>`
    }).join('');
    const art=`<div class="moonboard"><div class="lanes">${tiles}</div></div>`;
    if(won)return render(still('hz-stove'),'大内御厨 · 梁上','梁上等一碗菜',
       `<p class="lead">厨子早散了班。黄蓉和老顽童只找到些现成的吃食，洪七公却执意留下来等那碗鸳鸯五珍脍。</p>
       <p>老顽童戴上城隍面具，自告奋勇陪他。后来牛家村野店里，几个人说起昨夜在宫中遇见的怪事。</p>`,done());
    render(art,'宫苑 · 第 '+(t+1)+' 步','二更过宫墙',
       `<p class="lead">郭靖背着师父，黄蓉与周伯通一起上了屋。洪七公指向六部山后，御厨就在嘉明殿东边。</p>
       <p class="tip">用<b>方向键</b>或<b>点金边砖</b>带黄蓉走到御厨。每走一步，巡卫也走一步。<b>红叉</b>是他们下一步要去的位置。<b>空格</b>等一步。</p>`,
       btn('reset','重来')+btn('help-step','指路')+btn('wait','等一步',true,!safe.includes(pos)),
       !safe.length?'巡卫挡路，重来试试。':!safe.includes(pos)?'巡卫就要过来，快离开这块砖。':
          safe.length===1?'等一等，先让巡卫过去。':'','tile-'+pos);
 }
 function arrow(k,cur){
    if(returned||pos===target||cur?.closest('header'))return false;
    const q=pos+({ArrowUp:-cols,ArrowLeft:-1,ArrowRight:1,ArrowDown:cols})[k];
    handle(q<0?'tile-999':'tile-'+q);return true;
 }
 function space(){
    if(returned||pos===target)return false;
    handle('wait');return true;
 }
 return {draw,handle,arrow,space};
}

const S='射雕英雄传（三）.md',T='射雕英雄传（四）.md';
const city=(d,style,help,init)=>{
 const place={at:'hang',inside:true,...d};
 return {...place,play:(root,ctx)=>tour(root,ctx,place,style,help,init)};
};
const chapter='《射雕英雄传》第二十三回 大闹禁宫';
export const activities=[
 city({key:'hz-mask',district:'御街',landmark:'shop',room:'#room-0',title:'中瓦子面具铺',label:'五钱银子的玩意',
   detail:'武林园前，挂了一墙眉眼生动的面具。黄蓉答应了老顽童，要给他带点好玩的东西。',
   clue:'判官的模样',source:chapter,refs:[[S,993,995,['武林园','面具','五钱银子','三元楼']],[S,1021,1025,['锦华居','掷钱','判官']],[S,1275,1279,['蓝靛眼','朱砂胡子']]]},
   style,masksHelp,masksGame),
 city({key:'hz-wine',requires:'hz-mask',district:'御街',landmark:'shop',title:'三元楼',label:'隔扇听音',
   detail:'包面具时闻见的酒香，原来是从这里飘出来的。阁子里刚摆好杯筷，隔壁有人叫了一支曲。',
   clue:'一声爹爹',source:chapter,refs:[[S,995,1009,['栀子花灯','牙板','望海潮','爹爹']],[S,1011,1023,['吴山','欧阳锋','冠盖居','老顽童']]]},
   wineStyle,wineHelp,wineGame),
 city({key:'hz-stove',requires:'hz-wine',returnAfter:'hz-ghost',returnTitle:'厨子们捉狐狸',
   returnHint:'那一夜没等到的御膳，后来吃到了么？',returnSource:'《射雕英雄传》第三十三回 来日大难',district:'宫苑',landmark:'hall',title:'大内御厨',label:'梁上候膳',
   detail:'吃一碗鸳鸯五珍脍，竟是洪七公惦记的一桩心愿。二更，四人上屋。',
   clue:'御厨的去路',source:chapter,refs:[[S,863,867,['洪七公','鸳鸯五珍脍']],[S,1027,1035,['六部山','嘉明殿','梁上','城隍菩萨']],[T,797,803,['四次','八名侍卫','萼绿华堂']]]},
   wineStyle+stoveStyle,stoveHelp,stoveGame),
 city({key:'hz-ghost',requires:'hz-stove',district:'牛家村',landmark:'shop',title:'牛家村野店·隔墙',label:'宫里闹鬼',
   detail:'躲在密室里疗伤的郭靖和黄蓉，忽然听见侯通海在隔壁骂骂咧咧。宫里真的有鬼？',
   clue:'面具的下落',source:'《射雕英雄传》第二十四回 密室疗伤',refs:[[S,1275,1283,['侯通海','沙通天','三招','判官','面具']]]},
   style,ghostHelp,ghostGame)
];

