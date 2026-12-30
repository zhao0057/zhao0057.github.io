// The classic title (and its original hit boxes) is drawn by the game.
// This sibling occupies unused space and never participates in that layout.
const sheet=String.raw`
#mode-entry{
 position:fixed;z-index:3;container-type:size;box-sizing:border-box;
 color:#f8e9bf;font-family:var(--serif);line-height:1;
 filter:drop-shadow(0 3px 5px #05130fa8);
 --edge:#c99b5d;--lit:#ffe1a1;--dim:#ceb984
}
body:not([data-front="1"]) #mode-entry,body.preparing #mode-entry{display:none}
#mode-entry .fold{
 display:flex;align-items:center;justify-content:space-evenly;
 position:relative;width:100%;height:100%;box-sizing:border-box;
 background:linear-gradient(102deg,#234a40f7,#12312df7 46%,#0b221ff2);
 border-block:1px solid #ceae72ab;border-inline:1px solid #c7a16380;
 box-shadow:inset 0 0 0 2px #11231fc4,inset 0 0 0 3px #a4956045;
 border-radius:3px;white-space:nowrap;text-shadow:0 1px 2px #081713
}
#mode-entry .fold:before,#mode-entry .fold:after{
 content:"";position:absolute;pointer-events:none;width:9px;height:9px;
 border:solid var(--edge);border-width:1px 0 0 1px;top:3px;left:3px
}
#mode-entry .fold:after{inset:auto 3px 3px auto;transform:rotate(180deg)}
#mode-entry button{touch-action:none;outline-offset:3px;-webkit-tap-highlight-color:transparent}
#mode-entry button:focus-visible{outline:2px solid var(--lit)}
#mode-entry .codex{width:15.1cqw;height:88cqh;flex:none;filter:drop-shadow(0 2px 1px #07171680)}
#mode-entry strong{
 font:500 clamp(18px,7.5cqw,40px)/1.15 var(--serif);
 letter-spacing:.1em;color:var(--lit)
}
#mode-entry .chapter{font:400 clamp(13px,4.8cqw,25px)/1.23 var(--serif);letter-spacing:.035em}
#mode-entry .arrow{color:var(--lit);width:5cqw;height:40cqh;flex:none;transition:transform .18s ease}
#mode-entry .line{height:41cqh;width:1px;background:linear-gradient(transparent,#d6b477b3 26% 74%,transparent)}
#mode-entry .inside{justify-content:space-between;padding:0 1.8cqw 0 3.6cqw;background:linear-gradient(105deg,#193f37fa,#0c2623fa)}
#mode-entry .inside strong{
 color:#fff1cb;letter-spacing:.045em;font-size:clamp(14px,6.12cqw,31px);
 padding:.17em .3em;border-radius:2px;background:#a23824;border:1px solid #ecb475ad;
 box-shadow:inset 0 0 0 2px #963220,inset 0 0 0 3px #ebaf7755
}
#mode-entry .info{display:grid;gap:5cqh;text-align:center}
#mode-entry .info .chapter{font-size:clamp(13px,5.25cqw,25px);letter-spacing:.075em}
#mode-entry .info small{font:400 clamp(11px,4cqw,19px)/1.2 var(--ui);color:#c4dac4}
#mode-entry .return{
 color:var(--lit);height:100%;position:relative;padding-inline:3cqw;
 font:500 clamp(14px,5.28cqw,26px)/1.2 var(--serif);letter-spacing:.035em
}
#mode-entry .return:before{content:"";position:absolute;left:0;top:20%;height:60%;border-left:1px solid #b99e68aa}
#mode-entry .return:focus-visible{outline-offset:-1px}
@media(hover:hover){
 #mode-entry button.fold:hover{background:linear-gradient(105deg,#2a574afa,#21433bfa 60%,#15312bf5);border-color:var(--lit)}
 #mode-entry button.fold:hover .arrow{transform:translateX(2px)}
 #mode-entry .return:hover{background:#c79c4b30;color:#fff1be}
}
#mode-entry button[data-pressed]{box-shadow:inset 0 0 0 2px var(--edge);background:#654327f7}
@container (max-width:254px){
 #mode-entry .inside{padding-inline:2.8cqw}
 #mode-entry .inside strong{font-size:14px}
 #mode-entry .info .chapter{font-size:12px;letter-spacing:0}
 #mode-entry .info small{font-size:11px}
 #mode-entry .return{padding-inline:2.3cqw;font-size:14px;letter-spacing:0}
}
@container (max-width:230px){
 #mode-entry .fold:not(.inside) .line,#mode-entry .info .chapter{display:none}
 #mode-entry .inside{justify-content:space-evenly}
 #mode-entry .inside strong{font-size:15px}
 #mode-entry .info small{max-width:4.1em;white-space:normal}
 #mode-entry .info small i{display:none}
}
@container (max-width:192px){
 #mode-entry .codex{display:none}
 #mode-entry .inside strong{font-size:13px}
 #mode-entry .return{font-size:13px}
}
#mode-entry.rail .fold{flex-direction:column;padding:7px 3px;gap:5px}
#mode-entry.rail strong,#mode-entry.rail .inside strong{font-size:17px}
#mode-entry.rail .codex{display:block;width:46px;height:45px}
#mode-entry.rail .chapter{display:block;font-size:13px;letter-spacing:0}
#mode-entry.rail .info small{max-width:4em;justify-self:center;line-height:1.4}
#mode-entry.rail .info{gap:5px}
#mode-entry.rail .arrow{height:16px;width:18px}
#mode-entry.rail .return{height:44px;width:100%;font-size:16px}
#mode-entry.rail .return:before{inset:0 12% auto;height:auto;border-width:1px 0 0;border-style:solid;border-color:#b99e68aa}
`;

