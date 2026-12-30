// The underlying world is the original 480 by 480 grid. The painter in
// geography/ exports twice this logical 1920 by 960 projection.
const TERRAIN=new URL('../geography/terrain.webp',import.meta.url);
const project=(x,y)=>({u:960+2*(x-y),v:1+x+y});
const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<480&&p.y>=0&&p.y<480;
const keyOf=id=>id==null?null:String(id);
const clean=value=>String(value||'').normalize('NFKC').trim().replace(/\s+/g,'').toLowerCase();
function placeMatches(p,query){
    const words=[p.title,p.region,p.x+','+p.y,...p.aliases];
    return words.some(s=>clean(s).includes(query));
}
const schools=/华山派|衡山派|恒山派|嵩山派|泰山派|少林|武当/;
const mountains=new Set(['s57','s58','s31','s29','s27']);
const towns=new Set(['foshan','cang','jing','hang','jiaxing','yangzhou','capital','hengyang','luoyang','xiang',
    'anxi','chengji','ganting','houji','jinling','jinyang','xian','yijia','zhenjiang','s17','s39']);
const kinds={
    towns:['城镇村落',p=>towns.has(p.key)],
    peaks:['五岳',p=>mountains.has(p.key)],
    schools:['门派寺观',p=>/派$|寺$|教$|观$|分舵$|重阳宫|丐帮|霹雳堂/.test(p.title)],
    inns:['客栈',p=>p.title.endsWith('客栈')],
    hills:['山川关隘',p=>/崖$|峰$|谷$|谷底$|山$|潭$|湖$|渡$|顶$|关$|草原$|海$|林$/.test(p.title)],
    islands:['岛屿',p=>p.title.endsWith('岛')],
    caves:['洞窟',p=>/洞|窟/.test(p.title)]
};
const directions=['东','东南','南','西南','西','西北','北','东北'];
const inDirection=(a,b)=>{
    const x=b.x-a.x,y=b.y-a.y;
    return directions[(Math.round(Math.atan2(x+y,x-y)*4/Math.PI)+8)%8];
};
const paths={
    back:'M10 5 3 12l7 7M3 12h11q7 0 7 7',
    fold:'M2 6 9 3l6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15',
    list:'M7 4h12v16H7q-3 0-3-3V7q0-3 3-3ZM8 4v16M12 9h4m-4 5h4M3 9h3m-3 5h3',
    close:'M5 5 19 19M5 19 19 5',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    zoomIn:'M4 12h16M12 4v16',
    zoomOut:'M4 12h16',
    full:'M9 4H4v5m0 6v5h5m6 0h5v-5m0-6V4h-5M8 12h8',
    here:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM2 12h5m10 0h5M12 2v5m0 10v5M10 12h4M12 10v4',
    flag:'M5 22V4m0 1c5-5 9 4 15-1v10c-6 5-10-4-15 1M3 22h5',
    next:'m9 5 7 7-7 7',
    down:'m6 9 6 6 6-6',
    mark:'M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12ZM9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
    compass:'M4 20 9 9l11-5-5 11Zm5-11 6 6'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[n]+'"/></svg>';
const art=`<svg class="rose" viewBox="0 0 86 86" aria-hidden="true">
<g fill="none" stroke="#594520" stroke-width=".8">
<circle cx="43" cy="43" r="27" fill="#f7e8bdba"/><circle cx="43" cy="43" r="24" stroke-dasharray="1 3.71"/>
<path d="m27 27 16 11 16-11-11 16 11 16-16-11-16 11 11-16Z" fill="#ac874b72"/>
<path d="M43 15 49 37 71 43 49 49 43 71 37 49 15 43 37 37Z" fill="#ebd39c"/>
<path d="M43 15 49 37 43 43 37 37Z" fill="#b03824"/>
<path d="M43 43 49 37 71 43Zm0 0L37 49 15 43Zm0 0L49 49 43 71Z" fill="#24433b"/>
<circle cx="43" cy="43" r="3.15" fill="#e8bf6a"/></g>
<g text-anchor="middle" fill="#362910"><text fill="#8e2114" x="43" y="11">北</text><text x="43" y="85">南</text><text x="6.5" y="47">西</text><text x="79" y="47">东</text></g></svg>`;

const css=`
:host{
 display:block;position:absolute;inset:0;z-index:20;isolation:isolate;container-type:size;
 color:#f5ebcf;background:#102622;overflow:hidden;user-select:none;-webkit-user-select:none;
 font-family:var(--ui,"Microsoft YaHei","PingFang SC",sans-serif);line-height:1.45;
 --at-serif:var(--serif,"STKaiti","KaiTi","Songti SC","SimSun",serif);
 --line:#d2b77749;--gold:#efcd86;--ink:#102622;--soft:#c5d3bc;--sea:#90cdbf;
 --gap:clamp(10px,1.55cqw,22px);--side:clamp(306px,25cqw,410px);
 --unit:clamp(43px,5.65cqh,53px);--top:env(safe-area-inset-top,0px);--bottom:env(safe-area-inset-bottom,0px);
 --start:env(safe-area-inset-left,0px);--end:env(safe-area-inset-right,0px);
}
*{box-sizing:border-box}
[hidden]{display:none!important}
button,input,select{font:inherit;color:inherit;appearance:none;-webkit-appearance:none;border:0;background:transparent;padding:0;min-width:0}
button,select{touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}
button{display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;min-height:42px;border-radius:4px}
button:active{background-color:#c9985354}
button:disabled{opacity:.42;cursor:default}
button:focus-visible,select:focus-visible,input:focus-visible,canvas:focus-visible{outline:2px solid #ffda7a;outline-offset:-3px}
svg{display:block;width:21px;height:21px;stroke:currentColor;stroke-width:1.65;fill:none;stroke-linejoin:round;stroke-linecap:round;flex:none}
@media(hover:hover){button:not(:disabled):hover{color:#fff0bf;background-color:#d9aa5123}}
.app{height:100%;display:flex;flex-direction:column;padding:var(--top) var(--end) var(--bottom) var(--start);font-size:clamp(14px,1.05cqw,18px);background:linear-gradient(116deg,#193932,#0d201e 75%)}
.mast,.tools,.rail,.lead,.filters,.actions,.details,.stamp,.cap,.index,.search,.mapTools,.legend,.badge,.controls{display:flex;align-items:center}
.mast{min-height:clamp(58px,8.45cqh,82px);gap:var(--gap);justify-content:space-between;padding:6px var(--gap);flex:none;border-bottom:1px solid #b09655;
 background:radial-gradient(ellipse at 20% 20%,#52766235,transparent 70%),linear-gradient(106deg,#193832,#0c211e)}
.lead{gap:clamp(10px,1.5cqw,26px);flex:none}
.exit{padding-inline:7px;color:#f3e9cb;font:clamp(16px,1.28cqw,20px)/1.3 var(--at-serif)}
h1,h2,p{margin:0}h1,h2{font-family:var(--at-serif);font-weight:500;color:var(--gold)}
h1{display:flex;align-items:center;gap:.38em;font-size:clamp(23px,2.16cqw,37px);letter-spacing:.1em;line-height:1.2;white-space:nowrap}
h1:before{content:'';height:1em;width:1px;background:var(--line);margin-right:.26em}
.stamp{font-size:12px;color:#ffeaba;line-height:1;letter-spacing:0;writing-mode:vertical-rl;padding:3px 2px;background:#a33722;border:1px solid #fece83a1;text-shadow:0 1px #62170b}
.filters{gap:8px;margin-left:auto}
.filters label{position:relative;color:#f8ebca;background:#081b18a8;border:1px solid var(--line);border-radius:4px;display:flex;align-items:center}
.filters svg{pointer-events:none;position:absolute;right:8px;color:#ddc18a;width:18px;height:18px}
select{padding:0 34px 0 12px;height:42px;width:100%;min-width:6.65em;border-radius:4px;white-space:nowrap;text-overflow:ellipsis}
select option{background:#192f28;color:#faefcf}
.catalog{padding:0 12px;flex:none;background:#23443b;box-shadow:inset 0 0 0 1px #e6c48c66;color:var(--gold)}
.catalog[aria-expanded=true]{color:#183027;background:#eac98b}
.stage{position:relative;flex:1 1 auto;min-height:0;display:flex;overflow:hidden}
.field{position:relative;flex:auto;min-width:0;min-height:0;overflow:hidden;background:#e1cc9f;isolation:isolate}
canvas{position:absolute;display:block;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
canvas:active{cursor:grabbing}
canvas:focus-visible{outline-color:#214636}
.field:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 36px #5f3a1944,inset 0 0 0 6px #67401112;pointer-events:none;border:1px solid #412f1a83}
.rose{position:absolute;top:var(--gap);left:var(--gap);width:clamp(70px,7cqw,106px);height:auto;pointer-events:none;stroke:none;font:600 12px var(--at-serif);filter:drop-shadow(0 1px 1px #ffeac6)}
.rose text{paint-order:stroke;stroke:#f8edc7;stroke-width:2.2px}
.mapTools,.controls{position:absolute;gap:5px;filter:drop-shadow(0 2px 3px #2919073b)}
.mapTools{flex-direction:column;top:50%;transform:translateY(-50%);right:var(--gap)}
.controls{bottom:var(--gap);left:var(--gap);pointer-events:none}
.mapTools button,.controls button{
 border:1px solid #f0d396a6;background:#13342feb;color:#ffebb4;min-width:var(--unit);height:var(--unit);
 padding:0 10px;border-radius:5px;text-shadow:0 1px 1px #071916;pointer-events:auto
}
.mapTools button{padding:0}
.mapTools button:disabled{opacity:.72;color:#b1b9a5;background:#2a4139e0}
@media(hover:hover){.mapTools button:enabled:hover,.controls button:hover{background:#703824}}
.controls .guide{background:#55401ef2}
.legend{gap:15px;position:absolute;bottom:var(--gap);right:var(--gap);height:var(--unit);font-size:clamp(12px,1cqw,16px);color:#41321f;background:#f8ebc9df;border-radius:3px;border:1px solid #62411866;padding:0 12px;pointer-events:none}
.legend span{display:flex;gap:6px;align-items:center;white-space:nowrap}
.dot{width:11px;height:11px;display:inline-block;flex:none;margin:0 3px;background:#b94027;border:1px solid #f8dda0;box-shadow:0 0 0 1px #68250e;transform:rotate(45deg);position:relative}
.dot.seen{border-radius:50%;transform:none;background:#1b5147;box-shadow:0 0 0 1px #16493d}
.dot.seen:after{content:'';position:absolute;inset:2px;border-radius:50%;background:#fff0b0}
.loading{position:absolute;top:48%;left:50%;transform:translate(-50%,-50%);color:#46280f;background:#eee0b9;border:1px solid #9c7641;padding:8px 16px;white-space:nowrap;pointer-events:none}
.side{width:var(--side);flex:none;min-height:0;display:flex;flex-direction:column;background:linear-gradient(145deg,#23483dbd,#132e29 35%,#102320);border-left:1px solid #c1a96c;box-shadow:-4px 0 13px #15271c2a;z-index:2}
.side article{display:flex;flex-direction:column;min-height:0;height:100%}
.cap{justify-content:space-between;flex:none;margin:0 var(--gap);padding:clamp(6px,1.5cqh,16px) 0;gap:8px;border-bottom:1px solid var(--line)}
.cap h2{font-size:clamp(21px,1.85cqw,32px);letter-spacing:.06em;line-height:1.22;overflow-wrap:anywhere}
.cap h2:before{content:'';display:inline-block;width:3px;height:.78em;background:#dc5d3c;margin-right:.48em}
.cap button{width:42px;height:42px;color:#e7d8b6;flex:none}
.cap .count{color:var(--soft);font-size:.9em;margin-left:auto}
.search{margin:12px var(--gap) 5px;padding-left:11px;gap:6px;background:#08181588;border-radius:4px;border:1px solid var(--line);flex:none}
.search svg{width:18px;color:#dfc28e}
input{width:100%;min-height:42px;user-select:text;-webkit-user-select:text;touch-action:auto;color:#faf2d6;font-size:max(16px,1.1cqw)}
input::placeholder{color:#b7c5ac}
.search button{min-width:42px}
.scroll{min-height:0;flex:auto;overflow:auto;overflow-x:hidden;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#ba9e66a8 transparent}
.index{padding:0 var(--gap) 8px;align-items:stretch;flex-direction:column}
.row{border-bottom:1px solid var(--line);border-radius:0;justify-content:flex-start;text-align:left;gap:10px;padding:8px 4px;min-height:58px;flex:none;touch-action:pan-y}
.row .name{flex:auto;min-width:0;white-space:normal}
.row strong{font:500 clamp(17px,1.39cqw,23px)/1.3 var(--at-serif);letter-spacing:.02em}
.row small{display:block;font-size:.82em;color:var(--soft)}
.row .near{color:#bec8ab;font:clamp(12px,1.02cqw,17px) var(--ui,sans-serif)}
.row .primary{color:#ffdb8b}
.row .muted{color:#95ccba}
.row svg{width:15px;opacity:.62}
.empty,.nohits{padding:15px var(--gap);color:var(--soft);line-height:1.75}
.empty button,.nohits{color:#ffdd92}
.nohits{position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);min-width:max-content;background:#112e27f2;border:1px solid #c7a467}
.details{padding:12px var(--gap) 16px;align-items:stretch;display:block}
.rail{justify-content:space-between;gap:7px;flex-wrap:wrap;color:#bdd6bd;font-size:.94em}
.rail em{display:flex;align-items:center;gap:6px;font-style:normal;color:#f7e5c4}
.bearing{margin:10px 0;display:flex;gap:7px;align-items:center;color:var(--gold);font-size:1.05em}
.bearing svg{width:18px}
.note{color:#cee0ce;line-height:1.6;white-space:pre-line}
.neighbors{display:flex;flex-wrap:wrap;gap:5px 7px;align-items:center;margin-top:12px}
.neighbors button{font-size:.94em;line-height:1.24;min-height:36px;padding:5px 9px;border:1px solid #bdab765d;color:#f2db9d}
.neighbors{color:#b0c4b1}
.neighbors button{border-color:#81b3a047;color:#bce1d3}
.neighbors.directions{display:block;margin-top:16px;padding-top:10px;border-top:1px solid var(--line);font-size:.94em;letter-spacing:.06em}
.neighbors.directions button{justify-content:space-between;align-items:center;width:100%;min-height:40px;padding:4px 1px;border:0;border-bottom:1px solid #cad8aa20;border-radius:0;white-space:normal;text-align:left;color:#f9e2af;font-size:1.06em;touch-action:pan-y}
.neighbors.directions small{margin-left:auto;color:#c2d3bd;font-size:.88em;white-space:nowrap}
.neighbors.directions svg{width:14px;opacity:.7}
.side .more{min-height:29px;font-size:13px;border-top:1px solid #beae7940;color:#e3cb8e;letter-spacing:.05em}
.more svg{width:17px;height:17px}
.side .more[hidden]{display:none}
.actions{padding:12px var(--gap) 14px;gap:9px;border-top:1px solid var(--line);flex:none}
.actions button{min-height:47px;border:1px solid #b695606b;background:#2a4c42;flex:1 1 auto;color:#fce6bd;font:500 clamp(16px,1.23cqw,21px)/1.25 var(--at-serif)}
.actions .open{background:#9c3926;color:#ffefce;border-color:#c89a67}
.actions button:active,.actions button:hover{background:#6b4933}
@container (max-width:850px){
 .mast{gap:8px;padding:5px 9px}.lead{gap:5px}.stamp,.exit span{display:none}
 .exit{min-width:42px;padding:0}
 .filters{gap:5px}.filters label select{padding:0 24px 0 8px;min-width:5.6em}.filters svg{right:4px}
 .catalog{padding:0 9px}.side{width:clamp(250px,37cqw,312px)}
 .legend{display:none}
 .cap{padding:3px 0}.details{padding-top:8px}.actions{padding:8px var(--gap)}.actions button{min-height:43px}
 .note{font-size:14px}
 .search{margin-top:8px}.row{min-height:54px}
}
@container (max-width:680px) and (orientation:landscape){
 .mast{padding:3px 6px;min-height:48px;gap:5px}.lead{gap:0}
 .lead h1{font-size:18px;letter-spacing:.02em}.lead h1:before,.catalog span{display:none}
 .catalog{min-width:42px;padding:0 4px}
 .filters{min-width:0}.filters label{min-width:0}.filters select{font-size:13px;max-width:9.6em;height:39px}
 .controls button{min-width:42px;height:42px;padding:0 8px}.controls span{display:none}
 .mapTools{gap:3px}.mapTools button{min-width:42px;height:42px}
 .rose{width:58px}.cap h2{font-size:19px}.actions{gap:6px}.actions button svg{display:none}
}
@container (max-height:440px){
 .mast{min-height:48px;padding-block:3px}.filters select{height:39px}
 .side .cap{padding-block:1px}.side .actions{padding-block:6px}.actions button{min-height:42px}
 .cap h2{font-size:19px}.row{min-height:48px;padding-block:4px}.search{margin-top:6px}
 .mapTools{right:8px;gap:3px}.legend{display:none}.rose{width:56px}
}
@container (max-width:850px) and (orientation:portrait){
 .mast{display:grid;grid-template-columns:1fr auto;gap:4px 8px;padding:5px 10px 8px}
 .lead{gap:3px}.exit{justify-content:start;min-width:32px}.lead h1:before{display:none}
 .stamp{display:block}
 .catalog{padding:0 11px}
 .filters{grid-column:1/-1;grid-row:2;width:100%}.filters label{flex:1 1 0;min-width:0}
 .filters label select{padding:0 21px 0 7px;height:40px;font-size:14px;min-width:0}
 .stage{flex-direction:column}
 .side{width:100%;height:min(49cqh,462px);border:0;border-top:1px solid #d0ac6b}
 .side[data-pane=list]{position:absolute;inset:0;height:auto;background:linear-gradient(145deg,#1e4038,#102522 68%)}
 .side .cap h2{font-size:23px}.side .details{padding:8px 14px 12px}
 .cap,.actions{padding-inline:4px}.rail{font-size:13px}.bearing{margin:7px 0}
 .side .cap,.side .actions{margin-inline:8px}
 .actions button{min-height:45px}.row{min-height:56px}.row strong{font-size:19px}
 .controls button{padding:0 8px}
 .stage:has(.side[data-pane=detail]:not([hidden])) .controls span{display:none}
 .stage:has(.side[data-pane=detail]:not([hidden])) .rose{width:50px}
}
@container (max-width:360px){
 .mast{padding:3px 7px 6px;gap:2px}.lead h1{font-size:21px}.stamp{display:none}
 .filters label select{font-size:13px;padding-left:5px}.filters svg{width:15px}
 .catalog{padding-inline:8px}.mapTools{right:7px;gap:3px}.controls{left:7px;bottom:7px;gap:4px}
 .controls button{padding:0 9px}.controls .guide span{display:none}
 .side{height:50cqh}.rose{width:57px}.side .cap h2{font-size:21px}
}
@container (max-height:545px) and (orientation:portrait){
 .side{height:50cqh}.mapTools,.controls{gap:2px}.mapTools button,.controls button{min-width:38px;height:38px;min-height:38px}
 .stage:has(.side[data-pane=detail]:not([hidden])) .rose{display:none}
}
.field.tall .mapTools{top:var(--gap);transform:none;flex-direction:row}
.field.tall.far .legend{display:flex;justify-content:center;left:50%;right:auto;transform:translateX(-50%);bottom:calc(var(--gap) + var(--unit) + 12px);gap:14px;height:34px}
.field.tall.far .controls{left:50%;transform:translateX(-50%)}
.field.tall.far .controls button{flex:none}
.field.tall.far .controls .guide span{display:block}
`;

function pointElement(tag,cls,txt){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(txt!=null)el.textContent=String(txt);
    return el;
}
function button(action,title,svg,label=title){
    const b=pointElement('button',action);
    b.type='button';b.title=title;b.setAttribute('aria-label',title);
    if(svg)b.innerHTML=icon(svg);
    if(label)b.append(pointElement('span','',label));
    return b;
}
function dot(g,x,y,r,fill,stroke,width=1,diamond=false){
    g.beginPath();
    if(diamond){
        g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
    }else g.arc(x,y,r,0,Math.PI*2);
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function marker(g,p,x,y,size,active){
    const here=p.self,visited=p.seen;
    const color=here?'#1a6470':visited?'#174c40':'#b93c23';
    if(active||p.guided||here){
        dot(g,x,y,size+5,'#fff1aa73','#69401ea8',1.5);
        dot(g,x,y,size+3,null,'#fff0b9',2);
    }
    const r=here?size+2:visited?size:size+1;
    dot(g,x,y,r+1.5,'#543c25b8',null,0,!visited&&!here);
    dot(g,x,y,r,color,'#ffe3a4',1.5,!visited&&!here);
    if(here){
        dot(g,x,y,r*.48,'#fff9df',null);
        g.strokeStyle='#12434b';g.lineWidth=1.7;g.beginPath();
        for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
            g.moveTo(x+dx*(r+2),y+dy*(r+2));g.lineTo(x+dx*(r+7),y+dy*(r+7));
        }
        g.stroke();
    }else if(p.seen)dot(g,x,y,Math.max(1.8,r*.44),'#fff1b4',null);
    if(p.guided){
        g.beginPath();g.moveTo(x,y-3);g.lineTo(x,y-26);g.lineTo(x+17,y-23);
        g.lineTo(x+12,y-18);g.lineTo(x+17,y-13);g.lineTo(x,y-16);
        g.fillStyle='#a6321f';g.fill();g.strokeStyle='#ffe3a4';g.lineWidth=1.8;g.stroke();
    }
}
function overlaps(a,b,space=0){
    return a.x+a.w+space>b.x&&b.x+b.w+space>a.x&&a.y+a.h+space>b.y&&b.y+b.h+space>a.y;
}
function textFlag(g,box,text,fill,color,font){
    const {x:a,y:b,w,h}=box;
    g.beginPath();
    if(g.roundRect)g.roundRect(a+.5,b+.5,w-1,h-1,3);
    else g.rect(a+.5,b+.5,w-1,h-1);
    g.shadowColor='#38241760';g.shadowBlur=3;g.shadowOffsetY=1;
    g.fillStyle=fill;g.fill();g.shadowColor='transparent';
    g.lineWidth=1;g.strokeStyle=fill==='#fff1cd'?'#785937bb':'#dfbc79';g.stroke();
    g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.fillText(text,a+w/2,b+h/2+1,w-9);
}

// Labels make their own hit regions, but never move the underlying anchors.
// At a confluence the index and the "近邻" links also expose hidden names.
function render(state){
    const {g,w,h,z,cx,cy,terrain,ratio,visible,here,selected,hover,controls}=state;
    if(!w||!h)return;
    const ox=w/2-cx*z,oy=h/2-cy*z;
    g.setTransform(ratio,0,0,ratio,0,0);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.fillStyle=state.silk||'#eddfc2';g.fillRect(0,0,w,h);
    if(terrain?.naturalWidth>0){
        const tw=terrain.naturalWidth/1920,th=terrain.naturalHeight/960;
        const l=Math.max(0,-ox/z),t=Math.max(0,-oy/z),r=Math.min(1920,(w-ox)/z),b=Math.min(960,(h-oy)/z);
        if(r>l&&b>t)g.drawImage(terrain,l*tw,t*th,(r-l)*tw,(b-t)*th,ox+l*z,oy+t*z,(r-l)*z,(b-t)*z);
    }else{
        g.save();g.translate(ox,oy);g.scale(z,z);
        g.strokeStyle='#91775161';g.lineWidth=1/z;
        g.beginPath();
        for(let i=0;i<=480;i+=40){
            for(const [a,b] of [[project(0,i),project(480,i)],[project(i,0),project(i,480)]]){
                g.moveTo(a.u,a.v);g.lineTo(b.u,b.v);
            }
        }
        g.stroke();g.restore();
    }
    const all=here?[...visible,here]:visible;
    const places=[];
    for(const p of all){
        const x=Math.round(ox+p.u*z),y=Math.round(oy+p.v*z);
        if(x<-14||y<-14||x>w+14||y>h+14)continue;
        const special=p===selected||p.self||p.guided;
        const rank=p===selected?99:p.self?97:p.guided?95:
            mountains.has(p.key)?74:schools.test(p.title)?70:towns.has(p.key)?60:p.seen?40:p.title.startsWith('山洞')?12:30;
        places.push({p,x,y,special,rank});
    }
    const goal=visible.find(p=>p.guided);
    if(goal&&here){
        g.save();g.beginPath();g.moveTo(ox+here.u*z,oy+here.v*z);g.lineTo(ox+goal.u*z,oy+goal.v*z);
        g.setLineDash([4,6]);g.lineWidth=3.4;g.strokeStyle='#fff1c6c0';g.stroke();
        g.lineWidth=1.65;g.strokeStyle='#92331c';g.stroke();g.restore();
    }
    places.sort((a,b)=>b.rank-a.rank);
    state.hits=places;state.flags=[];
    const small=w<480||h<400;
    const fs=small?14:limit(Math.round(w/66),15,20);
    const busy=[...controls];
    const n=places.length;
    const size=limit(6.4-Math.sqrt(n/4),3.8,6.2);
    // Hover changes colour only. Changing layout underneath a moving mouse
    // would leave its click landing on a different label.
    const anchors=places.map(({p,x,y,special})=>{
        const r=special?13:Math.ceil(size+2);
        return {x:x-r,y:y-r,w:r*2,h:r*2,p,special:special||schools.test(p.title)};
    });
    for(const {p,x,y} of places)if(p.guided)anchors.push({x:x-1,y:y-28,w:19,h:24,p,special:true});
    const labels=[];

    for(const a of places){
        const {p,x,y,special}=a;
        if(x<0||y<0||x>w||y>h)continue;
        const text=p.title;
        const font=(special?'bold ':'')+(fs+(special?1:0))+'px "STKaiti","KaiTi","Songti SC","SimSun",serif';
        g.font=font;
        const tw=Math.min(Math.ceil(g.measureText(text).width)+13,Math.max(100,w*.65));
        const th=fs+(special?12:9),gap=Math.ceil(special?15:size+5);
        const offsets=[[gap,-th/2],[-gap-tw,-th/2],[-tw/2,-gap-th],[-tw/2,gap],[gap,gap],[-gap-tw,-th-gap],[-gap-tw,gap],[gap,-gap-th]];
        if(p.self)offsets.unshift([-tw/2,-th-18]);
        if(p.guided)offsets.unshift([-tw/2,gap]);
        if(special){
            const far=gap+19;
            offsets.push([far,-th/2],[-far-tw,-th/2],[-tw/2,-th-far],[-tw/2,far]);
            if(z<.4)for(const d of [far,far+18,far+36,far+54]){
                offsets.push([5,-th-d],[-tw-5,-th-d],[5,d],[-tw-5,d],[-tw/2,d],[-tw/2,-th-d]);
            }
        }
        // Keep the five mountain schools, Wudang and Shaolin legible at
        // overview scale. Move their nameplates, never the actual entrances.
        if(!special&&schools.test(p.title)&&w>=500){
            for(const d of [gap+12,gap+26,gap+42]){
                offsets.push([d,-th/2],[-d-tw,-th/2],[-tw/2,-d-th],[-tw/2,d],
                    [d,d-6],[-d-tw,-th-d+6],[-d-tw,d-6],[d,-th-d+6]);
            }
        }
        if(special||mountains.has(p.id)&&w>=500){
            // Thread a short leader into any remaining gap in the central
            // mountains. Do not change a place's world-space anchor.
            for(const d of [gap+13,gap+26,gap+41,gap+58]){
                for(const k of [0,.35,.75,1.12,1.65]){
                    const dy=d*k;
                    offsets.push([-d-tw,-th*.5+dy],[d,-th*.5-dy],[-tw*.5-dy,d],[-tw*.5+dy,-d-th],
                        [d,-th*.5+dy],[-d-tw,-th*.5-dy],[-tw*.5+dy,d],[-tw*.5-dy,-d-th]);
                }
            }
        }
        let penalty=Infinity,box=null;
        for(const [dx,dy] of offsets){
            const test={x:Math.round(x+dx),y:Math.round(y+dy),w:tw,h:th,p};
            if(test.x<4||test.x+tw>w-4||test.y<4||test.y+th>h-4)continue;
            if(busy.some(r=>overlaps(test,r,3)))continue;
            let cost=0;
            for(const r of anchors)if(overlaps(test,r,1)){
                cost+=r.special?1000:1;
                if(!special||cost>=penalty)break;
            }
            if(!cost){box=test;break}
            if(special&&cost<penalty&&cost<1000){box=test;penalty=cost}
        }
        if(!box)continue;
        busy.push(box);state.flags.push(box);
        const focus=p===selected||p===hover;
        const color=focus||p.guided?'#902f20':p.self?'#12454c':p.seen?'#213d32':'#fff1cd';
        const tx=limit(x,box.x+3,box.x+box.w-3),ty=limit(y,box.y+2,box.y+box.h-2);
        g.strokeStyle='#6a4929';g.lineWidth=1.5;
        g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();
        labels.push([box,text,color,color==='#fff1cd'?'#302e21':'#fff0bb',font]);
    }
    for(let i=places.length-1;i>=0;i--){
        const {p,x,y,special}=places[i];
        marker(g,p,x,y,special?7:size,p===selected||p===hover);
    }
    for(const label of labels)textFlag(g,...label);
    if(state.cross){
        g.strokeStyle='#102620';g.lineWidth=1.5;
        dot(g,w/2,h/2,8,null,'#fff9db',4);
        dot(g,w/2,h/2,8,null,'#173b37',1.6);
    }
}

function hitAt(state,x,y,radius=17){
    let best=null,dist=radius;
    for(const t of state.hits){
        if(t.p.self)continue;
        const d=Math.hypot(t.x-x,t.y-y);
        if(d<dist){dist=d;best=t.p}
    }
    for(const r of state.flags){
        if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h&&!r.p.self)return r.p;
    }
    return best;
}

