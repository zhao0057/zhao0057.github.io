// Local maps are a survey of physical streets. Anonymous roof outlines, roads
// and greenery are baked once. Only geographic labels and two position marks
// move with the viewport. No game action is attached to a point on the map.
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const terrain={
    snow:['#e4dfc5','#afbca8'],river:['#d1c78e','#929f66'],
    desert:['#ebcc8c','#c5a46d'],peak:['#d1c099','#a89670'],
    cave:['#b6a280','#8f8162'],city:['#dec994','#bdab78']
};
const face='"STKaiti", "KaiTi", "Kaiti SC", "Songti SC", SimSun, serif';
// Read public districts, never event/personal names, state, order or rewards.
// A fixed survey gives the same landmarks before and after a chapter.
const legend=new Set((
    '御街 西湖 宫苑 江岸 牛家村 市街 城门 校场 汉水 城外 城中 宫城 西郊 王府 六和塔 万安寺 '+
    '庙前 街市 河埠 庄前 山庄 雪谷 悬岩 客店 乡间 府衙 东门外 杏子林 碾坊 马郎桥 南湖 湖心 城西 '+
    '得胜山 官道 山道 东城 河岸 渡头 乱石冈 庄门 前院 水阁 花园 石梁 庄外 大漠 市集 渡口 松林 '+
    '枣香林 马道 集市 镇口 市河 后园 堡门 城东 坝桥 码头 大胜关 天宁寺'
).split(' '));
const trees=new Set(['tree','bamboo','pine','plum','bush','willow','grove']);
const ranges=new Set(['boulder','rock','stone']);
const style=String.raw`
.lc-surface{position:absolute;inset:0;margin:auto;width:min(100%,180vh,1690px);height:min(100%,1020px);
 box-sizing:border-box;background:#143733;color:#f8e8be;border:1px solid #e7bd7b;border-radius:5px;
 font:700 clamp(16px,1.23vw,22px)/1.25 var(--k,KaiTi,serif);padding:8px;display:grid;
 grid-template-rows:minmax(0,1fr) auto;box-shadow:inset 0 0 0 3px #102522,inset 0 0 0 4px #ad874a,0 15px 45px #040902a8;
 overflow:hidden;isolation:isolate;touch-action:none;user-select:none}
.lc-surface *{box-sizing:border-box}
.lc-surface .lc-table{position:relative;min-height:0;overflow:hidden;
 background:radial-gradient(ellipse at 50% 49%,#faefc7 20%,#efdcb0 58%,#d7b886 95%,#c6a372);
 border:1px solid #412e19;box-shadow:inset 0 0 0 3px #d7b67f,inset 0 0 0 4px #947249,inset 0 0 45px #a27a4077}
.lc-table canvas{position:absolute;display:block;inset:0;width:100%;height:100%;touch-action:none;cursor:default}
.lc-surface h2{position:absolute;top:clamp(14px,3vh,32px);left:clamp(14px,2vw,35px);margin:0;
 display:flex;gap:.45em;align-items:center;color:#393523;letter-spacing:.09em;font:700 clamp(24px,2.25vw,40px)/1.15 var(--k,KaiTi,serif);
 pointer-events:none;text-shadow:0 1px 2px #ffedc0;max-width:70%}
.lc-surface h2 i{display:grid;place-items:center;transform:rotate(-4deg);border:1px solid #8d321d;
 background:#983e25;color:#fae4b3;font:inherit;font-size:.78em;letter-spacing:0;border-radius:3px;
 box-shadow:inset 0 0 0 2px #fcdf9a94;flex:none;width:1.43em;height:1.43em;text-shadow:none}
.lc-surface button{display:inline-flex;justify-content:center;align-items:center;cursor:pointer;color:inherit;
 position:relative;font:inherit;padding:0 .83em;background:#102c2b;border:1px solid #9c8357;border-radius:3px;
 line-height:1;min-width:47px;min-height:39px;white-space:nowrap;touch-action:manipulation}
.lc-surface button:focus-visible,.lc-surface button:not(:disabled):hover{border-color:#ffe1a3;background:#28554d;color:#fff7dc}
.lc-surface button:disabled{cursor:default;opacity:.44}
.lc-surface .lc-close{position:absolute;right:clamp(14px,1.6vw,30px);top:clamp(14px,2.5vh,29px);border:1px solid #57361c;
 box-shadow:inset 0 0 0 2px #1d3c34,inset 0 0 0 3px #caa863;min-height:44px;padding:0 1.12em}
.lc-surface .lc-foot{display:flex;align-items:center;gap:clamp(6px,1vw,20px);flex-wrap:wrap;
 padding:9px 10px 3px;min-width:0;background:linear-gradient(180deg,#132e29,#173934)}
.lc-surface .lc-key{display:inline-flex;gap:.32em;align-items:center;white-space:nowrap}
.lc-key canvas{display:inline-block;width:26px;height:26px}
.lc-surface .lc-scale{display:flex;gap:7px;align-items:center;margin-left:auto}
.lc-scale button:nth-child(-n+2){font:500 23px/1 serif;padding:0}
@media(max-height:540px),(max-width:680px){.lc-surface .lc-foot{gap:6px;padding:5px 1px 0}
 .lc-surface .lc-close,.lc-surface button{font-size:15px;min-height:33px;min-width:36px;padding:0 .5em}
 .lc-surface .lc-key{gap:0;font-size:14px}.lc-surface h2{font-size:21px}
 .lc-surface .lc-scale{gap:3px}.lc-scale button:nth-child(-n+2){font-size:19px}}
`;

