// Two self-contained memories in Xiangyang. They share no state with the DOS
// game or with each other. Only the host can decide to record a completed play.
const wallBook='神雕侠侣（二）.md', fieldBook='神雕侠侣（四）.md';
export const activities=[
  {
    key:'xy-wall',at:'xiang',district:'城门',landmark:'gate',inside:false,
    title:'襄阳城头',label:'八人推梯',
    detail:'杨过初到襄阳那年，忽必烈亲自督战。八人抬一根大木，云梯推得开，敌兵还在往上爬。',
    clue:'城头三拨守军',source:'第二十回 侠之大者',
    refs:[[wallBook,3583,3589,['忽必烈','杨过','八名兵士','大木','梆子','火把']],
          [wallBook,3591,3603,['郭靖','鄂尔多','长索']],[wallBook,3605,3611,['军心','四十里']]],
    async play(root,ctx={}){return enter(root,ctx,0)}
  },
  {
    key:'xy-stars',at:'xiang',district:'校场',landmark:'court',inside:false,
    title:'襄阳大校场',label:'二十八宿阵',
    detail:'将坛前的战鼓，牵出黄药师当年点将的旧事。西路的令箭怎么换了主人？',
    clue:'五军生克转阵',source:'第三十九回 大战襄阳',
    refs:[[fieldBook,3187,3193,['二十八宿大阵','老顽童']],[fieldBook,3281,3297,['校场','令箭','土囊','八千']],
          [fieldBook,3299,3317,['木桩','水龙','火攻','五行逆转','高台']]],
    async play(root,ctx={}){return enter(root,ctx,1)}
  },
];

const css=String.raw`
.xyc{
 --gold:#efd095;--milk:#fff1d0;--jade:#b4ead5;--line:#cdaa6890;--dim:#d7d1b8;
 --ink:#0c2423;--red:#a3402c;--book:var(--serif,"STKaiti","KaiTi","Songti SC","SimSun",serif);
 --uiFont:var(--ui,"Microsoft YaHei","PingFang SC",sans-serif);
 position:absolute;inset:0;display:block;isolation:isolate;container:xiang / size;overflow:hidden;
 font:normal 16px/1.5 var(--uiFont);color:var(--milk);background:#18312f;outline:0;
 text-align:left;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;
 touch-action:manipulation;-webkit-tap-highlight-color:transparent;color-scheme:dark
}
.xyc *, .xyc *::before,.xyc *::after{box-sizing:border-box}
.xyc [hidden]{display:none!important}
.xyc button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation;appearance:none;
 background:linear-gradient(#25473f,#102d2d);border:1px solid var(--line);min-height:44px;
 border-radius:6px;padding:0 14px;text-shadow:0 1px 2px #111a;transition:filter .1s}
.xyc button:active{filter:brightness(1.26)}
.xyc button:focus-visible{outline:3px solid #fff6b2;outline-offset:-4px}
.xyc button:disabled{opacity:.54;cursor:default}
@media(hover:hover){.xyc button:enabled:hover{filter:brightness(1.14)}}
.xyc .primary{font:bold 20px/1.2 var(--book);letter-spacing:.09em;
 background:linear-gradient(#b44c30,#882f20);border-color:#edc48a;color:#fff1cf;
 box-shadow:inset 0 0 0 2px #701a16,0 3px 9px #0b16173b;min-height:48px}
.xyc .layout{
 --gap:clamp(8px,1.8cqmin,22px);--t:max(var(--gap),env(safe-area-inset-top));--b:max(var(--gap),env(safe-area-inset-bottom));
 --l:max(var(--gap),env(safe-area-inset-left));--r:max(var(--gap),env(safe-area-inset-right));
 display:grid;position:absolute;inset:0;grid-template-columns:minmax(0,1fr) clamp(295px,30%,465px);
 grid-template-rows:auto minmax(0,1fr);background:linear-gradient(120deg,#1c3c36,#102323);
}
.xyc header{display:flex;gap:var(--gap);align-items:center;grid-column:1/-1;
 padding:var(--t) var(--r) var(--gap) var(--l);border-bottom:1px solid var(--line);
 background:linear-gradient(110deg,#183b36,#0e2323)}
.xyc header h2{font:700 clamp(21px,3.3cqmin,34px)/1.1 var(--book);letter-spacing:.05em;margin:0;color:var(--milk)}
.xyc header small{font-size:clamp(13px,1.85cqmin,18px);color:var(--gold);margin-right:auto}
.xyc header button{font:bold 17px/1 var(--book);display:flex;align-items:center;gap:5px;min-width:56px;justify-content:center}
.xyc header .help{margin-left:auto}
.xyc header svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;fill:none}
.xyc .stage{isolation:isolate;min-width:0;min-height:0;position:relative;overflow:hidden;touch-action:none}
.xyc canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block}
.xyc .dock{display:flex;flex-direction:column;justify-content:safe center;
 gap:clamp(12px,2.1cqh,26px);padding:var(--gap) max(var(--r),2.1cqw) var(--b) max(var(--l),2.1cqw);
 background:radial-gradient(ellipse at 60% 0%,#32504760,transparent 70%),linear-gradient(152deg,#11302e,#0a1c1f);
 border-left:1px solid var(--line);box-shadow:-4px 0 14px #15120d5c;z-index:1;
 font-size:clamp(16px,2cqmin,21px);overflow-y:auto;min-height:0;overscroll-behavior:contain;touch-action:pan-y}
.xyc .steps{display:flex;align-items:center;justify-content:space-between;gap:5px}
.xyc .steps span{padding:.36em 0;flex:1;text-align:center;border-bottom:2px solid #ccb58640;color:#b9c5ba;
 font:600 clamp(16px,2.25cqmin,24px)/1.28 var(--book);white-space:nowrap}
.xyc .steps span[data-now]{color:var(--gold);border-bottom-color:var(--gold)}
.xyc .steps span[data-end]{color:var(--jade);border-bottom-color:#60a493}
.xyc p,.xyc h3{margin:0}
.xyc h3{font:700 clamp(21px,3.5cqmin,34px)/1.25 var(--book);letter-spacing:.05em}
.xyc .plot{font:clamp(17px,2.35cqmin,25px)/1.64 var(--book);color:var(--dim)}
.xyc .lead{display:flex;flex-direction:column;gap:8px}
.xyc .guide{min-height:3em;color:var(--milk)}
.xyc .guide strong{color:var(--gold);font-weight:650}
.xyc .guide.error{color:#ffba92}.xyc .guide.good{color:var(--jade)}
.xyc .bar{display:flex;gap:7px;align-items:stretch}
.xyc .bar button{flex:1;padding:5px 8px;white-space:nowrap}
.xyc .bar button.primary{flex:1.55}
.xyc .bar .easy[aria-pressed=true]{background:#075646;color:#dcf9ce;border-color:#aed2ae}
.xyc .action{display:flex;flex-direction:column;gap:10px}
.xyc .keys{color:#c7c4ae;font-size:clamp(13px,1.7cqmin,17px);line-height:1.5}
.xyc .esprit{font:600 15px/1.4 var(--book);color:var(--gold);letter-spacing:.14em}
.xyc .shade{position:absolute;inset:0;display:grid;grid-template: minmax(0,1fr) / minmax(0,1fr);place-items:center;padding:var(--t) var(--r) var(--b) var(--l);
 background:#0b1a19ae;z-index:5;touch-action:pan-y}
.xyc .paper{max-width:510px;width:100%;max-height:100%;overflow-y:auto;overscroll-behavior:contain;
 background:linear-gradient(136deg,#fbf2da,#eddebb);box-shadow:0 8px 30px #05201c80,inset 0 0 0 3px #f3e1be,inset 0 0 0 4px #a5865e;
 color:#302d24;border:2px solid #6a4a30;border-radius:4px;padding:clamp(16px,4cqmin,32px);touch-action:pan-y}
.xyc .paper h3{color:#743022;margin-bottom:12px}
.xyc .paper p{font:clamp(16px,2.3cqmin,21px)/1.66 var(--book);margin:7px 0}
.xyc .paper button{width:100%;margin-top:12px;color:var(--milk)}
.xyc .lane{position:absolute;bottom:0;top:0;display:flex;align-items:center;justify-content:flex-end;flex-direction:column;
 padding:0 2px var(--b);background:none;text-shadow:none;border:0;touch-action:none}
.xyc .lane .pad{width:min(92%,155px);min-height:52px;border:1px solid #efd599cf;border-radius:6px;
 display:grid;place-items:center;font:700 clamp(17px,3.1cqmin,27px)/1.15 var(--book);color:#fff3d6;
 background:#102c2df2;box-shadow:0 2px 7px #140d0b7a;white-space:nowrap}
.xyc .lane.ready .pad,.xyc .loose.ready{background:linear-gradient(#b7502d,#943622);border-color:#fff2bc;box-shadow:0 0 0 3px #f7d78463}
.xyc .lane.current .pad{background:#285d4f;border-color:#ffe49c}
.xyc .lane.ready.current .pad{background:#a53c26}
.xyc .lane.done .pad{background:#152926cc;color:var(--jade)}
.xyc .loose{position:absolute;bottom:var(--b);left:50%;transform:translateX(-50%);width:min(88%,295px);
 font:bold clamp(19px,2.8cqmin,24px)/1.2 var(--book);min-height:56px;touch-action:none}
.xyc .yard{position:absolute;inset:0;pointer-events:none}
.xyc .post{position:absolute;transform:translate(-50%,-50%);width:var(--postW);height:var(--postH);display:flex;flex-direction:column;
 background:transparent;padding:0;justify-content:center;align-items:center;gap:3px;border:none;pointer-events:auto;touch-action:none}
.xyc .post .sig{display:grid;place-items:center;width:100%;height:64%;border-radius:4px;border:1px dashed #79623d;
 font:700 var(--fs)/1 var(--book);letter-spacing:.06em;background:#f6eaca90;color:#55361f;text-shadow:none}
.xyc .post.filled .sig{border:2px solid var(--rim);color:var(--text);background:var(--flag);
 box-shadow:inset 0 0 0 2px var(--flag),inset 0 0 0 3px var(--rim),0 4px 6px #48311942}
.xyc .post .seat{font:700 var(--fs)/1.12 var(--book);color:#312919;text-shadow:0 1px #f8edcb;white-space:nowrap;letter-spacing:.14em;padding-inline:.3em .16em;background:#efdaabcf;border-radius:4px}
.xyc .post.chosen .sig{outline:3px solid #ad3820;outline-offset:2px}
.xyc .post.over .sig,.xyc .post.flash .sig{outline:4px solid #197554;outline-offset:2px}
.xyc .post.wrong .sig{outline:3px solid #bc3826;outline-offset:2px}
.xyc .roster{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.xyc .captain{color:var(--milk);display:flex;gap:6px;align-items:center;justify-content:flex-start;
 text-align:left;font:700 clamp(16px,2.25cqmin,22px)/1.2 var(--book);padding:6px;min-height:47px;
 touch-action:none;white-space:nowrap}
.xyc .captain svg{width:25px;height:30px;flex:none}
.xyc .captain[aria-pressed=true]{background:#87402c;border-color:#f7d192;box-shadow:inset 0 0 0 1px #f7d192}
.xyc .captain small{font:500 13px/1 var(--uiFont);color:#e8d9b7;margin-left:auto}
.xyc .captain:last-child{grid-column:1/-1}
.xyc .ghost{pointer-events:none;position:absolute;z-index:9;transform:translate(-50%,-100%);padding:6px 13px;border-radius:5px;
 background:var(--flag);color:var(--text);font:bold 20px/1.3 var(--book);border:2px solid var(--rim);box-shadow:0 3px 9px #30211977}
.xyc .seal{color:#ad3926}.xyc .guide strong{white-space:nowrap}
@container xiang (max-aspect-ratio: 11/10){
 .xyc .layout{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto}
 .xyc .dock{gap:10px;border:0;border-top:1px solid var(--line);box-shadow:0 -4px 14px #15120d5c;
 padding:10px var(--r) var(--b) var(--l);font-size:16px}
 .xyc .steps span{font-size:18px}.xyc .lead{gap:4px}.xyc .lead h3{font-size:22px}
 .xyc .plot{font-size:17px;line-height:1.42}.xyc .guide{min-height:2.8em;line-height:1.4}
 .xyc .keys{display:none}
 .xyc .roster{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
 .xyc .captain{flex-direction:column;justify-content:center;gap:2px;padding:4px 0;font-size:16px}
 .xyc .captain svg{width:25px;height:26px}
 .xyc .captain small{display:none}.xyc .captain:last-child{grid-column:auto}
 .xyc .action{gap:8px}.xyc .lane{padding-bottom:10px}.xyc .loose{bottom:10px}
 .xyc .bar button{min-height:46px}.xyc header small{display:none}
}
@container xiang (max-aspect-ratio: 11/10) and (max-height: 700px){
 .xyc .dock{gap:6px;font-size:15px;padding-top:5px}
 .xyc .lead{gap:3px}.xyc .plot{font-size:15px}
 .xyc .action{gap:5px}.xyc .steps span{font-size:16px;padding:2px 0}
 .xyc .lead h3{font-size:19px}.xyc .bar button{min-height:44px}
 .xyc .lane .pad{min-height:44px;font-size:16px}.xyc .loose{min-height:46px}
 .xyc .captain{font-size:15px}.xyc .captain svg{height:22px}
 .xyc header h2{font-size:19px}.xyc .guide{min-height:2.8em}
 .xyc .inplay .lead h3{display:none}
}
@container xiang (min-aspect-ratio: 11/10) and (max-width: 1020px){
 .xyc .layout{grid-template-columns: minmax(0,1fr) clamp(244px,36%,338px)}
 .xyc .dock{padding-inline:var(--gap);gap:11px}
 .xyc .keys{display:none}
 .xyc .guide{font-size:15px;line-height:1.38;min-height:2.76em}
 .xyc .bar button{font-size:16px;min-height:44px}
 .xyc .roster{gap:4px}.xyc .captain{font-size:16px;min-height:44px;padding:4px;gap:4px}
 .xyc .captain small{display:none}
}
@container xiang (min-aspect-ratio: 11/10) and (max-height: 540px){
 .xyc .dock{padding-top:5px;gap:7px;padding-inline:var(--gap);font-size:15px}
 .xyc .layout{--gap:6px}
 .xyc .steps span{font-size:16px;padding:.16em 0}
 .xyc .inplay .lead h3,.xyc .keys,.xyc .esprit{display:none}
 .xyc .plot{font-size:15px;line-height:1.42}
 .xyc h3{font-size:19px}.xyc .lead{gap:4px}
 .xyc .bar button{font-size:16px;min-height:44px}
 .xyc .roster{gap:4px}.xyc .captain{font-size:16px;min-height:44px;padding:3px;gap:3px}
 .xyc .captain svg{height:24px;width:21px}.xyc .captain small{display:none}
 .xyc .inplay .guide{font-size:14px;line-height:1.35;min-height:2.7em}
 .xyc .action{gap:5px}.xyc .lane .pad,.xyc .loose{min-height:44px}
 .xyc .guide{min-height:auto}
}
@container xiang (min-aspect-ratio: 11/10) and (max-height: 380px){
 .xyc .inplay .lead{display:none}
 .xyc .inplay .roster{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
 .xyc .inplay .captain{grid-column:span 2;padding:2px;font-size:15px;justify-content:center}
 .xyc .inplay .captain:nth-child(n+4){grid-column:span 3}
 .xyc .inplay .captain svg{width:26px;height:29px}
 .xyc .paper{padding:12px 17px}.xyc .paper h3{margin-bottom:6px}
 .xyc .paper p{line-height:1.45;margin:5px 0}.xyc .paper button{margin-top:6px;min-height:44px}
}
@container xiang (min-aspect-ratio:11/10){
 .xyc .dock{padding-right:max(var(--r),2cqw)}
 .xyc .stage{margin-left:env(safe-area-inset-left)}
}
@media (pointer:coarse){.xyc .keys{display:none}}
`;

const TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,r)=>a+(b-a)*r;
function random(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
function path(c,xy,fill,stroke,width=1){
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function ellipse(c,x,y,a,b,fill,stroke,width=1){
    c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function wash(c,x,y,u,v,...stops){
    const b=c.createLinearGradient(x,y,u,v);
    stops.forEach((s,i)=>b.addColorStop(i/(stops.length-1),s));return b;
}
function drawStroke(c,x,y,u,v,line,n=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=line;c.lineWidth=n;c.stroke();
}
function texture(c,img,width,height,amount=.16,zoom=.52){
    if(!img?.naturalWidth)return;
    c.save();c.globalAlpha=amount;c.globalCompositeOperation='multiply';
    c.scale(zoom,zoom);c.fillStyle=c.createPattern(img,'repeat');
    c.fillRect(0,0,width/zoom,height/zoom);c.restore();
}
function rect(c,x,y,w,h,fill){
    c.fillStyle=fill;c.fillRect(x,y,w,h);
}
function text(c,s,x,y,px,col,edge=null){
    c.textAlign='center';c.textBaseline='middle';c.font='bold '+px+'px KaiTi,"Songti SC",SimSun,serif';
    if(edge){c.lineWidth=3;c.strokeStyle=edge;c.strokeText(s,x,y)}
    c.fillStyle=col;c.fillText(s,x,y);
}
const ease=t=>1-(1-clamp(t))**3;
function make(tag,cls,parent,label=''){
    const n=document.createElement(tag);n.className=cls;
    if(label)n.textContent=label;
    parent.append(n);return n;
}
function btn(parent,cls,label){
    const b=make('button',cls,parent,label);b.type='button';return b;
}

function enter(root,ctx,index){
    if(ctx.signal?.aborted)return Promise.resolve({status:'back'});
    const mode=activities[index],previous=root.getRootNode().activeElement||document.activeElement;
    const host=make('section','xyc',root),style=make('style','',host);
    style.textContent=css;host.tabIndex=-1;
    host.setAttribute('aria-label',mode.label);host.dataset.game=mode.key;
    const layout=make('div','layout',host),header=make('header','',layout);
    const back=btn(header,'back','返回');
    back.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>');
    make('h2','',header,mode.label);make('small','',header,mode.title+' · '+mode.source);
    const help=btn(header,'help','玩法'),stage=make('div','stage',layout);
    const canvas=make('canvas','',stage),c=canvas.getContext('2d',{alpha:false});
    canvas.setAttribute('aria-hidden','true');
    const dock=make('aside','dock',layout),steps=make('div','steps',dock);
    const lead=make('div','lead',dock),heading=make('h3','',lead),plot=make('p','plot',lead);
    const guide=make('p','guide',dock);guide.setAttribute('role','status');guide.setAttribute('aria-atomic','true');
    const tray=make('div','action',dock),keys=make('div','keys',dock);
    const curtain=make('div','shade',layout),paper=make('div','paper',curtain);
    paper.setAttribute('role','dialog');paper.setAttribute('aria-modal','true');
    curtain.hidden=true;
    const scope=new AbortController(),signal=scope.signal;
    let raf=0,observer,resolve,reject,game,last=0,dialog='',priorFocus=null,disrupted=false;
    let ready=false,advance=null,layer=null;
    const result=new Promise((yes,no)=>{resolve=yes;reject=no});
    const on=(node,type,fn,opts={})=>node.addEventListener(type,fn,{...opts,signal});
    // Chrome may suppress a tap's synthesized click immediately after a drag.
    // Commit a touch on release in the same button, keeping native mouse/keyboard.
    function bind(button,action){
        let held=null,stamp=-Infinity;
        on(button,'pointerdown',e=>{
            if(e.pointerType==='touch'&&e.isPrimary&&e.button===0)
                held={id:e.pointerId,x:e.clientX,y:e.clientY};
        });
        on(button,'pointercancel',()=>{held=null});
        on(button,'pointerup',e=>{
            if(held?.id!==e.pointerId)return;
            const {x,y}=held,r=button.getBoundingClientRect();
            held=null;stamp=performance.now();
            if(button.disabled||Math.hypot(x-e.clientX,y-e.clientY)>13||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
            if(!dialog)host.focus({preventScroll:true});
            action();
        });
        on(button,'touchend',e=>{if(e.cancelable&&performance.now()-stamp<280)e.preventDefault()},{passive:false});
        on(button,'click',e=>{
            if(e.detail>0&&performance.now()-stamp<500&&e.pointerType!=='mouse')return;
            action();
        });
    }
    function finish(status,error=null){
        if(signal.aborted)return;
        scope.abort();observer?.disconnect();cancelAnimationFrame(raf);
        game?.cancel?.();host.remove();layer=null;
        if(previous?.isConnected)previous.focus?.({preventScroll:true});
        if(error)reject(error);else resolve({status});
    }
    function cue(a=2,b=1){
        if(!signal.aborted)try{ctx.cue?.(a,b)}catch{/* muted interface */}
    }
    function card(type,title,paras,label,then){
        if(dialog||signal.aborted)return;
        game?.cancel?.();priorFocus=host.getRootNode().activeElement;
        dialog=type;host.dataset.panel=type;curtain.hidden=false;
        header.inert=stage.inert=dock.inert=true;
        paper.replaceChildren();paper.setAttribute('aria-label',title);
        make('h3','',paper,title);
        for(const p of paras)make('p','',paper,p);
        const close=btn(paper,'primary',label);close.dataset.act='close';
        const closeCard=()=>{
            if(advance!==closeCard||signal.aborted)return;
            advance=null;dialog='';delete host.dataset.panel;
            header.inert=stage.inert=dock.inert=false;
            curtain.hidden=true;paper.replaceChildren();
            (priorFocus?.isConnected&&!priorFocus.hidden?priorFocus:host).focus({preventScroll:true});
            last=0;then?.();invalidate();
        };
        advance=closeCard;bind(close,advance);close.focus({preventScroll:true});paper.scrollTop=0;
    }
    function end(title,texts){
        cue(2,0);card('won',title,texts,'完成',()=>finish('won'));
    }
    function note(message,tone=''){
        guide.className='guide '+tone;guide.textContent=message;
        if(dock.scrollTop>0)dock.scrollTop=0;
    }
    function chapter(i,title,desc=''){
        host.dataset.phase=i;
        [...steps.children].forEach((n,k)=>{
            n.toggleAttribute('data-now',k===i);n.toggleAttribute('data-end',k<i);
        });
        heading.textContent=title;plot.textContent=desc;plot.hidden=!desc;
        dock.scrollTop=0;
    }
    function sheet(){
        if(dialog||signal.aborted)return;
        cue();card('help',mode.label,game.help,'继续');
    }
    const surface={
        host,canvas,c,layout,dock,steps,stage,tray,keys,on,bind,mode,chapter,note,end,card,cue,signal,
        scale:ctx.speed===2?1.55:1,still:matchMedia('(prefers-reduced-motion: reduce)').matches,
        width:1,height:1,dpr:1,images:{},invalidate,redraw,
        get paused(){return signal.aborted||dialog!==''||document.hidden||disrupted},
        get playing(){return ready&&!this.paused},
    };
    function size(){
        if(signal.aborted)return;
        const r=stage.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);
        const dpr=Math.min(devicePixelRatio||1,2.4,Math.sqrt(3900000/(w*h)));
        if(layer&&Math.abs(surface.width-w)<.1&&Math.abs(surface.height-h)<.1&&surface.dpr===dpr)return;
        game?.cancel?.();
        Object.assign(surface,{width:w,height:h,dpr});
        canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
        layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
        redraw();last=0;
    }
    function redraw(){
        if(!layer||signal.aborted)return;
        const a=layer.getContext('2d',{alpha:false});
        a.setTransform(surface.dpr,0,0,surface.dpr,0,0);a.lineCap='round';a.lineJoin='round';
        game.background(a);invalidate();
    }
    function invalidate(){
        if(!raf&&!signal.aborted)raf=requestAnimationFrame(frame);
    }
    function frame(time){
        raf=0;
        if(!host.isConnected){finish('back');return}
        if(!layer)return;
        try{
            const dt=last&&!surface.paused?Math.min(.075,(time-last)*.001):0;
            last=time;
            if(dt&&ready)game.update(dt);
            c.setTransform(1,0,0,1,0,0);c.drawImage(layer,0,0);
            c.setTransform(surface.dpr,0,0,surface.dpr,0,0);c.lineCap='round';c.lineJoin='round';
            game.draw(c,ready);
            if(surface.playing&&game.moving())invalidate();else last=0;
        }catch(e){finish('back',e)}
    }
    function start(){
        if(ready||dialog||signal.aborted)return;
        ready=true;layout.classList.add('inplay');host.focus({preventScroll:true});tray.replaceChildren();
        cue();game.start();size();invalidate();
    }
    let onRelease=null;
    function key(e){
        if(signal.aborted)return;
        e.stopPropagation();
        if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
        const k=e.key.toLowerCase();
        if(e.type==='keyup'){
            if(onRelease?.key===k){const fn=onRelease.fn;onRelease=null;e.preventDefault();fn();return}
            if(surface.playing)game?.release?.(k);
            return;
        }
        if(k==='tab'){
            e.preventDefault();
            if(dialog)return;
            const choices=[...host.querySelectorAll('button:enabled')].filter(b=>b.offsetWidth&&b.offsetHeight);
            if(!choices.length)return;
            const n=choices.indexOf(e.composedPath()[0]);
            const next=n<0?(e.shiftKey?choices.length-1:0):(n+choices.length+(e.shiftKey?-1:1))%choices.length;
            choices[next].focus();return;
        }
        if(k==='escape'){
            e.preventDefault();if(e.repeat)return;
            if(dialog){if(dialog==='won')return;advance?.()}
            else if(!ready||!game.escape?.())onRelease={key:k,fn:()=>finish('back')};
            return;
        }
        if(k==='f1'||k==='?'){
            e.preventDefault();
            if(!e.repeat){if(dialog==='help')advance?.();else sheet()}
            return;
        }
        if(dialog){
            if(k==='enter'||k===' '){
                e.preventDefault();if(!e.repeat){
                    if(dialog==='won')onRelease={key:k,fn:advance};else advance?.();
                }
            }return;
        }
        const target=e.composedPath()[0];
        if((k==='enter'||k===' ')&&target?.tagName==='BUTTON'&&target.matches(':focus-visible')&&target.matches('.back,.help,.easy,.undo,.retry,.manual,.verify,.captain,.post,.lane,.loose,.begin')){
            e.preventDefault();
            if(!e.repeat)onRelease={key:k,fn:()=>{if(target.isConnected&&!target.hidden&&!dialog)target.click()}};
            return;
        }
        if(k===' '||k==='enter'||k.startsWith('arrow')||/^[1-5wasdzr]$/.test(k)){
            e.preventDefault();if(e.repeat)return;
            if(!ready){if(k===' '||k==='enter')start();return}
            host.focus({preventScroll:true});game.key(k);invalidate();
        }
    }
    try{
        ctx.signal?.addEventListener('abort',()=>finish('back'),{once:true,signal});
        bind(back,()=>finish('back'));bind(help,sheet);
        on(host,'keydown',key);on(host,'keyup',key);
        on(host,'contextmenu',e=>e.preventDefault());
        // Restore keyboard play after pointer operations without stealing focus from assistive tools.
        on(host,'click',e=>{
            if(e.detail>0&&!dialog&&!signal.aborted)host.focus({preventScroll:true});
        });
        on(window,'blur',()=>{onRelease=null;disrupted=true;game?.cancel?.();last=0});
        on(window,'focus',()=>{if(disrupted){disrupted=false;last=0;invalidate()}});
        on(document,'visibilitychange',()=>{game?.cancel?.();last=0;invalidate()});
        game=index?formation(surface):wall(surface);
        for(const label of game.tabs)make('span','',steps,label);
        chapter(0,game.title,mode.detail);
        note(game.intro);
        const play=btn(tray,'primary begin',ctx.completed?'再试一次':game.begin);
        bind(play,start);
        keys.textContent='回车开始　·　F1 玩法　·　Esc 返回';
        observer=new ResizeObserver(size);observer.observe(stage);
        on(window,'resize',size);size();
        for(const id of index?['sand','timber']:['trail','slate']){
            const img=new Image();
            img.onload=()=>{if(!signal.aborted){surface.images[id]=img;redraw()}};
            img.src=new URL('../art/t-'+id+'.webp',import.meta.url).href;
        }
        host.focus({preventScroll:true});
    }catch(e){finish('back',e)}
    return result;
}


// Wall seen from the parapet. The same projective function places both the
// reaching ladder head and the gold contact zone. It stays aligned on rotation.
function wallArt(s){
    const a=[.174,.5,.826],ink='#3d302a',stone='#453c34';
    const lane=(k,z)=>[s.width*(.5+(a[k]-.5)*(.63+z*.37)),s.height*(.18+.53*z)];
    const rungWidth=()=>Math.min(s.width*.174,s.height*.235,192);
    function background(c){
        const w=s.width,h=s.height,rand=random(491),grit=s.images.trail;
        rect(c,0,0,w,h,wash(c,0,0,0,h,'#9db1ac','#ebd1a3','#d2b07c','#8d7759'));
        // Dry ridges, morning sky and the long ranks beyond the wall.
        for(let layer=0;layer<4;layer++){
            const p=[-1,h*.24];let r=0;
            for(let i=0;i<=33;i++){
                r=.64*r+rand()-.48;
                p.push(i*w/33,h*(.04+layer*.035+.02*Math.sin(i*.64+layer)+.032*r));
            }
            p.push(w+2,h*.24);
            const face=['#d8c6a7','#bfbda1','#9b9e88','#717e70'][layer];
            path(c,p,wash(c,0,0,0,h*.23,face,face,'#c1b99a'),'#63574898',.95);
            c.save();c.clip();
            const stone=random(990+layer);
            for(let i=2;i<p.length-5;i+=2){
                const x=p[i],y=p[i+1];
                if(y<p[i+3])path(c,[x,y,x+.045*w,y+.098*h,x+w*.013,y+.106*h], '#423f3819');
                for(let j=0;j<9;j++){
                    const q=stone(),xx=mix(x,p[i+2],q),yy=mix(y,p[i+3],q);
                    drawStroke(c,xx,yy+stone()*7,xx+stone()*.015*w,yy+h*(.013+stone()*.056),j%2?'#6258432e':'#faf1ca35',.4+stone()*.92);
                }
            }
            c.restore();
        }
        c.save();c.beginPath();c.rect(0,0,w,h*.196);c.clip();
        texture(c,s.images.slate,w,h,.18,.32);c.restore();
        rect(c,0,h*.194,w,h*.806,wash(c,0,h*.194,0,h,'#cdb588','#bd9a65','#ad834f','#755339'));
        c.save();c.beginPath();c.rect(0,h*.16,w,h);c.clip();texture(c,grit,w,h,.21,.54);c.restore();
        for(let i=0;i<230;i++){
            const x=w*rand(),y=h*(.19+.46*rand()),rad=(y/h)*(.7+rand());
            ellipse(c,x,y,rad*14,rad*2,i%3?'#6a4c2f42':'#f8db9952');
        }
        const unit=clamp(w/700,.66,1.75);
        for(let row=0;row<5;row++){
            const q=unit*(.48+row*.14);
            for(let x=rand()*12;x<w;x+=8*q+rand()*7*q){
                if(rand()<.13)continue;
                const y=h*(.191+.024*row+.009*Math.sin(x/w*18))+rand()*4;
                drawStroke(c,x-4*q,y+2*q,x+6*q,y+2*q,'#50433499',1.8*q);
                drawStroke(c,x,y,x+q,y-q*(9+rand()*11),'#50402d',1.1*q);
                path(c,[x-3*q,y,x-2*q,y-6*q,x,y-8*q,x+3*q,y-5*q,x+4*q,y],row%2?'#565344':'#755038',ink,.5);
                ellipse(c,x,y-7*q,2*q,2*q,'#a19171','#43302a',.7*q);
            }
        }
        for(const i of [.06,.27,.68,.89]){
            const x=i*w,y=h*.23,len=Math.min(h*.14,unit*48);
            drawStroke(c,x,y,x-2,y-len,ink,2*unit);
            path(c,[x-2,y-len,x+len*.54,y-len*.90,x+len*.39,y-len*.72,x+len*.54,y-len*.58,x-1,y-len*.62],
                i<.5?'#8a412d':'#684733',ink,1);
        }
        const veil=wash(c,0,h*.11,0,h*.34,'#f4e1bb36','#dbb98838','#85562400');
        rect(c,0,h*.11,w,h*.23,veil);
        // Mottled battlements with hand-varied ashlar courses and recessed gaps.
        function face(x,y,ww,hh,rows){
            rect(c,x,y,ww,hh,'#4f483e');
            const row=hh/rows;
            c.save();c.beginPath();c.rect(x,y,ww,hh);c.clip();
            for(let i=0;i<rows;i++){
                let xx=x-(i%2?ww*.19:0);
                while(xx<x+ww){
                    const b=clamp(ww*.5,26,110)*(.75+rand()*.43),yy=y+i*row;
                    rect(c,xx+1,yy+1,b-1.6,row-1.5,['#807669','#716e65','#776e61','#8f8374'][Math.floor(rand()*4)]);
                    drawStroke(c,xx+1,yy+1,xx+b-1,yy+1,'#bdb2989b',.9);
                    if(rand()<.64)drawStroke(c,xx+3,yy+row*.55,xx+rand()*b,yy+row*.51,'#463d3244',1);
                    xx+=b;
                }
            }
            texture(c,s.images.slate,w,h,.30,.39);
            c.restore();
        }
        face(-1,h*.705,w+3,h*.30,5);
        const step=w/3;
        for(let i=0;i<4;i++){
            const x=w*i/3,b=step*.286,y=h*.57,th=h*.073;
            face(x-b*.54,y+th,b*1.08,h*.18,3);
            path(c,[x-b*.59,y+th,x-b*.44,y,x+b*.44,y,x+b*.59,y+th], '#beb49d',stone,1.4);
            path(c,[x-b*.58,y+th,x+b*.58,y+th,x+b*.58,y+th+5,x-b*.58,y+th+5], '#96856d',stone,1.4);
            for(let g=0;g<14;g++){
                const v=x+b*(rand()-.5)*.8,u=y+th*(.09+.78*rand());
                drawStroke(c,v,u,v+b*rand()*.17,u,'#5f543d77',.8);
            }
        }
        rect(c,0,h*.816,w,h*.19,wash(c,0,h*.816,0,h,'#42392d','#756449','#393332'));
        for(let i=0;i<11;i++)drawStroke(c,i*w/10,h*.816,w*.5+(i*w/10-w*.5)*1.22,h,'#473a2ea8',1.5);
        drawStroke(c,0,h*.816,w,h*.816,'#c6ad87',2);
        for(const side of [0,1]){
            c.save();if(side){c.translate(w,0);c.scale(-1,1)}
            const len=Math.min(h*.27,w*.275);
            c.translate(w*.014,h*.432);c.rotate(-.19);
            drawStroke(c,0,-len,0,h*.23,'#5b3a26',5);
            path(c,[0,-len*.95,len*.40,-len*.89,len*.305,-len*.69,len*.42,-len*.47,0,-len*.52],
                '#953d26','#582d22',1.2);
            path(c,[4,-len*.88,len*.25,-len*.84,len*.19,-len*.69,len*.29,-len*.55,4,-len*.58],null,'#eab970',1.3);
            c.restore();
        }
    }
    function ladder(c,k,p,dim=1){
        const reach=clamp(p,.005,1.06),b=rungWidth(),h=s.height;
        c.save();c.globalAlpha=clamp(dim);
        const rail=(z,j)=>{
            const [x,y]=lane(k,z);return [x+j*b*(.37+.63*z)*.5,y];
        };
        const beam=(x,y,u,v,t)=>{
            drawStroke(c,x+3,y+3,u+3,v+3,'#5731156b',t+2);
            drawStroke(c,x,y,u,v,'#3d2821',t+1.8);
            drawStroke(c,x,y,u,v,'#905b35',t);
            drawStroke(c,x-t*.18,y-t*.18,u-t*.18,v-t*.18,'#d9a969',t*.32);
        };
        const total=8,pitch=1/total;
        for(let z=reach-pitch*.36;z>.045;z-=pitch){
            const a=rail(z,-1),d=rail(z,1);
            beam(...a,...d,b*(.023+.038*z));
        }
        for(const j of [-1,1]){
            const [x,y]=rail(.018,j),[u,v]=rail(reach,j);
            beam(x,y,u,v,b*.081);
            ellipse(c,u,v,b*.045,b*.031,'#d1a162',ink,1);
            for(let z=reach-pitch*.36;z>.08;z-=pitch){
                const [rx,ry]=rail(z,j),r=b*.047;
                drawStroke(c,rx-r,ry-r*.14,rx+r,ry+r*.14,'#432b22',r*.87);
                drawStroke(c,rx-r,ry-r*.14,rx+r,ry+r*.14,'#d8bf8b',r*.36);
            }
        }
        c.restore();
    }
    function zone(c,k,start,end,active){
        const left=b=>lane(k,b)[0]-rungWidth()*.76,right=b=>lane(k,b)[0]+rungWidth()*.76;
        const top=lane(k,start)[1],bottom=lane(k,end)[1],glow=active?'#fff5bb':'#ffdf88';
        path(c,[left(start),top,right(start),top,right(end),bottom,left(end),bottom],active?'#ffeb8a70':'#ffcb4159','#634830',2.8);
        for(const a of [start,end])drawStroke(c,left(a),lane(k,a)[1],right(a),lane(k,a)[1],glow,2.2);
        const mid=(top+bottom)/2,d=Math.min(11,(bottom-top)*.3),x=lane(k,(start+end)/2)[0];
        for(const j of [-1,1]){
            const r=x+j*rungWidth()*.72;
            path(c,[r,mid-d,r,mid+d,r-j*d,mid],glow,ink,1.2);
        }
    }
    function push(c,k,v){
        const [x,y]=lane(k,.89-ease(v)*.30),u=rungWidth()*.29;
        c.save();c.translate(x,y);c.rotate((1-k)*.09);
        path(c,[-u*.45,0,-u*.82,u*3.7,u*.82,u*3.7,u*.45,0],
            wash(c,-u*.6,0,u*.75,0,'#60321d','#c59152','#704126','#432919'),ink,2);
        for(let j=-2;j<=2;j++)drawStroke(c,j*u*.14,2,j*u*.27,u*3.35,'#4d241351',1.3);
        for(const r of [.45,.55,1.52,1.61]){
            const tt=u*(.45+r*.1);
            drawStroke(c,-tt,u*r,tt,u*r,'#4c3821',u*.125);
            drawStroke(c,-tt,u*(r-.018),tt,u*(r-.018),'#d1aa72',u*.065);
        }
        ellipse(c,0,0,u*.47,u*.23,'#d8ac75',ink,1.6);
        ellipse(c,0,0,u*.28,u*.13,null,'#644324',1);
        c.restore();
    }
    function fire(c,k,t){
        const [x,y]=lane(k,.856),b=rungWidth()*.7;
        c.save();c.translate(x,y);c.scale(b,b);c.rotate((k-1)*.12);
        const glow=c.createRadialGradient(0,-.18,.03,0,-.18,.92);
        glow.addColorStop(0,'#ffe79acc');glow.addColorStop(.38,'#ffa23d9e');glow.addColorStop(1,'#df482600');
        rect(c,-.95,-1.15,1.9,1.9,glow);
        const r=random(839+k);
        for(let i=0;i<16;i++){
            const q=(t*.54+i/16)%1,v=(r()-.5)*.67+.21*q+.08*Math.cos(t*3+i+q*6);
            const yy=-.19-q*1.5,rr=.052+.23*q;
            c.globalAlpha=(1-q)*.72;
            const plume=c.createRadialGradient(v,yy,.002,v,yy,rr);
            plume.addColorStop(0,'#382e25');plume.addColorStop(1,'#41392b00');
            rect(c,v-rr,yy-rr,rr*2,rr*2,plume);
        }
        c.globalAlpha=1;
        for(let j=0;j<19;j++){
            const n=j%10,px=(n-4.5)*.138+(j>9?.072:0),phase=t*(5.4+r()*3.75)+14*r()+k;
            const u=.082+r()*.092,py=.02+.07*Math.cos(j*3+phase/3);
            const h=(j>9?.30:.55)*(1+.39*Math.sin(phase)+.34*r());
            const tilt=(Math.sin(phase*1.11)+.48)*u*.92;
            c.beginPath();c.moveTo(px-u,py);
            c.bezierCurveTo(px-u*1.4,py-h*.23,px+u*.86,py-h*.44,px+tilt,py-h);
            c.bezierCurveTo(px+u*2,py-h*.46,px+u*.4,py-h*.34,px+u*1.1,py-h*.52);
            c.bezierCurveTo(px+u,py-h*.34,px+u*1.45,py-h*.06,px+u*.58,py);
            c.quadraticCurveTo(px,py+u*.69,px-u,py);c.closePath();
            c.fillStyle=j>9?wash(c,px,py+u*.43,px,py-h,'#ffb644','#fff9c7','#ffed84','#ff9c25ad')
                           :wash(c,px,py+u*.53,px,py-h,'#ae3a1a','#ffe292','#fc882c','#df4815c3');
            c.fill();
        }
        for(let j=0;j<26;j++){
            const step=(t*(.43+r()*.48)+r())%1,px=(r()-.5)*1.48+.19*step+.095*Math.sin(j+step*6),
                  py=-.23-step*(.5+r()*.98);
            c.globalAlpha=1-step;
            drawStroke(c,px,py,px+.014,py-.032,j%2?'#fff1a8':'#ef6927',.012+r()*.015);
        }
        c.restore();
    }
    function bow(c,p,t){
        const w=s.width,h=s.height,b=Math.min(w*.735,525),x=w*.5,y=h*.362;
        const thick=clamp(h*.036,13,28),l=x-b/2;
        c.save();
        rect(c,l-5,y-thick*.5-5,b+10,thick+10,'#30281ff0');
        rect(c,l,y-thick*.5,b,thick,'#675744');
        rect(c,l+b*.59,y-thick*.5,b*.29,thick,'#f2c25b');
        rect(c,l,y-thick*.5+3,b*p,thick-6,'#70aa91');
        const v=l+b*p;
        path(c,[v-8,y-thick*.5-14,v+8,y-thick*.5-14,v,y-thick*.5], '#ffefce',ink,1.5);
        drawStroke(c,v,y-thick*.5-3,v,y+thick*.5+2,'#fff9df',3);
        const bx=w*.5,by=h*.675,r=Math.min(b*.38,h*.29);
        c.save();c.translate(bx,by);
        c.beginPath();c.moveTo(-r,r*.12);c.quadraticCurveTo(0,-r*(.49+p*.2),r,r*.12);
        for(const [width,col] of [[9,ink],[6,'#8b4829'],[2,'#dfa763']]){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
        path(c,[-r,r*.12,0,r*(.12+p*.35),r,r*.12],null,'#fff1ca',1.6);
        drawStroke(c,0,r*(.12+p*.35),0,-r*(.82-p*.35),ink,3);
        const tip=-r*(.87-p*.35);
        path(c,[0,tip,-6,tip+14,0,tip+10,6,tip+14],'#c6d5d3','#203336',1);
        c.restore();c.restore();
    }
    function arrows(c,t){
        for(let i=0;i<15;i++){
            const z=clamp(t*1.65-i*.038),v=(i%5)/4-.5;
            const [x,y]=lane(Math.floor(i/5),1-z),u=x+v*rungWidth()*.91;
            const h=18+23*(1-z);
            drawStroke(c,u,y,u+v*6,y+h,ink,2);
            path(c,[u,y-4,u-3,y+6,u+3,y+6],'#e6eeed','#412e1b',1);
            drawStroke(c,u+v*6,y+h*.78,u+v*6,y+h,'#f4e3bf',3);
        }
    }
    return {background,ladder,zone,push,fire,bow,arrows};
}


// The three openings are a playable sample of a siege on all sides. Missing a
// contact only rewinds that attempt. Fast travel never shortens the hit window.
function wall(s){
    const art=wallArt(s),order=[1,0,2],names=['左','中','右'];
    const lanes=[],pads=[],lit=new Set();
    let phase=0,turn=0,p=.085,action='',t=0,clock=0,misses=0,hold=false;
    let easy=s.still,touch=null,heldKey=null,loose,slow,retry,painted='';
    const ready=()=>p>=.59&&p<=.88;
    const now=()=>order[turn];
    function sync(){
        const id=[phase,turn,action,ready(),easy,lit.size].join();
        if(painted===id)return;
        painted=id;
        const hot=ready()&&(!action||action==='draw');
        s.host.dataset.ready=hot?'yes':'no';
        s.host.dataset.move=action;
        for(let i=0;i<lanes.length;i++){
            const b=lanes[i],active=i===now()&&phase===0;
            b.hidden=phase===1;
            b.classList.toggle('current',active);
            b.classList.toggle('ready',active&&hot);
            const done=phase===2?lit.has(i):order.indexOf(i)<turn;
            b.classList.toggle('done',done);
            const v=names[i]+' · '+(phase===2?(done?'已燃':'举火'):done?'已推':active?(hot?'推木':action?'合力':'候梯'):'待命');
            pads[i].textContent=v;
        }
        loose.hidden=phase!==1;
        loose.classList.toggle('ready',hot);
        loose.textContent=action==='volley'?'齐射':action==='draw'?(hot?'放箭！':'松手或再点放箭'):'开弓';
        slow.hidden=phase===2;slow.setAttribute('aria-pressed',easy);
        slow.textContent=easy?'从容 · 开':'从容 · 关';
        retry.disabled=slow.disabled=!!action&&action!=='draw';
        retry.textContent=phase===2?'重新举火':'重试此处';
    }
    function prompt(){
        if(phase===0)s.note('看'+names[now()]+(now()===1?'间':'边')+'梯头，'+(easy?'到金带会停。点「推木」。':'进入金带时点「推木」。'));
        if(phase===1)s.note('梆声响，敌军正登城！点开弓，白针进金带再点放箭。');
        if(phase===2)s.note('援军已断。用火把烧余梯，左右划过三处，或逐处点按。');
    }
    function reset(){
        cancel();p=phase===0?.085:0;action='';t=0;hold=false;
        if(phase===2)lit.clear();
        prompt();sync();s.invalidate();
    }
    function next(x){
        phase=x;turn=0;misses=0;
        s.chapter(x,['八人合抬一木','女墙后，弓手起','火把队上城'][x]);
        s.keys.textContent=['1 / 2 / 3 分别推左、中、右梯。也可用 A / S / D。','按住空格开弓，松开放箭。也可按两次。','A / S / D 依次举火。'][x]+'　R 重试';
        reset();
    }
    function miss(reason){
        cancel();misses++;action='';p=phase===0?.085:0;t=0;hold=false;
        if(misses===2&&!easy){
            easy=true;
            s.note('已切至从容，指到金带会停。'+(phase?'再开一弓。':'再推'+names[now()]+'梯。'),'good');
        }else s.note(reason+(phase?'再开一弓。':'再看'+names[now()]+'梯。'),'error');
        sync();s.invalidate();
    }
    function shove(k){
        if(!s.playing||action||phase!==0)return;
        if(k!==now()){
            s.note('要推的是'+names[now()]+(now()===1?'间':'边')+'这架。看金带两端的箭头。','error');return;
        }
        if(!ready()){miss(p<.59?'木头尚够不着！':'迟了一步！');return}
        s.cue(1,0);action='push';t=0;misses=0;
        s.note(names[k]+'梯已离墙。'+(turn<2?'预备'+names[order[turn+1]]+'边。':'别处仍有敌兵登城！'),'good');
        sync();s.invalidate();
    }
    function bow(){
        if(!s.playing||phase!==1||action==='volley')return;
        if(!action){
            p=0;action='draw';t=0;
            s.note('白针到金带时松手，或再点一下。'+(easy?'针会等你。':''));
        }else if(!ready()){
            miss(p<.59?'弓还没拉足。':'已过了齐射的时机。');return;
        }else{
            s.cue(1,4);action='volley';t=0;
            s.note('羽箭齐发，城下援军上不来了。','good');
        }
        sync();s.invalidate();
    }
    function ignite(k){
        if(!s.playing||phase!==2||action||k<0||k>2||lit.has(k))return;
        lit.add(k);s.cue(1,2);
        if(lit.size===3){
            cancel();action='burn';t=0;s.note('一群江湖好手赶来接战，灰衣汉子忽然收掌。','good');
        }else s.note('还有'+(3-lit.size)+'处。火把划向没点着的梯子。','good');
        sync();s.invalidate();
    }
    function lane(k){if(phase===0)shove(k);else if(phase===2)ignite(k)}
    function cancel(){
        const prev=touch;touch=null;heldKey=null;
        if(prev?.button.hasPointerCapture?.(prev.id))prev.button.releasePointerCapture(prev.id);
    }
    function drag(e){
        if(phase!==2||touch?.id!==e.pointerId||!s.playing)return;
        const r=s.stage.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom){touch.lane=null;return}
        const k=Math.floor((e.clientX-r.left)*3/r.width),last=touch.lane??k;
        touch.lane=k;
        for(let i=Math.min(k,last);i<=Math.max(k,last);i++)ignite(i);
    }
    function wire(b,k){
        s.on(b,'pointerdown',e=>{
            if(!s.playing||action&&action!=='draw'||touch||!e.isPrimary||e.button!==0)return;
            e.preventDefault();
            s.host.focus({preventScroll:true});
            touch={button:b,id:e.pointerId,when:performance.now(),lane:k,release:k<0&&!action};
            b.setPointerCapture(e.pointerId);
            if(k<0)bow();else lane(k);
        });
        s.on(b,'pointermove',drag);
        s.on(b,'pointerup',e=>{
            if(touch?.id!==e.pointerId)return;
            if(phase===2)drag(e);
            const held=touch?.release&&performance.now()-touch.when>260;
            cancel();
            if(held&&action==='draw')bow();
        });
        for(const type of ['pointercancel','lostpointercapture'])s.on(b,type,e=>{if(touch?.id===e.pointerId)cancel()});
        s.on(b,'click',e=>{if(!e.detail){if(k<0)bow();else lane(k)}});
    }
    function retryTurn(){if(action===''||action==='draw'){reset();s.cue()}}
    function start(){
        for(let k=0;k<3;k++){
            const b=btn(s.stage,'lane','');
            b.style.left=k*100/3+'%';b.style.width='33.333333%';
            lanes.push(b);pads.push(make('span','pad',b));wire(b,k);
        }
        loose=btn(s.stage,'loose','开弓');wire(loose,-1);
        const bar=make('div','bar',s.tray);
        slow=btn(bar,'easy','从容');retry=btn(bar,'retry','重试此处');
        s.bind(slow,()=>{
            if(!s.playing)return;
            easy=!easy;hold=false;sync();s.cue();
            if(phase===1&&action==='draw')s.note(easy?'白针会停在金带，再点一次放箭。':'白针已继续走，到金带再点一次。');
            else prompt();
            s.invalidate();
        });
        s.bind(retry,retryTurn);next(0);
    }
    function key(k){
        if(k==='r'){retryTurn();return}
        if(phase===1){
            if(k!==' '&&k!=='enter')return;
            if(!action)heldKey={k,when:performance.now()};
            bow();return;
        }
        const i=[['1','a','arrowleft'],['2','w','s','arrowup','arrowdown'],['3','d','arrowright']].findIndex(a=>a.includes(k));
        if(i>=0)lane(i);
        else if((k===' '||k==='enter')&&!phase)shove(now());
    }
    function release(k){
        if(heldKey?.k!==k)return;
        const held=performance.now()-heldKey.when>260;heldKey=null;
        if(held&&action==='draw')bow();
    }
    function update(dt){
        if(action==='burn'||phase===2&&lit.size)clock+=s.still?0:dt;
        if(action==='push'||action==='volley'||action==='burn'){
            t+=dt*s.scale/(action==='push'?.52:action==='volley'?.79:1.14);
            if(t<1)return;
            t=1;
            if(action==='push'){
                if(turn===2){next(1);return}
                turn++;reset();
            }else if(action==='volley')next(2);
            else{
                action='ended';
                s.end('手下留情',[
                    '灰衣人是郭靖。他认出眼前的白发百夫长是旧部鄂尔多，便叫人取长索，把他从城头缒下去。',
                    '鄂尔多在城下拜谢，回营又夸郭靖当年如何善战。忽必烈怕他动摇军心，将他斩了，却又因他先登力战，厚恤其家。',
                    '蒙古军士气已挫，当日退兵四十里。'
                ]);
            }
            return;
        }
        if((phase===0||action==='draw')&&!hold){
            const before=ready();
            p+=dt*(phase===0?.423:.495);
            if(easy&&p>=.73){p=.73;hold=true}
            if(p>=1){miss('错过了！');return}
            if(!before&&ready()){
                s.cue(2,3);
                s.note(phase?'弓已拉足。松手或点放箭。':'正是时候！推'+names[now()]+(now()===1?'间':'边')+'这架。','good');
            }
            sync();
        }
    }
    function moving(){
        if(action==='ended')return false;
        if(action&&action!=='draw')return true;
        if(phase===2)return !!lit.size&&!s.still;
        return !hold&&(!phase||action==='draw');
    }
    function draw(c,active){
        if(!active){
            for(const i of [0,2,1])art.ladder(c,i,[.70,.90,.63][i]);return;
        }
        for(let i=0;i<3;i++){
            if(!phase){
                const n=order.indexOf(i);
                if(n<turn)continue;
                if(i===now()){
                    if(!action)art.zone(c,i,.59,.88,ready());
                    art.ladder(c,i,action==='push'?mix(p,.02,ease(t)):p);
                    if(action==='push')art.push(c,i,Math.sin(Math.PI*t));
                }else art.ladder(c,i,.24+(i===0?.07:0),.76);
            }else{
                art.ladder(c,i,.88,phase===1?.53:1);
                if(lit.has(i))art.fire(c,i,clock);
            }
        }
        if(phase===1){
            if(action==='volley')art.arrows(c,t);else art.bow(c,p);
        }
    }
    return {
        tabs:['推梯','断援','焚梯'],title:'黎明，云梯逼近',begin:'登城守御',
        intro:'等梯头进了金带再推。开启从容，梯头会停住。',
        help:[
            '斜梯有三处，依次推中、左、右。看梯头进金带，点那一栏。按键用 1、2、3 对应左、中、右。',
            '梆声一起，按住开弓，白针到金带松手。轻点两次或按两次空格也行。火把队赶到后，横划三处，或逐架点燃。',
            '从容会在金带内停住，连错两次也会自动开启。重试只重做眼下这一步。'
        ],
        start,background:art.background,draw,update,moving,key,release,cancel
    };
}


const armies=[
    {who:'郭靖',seat:'中',element:'土',shade:'黄',flag:'#e4ae41',rim:'#8a501c',text:'#412812'},
    {who:'一灯',seat:'南',element:'火',shade:'红',flag:'#a23621',rim:'#eac283',text:'#fff0c9'},
    {who:'黄蓉',seat:'北',element:'水',shade:'黑',flag:'#162e36',rim:'#c4b78e',text:'#fff3d3'},
    {who:'黄药师',seat:'东',element:'木',shade:'青',flag:'#14624e',rim:'#bbd59f',text:'#fff4d5'},
    {who:'周伯通',seat:'西',element:'金',shade:'白',flag:'#fff7df',rim:'#81694f',text:'#392d23'}
];
// Tuple by commander, not by current post. The second signal starts where
// the first left off. The colours of the flags do not change as troops move.
const orders=[[0,1,2,3,4],[4,0,3,1,2],[2,4,1,0,3]];
function flag(n,k){
    for(const key of ['flag','rim','text'])n.style.setProperty('--'+key,armies[k][key]);
}
function pennant(k){
    const a=armies[k];
    return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M3 35V2" stroke="#dcac6b" stroke-width="2.7"/>'+
        '<path d="M4 4H34L30 17L34 31H4Z" fill="'+a.flag+'" stroke="'+a.rim+'" stroke-width="1.6"/>'+
        '<text x="17" y="23" fill="'+a.text+'" text-anchor="middle" style="font:700 17px KaiTi,serif;text-shadow:none">'+a.element+'</text></svg>';
}
function boardArt(s){
    let posts=[],space=0;
    function background(c){
        const w=s.width,h=s.height,X=w/2,Y=h/2,rand=random(371);
        const unit=Math.min(w,h),edge=clamp(unit*.035,7,24);
        const gapY=clamp(h*.31,0,w*.57),gapX=clamp(w*.311,0,h*.54);
        space=Math.min(gapY,gapX);
        const sw=Math.min(gapX*.81,177),sh=Math.min(gapY*.84,102);
        const fs=Math.floor(clamp(Math.min(sw*.237,sh*.30),14,25));
        const yard=s.stage.querySelector('.yard');
        if(yard){
            yard.style.setProperty('--postW',sw+'px');
            yard.style.setProperty('--postH',sh+'px');
            yard.style.setProperty('--fs',fs+'px');
        }
        posts=[[0,0],[0,1],[0,-1],[1,0],[-1,0]].map(([x,y],k)=>{
            const post=yard?.children[k],u=X+x*gapX,v=Y+y*gapY;
            if(post){post.style.left=u+'px';post.style.top=v+'px'}
            return [u,v];
        });
        rect(c,0,0,w,h,wash(c,0,0,0,h,'#613c26','#372016','#734a30','#42271c'));
        texture(c,s.images.timber,w,h,.52,.52);
        function box(offset,tone,stroke=1){
            c.strokeStyle=tone;c.lineWidth=stroke;c.strokeRect(offset,offset,w-2*offset,h-2*offset);
        }
        box(edge*.26,'#d6b275a6',1.2);box(edge*.35,'#d6b27568',.9);box(edge*.88,'#30190d',5);
        rect(c,edge,edge,w-edge*2,h-edge*2,wash(c,w,0,0,h,'#c6a365','#e6cb8f','#f6e8be','#e3c082','#c8a86d'));
        c.save();c.beginPath();c.rect(edge,edge,w-edge*2,h-edge*2);c.clip();
        texture(c,s.images.sand,w,h,.16,.62);
        for(let i=0;i<1400;i++){
            const a=w*rand(),b=h*rand(),length=rand()*1.65;
            drawStroke(c,a,b,a+length*3,b+length,rand()>.5?'#99652c23':'#fff0cb52',rand()*.82+.3);
        }
        // Four corners of the chart. Dry brush scarp marks, a little unpainted
        // space around each post, and exactly seven stars in each quadrant.
        for(const side of [-1,1])for(const end of [0,1]){
            c.save();c.translate(side<0?w:0,end?h:0);c.scale(side,end?-1:1);
            const cx=w*.334,cy=h*.4;
            for(let layer=0;layer<4;layer++){
                const top=cy*(1-layer*.22),reach=cx*(1-layer*.14);
                const outline=[0,0,reach,0];let dy=0;
                for(let j=0;j<=40;j++){
                    const t=j/40,x=reach*(1-t);
                    dy=dy*.77+rand()-.51;
                    const y=top*(t*.79+.12+.044*Math.sin(j*.59+side)+.092*dy);
                    outline.push(x,y);
                    if(t>.15&&rand()>.39)drawStroke(c,x,y,x-reach*(.03+rand()*.13),y-top*(.07+rand()*.13),'#4b583d59',rand()*1.7+.48);
                }
                path(c,outline,'#495a4224','#33463466',1.1);
            }
            for(let i=0;i<12;i++){
                const x=rand()*cx,y=cy*(1.08-x/cx)*(.9+rand()*.19),len=rand()*edge*1.44;
                drawStroke(c,x,y,x+len,y-len*.13,'#6a573b43',1.3);
            }
            c.restore();
        }
        c.restore();
        box(edge,'#462e1fbe',2);box(edge+3,'#FFF3C364',2.1);
        box(edge*1.42,'#98552d85',1.3);box(edge*1.56,'#80553077',.84);
        const radius=Math.min((w-edge*4)/2,(h-edge*4)*.77,gapX*1.37);
        const rx=radius,ry=Math.min(gapY*1.34,(h-edge*4)/2);
        const point=(angle,f=1)=>[X+rx*f*Math.cos(angle),Y+ry*f*Math.sin(angle)];
        for(const t of [.58,.593,.82,.975,1])ellipse(c,X,Y,rx*t,ry*t,null,'#8a592e81',t===1?1.6:1.16);
        for(let i=0;i<112;i++){
            const angle=i*TAU/112;
            drawStroke(c,...point(angle,i%4?.974:.954),...point(angle,1),'#78441e87',1);
        }
        for(let i=1;i<5;i++){
            const [x,y]=posts[i];drawStroke(c,x,y,X,Y,'#7d512e82',1.3);
        }
        for(let quarter=0;quarter<4;quarter++){
            const index=[1,4,2,3][quarter];let prev=null;
            for(let j=0;j<7;j++){
                const a=(quarter+.238+j*.0875)*TAU/4;
                const [x,y]=point(a,.899+Math.sin(j*1.94+quarter)*.043);
                if(prev)drawStroke(c,...prev,x,y,'#875733',1.4);
                const r=clamp(unit*.007,2.4,6.3);
                ellipse(c,x,y,r,r,armies[index].flag,'#62432a',1.2);
                if(unit>430)ellipse(c,x-r*.19,y-r*.26,r*.34,r*.34,'#fff3c6');
                prev=[x,y];
            }
        }
        for(const x of [edge*.66,w-edge*.66])for(const y of [edge*.66,h-edge*.66]){
            ellipse(c,x,y,edge*.4,edge*.4,'#c59850','#3c200f',1.4);
            ellipse(c,x,y,edge*.26,edge*.26,'#804c25','#f2c679',1.4);
        }
        // Show the pennants before play without spoiling the starting positions.
        if(!yard){
            const r=clamp(space*.219,14,46);
            for(let k=0;k<5;k++){
                const [x,y]=posts[k],a=armies[k];
                ellipse(c,x,y,r*1.21,r*1.21,'#bfa265','#6e4324',1.5);
                ellipse(c,x,y,r,r,'#f4dfaf','#614123',1.6);
                text(c,a.seat,x,y+1,Math.round(r*1.38),'#482d1c');
            }
        }
    }
    function move(c,src,dst,k,t){
        if(s.still||!posts[src]||!posts[dst]||t>=1)return;
        const [x,y]=posts[src],[u,v]=posts[dst];
        const [dx,dy]=[u-x,v-y],len=Math.hypot(dx,dy)||1,bend=space*.24;
        const qx=(x+u)/2-dy/len*bend,qy=(y+v)/2+dx/len*bend;
        c.save();c.globalAlpha=1-t*t;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(qx,qy,u,v);
        c.lineWidth=5;c.strokeStyle='#5435216c';c.stroke();
        c.lineWidth=3;c.strokeStyle=armies[k].flag;c.stroke();
        for(let i=0;i<4;i++){
            const z=clamp(t*1.55-.055*i),a=1-z;
            ellipse(c,a*a*x+2*a*z*qx+z*z*u,a*a*y+2*a*z*qy+z*z*v,4.8-i*.65,4.8-i*.65,armies[k].flag,'#543522',1);
        }
        c.restore();
    }
    return {background,move};
}


function formation(s){
    const {background,move}=boardArt(s),posts=[],roster=[];
    const lines=['各归本位。旗上的字要和方位的五行相同。','木生火，火生土，土生金，金生水，水生木。','木克土，土克水，水克火，火克金，金克木。'];
    const titles=['五军各领八千人','青旗一展，五行相生','长啸起，五行相克'];
    let history=[],flags=[-1,-1,-1,-1,-1],picked=-1,phase=0,wrong=[],over=-1;
    let moves=[],elapsed=1,down=null,ghost,undo,verify;
    const postOf=k=>flags.indexOf(k);
    const suffix=k=>armies[k].seat+armies[k].element;
    const banner=k=>armies[k].who+'的'+armies[k].shade+'旗';
    function sync(){
        for(let i=0;i<5;i++){
            const p=posts[i],flagId=flags[i],a=armies[i],who=armies[flagId]?.who;
            const vacant=flagId<0,selected=!vacant&&picked===flagId;
            p.classList.toggle('filled',!vacant);
            p.classList.toggle('chosen',selected);
            p.classList.toggle('wrong',wrong.includes(i));
            p.classList.toggle('over',i===over);
            p.classList.toggle('flash',!s.still&&elapsed<1&&moves.some(m=>m[1]===i));
            p.setAttribute('aria-pressed',selected);
            p.dataset.army=flagId;
            if(!vacant)flag(p,flagId);
            p.lastElementChild.textContent=who||'待令';
            p.setAttribute('aria-label',suffix(i)+'，'+(who?banner(flagId):'空位'));
            const b=roster[i];
            b.setAttribute('aria-pressed',picked===i);
            b.setAttribute('aria-label',(i+1)+'，'+banner(i)+'属'+a.element+(postOf(i)>=0?'，在'+armies[postOf(i)].seat:'，待命'));
            b.lastElementChild.textContent=postOf(i)<0?'':armies[postOf(i)].seat;
        }
        undo.disabled=!history.length;
        s.invalidate();
    }
    function announce(){
        if(picked>=0){
            const a=armies[picked];
            s.note(a.who+'属'+a.element+'。'+(phase?lines[phase]:'点阵位安旗，已有旗的两处可以互换。'));
        }else if(!phase&&flags.includes(-1))s.note('选旗再点五行相同的阵位，或直接拖过去。');
        else if(orders[phase].every((q,k)=>flags[q]===k))s.note('五面旗都已就位，击鼓传令。','good');
        else s.note(lines[phase]);
    }
    function step(i){
        phase=i;history=[];picked=-1;wrong=[];elapsed=1;moves=[];
        s.chapter(i,titles[i]);
        s.keys.textContent='1 至 5 依次选将。方向键落在四方，空格落中央。Z 撤回，回车验阵。';
        announce();sync();
    }
    function select(k){
        picked=picked===k?-1:k;wrong=[];announce();sync();s.cue();
    }
    function assign(k,to){
        if(k<0||to<0||to>4)return;
        const from=postOf(k),prev=flags[to];
        if(from===to){picked=-1;announce();sync();return}
        history.push({flags:flags.slice(),picked});
        if(history.length>128)history.shift();
        moves=[[from,to,k]];elapsed=0;
        if(from>=0){flags[from]=prev;if(prev>=0)moves.push([to,from,prev])}
        flags[to]=k;
        // If dropping a new banner on an occupied seat, keep the displaced one
        // in hand. An on-board exchange is atomic and undoable in one step.
        picked=from<0?prev:-1;wrong=[];s.cue(2,3);
        sync();announce();
    }
    function tap(i){
        if(picked>=0)assign(picked,i);
        else if(flags[i]>=0)select(flags[i]);
        else s.note('先选一位主将，或把旗拖到这里。','error');
    }
    function back(){
        cancel();
        if(!history.length){picked=-1;wrong=[];announce();sync();return}
        const last=history.pop();flags=last.flags;picked=last.picked;
        elapsed=1;moves=[];wrong=[];sync();s.cue();
        s.note('已回到上一步。'+(picked>=0?banner(picked)+'仍在手中。':lines[phase]));
    }
    function check(){
        if(!s.playing)return;
        cancel();
        picked=-1;elapsed=1;
        wrong=flags.map((k,p)=>orders[phase][k]===p?-1:p).filter(i=>i>=0);
        sync();
        if(wrong.length){
            const missed=orders[phase].findIndex((dest,k)=>flags[dest]!==k),a=armies[missed],b=armies[orders[phase][missed]];
            const lesson=phase?a.element+(phase===1?'生':'克')+b.element+'，':'';
            s.note(lesson+banner(missed)+'应到'+(b.seat==='中'?'中央':b.seat+'方')+'。红边处还得换。','error');
            return;
        }
        if(phase===0){
            s.cue(1,0);
            s.card('order','五方出城',[
                '周伯通带伤从李志常手里接过西路令箭，瑛姑领兵护他。四方各有千人护将，余众各分七队，合应二十八宿。',
                '东路立木桩，西路布剑阵，北路用水龙，南路用火。郭靖领中军背土囊，要压火救女，偏遇高台旁的伏兵杀出。',
                '黄药师展动青旗。按相生之理转阵，木生火，青旗便要转到南方。'
            ],'照令转阵',()=>step(1));
        }else if(phase===1){
            s.cue(1,0);
            s.card('order','鼓声里传来一声长啸',[
                '黄药师先一变阵，以少敌多。又战了好一阵，他改以啸声传令，五路兵马再转。',
                '这回照相克之理。看旗本身的五行，木克土，属木的青旗从南方退到中央。'
            ],'再转一阵',()=>step(2));
        }else s.end('黄旗逼近高台',[
            '几次转阵，守台的将领看得眼花。郭靖带的黄旗军渐渐逼近，台上的金轮法王也暗暗心惊。',
            '中军背上的土囊还在。郭靖领命出城，要紧的是扑灭柴火，把女儿救下来。'
        ]);
    }
    function cancel(){
        const held=down;down=null;
        if(held?.button.hasPointerCapture?.(held.id))held.button.releasePointerCapture(held.id);
        if(ghost)ghost.hidden=true;
        if(over>=0){over=-1;posts.forEach(p=>p.classList.remove('over'))}
    }
    function under(e){
        return posts.findIndex(p=>{
            const r=p.getBoundingClientRect();
            return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom;
        });
    }
    function drag(e){
        if(down?.id!==e.pointerId||!s.playing)return;
        if(!down.dragging&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7)return;
        down.dragging=true;
        if(down.army<0)return;
        const r=s.host.getBoundingClientRect();
        ghost.hidden=false;
        ghost.style.left=clamp(e.clientX-r.left,48,r.width-48)+'px';
        ghost.style.top=clamp(e.clientY-r.top-10,44,r.height-10)+'px';
        const i=under(e);
        if(i!==over){over=i;posts.forEach((p,k)=>p.classList.toggle('over',k===over))}
    }
    function wire(button,post,k){
        const activate=()=>{if(s.playing){if(post)tap(k);else select(k)}};
        s.on(button,'pointerdown',e=>{
            if(!s.playing||down||!e.isPrimary||e.button!==0)return;
            e.preventDefault();s.host.focus({preventScroll:true});
            const army=post?flags[k]:k;
            down={id:e.pointerId,button,x:e.clientX,y:e.clientY,army,dragging:false};
            if(army>=0){flag(ghost,army);ghost.textContent=armies[army].who}
            button.setPointerCapture(e.pointerId);
        });
        s.on(button,'pointermove',drag);
        s.on(button,'pointerup',e=>{
            if(down?.id!==e.pointerId||!s.playing)return;
            drag(e);
            const held=down,to=over;
            cancel();
            if(held.dragging){
                if(held.army>=0&&to>=0)assign(held.army,to);
            }else activate();
        });
        for(const type of ['pointercancel','lostpointercapture'])s.on(button,type,e=>{if(down?.id===e.pointerId)cancel()});
        s.on(button,'click',e=>{if(!e.detail)activate()});
    }
    function start(){
        const yard=make('div','yard',s.stage),group=make('div','roster',s.tray);
        for(let k=0;k<5;k++){
            const b=btn(yard,'post','');posts.push(b);
            make('span','seat',b,suffix(k));make('span','sig',b,'待令');
            wire(b,true,k);
            const n=btn(group,'captain','');roster.push(n);
            n.innerHTML=pennant(k);
            make('span','',n,armies[k].who);make('small','',n);
            wire(n,false,k);
        }
        const bar=make('div','bar',s.tray);
        undo=btn(bar,'undo','回一步');verify=btn(bar,'primary verify','击鼓验阵');
        s.bind(undo,back);s.bind(verify,check);
        ghost=make('div','ghost',s.host);ghost.setAttribute('aria-hidden','true');ghost.hidden=true;
        step(0);s.redraw();
    }
    function key(k){
        if(down)cancel();
        if(k==='z'){back();return}
        if(k==='enter'){check();return}
        if(/^[1-5]$/.test(k)){select(+k-1);return}
        const p={' ':0,arrowdown:1,s:1,arrowup:2,w:2,arrowright:3,d:3,arrowleft:4,a:4}[k];
        if(p!==undefined)tap(p);
    }
    function escape(){
        if(down){cancel();return true}
        if(picked<0)return false;
        picked=-1;announce();sync();return true;
    }
    function update(dt){
        if(elapsed<1){
            elapsed+=dt*s.scale/.59;
            if(elapsed>=1)sync();
        }
    }
    function draw(c){if(elapsed<1)for(const [a,b,k] of moves)move(c,a,b,k,elapsed)}
    return {
        tabs:['点将','相生','相克'],title:'校场发令',begin:'展开阵图',
        intro:'将五面旗安在阵图上。先按五行归位，再听两道转阵令。',
        help:[
            '上北下南，右东左西。点旗再点阵位，或拖旗入阵。选中阵上两旗可交换，回一步能撤销。每一阵排好，都要击鼓。',
            '点将时旗归本位。郭靖属土，一灯属火，黄蓉属水，黄药师属木，周伯通属金。',
            '第二阵按相生，第三阵按相克。都看各旗本身的五行，旗换位置不会变五行。验阵时，红边会标出不对的阵位。'
        ],
        start,background,draw,update,moving:()=>elapsed<1,key,escape,cancel
    };
}