function toolbar(){
    return `<div class="app" role="dialog" aria-modal="true" aria-labelledby="heading">
<header class="mast">
 <div class="lead"><button class="exit" title="返回江湖（Esc）" aria-label="返回江湖">`+icon('back')+`<span>返回</span></button>
 <h1 id="heading">江湖舆图<small class="stamp">行旅</small></h1></div>
 <div class="filters">
  <label><select aria-label="地点类别" class="type"><option value="">全部地点</option></select>`+icon('down')+`</label>
  <label><select aria-label="到访状态" class="visited"><option value="">全部足迹</option><option value="seen">已至</option><option value="unseen">未至</option></select>`+icon('down')+`</label>
 </div>
 <button class="catalog" aria-label="地名录" aria-controls="indexPane" title="地名录（/）">`+icon('list')+`<span>地名录</span></button>
</header>
<div class="stage">
 <div class="field">
  <canvas aria-label="江湖舆图。可拖动或用方向键查看，滚轮或双指缩放，按斜线查地名，回车选中中心地点。" tabindex="0"></canvas>
  `+art+`
  <div class="mapTools"></div><div class="controls"></div>
  <div class="legend" aria-hidden="true"><span><i class="dot seen"></i>已至</span><span><i class="dot"></i>未至</span></div>
  <span role="status" class="loading">正在展开舆图…</span>
  <button class="nohits" hidden>无匹配地点　清除筛选</button>
 </div>
 <aside class="side" hidden>
  <article id="indexPane">
   <div class="cap"><h2>地名录</h2><span class="count" role="status"></span><button class="dismiss" aria-label="收起地名录">`+icon('close')+`</button></div>
   <label class="search">`+icon('search')+`<input type="search" aria-label="查找地名" placeholder="地名、别称或坐标" autocomplete="off" spellcheck="false"><button class="erase" hidden aria-label="清空搜索">`+icon('close')+`</button></label>
   <div class="index scroll"></div>
  </article>
  <article class="record" hidden>
   <div class="cap"><h2 tabindex="-1"></h2><button class="dismiss" aria-label="收起详情">`+icon('close')+`</button></div>
   <div class="details scroll"></div>
   <button class="more" hidden>下页详情</button>
   <div class="actions"></div>
  </article>
 </aside>
</div></div>`;
}