function pen(c){
    const path=(pts,fill,stroke,w=1)=>{
        c.beginPath();
        for(const p of pts)c.lineTo(p[0],p[1]);
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
    };
    const oval=(x,y,r,h,color,outline=null,lw=1)=>{
        c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);
        c.fillStyle=color;c.fill();
        if(outline){c.strokeStyle=outline;c.lineWidth=lw;c.stroke()}
    };
    c.lineCap='round';c.lineJoin='round';
    return {path,oval};
}
function mark(c,x,y,exit,s=1){
    c.save();c.translate(x,y);c.scale(s,s);
    const {path,oval}=pen(c);
    if(exit){
        path([[0,-11],[11,0],[0,11],[-11,0]],'#a23821','#fff3bf',1.7);
        path([[-4.5,4.2],[-4.5,-1],[4.5,-1],[4.5,4.2]],null,'#ffe6a6',1.85);
        path([[-6,-2.1],[0,-5.7],[6,-2.1]],'#ffdfa1','#ffe6a6',1.1);
        path([[-1.35,4.4],[-1.35,2],[0,1],[1.35,2],[1.35,4.4]],'#ffe6a6');
    }else{
        oval(0,0,10,10,'#fff0c0','#223e3d',1.15);
        oval(0,0,7.8,7.8,'#0d5c69','#102728',.85);
        oval(0,0,3.3,3.3,'#f2fcce');
    }
    c.restore();
}