// Thread-sewn volumes, a folded cover and a vermilion bookmark.
const volumes=`<svg class="codex" viewBox="0 0 60 52" fill="none" aria-hidden="true">
<g stroke-linejoin="round" stroke-linecap="round">
<path d="M5 30 32 19 53 28 53 36 24 48 5 39Z" fill="#673827" stroke="#e6ae6f"/>
<path d="M6 34 24 42 52 30V35L24 46 6 38Z" fill="#d8b785"/>
<path d="M8 36 24 43 51 32" stroke="#936638"/>
<path d="M7 15 36 5 53 14V26L24 38 7 28Z" fill="#0c2526" stroke="#ebbe71"/>
<path d="M9 20 24 28 51 17V24L24 35 9 27Z" fill="#f3dead"/>
<path d="M9 22 24 30 51 19M9 25 24 33 51 22" stroke="#b18956"/>
<path d="M6 15 36 4 55 14 24 27Z" fill="#326357" stroke="#f4cd83" stroke-width="1.5"/>
<path d="M11 15 37 6M34 6 36 9M28 8 30 11M21 11 23 14M14 13 16 17" stroke="#ecd797" stroke-width="1.35"/>
<path d="m34 12 8-3 9 5-9 3Z" fill="#fce6ac"/>
<path d="m37 12 5-1m-3 2 5-1m-3 2 5-1" stroke="#935d37" stroke-width=".95"/>
<path d="m27 19-6 3 11 6v12l3-3 4 1V25Z" fill="#be3d29" stroke="#e56b3c" stroke-width="1.1"/>
<path d="M25 20 35 26V35" stroke="#ffbf67"/>
</g></svg>`;
const arrow='<svg class="arrow" viewBox="0 0 18 22" fill="none" aria-hidden="true"><path d="m4 3 8 8-8 8" stroke="currentColor" stroke-width="1.7"/></svg>';
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));