export async function openAtlas(root,{points=[],here,seen=[],guide=null,preferred=null,onWorld=false,signal}={}){
    const back={status:'back',id:null};
    if(signal?.aborted)return back;
    const host=document.createElement('section');
    host.className='jy-atlas';
    const dom=host.attachShadow({mode:'open'});
    const style=pointElement('style','',css);
    dom.innerHTML=toolbar();
    dom.prepend(style);
    const $=s=>dom.querySelector(s);
    const field=$('.field'),canvas=$('canvas'),side=$('.side'),catalog=$('.catalog'),search=$('input'),list=$('.index');
    const type=$('.type'),visited=$('select.visited');
    const detail=$('.details'),more=$('.more');
    more.insertAdjacentHTML('beforeend',icon('down'));
    const home=valid(here)?{...project(here.x,here.y),self:true,title:'我在此',x:here.x,y:here.y}:null;
    const ledger=new Set(Array.from(seen||[],keyOf));
    const records=points.filter(valid).map(p=>{
        const key=keyOf(p.id);
        const dist=home?Math.round(Math.hypot(p.x-home.x,p.y-home.y)):null;
        // Keep the atlas independent of the story catalogue. Only place names,
        // their geographical aliases, regions and coordinates are searchable.
        const region=p.region==='原有地点'?'':String(p.region||'');
        const aliases=Array.isArray(p.aliases)?p.aliases.filter(n=>typeof n==='string'):[];
        return {id:p.id,key,x:p.x,y:p.y,...project(p.x,p.y),region,aliases,dist,seen:ledger.has(key),
            title:String(p.title||p.id),guided:key===keyOf(guide)};
    });
    const marked=records.find(p=>p.guided);
    const focusPoint=records.find(p=>p.key===keyOf(preferred));
    const ordered=records.slice().sort((a,b)=>Number(b.guided)-Number(a.guided)||
        a.dist-b.dist||a.title.localeCompare(b.title,'zh'));
    for(const [key,[label,match]] of Object.entries(kinds)){
        if(records.some(match))type.append(new Option(label,key));
    }
    const state={g:canvas.getContext('2d'),here:home,visible:records,selected:null,hover:null,hits:[],flags:[],
        w:0,h:0,cx:960,cy:480,z:0,ratio:1,controls:[]};
    const events=new AbortController();
    const on=(el,name,fn,options={})=>el.addEventListener(name,fn,{...options,signal:events.signal});
    const prior=document.activeElement;
    let finish,frame=0,closed=false,initial=true,listPos=0;
    const result=new Promise(resolve=>{finish=resolve});
    const mapTools=$('.mapTools'),controls=$('.controls'),loading=$('.loading');
    const zoomIn=button('zoomIn','放大舆图（+）','zoomIn',''),zoomOut=button('zoomOut','缩小舆图（−）','zoomOut','');
    const full=button('full','全览（0）','full','');
    const homeBtn=button('home','当前位置（Home）','here','定位');
    const guideBtn=button('guide','查看已标记地点','flag','标记');
    mapTools.append(zoomIn,zoomOut,full);controls.append(homeBtn,guideBtn);
    homeBtn.hidden=!home;guideBtn.hidden=!marked;
    const pointers=new Map();
    function complete(status='back',id=null){
        if(closed)return;
        closed=true;
        cancelAnimationFrame(frame);events.abort();observer.disconnect();detached.disconnect();
        pointers.clear();host.remove();canvas.width=canvas.height=1;
        if(prior?.isConnected)prior.focus({preventScroll:true});
        finish({status,id});
    }
    function reserveControls(){
        const rect=field.getBoundingClientRect();
        state.controls=[mapTools,controls,$('.rose'),$('.legend')].map(e=>e.getBoundingClientRect())
            .filter(r=>r.width&&r.height)
            .map(r=>({x:r.left-rect.left-1,y:r.top-rect.top-1,w:r.width+2,h:r.height+2}));
    }
    const paint=()=>{
        if(closed||frame)return;
        frame=requestAnimationFrame(()=>{
            frame=0;
            if(closed)return;
            const far=state.z<.35&&state.h-960*state.z>200;
            if(field.classList.contains('far')!==far){
                field.classList.toggle('far',far);reserveControls();
            }
            zoomIn.disabled=state.z>=state.max-.001;zoomOut.disabled=state.z<=state.min+.001;
            render(state);
        });
    };
    function center(u,v){
        const x=limit((v-1)/2+(u-960)/4,0,479),y=limit((v-1)/2-(u-960)/4,0,479);
        const c=project(x,y);
        state.cx=c.u;state.cy=c.v;paint();
    }
    function zoom(next,x=state.w/2,y=state.h/2){
        if(!state.z)return;
        const prev=state.z;
        state.z=limit(next,state.min,state.max);
        center(state.cx+(x-state.w/2)*(1/prev-1/state.z),state.cy+(y-state.h/2)*(1/prev-1/state.z));
    }
    function fit(group,cap=Infinity){
        const {w,h}=state;
        const us=group.map(p=>p.u),vs=group.map(p=>p.v);
        if(!us.length){state.z=state.min;center(960,480);return;}
        const left=Math.min(...us),right=Math.max(...us),top=Math.min(...vs),bottom=Math.max(...vs);
        state.z=limit(Math.min((w-84)/Math.max(right-left,40),(h-84)/Math.max(bottom-top,40),cap),state.min,state.max);
        center((left+right)/2,(top+bottom)/2);
    }
    function locate(p,near=.86){
        state.z=limit(Math.max(state.z,near),state.min,state.max);
        center(p.u,p.v);
    }
    function resize(){
        if(closed)return;
        if(!host.isConnected){complete();return}
        const rect=field.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        if(side.dataset.pane==='detail')refreshMore();
        const w=Math.round(rect.width),h=Math.round(rect.height);
        const changed=w!==state.w||h!==state.h;
        if(changed)pointers.clear();
        const dpr=limit(window.devicePixelRatio||1,1,2.4);
        if(changed||state.ratio!==dpr){
            state.ratio=dpr;state.w=w;state.h=h;
            canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        }
        state.min=Math.min(w/1920,h/960);
        state.max=Math.max(6,state.min*9);
        field.classList.toggle('tall',h>w*1.14&&h>350);
        reserveControls();
        if(initial){
            initial=false;
            const focus=focusPoint||marked;
            if(focusPoint)locate(focusPoint,.94);
            else if(w>=680)fit([...state.visible,...(home?[home]:[])]);
            else if(home&&focus)fit([home,focus],Math.max(.7,w/550));
            else if(home||focus)locate(home||focus,.8);
            else fit(state.visible);
        }else{
            state.z=limit(state.z,state.min,state.max);paint();
        }
    }
    const observer=new ResizeObserver(resize);
    const detached=new MutationObserver(()=>{if(!host.isConnected)complete()});
    function pane(kind){
        if(!side.hidden&&side.dataset.pane==='list'&&kind!=='list')listPos=list.scrollTop;
        side.hidden=!kind;side.dataset.pane=kind||'';
        $('#indexPane').hidden=kind!=='list';$('.record').hidden=kind!=='detail';
        catalog.setAttribute('aria-expanded',String(kind==='list'));
        if(kind==='list')list.scrollTop=listPos;
        if(kind!=='detail')state.selected=null;
        state.hover=null;state.cross=false;
        canvas.style.cursor=canvas.title='';
        resize();
    }
    function listRows(){
        const matching=new Set(state.visible);
        const rows=document.createDocumentFragment();
        for(const p of ordered){
            if(!matching.has(p))continue;
            const row=pointElement('button','row');
            row.type='button';row.dataset.point=p.key;
            const name=pointElement('span','name'),short=pointElement('span',p.guided?'near primary':p.seen?'near muted':'near',
                p.guided?'已标记':p.seen?'已至':'未至');
            const needle=clean(search.value);
            const match=needle&&!clean(p.title).includes(needle)&&p.aliases.find(z=>clean(z).includes(needle));
            const summary=[match||p.region,p.x+'，'+p.y].filter(Boolean).join('　');
            name.append(pointElement('strong','',p.title),pointElement('small','',summary));
            row.append(pointElement('i',p.seen?'dot seen':'dot'),name,short);
            row.insertAdjacentHTML('beforeend',icon('next'));
            rows.append(row);
        }
        if(!matching.size){
            const empty=pointElement('div','empty','此处没有符合条件的地点。');
            empty.append(document.createElement('br'),button('clear','清除筛选'));
            rows.append(empty);
        }
        list.replaceChildren(rows);
        $('.count').textContent=matching.size+' / '+records.length;
        $('.nohits').hidden=matching.size>0;
    }
    function selectPoints(){
        const query=clean(search.value);
        $('.erase').hidden=!query;
        state.visible=records.filter(p=>
            (!type.value||kinds[type.value][1](p))&&
            (!visited.value||p.seen===(visited.value==='seen'))&&
            (!query||placeMatches(p,query))
        );
        state.hover=null;listPos=0;list.scrollTop=0;listRows();
    }
    function resetFilter(){
        search.value=type.value=visited.value='';
        selectPoints();
    }
    function apply(fromSearch=false){
        if(!fromSearch)search.value='';
        selectPoints();
        if(!fromSearch)pane(host.clientWidth>=930?'list':'');
        fit(state.visible,1.55);
    }
    function clearSearch(){
        if(search.value){search.value='';selectPoints()}
    }
    function backToMap(){
        clearSearch();
        pane('');canvas.focus({preventScroll:true});
    }
    function showList(){pane('list')}
    function refreshMore(){
        const overflow=detail.scrollHeight-detail.clientHeight;
        const available=more.hidden?0:more.offsetHeight;
        more.hidden=overflow<=available+2;
        if(!more.hidden){
            const up=detail.scrollTop>=detail.scrollHeight-detail.clientHeight-2;
            more.firstChild.textContent=up?'回到上方':'下页详情';
            more.lastElementChild.style.transform=up?'rotate(180deg)':'';
        }
    }
    on(detail,'scroll',refreshMore,{passive:true});
    on(more,'click',()=>{
        if(detail.scrollTop>=detail.scrollHeight-detail.clientHeight-2)detail.scrollTop=0;
        else detail.scrollTop+=Math.max(20,detail.clientHeight-22);
    });
    function viewDetail(p){
        if(!p)return;
        if(!state.visible.includes(p))resetFilter();
        clearSearch();
        const actions=$('.actions');
        detail.replaceChildren();actions.replaceChildren();
        $('.record h2').textContent=p.title;
        const rail=pointElement('div','rail'),typeLabel=pointElement('em');
        typeLabel.append(pointElement('i',p.seen?'dot seen':'dot'),document.createTextNode(p.seen?'已至':'未至'));
        rail.append(typeLabel,pointElement('span','',[p.region,p.guided?'已标记':''].filter(Boolean).join(' · ')));
        const loc=pointElement('div','bearing');
        loc.innerHTML=icon('compass');
        loc.append(document.createTextNode(p.x+'，'+p.y+(home?(p.dist?'　'+inDirection(home,p)+' · 直线约 '+p.dist+' 格':'　就在此处'):'')));
        detail.append(rail,loc);
        const names=p.aliases.filter(a=>a!=='五岳');
        if(names.length)detail.append(pointElement('p','note','又名　'+names.join('  ·  ')));
        // Nearby landmarks are derived solely from the plotted coordinates.
        const neighbors=state.visible.filter(q=>q!==p)
            .map(q=>[q,Math.hypot(q.x-p.x,q.y-p.y)])
            .sort((a,b)=>a[1]-b[1]).slice(0,3);
        if(neighbors.length){
            const choices=pointElement('div','neighbors directions','附近地标');
            for(const [q,d] of neighbors){
                const b=button('neighbor','查看'+q.title,'',q.title);
                const bearing=d?inDirection(p,q)+' · 直线 '+Math.round(d)+' 格':'同一地点';
                b.append(pointElement('small','',bearing));
                b.insertAdjacentHTML('beforeend',icon('next'));
                b.dataset.near=q.key;choices.append(b);
            }
            detail.append(choices);
        }
        actions.append(button('mark',p.guided?'取消标记':'标记此地','flag'));
        if(onWorld)actions.append(button('open','走到这里','compass'));
        state.selected=p;
        pane('detail');
        detail.scrollTop=0;
        refreshMore();
        locate(p);
        $('.record h2').focus({preventScroll:true});
    }

    on(catalog,'click',()=>side.dataset.pane==='list'?backToMap():showList());
    on($('.exit'),'click',()=>complete());
    for(const b of dom.querySelectorAll('.dismiss'))on(b,'click',backToMap);
    for(const sel of [type,visited])on(sel,'change',()=>apply());
    on(search,'input',()=>apply(true));
    on($('.erase'),'click',()=>{search.value='';apply(true);search.focus({preventScroll:true});});
    on($('.nohits'),'click',()=>{resetFilter();apply()});
    on(list,'click',e=>{
        const line=e.target.closest('[data-point]');
        if(line)viewDetail(records.find(p=>p.key===line.dataset.point));
        if(e.target.closest('.clear')){resetFilter();apply(true)}
    });
    on($('.record'),'click',e=>{
        const b=e.target.closest('button');
        if(!b||!state.selected)return;
        if(b.dataset.near)viewDetail(records.find(p=>p.key===b.dataset.near));
        else if(onWorld&&b.classList.contains('open'))complete('open',state.selected.id);
        else if(b.classList.contains('mark'))complete('guide',state.selected.guided?null:state.selected.id);
    });
    on(homeBtn,'click',()=>{if(home){backToMap();locate(home,1.05)}});
    on(guideBtn,'click',()=>viewDetail(marked));
    on(zoomIn,'click',()=>zoom(state.z*1.5));
    on(zoomOut,'click',()=>zoom(state.z/1.5));
    function overview(){
        state.hover=null;state.cross=false;
        if(side.dataset.pane==='detail')backToMap();
        fit(state.visible.length===records.length&&home?[...state.visible,home]:state.visible,1.7);
    }
    on(full,'click',overview);

    // Some touch browsers retarget click after pointerup has opened the
    // bottom sheet. Ignore only this canvas press (and dragged list rows);
    // the next real press, keyboard click or assistive activation is intact.
    let press=null;
    on(dom,'pointerdown',e=>{
        const b=e.target.closest('button');
        press={b,map:e.target===canvas,x:e.clientX,y:e.clientY,id:e.pointerId};
    },{capture:true});
    on(dom,'pointermove',e=>{
        if(press?.id===e.pointerId&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>9)press.moved=true;
    },{capture:true});
    on(dom,'click',e=>{
        if(e.detail&&(press?.map||(press?.moved&&press.b&&press.b===e.target.closest('button')))){
            e.preventDefault();e.stopPropagation();
        }
        press=null;
    },{capture:true});
    const xy=e=>{
        const rect=canvas.getBoundingClientRect();
        return {x:e.clientX-rect.left,y:e.clientY-rect.top};
    };
    function measure(){
        const [a,b]=pointers.values();
        if(!b)return a;
        return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(7,Math.hypot(a.x-b.x,a.y-b.y))};
    }
    on(canvas,'pointerdown',e=>{
        if(e.button!==0||!state.z||pointers.has(e.pointerId))return;
        canvas.focus({preventScroll:true});
        e.preventDefault();canvas.setPointerCapture(e.pointerId);
        const {x,y}=xy(e),radius=e.pointerType==='touch'?19:13;
        pointers.set(e.pointerId,{x,y,sx:x,sy:y,hit:hitAt(state,x,y,radius),radius});
        if(pointers.size>1)for(const p of pointers.values())p.moved=true;
        state.hover=null;state.cross=false;paint();
    });
    on(canvas,'pointermove',e=>{
        const {x,y}=xy(e),p=pointers.get(e.pointerId);
        if(!p){
            if(pointers.size||e.pointerType==='touch')return;
            const next=hitAt(state,x,y,11);
            if(next!==state.hover){
                state.hover=next;
                canvas.style.cursor=next?'pointer':'';
                canvas.title=next?.title||'';
                paint();
            }
            return;
        }
        const before=measure(),ox=before.x,oy=before.y;
        if(Math.hypot(x-p.sx,y-p.sy)>6)p.moved=true;
        if(!p.moved)return;
        e.preventDefault();p.x=x;p.y=y;
        const next=measure(),z0=state.z;
        if(before.d&&next.d)state.z=limit(z0*next.d/before.d,state.min,state.max);
        center(state.cx+(ox-state.w/2)/z0-(next.x-state.w/2)/state.z,
               state.cy+(oy-state.h/2)/z0-(next.y-state.h/2)/state.z);
    });
    on(canvas,'pointerup',e=>{
        const p=pointers.get(e.pointerId);
        pointers.delete(e.pointerId);
        if(!p||p.moved||pointers.size)return;
        const {x,y}=xy(e);
        if(Math.hypot(x-p.sx,y-p.sy)>7)return;
        if(p.hit&&p.hit===hitAt(state,x,y,p.radius))viewDetail(p.hit);
        else if(!p.hit&&side.dataset.pane==='detail')backToMap();
    });
    for(const ev of ['pointercancel','lostpointercapture'])on(canvas,ev,e=>pointers.delete(e.pointerId));
    on(canvas,'pointerleave',()=>{state.hover=null;canvas.style.cursor=canvas.title='';paint()});
    on(canvas,'wheel',e=>{
        e.preventDefault();e.stopPropagation();
        const {x,y}=xy(e);
        zoom(state.z*Math.exp(limit(-e.deltaY*(e.deltaMode===1?.045:.0024),-.7,.7)),x,y);
    },{passive:false});
    on(window,'blur',()=>{pointers.clear();press=null});
    on(window,'keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
        const current=dom.activeElement,k=e.key;
        if(k==='Escape'){
            e.preventDefault();e.stopPropagation();
            if(e.repeat)return;
            if(current===search&&search.value){search.value='';apply(true);}
            else if(!side.hidden&&side.dataset.pane==='detail')backToMap();
            else if(side.dataset.pane==='list'&&host.clientWidth<930)backToMap();
            else complete();
            return;
        }
        if(k==='Tab'){
            const stack=[...dom.querySelectorAll('button:enabled,canvas,select,input')].filter(b=>b.offsetWidth&&b.offsetHeight);
            if(stack.length){
                e.preventDefault();e.stopPropagation();
                // Detail headings receive focus after a deliberate selection.
                // Keep Enter harmless there. Tab reaches marking, then travel.
                if(current===$('.record h2')){
                    (e.shiftKey?$('.record .dismiss'):$('.actions .mark')).focus({preventScroll:true});
                    return;
                }
                const i=stack.indexOf(current);
                const to=e.shiftKey?(i<=0?stack.length-1:i-1):(i+1)%stack.length;
                stack[to].focus();
            }
            return;
        }
        if(current?.matches('input,select')){
            e.stopPropagation();
            if(k==='Enter'&&current===search&&state.visible.length===1){e.preventDefault();viewDetail(state.visible[0]);}
            return;
        }
        const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
        if(Object.hasOwn(arrows,k)){
            canvas.focus({preventScroll:true});state.cross=true;state.hover=null;
            const [dx,dy]=arrows[k],pace=(e.shiftKey?110:42)/state.z;
            center(state.cx+dx*pace,state.cy+dy*pace);
        }else if(k==='/'||k==='?'){showList();search.focus({preventScroll:true})}
        else if(k==='Home'&&home){backToMap();locate(home,1.05)}
        else if(k==='+'||k==='=')zoom(state.z*1.5);
        else if(k==='-')zoom(state.z/1.5);
        else if(k==='0')overview();
        else if(k==='Enter'&&current===canvas){
            const p=hitAt(state,state.w/2,state.h/2,32);
            if(p)viewDetail(p);else showList();
        }else return;
        e.preventDefault();e.stopPropagation();
    },{capture:true});
    on(window,'resize',resize);
    if(signal)on(signal,'abort',()=>complete(),{once:true});
    root.append(host);
    detached.observe(root,{childList:true});
    observer.observe(field);
    try{
        selectPoints();
        pane(host.clientWidth>=930?'list':'');
        canvas.focus({preventScroll:true});
        const terrain=new Image();
        on(terrain,'load',()=>{
            state.terrain=terrain;loading.hidden=true;
            // Repeat a mirrored swatch of the unpainted silk beyond the map.
            const swatch=document.createElement('canvas');
            swatch.width=swatch.height=192;
            const g=swatch.getContext('2d');
            for(const sx of [-1,1])for(const sy of [-1,1]){
                g.setTransform(sx,0,0,sy,96,96);
                g.drawImage(terrain,228,96,170,170,0,0,96,96);
            }
            state.silk=state.g.createPattern(swatch,'repeat');
            paint();
        },{once:true});
        on(terrain,'error',()=>{
            loading.textContent='地貌图未载入，仍可查找地点';
            loading.style.top='13%';
            const hide=setTimeout(()=>loading.hidden=true,2600);
            events.signal.addEventListener('abort',()=>clearTimeout(hide),{once:true});
        },{once:true});
        terrain.src=TERRAIN.href;
        return await result;
    }finally{complete()}
}