// Project from the same column/row coordinates as the walking camera.
function atlas(doc,b){
    const side=(b.cols+b.rows)*.5;
    const project=(x,y)=>[(x-y+b.rows-1)*.5+.5,(x+y+1)*.25];
    const pic=doc.createElement('canvas');
    const unit=Math.min(110,2680/side);
    pic.width=Math.ceil(side*unit);pic.height=Math.ceil(side*.5*unit);
    const c=pic.getContext('2d');
    c.scale(unit,unit);
    const {path,oval}=pen(c),town=b.city;
    const area=(x,y,u,v,color,stroke,n)=>
        path([project(x,y),project(u,y),project(u,v),project(x,v)],color,stroke,n);
    const block=(q,fill,line,n)=>area(q.x-.5,q.y-.5,q.u+.5,q.v+.5,fill,line,n);
    const [paper,shadow]=terrain[b.kind]||['#c7bd81','#92a266'];
    const grad=c.createLinearGradient(0,0,0,side*.5);
    [paper,shadow,paper].forEach((col,j)=>grad.addColorStop(j*.5,col));
    const bounds=[-.5,-.5,b.cols-.5,b.rows-.5];
    area(...bounds,grad);c.save();c.clip();
    let seed=b.seed|0;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const street='#f7e6b8';
    function water(q){
        block(q,'#679c8c','#627b63',.13);
        block(q,'#669e9566','#a0b797',.055);
        c.save();c.clip();
        for(let i=0;i<(q.u-q.x+1)*(q.v-q.y+1)*2;i++){
            const [x,y]=project(q.x-.5+(q.u-q.x+1)*rand(),q.y-.5+(q.v-q.y+1)*rand());
            path([[x,y],[x+.23+rand()*.39,y-.008]],null,i%3?'#285e582b':'#f1eac46b',.037);
        }
        c.restore();
    }
    function bridge(q){
        const {x,y,u,v}=q,across=u-x>=v-y;
        block(q,'#ae8153','#5d5137',.079);
        const end=across?u:v;
        for(let i=across?x:y;i<end+.5;i+=.38)
            path(across?[project(i,y-.48),project(i,v+.48)]:[project(x-.48,i),project(u+.48,i)],null,'#eccd8f',.082);
    }
    if(town){
        for(const q of town.patches)block(q,({stone:'#d2b789',slate:'#bcac8a',moss:'#8ba074',grass:'#adb16e',
            trail:'#c1a069',sand:'#dcb374'})[q.t]||paper);
        for(const q of town.road)block(q,'#c9a16a','#92693f69',.11);
        for(const q of town.road)block(q,q.t==='trail'?'#ead09a':street);
        for(const q of town.waters)water(q);
        for(const q of town.bridges)bridge(q);
        for(const wall of town.walls){
            const {x,y,u,v,kind,openings}=wall,h=x!==u;
            const line=(a,n)=>h?project(a,y+n):project(x+n,a);
            const color=kind==='vermillion'?'#96381d':kind==='parapet'?'#3b4840':'#7a6046';
            for(let i=h?x:y;i<=(h?u:v);i++){
                if(openings.some(k=>Math.abs(k-i)<=1))continue;
                path([line(i-.5,0),line(i+.5,0)],null,color,.47);
                path([line(i-.46,-.085),line(i+.4,-.085)],null,'#dbba85',.075);
            }
            for(const i of openings)for(const s of [-1,1]){
                const [a,d]=line(i+s*1.51,0);
                oval(a,d,.36,.26,color,'#ffe2a2',.075);
            }
        }
    }else{
        // All public paving has equal weight. No chosen route or waypoint.
        for(const [col,n] of [['#94774057',1.05],[street,.86]])
            for(const lane of b.walks)path(lane.map(q=>project(q.x,q.y)),null,col,n);
        if(b.channel){
            const a=b.channel.v,turn=b.channel.axis==='y';
            const rect=(x,y,u,v)=>turn?{x:y,y:x,u:v,v:u}:{x,y,u,v};
            water(rect(a,0,a,b.rows-1));
            for(const k of b.crossings)bridge(rect(a-.5,k,a+.5,k+1));
        }
        for(const {a,b:end}of b.pools)water({x:Math.min(a.x,end.x),y:Math.min(a.y,end.y),u:Math.max(a.x,end.x),v:Math.max(a.y,end.y)});
    }
    for(let i=0;i<side*side*7;i++){
        const x=rand()*side,y=rand()*side*.5;
        oval(x,y,rand()*.15+.02,.012+rand()*.023,i%3?'#fcf1ca38':'#73583529');
    }
    function pagoda(q){
        const [x,y]=project(q.x,q.y);
        c.save();c.translate(x,y);
        oval(.15,.12,1.06,.44,'#553b266d');
        const edge='#39281f';
        path([[-.81,-.04],[0,.36],[.82,-.04],[0,-.4]],'#f6daa0',edge,.072);
        for(let i=0;i<4;i++){
            const r=.98-.123*i, base=-i*.42;
            path([[-r*.59,base-.38],[r*.59,base-.38],[r*.59,base-.12],[0,base+.095],[-r*.59,base-.12]],
                '#ad5427',edge,.061);
            path([[0,base-.22],[0,base+.055]],null,'#eab668',.083);
            path([[-r,base-.55],[0,base-.85],[r,base-.55],[r*.63,base-.35],[0,base-.19],[-r*.63,base-.35]],
                '#345343',edge,.065);
            path([[-r,base-.55],[-r*.7,base-.38],[0,base-.22],[r*.7,base-.38],[r,base-.55]],null,'#f2d390',.065);
        }
        path([[0,-2.04],[0,-2.39]],null,edge,.086);
        oval(0,-2.39,.084,.121,'#f0b351',edge,.04);
        c.restore();
    }
    function house(q){
        const {x,y}=q,w=q.flip?1.25:.91,d=q.flip?.91:1.25;
        const a=project(x-w,y-d),t=project(x+w,y-d),r=project(x+w,y+d),l=project(x-w,y+d);
        const roof=q.arch==='imperial'?['#98532c','#cb8142']:
            q.arch==='pavilion'||q.arch==='tower'?['#355349','#5e8970']:
            q.arch==='camp'||q.arch==='adobe'?['#855636','#ce9a5e']:
            q.arch==='shop'?['#5f4934','#a27a4d']:['#42483a','#6c7056'];
        area(x-w+.21,y-d+.21,x+w+.21,y+d+.21,'#63351c6b');
        path([a,t,r,l],roof[0],'#39271c',.067);
        const z=(u,v)=>{const [a,d]=project(u,v);return [a,d-.18]};
        const p=z(q.flip?x-w*.75:x,q.flip?y:y+d*.75),b=z(q.flip?x+w*.75:x,q.flip?y:y-d*.75);
        path(q.flip?[l,p,b,r]:[t,b,p,r],roof[1],'#342a1c',.048);
        path([p,b],null,'#e7c68a',.089);
    }
    const rows=[],labels=[],towers=[];
    for(const q of b.props){
        const [x,y]=project(q.x,q.y);
        if(q.arch==='pagoda')towers.push(q);
        else if(q.house)rows.push(q);
        else if(trees.has(q.kind)){
            const r=(.24+rand()*.26)*(q.scale||1);
            oval(x,y,r,r*.62,'#4459368e');
            oval(x-.03,y-r*.32,r*.82,r*.64,q.kind==='plum'?'#9e6343':'#668054','#355438ba',.034);
            oval(x+r*.2,y-r*.62,r*.51,r*.32,'#abba71');
        }else if(ranges.has(q.kind)){
            const r=q.kind==='boulder'?.64:.33;
            path([[x-r,y],[x-.06,y-r*.69],[x+r,y+.03],[x,y+r*.29]],'#827960','#554e35',.03);
            path([[x-r,y],[x-.06,y-r*.69],[x+.1,y-.1]],'#bbad88');
        }
    }
    const exits=[];
    for(const q of b.spots){
        if(q.role==='exit'){exits.push(project(q.x,q.y));continue}
        if(q.arch==='pagoda')towers.push(q);
        else if(q.house)rows.push(q);
        if(!town&&(q.kind==='shop'||q.kind==='dock'))
            labels.push({p:project(q.x,q.y),text:q.kind==='shop'?'铺面':'渡口'});
    }
    if(town)for(const z of town.zones)if(legend.has(z.name))
        labels.push({p:project(z.x,z.y),text:z.name});
    for(const q of rows)house(q);
    for(const q of towers)pagoda(q);
    c.restore();
    area(...bounds,'#0000','#584728',.16);
    return {pic,side,project,labels,exits,towers:towers.map(t=>project(t.x,t.y))};
}