export function installModeEntry({switchMode}){
    const byId=id=>document.getElementById(id);
    if(byId('mode-entry'))return;
    const game=byId('game'),stage=byId('stage'),panel=byId('panel'),loading=byId('loading');
    const extended=new URL(location.href).searchParams.get('mode')==='extended';
    const style=document.createElement('style'),entry=document.createElement('div');
    style.textContent=sheet;
    document.head.append(style);
    entry.id='mode-entry';
    entry.hidden=true;
    if(extended){
        entry.innerHTML='<div class="fold inside"><strong>加强版</strong><span class="info"><span class="chapter">原作＋天书新篇</span><small>独立进度<i> · </i>本机三档</small></span><button class="return" type="button">返回原版</button></div>';
    }else{
        entry.innerHTML='<button class="fold" type="button">'+volumes+'<strong>加强版</strong><span class="line"></span><span class="chapter">原作＋天书新篇</span>'+arrow+'</button>';
    }
    stage.after(entry);
    const button=entry.querySelector('button');
    button.setAttribute('aria-label',extended?'返回原版':'加强版，完整原作和十四天书新篇');
    button.title=extended?'切回原版标题，保留加强版进度':'进入加强版，包含完整原作和新增剧情，进度与原版分开';
    let drag=null,changing=false,frame=0;
    const title=()=>document.body.dataset.front==='1'&&loading.hidden&&!panel.open&&!document.body.classList.contains('preparing');
    function place(x,y,w,h,rail=false){
        entry.classList.toggle('rail',rail);
        Object.assign(entry.style,{left:Math.round(x)+'px',top:Math.round(y)+'px',width:Math.floor(w)+'px',height:Math.floor(h)+'px'});
        entry.hidden=false;
    }
    function layout(){
        frame=0;
        if(!title()){entry.hidden=true;reset();return;}
        const r=stage.getBoundingClientRect();
        if(!r.width||!r.height){entry.hidden=true;return;}
        const tools=byId('tools').getBoundingClientRect();
        if(!document.body.classList.contains('phone-mode')){
            // In the original 1920 x 1080 layout Leave ends at y=763,
            // Settings starts at 952. Keep the new target inside this gap.
            const w=Math.min(r.width-22,clamp(r.width*.348,260,615));
            if(r.height<275&&innerHeight>r.bottom+104){
                const y=Math.max(r.bottom+12,tools.bottom+9);
                place(r.left+(r.width-w)/2,y,w,45);
            }else{
                const h=Math.min(r.height*.155,clamp(r.height*.102,44,98));
                place(r.left+r.width*.06,r.top+r.height*.794-h/2,w,h);
            }
            return;
        }
        const logo=document.querySelector('#reader .opening .calligraphy');
        if(!logo?.offsetWidth){entry.hidden=true;return;}
        const top=logo.getBoundingClientRect().top;
        const w=clamp(r.width*.828,Math.min(260,r.width-16),464);
        const h=clamp(r.height*.065,46,68);
        const x=r.left+(r.width-w)/2;
        const sky=tools.bottom+9;
        const below=r.top+r.height*.524;
        if(top-below>=h+16){
            place(x,top-h-Math.min((top-below-h)/2,r.height*.045),w,h);
        }else if(top>=sky+h+6){
            place(x,sky,w,h);
        }else if(r.left>=100){
            // A portrait preview locked on a short landscape phone leaves
            // two unused gutters. Keep the logo, update and recent save free.
            const width=Math.min(r.left-12,132),height=Math.min(170,r.height-16);
            place((r.left-width)/2,r.top+(r.height-height)/2,width,height,true);
        }else{
            const banner=byId('jy-version');
            if(banner?.offsetWidth){
                const height=Math.min(44,Math.max(30,top-tools.bottom-6));
                place(x,tools.bottom+3,w,height);
            }else{
                place(r.left+9,tools.top,tools.left-r.left-16,tools.height);
            }
        }
    }
    function schedule(){
        if(!title()&&entry.hidden)return;
        if(!frame)frame=requestAnimationFrame(layout);
    }
    const observe=new MutationObserver(schedule);
    observe.observe(document.body,{attributes:true,attributeFilter:['data-front','class'],childList:true});
    for(const [element,attr] of [[panel,'open'],[loading,'hidden']]){
        observe.observe(element,{attributes:true,attributeFilter:[attr]});
    }
    observe.observe(stage,{childList:true});
    if(byId('reader'))observe.observe(byId('reader'),{childList:true,attributes:true,attributeFilter:['hidden','data-mode']});
    const resize=new ResizeObserver(schedule);
    resize.observe(stage);resize.observe(byId('tools'));
    window.addEventListener('resize',schedule);
    window.addEventListener('jy:edition',schedule);
    window.addEventListener('pageshow',()=>{changing=false;reset();schedule();});
    schedule();

    function reset(){drag=null;delete button.dataset.pressed;}
    function cancel(){if(drag)drag.cancel=true;delete button.dataset.pressed;}
    function track(e){
        if(!drag||drag.id!==e.pointerId)return;
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12||
            !button.contains(document.elementFromPoint(e.clientX,e.clientY)))cancel();
    }
    button.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||changing||!title()){cancel();return;}
        drag={id:e.pointerId,x:e.clientX,y:e.clientY};
        button.dataset.pressed='';
        button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove',track);
    button.addEventListener('pointerup',e=>{
        track(e);
        if(drag?.id===e.pointerId)drag.released=true;
        delete button.dataset.pressed;
    });
    button.addEventListener('pointercancel',reset);
    button.addEventListener('click',e=>{
        const activate=e.detail===0||drag?.released&&!drag.cancel;
        reset();
        if(!activate||entry.hidden||!title()||changing)return;
        changing=true;
        try{switchMode(!extended);}
        finally{setTimeout(()=>{changing=false;},750);}
    });
    // The canvas consumes Tab and Enter on the wide title. Let the browser
    // handle focus traversal and native button activation while at the title.
    document.addEventListener('keydown',e=>{
        if(entry.hidden||!title()||e.altKey||e.metaKey||e.ctrlKey)return;
        if(e.key==='Tab'){e.stopPropagation();return;}
        if(e.target!==button)return;
        if(e.key==='Enter'||e.key===' '){
            e.stopPropagation();
            if(e.repeat)e.preventDefault();
        }else if(e.key==='Escape'){
            e.preventDefault();e.stopPropagation();game.focus({preventScroll:true});
        }
    });
    window.addEventListener('blur',reset);
}