export function localChart(root,g,signal){
    if(signal?.aborted)return ()=>{};
    const doc=root.ownerDocument,events=new AbortController();
    const on=(target,name,fn,options={})=>target.addEventListener(name,fn,{...options,signal:events.signal});
    const node=(parent,tag,cls,text)=>{
        const el=doc.createElement(tag);
        if(cls)el.className=cls;
        if(text)el.textContent=text;
        parent.append(el);return el;
    };
    const b=g.street||g.world,m=atlas(doc,b);
    const place=g.place.title||g.place.name||'本地';
    const stand=g.world?.room?(g.outside||g.door?.entry||b.start):g.hero;
    const you=m.project(stand.x,stand.y);
    const panel=node(root,'section','lc-surface');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-label',place+'地图');
    node(panel,'style',null,style);
    const table=node(panel,'div','lc-table');
    const paper=node(table,'canvas');
    paper.setAttribute('role','img');paper.setAttribute('aria-label',place+'街巷与出口');
    const c=paper.getContext('2d');
    const heading=node(table,'h2');node(heading,'i',null,'图');heading.append(place);
    const foot=node(panel,'div','lc-foot');
    for(const [exit,label]of [[false,'所在'],[true,'出口']]){
        const item=node(foot,'span','lc-key'),ico=node(item,'canvas');
        ico.width=ico.height=78;ico.setAttribute('aria-hidden','true');
        mark(ico.getContext('2d'),39,39,exit,3);
        item.append(label);
    }
    const bar=node(foot,'div','lc-scale');
    const button=(holder,key,text,title,fn)=>{
        const el=node(holder,'button',key==='close'?'lc-close':null,text);
        el.type='button';el.dataset.chart=key;el.title=title;
        el.setAttribute('aria-label',title);
        on(el,'click',e=>{e.preventDefault();e.stopPropagation();fn()});
        return el;
    };
    let w=0,h=0,unit=1,zoom=1,dx=0,dy=0,frame=0,drag;
    const screen=([x,y])=>[w*.5+dx+(x-m.side*.5)*unit*zoom,h*.5+dy+(y-m.side*.25)*unit*zoom];
    const half=()=>unit*zoom*m.side*.5;
    const full=button(bar,'less','−','缩小',()=>scale(zoom/1.35));
    const near=button(bar,'more','＋','放大',()=>scale(zoom*1.35));
    button(bar,'all','全图','全图',()=>{dx=dy=0;zoom=1;update()});
    button(bar,'me','所在','查看所在',()=>{
        zoom=Math.max(2.2,zoom);
        const [x,y]=screen(you);
        dx+=w*.5-x;dy+=h*.5-y;update();
    });
    const close=button(table,'close','收图','关闭地图',()=>g.dismiss());
    const clampPan=()=>{
        const n=half();
        const x=Math.min(n,w*(zoom-1)*.5),y=Math.min(n*.5,h*(zoom-1)*.5);
        dx=clamp(dx,-x,x);dy=clamp(dy,-y,y);
    };
    function scale(n,x=w*.5,y=h*.5){
        const z=clamp(n,1,4);
        dx=x-w*.5+(dx-x+w*.5)*z/zoom;
        dy=y-h*.5+(dy-y+h*.5)*z/zoom;
        zoom=z;update();
    }
    function update(){
        if(!frame&&!events.signal.aborted)frame=requestAnimationFrame(draw);
    }
    function draw(){
        frame=0;
        const r=paper.getBoundingClientRect();
        if(!r.width||!r.height)return;
        const dpr=clamp(window.devicePixelRatio||1,1,2.5);
        const old=unit;
        w=r.width;h=r.height;
        unit=Math.min(w-54,(h-50)*2)/m.side;
        if(unit<=0)return;
        dx*=unit/old;dy*=unit/old;
        clampPan();
        if(paper.width!==Math.round(w*dpr)||paper.height!==Math.round(h*dpr)){
            paper.width=Math.round(w*dpr);paper.height=Math.round(h*dpr);
        }
        full.disabled=zoom<=1;near.disabled=zoom>=4;
        paper.style.cursor=drag?'grabbing':zoom>1?'grab':'default';
        c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
        const [x,y]=screen([0,0]),s=half()*2;
        c.save();c.imageSmoothingQuality=zoom>1?'medium':'high';
        c.drawImage(m.pic,x,y,s,s*.5);c.restore();
        const hero=screen(you),exits=m.exits.map(screen);
        const occupied=[hero,...exits].map(([x,y])=>[x-18,y-18,x+18,y+18]);
        for(const item of [heading,close]){
            const box=item.getBoundingClientRect();
            occupied.push([box.left-r.left-8,box.top-r.top-8,box.right-r.left+8,box.bottom-r.top+8]);
        }
        for(const tower of m.towers){
            const [a,b]=screen(tower),r=unit*zoom;
            occupied.push([a-r,b-2.57*r,a+r,b+.54*r]);
        }
        const font=clamp(Math.round(w*.0165),16,23);
        const drawn=new Set();
        c.font='bold '+font+'px '+face;c.textAlign='center';c.textBaseline='middle';
        for(const {p,text}of m.labels){
            const [a,b]=screen(p);
            if(drawn.has(text)||a<15||a>w-15||b<20||b>h-20)continue;
            const u=c.measureText(text).width*.5+7,v=font*.68;
            for(const [left,up] of [[0,0],[0,-2.64],[0,2.64],[-1.88,0],[1.88,0],[-1.64,2.48],[1.64,2.48],[-1.64,-2.48],[1.64,-2.48]]){
                const x=a+left*u,y=b+up*v,rect=[x-u,y-v,x+u,y+v];
                if(rect[0]<7||rect[1]<7||rect[2]>w-7||rect[3]>h-7||
                    occupied.some(([l,t,r,d])=>x-u<r&&x+u>l&&y-v<d&&y+v>t))continue;
                c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#fbebbfed';
                c.strokeText(text,x,y);c.fillStyle='#362e21';c.fillText(text,x,y);
                occupied.push(rect);drawn.add(text);break;
            }
        }
        for(const [a,b]of exits)mark(c,a,b,true,1.12);
        const together=exits.some(([a,b])=>Math.hypot(a-hero[0],b-hero[1])<25);
        if(together){
            const [a,b]=hero,d=b>50?-30:30;
            pen(c).path([[a,b],[a,b+d]],null,'#173c39',1.8);
            mark(c,a,b+d,false,1.12);
            pen(c).oval(a,b,3.25,3.25,'#085a73','#fff9c8',1.36);
        }else mark(c,...hero,false,1.12);
    }
    on(paper,'wheel',e=>{
        e.preventDefault();e.stopPropagation();
        const q=paper.getBoundingClientRect();
        scale(zoom*Math.exp(-.0022*clamp(e.deltaY*(e.deltaMode?16:1),-210,210)),e.clientX-q.left,e.clientY-q.top);
    },{passive:false});
    on(paper,'pointerdown',e=>{
        if(e.button!==0||drag||zoom<=1)return;
        e.preventDefault();e.stopPropagation();
        paper.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,x:e.clientX-dx,y:e.clientY-dy};
        update();
    });
    on(paper,'pointermove',e=>{
        if(drag?.id!==e.pointerId)return;
        dx=e.clientX-drag.x;dy=e.clientY-drag.y;update();
    });
    for(const key of ['pointerup','pointercancel','lostpointercapture'])on(paper,key,e=>{
        if(drag?.id===e.pointerId){drag=null;update()}
    });
    const resize=new ResizeObserver(update);
    resize.observe(table);on(window,'resize',update);
    function dispose(){
        if(events.signal.aborted)return;
        events.abort();resize.disconnect();cancelAnimationFrame(frame);
        if(drag&&paper.hasPointerCapture(drag.id))paper.releasePointerCapture(drag.id);
        drag=null;
        signal?.removeEventListener('abort',dispose);
        panel.remove();m.pic.width=paper.width=1;
    }
    signal?.addEventListener('abort',dispose,{once:true});
    draw();
    return dispose;
}


