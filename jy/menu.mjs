// Logical coordinates match the ink HUD, including its hit boxes and each
// selected option. The browser never writes a cursor or an inventory entry.
export function hoverMenu(api,x,y) {
    return api?.MenuHit(x,y) ? 'pointer' : 'default';
}
export function swipeMenu(api,x0,y0,x1,y1) {
    return !!api?.MenuSwipe(x0,y0,x1,y1);
}

const css=String.raw`
#reader{position:fixed;inset-inline:0;z-index:2;display:flex;flex-direction:column;
 margin-inline:auto;width:min(94vw,540px);background:linear-gradient(121deg,#162d2a,#0b1b1e);
 border:1px solid #967a49;box-shadow:inset 0 0 0 3px #112527,inset 0 0 0 4px #735b38;
 color:#faefda;font:17px/1.5 var(--serif);padding:13px 14px;gap:9px;overflow:hidden}
#reader[hidden]{display:none}
#reader .paper{display:flex;flex-direction:column;gap:10px;min-height:0;overflow-y:auto;
 overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#9e8458 transparent}
#reader .head{display:flex;gap:5px 12px;align-items:center;flex-wrap:wrap;justify-content:space-between;
 padding:2px 3px 8px;border-bottom:1px solid #bb985b72}
#reader strong{font-size:20px;font-weight:500;letter-spacing:.08em;color:#fedc98;overflow-wrap:anywhere}
#reader .roll-name{display:flex;align-items:baseline;gap:0 .8em;min-width:0}
#reader .talent{flex:none;white-space:nowrap;font:500 1em/1.25 var(--serif);color:#fedc98;font-variant-numeric:tabular-nums}
#reader strong:before{content:"";display:inline-block;width:7px;height:7px;transform:rotate(45deg);margin:0 11px 4px 3px;background:#cb5634;box-shadow:0 0 0 1px #df8553}
#reader small{color:#ddc9a7;font:14px/1.38 var(--ui);overflow-wrap:anywhere}
#reader p{margin:0;white-space:pre-line;overflow-wrap:anywhere;font-size:17px;line-height:1.65;letter-spacing:.03em}
#reader[data-mode="talk"] p{font-size:clamp(18px,4.85vw,21px);line-height:1.75;min-height:4em}
#reader[data-mode="talk"] .paper,#reader[data-mode="notice"] .paper{cursor:pointer}
#reader[data-mode="talk"] .bar{justify-content:flex-end}
#reader[data-mode="talk"] .bar button{flex:0 0 45%}
#reader .facts,#reader .rows{display:grid;gap:5px}
#reader .rows{touch-action:pan-y}
#reader .facts,#reader[data-mode="team"] .rows{grid-template-columns:repeat(2,minmax(0,1fr))}
#reader[data-mode="martial"] .facts{grid-template-columns:1fr}
#reader .facts span{padding:3px 4px;border-bottom:1px solid #bf9d6229;color:#efdcbc;font-size:16px;overflow-wrap:anywhere}
#reader .bar{display:flex;gap:6px}
#reader .profile-index{color:#dec391;font:500 16px/1.3 var(--ui);font-variant-numeric:tabular-nums;white-space:nowrap}
#reader:is([data-mode="stats"],[data-mode="martial"]) .bar{gap:5px}
#reader:is([data-mode="stats"],[data-mode="martial"]) .bar button{
 padding-inline:2px;letter-spacing:0;white-space:nowrap;font-size:clamp(15px,4.4vw,20px)
}
#reader:is([data-mode="stats"],[data-mode="martial"]) .bar button.primary{flex-grow:1.65}
#reader button{display:flex;gap:4px;align-items:center;justify-content:center;flex:1;
 font:17px/1.3 var(--serif);color:#faefda;letter-spacing:.04em;min-height:45px;
 border:1px solid #677562;background:#1e3736;padding:7px 6px;overflow-wrap:anywhere;touch-action:pan-y}
#reader button[data-on="true"]{background:linear-gradient(115deg,#66492a,#473321);border-color:#c99e5a;color:#ffe2a6}
#reader button.primary{color:#ffedbe;border-color:#dc895f;background:#81382b}
#reader button[data-key="exit"]{background:#1e3736;border-color:#677562;color:#ead8be}
#reader button:focus-visible{outline:2px solid #ffe2a6;outline-offset:-3px}
#reader button:active{color:white;background:#92532f;border-color:#edbb7a}
#reader button.line{justify-content:space-between;gap:10px;padding-inline:11px}
#reader .name{font-size:21px;letter-spacing:.2em;color:#ffe1a0}
#reader[data-mode="bag"] p{min-height:3.25em}
#reader[data-mode="bag"] .rows{grid-template-columns:repeat(3,minmax(0,1fr))}
#reader[data-mode="bag"] .rows button{font-size:clamp(14px,4vw,17px);padding:6px 2px;letter-spacing:0}
#reader[data-mode="bag"] .bar button{font-size:16px}
#reader .adjust{display:flex;gap:3px}
#reader .adjust button:first-child{flex:0 0 43px;font-size:25px}
#reader .adjust button.line{font-size:16px;gap:3px;padding-inline:7px}
#reader .adjust small{font-size:14px}
/* Same native choices as the phone reader. These remain finger-sized
   even when a landscape phone letterboxes the game. */
#reader.question{
 top:50%!important;transform:translateY(-50%);z-index:8;
 width:min(92vw,clamp(352px,min(53.125vw,94.44dvh),980px));
 max-height:min(86dvh,780px)!important;gap:clamp(12px,2.3dvh,30px);
 padding:clamp(17px,3dvh,39px) clamp(19px,min(3.7vw,6.57dvh),74px);
 border-color:#d5b179;box-shadow:inset 0 0 0 4px #0f211f,inset 0 0 0 5px #997c48,
 0 6px 18px #080e10a3,0 0 0 150vmax #02070985
}
#reader.question .paper{padding-block:3px;gap:0}
#reader.question .paper::before{
 content:"";display:block;align-self:center;width:clamp(7px,1.1dvh,13px);aspect-ratio:1;
 transform:rotate(45deg);background:#d96e44;margin-bottom:clamp(8px,1.9dvh,24px)
}
#reader.question p{
 text-align:center;color:#f3d193;font:500 clamp(19px,min(2.32vw,4.12dvh),44px)/1.45 var(--serif);
 letter-spacing:.08em;text-wrap:balance
}
#reader.question .bar{gap:clamp(12px,1.85vw,36px);padding-top:clamp(12px,2dvh,28px);border-top:1px solid #b9935766}
#reader.question button{
 min-height:clamp(46px,8dvh,86px);font:500 clamp(17px,min(1.85vw,3.3dvh),35px)/1.25 var(--serif);
 color:#f5ebcf;letter-spacing:.1em;border:1px solid #b29a6ba8;border-radius:4px;
 background:linear-gradient(125deg,#28443e,#1b332f);box-shadow:inset 0 0 0 2px #14231f77;
 cursor:pointer;touch-action:manipulation
}
#reader.question button.primary{border-color:#e3af75;background:linear-gradient(125deg,#a84832,#843120);color:#ffecc6}
@media(hover:hover){#reader.question button:hover{filter:brightness(1.2);border-color:#ffdc98}}
#reader.question button:active{transform:translateY(2px);filter:brightness(.91)}
body:has(#reader.question:not([hidden])) #game{pointer-events:none}
@media(orientation:portrait) and (max-width:750px){
 body.pad-on:has(#reader.question:not([hidden])) #tools{top:2%;right:2%}
}
@media(max-width:354px){#reader{padding:11px;gap:7px}#reader button{font-size:16px}#reader small{font-size:13px}}
`;

let host,board,reader,field,active,geometryChanged=true,canShow=false;
function node(type,cls,text) {
    const e=document.createElement(type);
    if(cls)e.className=cls;
    if(text)e.textContent=text;
    return e;
}
// Safari retains detached canvas backing stores until collection. Photos
// already moved into the next sheet are no longer descendants of reader.
function releasePictures(){
    for(const image of reader.querySelectorAll('canvas'))image.width=0;
}
function closeReader(){
    if(!reader||reader.hidden)return;
    detachField();releasePictures();
    active=null;
    reader.hidden=true;
    reader.replaceChildren();
    document.body.classList.remove('reading');
}

let acceptRelease,lastAnswer;
// A double-tap can land on the next decision, or even on the floor behind
// the sheet. Block only a second press at the same physical position.
function repeatedAnswer(e){
    if(!lastAnswer||e.button!==0||!e.isPrimary)return;
    const a=lastAnswer;
    if(performance.now()-a.time>365||e.pointerType!==a.kind||
       Math.hypot(e.clientX-a.x,e.clientY-a.y)>(a.kind==='mouse'?10:21)){
        lastAnswer=null;
        return;
    }
    e.preventDefault();e.stopImmediatePropagation();
    a.blocked=e.pointerId;
}
function answerClick(e){
    const a=lastAnswer;
    if(!a||a.blocked==null||!e.detail||performance.now()-a.time>660)return;
    if(e.pointerId!=null&&e.pointerId!==a.blocked)return;
    if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>(a.kind==='mouse'?10:21))return;
    e.preventDefault();e.stopImmediatePropagation();
    delete a.blocked;
}
export function installMenu(ctx,guard){
    host=ctx;acceptRelease=guard;
    if(reader)return;
    board=document.getElementById('game');
    stage=document.getElementById('stage');
    field=document.getElementById('hero-name');
    document.head.append(node('style','',css+phoneCss));
    reader=node('section');
    reader.id='reader';reader.hidden=true;
    document.body.append(reader);
    window.addEventListener('pointerdown',repeatedAnswer,true);
    window.addEventListener('click',answerClick,true);
    function resize(){geometryChanged=true;host.mark();}
    window.addEventListener('resize',resize);
    window.visualViewport?.addEventListener('resize',resize);
    window.visualViewport?.addEventListener('scroll',resize);
    window.addEventListener('jy:edition',resize);
    field.addEventListener('focus',resize);field.addEventListener('blur',resize);
    if(typeof ResizeObserver==='function'){
        const ro=new ResizeObserver(resize);ro.observe(board);if(stage)ro.observe(stage);
    }
    editionChanged();
}
function geometry(){
    geometryChanged=false;
    if(phone){phoneGeometry();return;}
    const top=Math.ceil(board.getBoundingClientRect().bottom)+60;
    const height=innerHeight-top-14;
    canShow=innerWidth<=710&&innerWidth<innerHeight&&height>=188;
    reader.style.top=top+'px';
    reader.style.maxHeight='calc('+Math.max(0,height)+'px - env(safe-area-inset-bottom, 0px))';
}
// Mobile browsers can drop a compatibility click immediately after a flick.
// Act on the actual release instead. Cancel a drag (including a drag that
// returns to its starting point) and keep keyboard / accessibility clicks.
function tap(el,action){
    let down=null;
    function far(e){return Math.hypot(e.clientX-down.x,e.clientY-down.y)>down.radius;}
    el.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0){down=null;return;}
        down={id:e.pointerId,x:e.clientX,y:e.clientY,radius:e.pointerType==='mouse'?7:12};
        el.setPointerCapture(e.pointerId);
    };
    el.onpointermove=e=>{if(down&&down.id===e.pointerId&&far(e))down=null;};
    el.onpointercancel=el.onlostpointercapture=e=>{if(down?.id===e.pointerId)down=null;};
    el.onpointerup=e=>{
        if(!down||down.id!==e.pointerId)return;
        // Capture keeps pointerup on the pressed row even if scrolling moved it away.
        const use=!far(e)&&el.contains(document.elementFromPoint(e.clientX,e.clientY));
        down=null;
        if(use){
            e.preventDefault();
            if(!host.front||!acceptRelease||acceptRelease(e)){
                if(active?.mode==='ask'&&el.dataset.key==='menuKey')
                    lastAnswer={kind:e.pointerType,time:performance.now(),x:e.clientX,y:e.clientY};
                action();
            }
        }
    };
    el.onclick=e=>{e.preventDefault();if(e.detail===0)action();};
}
function headingName(data){
    const name=node('strong','',data.title);
    if(!data.talent)return name;
    const row=node('div','roll-name');
    row.append(name,node('span','talent',data.talent));
    return row;
}
function present(data){
    const same=data.mode===active?.mode;
    const previous=same?reader.firstElementChild?.scrollTop||0:0;
    active=data;
    const paper=node('div','paper');
    const bar=node('div','bar');
    function send(item,left=false){
        if(data!==active||!host.active||reader.hidden)return;
        if(host.naming)field.blur();
        host.pointer(left?item.previousX:item.x,item.y,0);
        if(host.naming)field.value=host.api.Name();
        board.focus({preventScroll:true});
    }
    function button(item,primary=false){
        const b=node('button',primary?'primary':'');
        b.type='button';b.dataset.key=item.key;b.dataset.index=item.index;
        b.dataset.on=item.selected;
        b.append(node('span','',item.label));
        if(item.detail){
            b.classList.add('line');
            b.append(node('small','',item.detail+(item.key==='pref'?'  ›':'')));
        }
        tap(b,()=>send(item));
        return b;
    }
    if(data.title||data.caption){
        const head=node('div','head');
        if(data.title)head.append(headingName(data));
        if(data.caption)head.append(node('small','',data.caption));
        if(isProfile(data)&&data.range)head.append(node('span','profile-index',data.range));
        paper.append(head);
    }
    if(data.mode==='name'){
        const name=node('button','name',data.body||'输入姓名');
        name.type='button';
        tap(name,()=>{field.focus({preventScroll:true});field.select();});
        paper.append(name);
    }else if(data.body){
        const text=node('p','',data.body);
        if(data.mode==='talk'||data.mode==='ask')text.setAttribute('aria-live','polite');
        paper.append(text);
    }
    if(data.facts.length){
        const facts=node('div','facts');
        for(const value of data.facts)facts.append(node('span','',value));
        paper.append(facts);
    }
    if(data.rows.length){
        const rows=node('div','rows');
        for(const item of data.rows){
            const control=button(item);
            if(item.key==='pref'&&item.detail){
                const row=node('div','adjust'),minus=node('button','','‹');
                minus.type='button';minus.setAttribute('aria-label',item.label+' ‹');
                tap(minus,()=>send(item,true));
                row.append(minus,control);rows.append(row);
            }else rows.append(control);
        }
        paper.append(rows);
    }
    for(const item of data.actions)bar.append(button(item,isProfile(data)?flipPage(data,item):
        item.key==='name'||item.key==='accept'||item.key==='continue'||item.key==='pref'||
        item.key==='menuKey'&&(item.index===13||item.index===89)));
    if((data.mode==='talk'||data.mode==='notice')&&data.actions.length===1)
        tap(paper,()=>send(data.actions[0]));
    reader.dataset.mode=data.mode;
    reader.replaceChildren(paper);
    if(data.actions.length)reader.append(bar);
    reader.hidden=false;
    document.body.classList.add('reading');
    if(previous)paper.scrollTop=previous;
}

export function syncMenu(flags,padOn){
    if(!reader)return;
    const compact=!!(flags&0x1000000);
    if(shortSetup!==compact||phone!==(compact||document.body.classList.contains('phone-mode')))
        editionChanged(compact);
    if(phone&&priorFront!==host.front){priorFront=host.front;geometryChanged=true;}
    const question=!phone&&!!(flags&0x8000);
    if(reader.classList.contains('question')!==question){
        closeReader();
        reader.classList.toggle('question',question);
        geometryChanged=true;
    }
    if(!phone&&!question&&(!padOn||!document.body.classList.contains('pad-on'))){
        closeReader();geometryChanged=true;return;
    }
    if(flags&(8|16)||!host.api?.MenuRead){closeReader();return;}
    if(geometryChanged)geometry();
    if(!canShow&&!question){closeReader();return;}
    // MenuRead returns nothing until the HUD actually changes. Combat pages
    // use their own controls except while the shared inventory is open.
    const raw=host.api.MenuRead(active?.serial??-1);
    if(!raw)return;
    const data=JSON.parse(raw);
    if(!data.mode||!(data.rows.length||data.actions.length)){
        closeReader();
        active=data;
        return;
    }
    if(phone)presentPhone(data);
    else present(data);
}

const phoneCss=String.raw`
/* An upright preview and a physical phone have the same full-bleed scene.
   Size the panel to its content, with an upper bound for each type. */
#reader.phone{
 --paper:#f5eddb;--cream:#d8d2b9;--gold:#ebc987;--jade:#a2d3bf;--muted:#bed1c1;
 --line:#d0b37344;--glow:#f1cb8277;--seal:#a13e2b;
 --bottom-gap:clamp(8px,1.5dvh,16px);--safe-top:max(48px,calc(env(safe-area-inset-top,0px) + 44px));
 --safe-bottom:calc(env(safe-area-inset-bottom,0px) + var(--bottom-gap));
 --desired:clamp(320px,calc(var(--read-space) * .515),493px);
 inset:auto;position:fixed;display:flex;margin:0;padding:0;
 width:var(--read-width);max-height:none;
 height:min(var(--desired),max(0px,calc(var(--read-space) - var(--safe-top) - var(--safe-bottom))));
 bottom:calc(var(--read-bottom) + var(--safe-bottom));left:var(--read-left);
 isolation:isolate;container-type:size;overflow:visible;
 flex-direction:column;align-items:center;justify-content:flex-end;gap:0;
 background:none;border:0;box-shadow:none;pointer-events:none;
 color:var(--paper);font-family:var(--serif);touch-action:pan-y
}
#reader.phone[data-mode='title']{--desired:clamp(315px,calc(var(--read-space) * .47),468px)}
#reader.phone[data-mode='name']{--desired:clamp(305px,calc(var(--read-space) * .425),399px)}
#reader.phone[data-mode='talk']{--desired:clamp(296px,calc(var(--read-space) * .46),431px)}
#reader.phone[data-mode='notice'],#reader.phone[data-mode='ask']{--desired:clamp(275px,calc(var(--read-space) * .4),380px)}
#reader.phone[data-mode='roll']{--desired:clamp(331px,calc(var(--read-space) * .492),459px)}
#reader.phone[data-mode='record'],#reader.phone[data-mode='load']{--desired:clamp(362px,calc(var(--read-space) * .525),497px)}
#reader.phone[data-mode='pick'],#reader.phone[data-mode='shop']{--desired:clamp(398px,calc(var(--read-space) * .625),550px)}
/* Room for the final attribute pair, even with injury and poison. */
#reader.phone[data-mode='stats'],#reader.phone[data-mode='martial']{--desired:clamp(491px,calc(var(--read-space) * .703),610px)}
#reader.phone[data-mode='prefs'],#reader.phone[data-mode='help']{--desired:clamp(408px,calc(var(--read-space) * .715),674px)}
#reader.phone[data-mode='bag']{--desired:clamp(367px,calc(var(--read-space) * .565),514px)}
#reader.phone[data-mode='title']:before{
 content:"";position:absolute;inset:-18% 0 calc(0px - var(--safe-bottom));pointer-events:none;z-index:-1;
 background:linear-gradient(#02150f00,#061d1766 20%,#061c17ac 41%,#041b16c9 79%,#051a18d6)
}
#reader.phone .leaf{
 --gutter:clamp(13px,4.7cqw,30px);--gap:clamp(9px,2.5cqh,17px);
 --font:clamp(17px,4.88cqw,23px);--small:clamp(13px,3.5cqw,16px);
 --touch:clamp(46px,11.4cqh,62px);
 flex:0 1 auto;max-height:100%;min-height:0;display:flex;flex-direction:column;
 width:min(calc(100% - clamp(14px,5.5cqw,36px)),622px);position:relative;pointer-events:auto;
 padding:clamp(12px,3.05cqh,22px) var(--gutter) clamp(11px,2.9cqh,21px);
 gap:var(--gap);line-height:1.4;font-size:var(--font)
}
#reader.phone .leaf:not(.opening){
 border-radius:9px;
 background:radial-gradient(ellipse at 14% -16%,#5c896446,transparent 67%),
            linear-gradient(135deg,#102f2ae8,#08211fe4 66%,#091e1eea);
 -webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);
 box-shadow:0 5px 18px #0007,inset 0 0 0 1px #deb67864
}
#reader.phone .leaf:not(.opening):before{
 content:"";position:absolute;top:0;left:7%;right:7%;height:1px;
 background:linear-gradient(to right,transparent,#e6c789a6 32%,#edcf93b6 68%,transparent)
}
#reader.phone .paper{
 display:flex;flex:1 1 auto;flex-direction:column;min-height:0;overflow-x:hidden;overflow-y:auto;
 gap:var(--gap);scrollbar-width:thin;scrollbar-color:#bda66c80 transparent;
 touch-action:pan-y;overscroll-behavior:contain
}
#reader.phone .paper>*{flex-shrink:0}
#reader.phone .sr{
 position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
 clip-path:inset(50%);white-space:nowrap;border:0
}
#reader.phone .cap{
 flex:none;display:flex;align-items:center;gap:clamp(9px,3cqw,18px);min-width:0;margin:0;
 padding:0 2px clamp(8px,2.6cqh,16px);border-bottom:1px solid var(--line)
}
#reader.phone .capline{display:flex;flex:1;min-width:0;align-items:center;justify-content:space-between;gap:6px 12px;flex-wrap:wrap}
#reader.phone .cap strong{
 color:var(--gold);font-size:clamp(21px,6.3cqw,32px);line-height:1.28;font-weight:500;
 letter-spacing:.085em;overflow-wrap:anywhere
}
#reader.phone strong:before{content:none}
#reader.phone .cap:not(.portrait) strong:before{
 content:"";display:inline-block;background:#df6543;box-shadow:none;
 width:3px;height:.84em;margin:0 .5em .04em 0;transform:none;
 vertical-align:-.035em;clip-path:polygon(0 8%,100% 0,100% 94%,0 100%)
}
#reader.phone small,#reader.phone .caption,#reader.phone .origin{
 font:var(--small)/1.5 var(--ui);color:var(--cream);letter-spacing:.02em
}
#reader.phone .cap .caption{color:var(--muted)}
#reader.phone .portrait .capline{flex-direction:column;align-items:start;gap:3px}
#reader.phone .roll-name{max-width:100%;font-size:clamp(17px,4.9cqw,23px)}
#reader.phone .picture{
 display:block;flex:none;aspect-ratio:1;width:clamp(38px,8cqh,52px);
 object-fit:contain;pointer-events:none
}
#reader.phone .portrait .picture{
 width:clamp(54px,min(19cqw,16.5cqh),96px);border-radius:50%;outline:1px solid var(--glow);
 outline-offset:2px;background:linear-gradient(160deg,#937753,#51472c)
}
#reader.phone p{
 font:var(--font)/1.65 var(--serif);letter-spacing:.03em;margin:0;
 white-space:pre-line;overflow-wrap:anywhere;word-break:normal;line-break:strict
}
#reader.phone[data-caution='true'] .caption,#reader.phone[data-caution='true'] p{color:#ffc497}
#reader.phone button{
 min-height:var(--touch);flex:initial;flex-shrink:0;gap:6px;padding:6px 9px;position:relative;
 border:0;border-radius:4px;font:var(--font)/1.32 var(--serif);letter-spacing:.05em;
 color:var(--paper);text-align:center;background:none;overflow-wrap:anywhere;min-width:0;
 touch-action:pan-y;transition:background-color .12s,color .12s
}
#reader.phone button>*{pointer-events:none}
#reader.phone button[data-on='true']{
 background:linear-gradient(98deg,#c4974e35,#bd9a5715);color:#ffe4a6;
 box-shadow:inset 3px 0 #dbb46d
}
#reader.phone .bar{
 display:flex;flex:none;gap:clamp(6px,2.6cqw,15px);align-items:stretch;justify-content:center;
 padding-top:clamp(7px,2cqh,14px);border-top:1px solid var(--line)
}
#reader.phone .bar button,#reader.phone .name-ops button{
 flex:1 1 0;min-height:clamp(45px,11.5cqh,62px);background:#38594b62;
 padding-inline:4px;color:var(--cream);box-shadow:inset 0 0 0 1px #aab39340
}
#reader.phone button.primary,#reader.phone .bar button.primary,#reader.phone .bar button.primary[data-on]{
 color:#fff2d6;background:linear-gradient(112deg,#b04730,#963623);
 box-shadow:inset 0 0 0 1px #e5a56d86,0 3px 8px #0718194a;
 font-weight:500;letter-spacing:.13em
}
#reader.phone .rows{display:grid;grid-template-columns:minmax(0,1fr);gap:0;flex:none}
#reader.phone .rows button{justify-content:flex-start;padding-inline:12px}
#reader.phone .rows button.line{gap:clamp(8px,2.5cqw,16px)}
#reader.phone .rows button small{margin-left:auto;letter-spacing:0;text-align:right}
#reader.phone .rows button + button:not([data-on='true']){border-top:1px solid var(--line)}
#reader.phone .rows button[data-on='true']+button{border-top-color:transparent}
#reader.phone .rows button[data-on='true'] small{color:var(--gold)}
#reader.phone button:focus-visible{outline:2px solid var(--gold);outline-offset:-2px}
#reader.phone button:active,#reader.phone .bar button:active{color:#fff8d4;background:#865036}
@media(hover:hover) and (pointer:fine){
 #reader.phone button:hover{background-color:#c2a66930;color:#ffe2a8}
 #reader.phone button.primary:hover{filter:brightness(1.15)}
}

/* The title and its seal use the same lettering as the game. */
#reader.phone[data-mode='title'] .leaf{width:min(100%,575px);padding-inline:clamp(27px,10.25cqw,64px);padding-bottom:2px}
#reader.phone .opening .paper{justify-content:safe center;padding:4px;gap:clamp(17px,6.5cqh,39px)}
#reader.phone .calligraphy{
 position:relative;display:flex;align-items:center;justify-content:center;gap:2.4%;
 margin:0 auto;width:min(98%,440px);font-weight:normal;text-align:center;line-height:1.1
}
#reader.phone .calligraphy canvas{
 width:min(88%,max(168px,73cqh));height:auto;max-width:88%;
 filter:drop-shadow(0 2px 2px #001912) drop-shadow(0 4px 9px #041513);display:block
}
#reader.phone .calligraphy .plain{font-size:clamp(26px,8.6cqw,48px);letter-spacing:.08em}
#reader.phone .calligraphy .seal{
 margin-top:5%;font:clamp(11px,3.3cqw,16px)/1.15 var(--serif);color:#ffecd0;writing-mode:vertical-rl;
 letter-spacing:.085em;background:#a73824;border-radius:2px;
 padding:.27em .13em;box-shadow:inset 0 0 0 1px #d573507d
}
#reader.phone .opening .rows{gap:clamp(6px,2.7cqh,17px)}
#reader.phone .opening .rows button{
 min-height:clamp(47px,13cqh,74px);justify-content:center;align-items:center;
 border:0;font-size:clamp(19px,5.45cqw,26px);letter-spacing:.17em;padding:8px 11px;
 border-radius:3px;gap:1px;flex-direction:column;line-height:1.25
}
#reader.phone .opening .rows button:not(.primary){
 color:#fff0d0;border:1px solid #d6be8e94;box-shadow:none;background:linear-gradient(95deg,#09221fbf,#25443dbf,#09221fbf)
}
#reader.phone .opening .rows button.primary{letter-spacing:.18em;text-shadow:0 1px 2px #5b180c9a}
#reader.phone .opening .rows button.primary:before,#reader.phone .opening .rows button.primary:after{
 content:"";position:absolute;left:7%;top:calc(50% - 3px);width:6px;height:6px;transform:rotate(45deg);
 background:#e7c98cd9;box-shadow:0 0 0 3px #a94b32,0 0 0 4px #f5d9935c
}
#reader.phone .opening .rows button.primary:after{left:auto;right:7%}
#reader.phone .opening .rows button small{margin:2px 0 0;color:#ffe6c1;font-size:var(--small);white-space:pre}
#reader.phone .opening .bar{border-top:0;gap:0;padding:0}
#reader.phone .opening .bar button{
 padding:0 4px;background:transparent;box-shadow:none;color:#fff1cc;text-shadow:0 2px 4px #071716;
 min-height:44px;font:clamp(15px,4.2cqw,19px)/1.4 var(--serif);letter-spacing:.055em
}
#reader.phone .opening .bar button+button:before{
 content:"";position:absolute;left:0;top:calc(50% - 8px);height:16px;border-left:1px solid var(--line)
}
#reader.phone .opening button:active,#reader.phone .opening .bar button:active{filter:brightness(1.2);color:#fff}
#reader.phone .opening .bar button:hover{color:var(--gold)}
#reader.phone .opening .rows button:active{filter:brightness(1.22)}
#reader.phone .opening .rows button:focus-visible{outline-offset:-4px}
#reader.phone .opening .rows button:hover:not(:active){border-color:#dabb83b0}

/* A persistent input mount keeps the platform IME and selection alive. */
#reader.phone .sign .paper{justify-content:safe center;gap:clamp(12px,4.8cqh,28px)}
#reader.phone .sign .cap{justify-content:center;gap:clamp(14px,4.7cqw,30px);border:0;padding:0}
#reader.phone .sign .portrait .picture{width:clamp(58px,min(21cqw,17.2cqh),100px)}
#reader.phone .sign .caption{font-size:var(--small)}
#phone-name-host{margin-inline:1px;min-height:clamp(54px,15cqh,82px);display:flex;align-items:center}
#reader.phone #phone-name-host #hero-name{
 display:block;position:static;inset:auto;flex:1 1 100%;margin:0;min-width:0;
 width:100%;height:clamp(54px,15cqh,82px);padding:0 12px;
 font:normal clamp(26px,7.7cqw,38px)/1.2 var(--serif);letter-spacing:.13em;text-align:center;
 border:0;border-radius:2px;color:#fff3d6;caret-color:#ffd083;
 border-bottom:1px solid #cfac6e;background:linear-gradient(110deg,#183d35,#25483f);
 box-shadow:inset 0 4px 9px #07211c44;user-select:text;-webkit-user-select:text;touch-action:manipulation
}
#reader.phone #phone-name-host #hero-name:focus{
 outline:1px solid #cfb470;outline-offset:-1px;background:#23493f;box-shadow:0 0 14px #c9914417
}
#reader.phone .name-ops{display:flex;gap:12px}
#reader.phone .name-ops button{font-size:clamp(16px,4.2cqw,20px);min-height:45px}
#reader.phone .sign .bar{border:0;padding:0}
#reader.phone .sign .bar button{min-height:clamp(50px,11.5cqh,66px)}
#reader.phone .facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(15px,5.2cqw,31px)}
#reader.phone .facts span{display:inline;color:inherit;font:inherit;padding:0;border:0}
#reader.phone .fact{
 display:flex;justify-content:space-between;align-items:center;gap:.28em;min-width:0;
 border-bottom:1px solid var(--line);font-size:clamp(15px,4.38cqw,21px);
 min-height:clamp(34px,8.4cqh,52px);padding:3px 1px;color:var(--cream)
}
#reader.phone .fact em{font:500 1em/1.25 Georgia,var(--serif);color:var(--paper);white-space:nowrap}
#reader.phone[data-mode='roll'] .facts{grid-template-columns:repeat(3,minmax(0,1fr));align-content:stretch;flex:1 0 auto;padding:0 1px}
#reader.phone[data-mode='roll'] .fact{min-height:32px}
#reader.phone[data-mode='roll'] .fact em{font-size:1.25em}
#reader.phone .fact em.high{color:var(--gold)}
#reader.phone .stats .fact{min-height:clamp(27px,5.8cqh,36px)}
#reader.phone .stats .portrait .face{width:clamp(50px,13.1cqh,73px)}
#reader.phone .martial .portrait .face{width:clamp(50px,13.1cqh,73px)}
#reader.phone .profile-index{align-self:center;color:var(--gold);font-size:var(--small)}
#reader.phone :is(.stats,.martial) .bar button{font-size:clamp(15px,4.4cqw,20px)}
#reader.phone :is(.stats,.martial) .bar button.primary[data-on]{letter-spacing:0;flex-grow:1.65}
@container (max-width:345px){
 #reader.phone :is(.stats,.martial) .bar{gap:4px}
 #reader.phone :is(.stats,.martial) .bar button{font-size:14px}
}
#reader.phone[data-mode='martial'] .facts{grid-template-columns:minmax(0,1fr)}
#reader.phone[data-mode='martial'] .fact em{white-space:normal;text-align:right}

/* Party sheets, reading, notices and records. */
#reader.phone .narrative{--gutter:clamp(13px,4.3cqw,28px)}
#reader.phone .narrative .paper{cursor:pointer;padding:2px;display:block}
#reader.phone .voice{display:flow-root}
#reader.phone .voice strong{display:block;font-size:clamp(20px,5.5cqw,29px);color:var(--gold);margin-bottom:3px}
#reader.phone .voice .face{
 float:left;margin:4px clamp(13px,4.55cqw,25px) 7px 3px;
 width:clamp(62px,18.5cqw,91px);border-radius:50%;outline:1px solid var(--glow);
 outline-offset:2px;background:linear-gradient(159deg,#886e44,#4e4026)
}
#reader.phone .voice.right .face{float:right;margin-inline:clamp(13px,4.55cqw,25px) 3px}
#reader.phone .narrative p{
 text-wrap:pretty;font-size:clamp(19px,5.36cqw,25px);line-height:1.66;color:#fff1d8;min-height:0;
 letter-spacing:.022em;padding-inline:2px
}
#reader.phone .narrative p .phrase{white-space:nowrap;overflow-wrap:normal;word-break:keep-all}
#reader.phone .narrative .bar{border:0;padding-top:0;justify-content:flex-end}
#reader.phone .narrative .bar button{flex:0 1 37%;min-width:114px;min-height:44px}
#reader.phone .narrative .bar button:after{
 content:'';display:block;width:.32em;aspect-ratio:1;transform:rotate(45deg);
 border:solid #f4d89f;border-width:1.5px 1.5px 0 0;margin-left:.12em
}
#reader.phone .notice .paper,#reader.phone .ask .paper{justify-content:safe center}
#reader.phone .notice .paper{text-align:center;cursor:pointer}
#reader.phone .notice .cap,#reader.phone .ask .cap{border:0;justify-content:center;padding-bottom:0}
#reader.phone .notice .capline,#reader.phone .ask .capline{justify-content:center}
#reader.phone .notice .cap strong:before,#reader.phone .ask .cap strong:before{content:none}
#reader.phone .notice .cap strong{font-size:clamp(26px,7cqw,38px)}
#reader.phone .notice .picture{align-self:center;width:clamp(58px,25cqh,130px)}
#reader.phone .notice p,#reader.phone .ask p{font-size:clamp(18px,5.3cqw,25px);text-align:center}
#reader.phone .ask .bar button[data-key="exit"]{color:#ffb9a3}
#reader.phone .paper>.instruction{white-space:pre-line;font-size:clamp(17px,4.5cqw,21px)}
#reader.phone .team .rows{grid-template-columns:repeat(2,minmax(0,1fr));flex:1 0 auto;gap:clamp(6px,2cqh,16px) clamp(8px,2.9cqw,16px)}
#reader.phone .team .rows button{
 background-color:#3964534d;box-shadow:inset 0 1px #92b09530;
 border:0;justify-content:center;letter-spacing:.2em;
 font-size:clamp(19px,5.3cqw,25px);max-height:90px
}
#reader.phone .team button[data-on='true']{background:linear-gradient(120deg,#705233,#50391f);box-shadow:inset 0 -2px #c59953}
#reader.phone .system .rows button,#reader.phone .prefs .rows>button{min-height:clamp(48px,15cqh,82px)}
#reader.phone .system .rows button:after,#reader.phone .prefs .rows>button:after,#reader.phone .records .rows button:after{
 content:'';border:solid #d6bb88;border-width:1px 1px 0 0;width:7px;height:7px;transform:rotate(45deg);
 margin-inline:auto 3px;flex:none
}
#reader.phone .pick .rows .picture{border-radius:50%;background:#766347;width:clamp(36px,8cqh,49px)}
#reader.phone .pick .rows button,#reader.phone .shop .rows button{padding:4px clamp(5px,1.7cqw,13px);min-height:clamp(48px,10.5cqh,66px)}
#reader.phone .pick .rows button small{font-size:clamp(12px,3.53cqw,17px)}
#reader.phone .pick .rows button span{white-space:nowrap;letter-spacing:0}
#reader.phone .shop .rows button small{font:normal 1.05em/1.3 Georgia,var(--ui);color:var(--gold)}
#reader.phone .records .rows{gap:clamp(5px,1.7cqh,13px)}
#reader.phone .records .rows button{
 display:flex;gap:clamp(8px,3cqw,24px);
 min-height:clamp(57px,18cqh,95px);border:0;
 padding:7px clamp(7px,2.2cqw,16px);background-color:#39645338
}
#reader.phone .records .rows button[data-on='true']{background-color:#734f2b38}
#reader.phone .number{font:normal clamp(20px,6.5cqw,30px)/1 Georgia,var(--ui);letter-spacing:0;color:var(--gold);opacity:.79}
#reader.phone .save{flex:1;display:block;min-width:0;text-align:left}
#reader.phone .save>span{display:flex;align-items:center;justify-content:space-between;gap:6px}
#reader.phone .save .origin{color:var(--jade);white-space:nowrap;font-size:var(--small)}
#reader.phone .save>small{display:block;text-align:left!important;font:normal var(--small)/1.45 var(--ui);margin-top:3px;color:var(--muted)}
#reader.phone .records p,#reader.phone .shop p{font:normal clamp(14px,3.85cqw,18px)/1.55 var(--ui);letter-spacing:0;color:var(--cream)}
#reader.phone[data-caution='true'] .records p{color:#ffc39b}
#reader.phone .prefs .adjust{
 display:flex;align-items:center;gap:0;
 min-height:clamp(50px,11.3cqh,66px);border-bottom:1px solid var(--line)
}
#reader.phone .adjust label{flex:1;font-size:clamp(15px,4.4cqw,20px);letter-spacing:.03em}
#reader.phone .adjust button{min-height:45px;border:none!important;padding-inline:0}
#reader.phone .adjust button[data-on=true]{background:none;box-shadow:none}
#reader.phone .adjust .minus{flex:0 0 44px;justify-content:center;color:var(--gold);font:28px/1 var(--ui)}
#reader.phone .adjust .plus{flex:0 0 clamp(133px,35cqw,176px);justify-content:space-between;gap:0;letter-spacing:0}
#reader.phone .adjust .plus span{flex:1;font:var(--small)/1.3 var(--ui);color:#dfe9cf}
#reader.phone .adjust .plus:after{content:'›';text-align:center;width:38px;color:var(--gold);font:28px/1 var(--ui)}
#reader.phone .adjust .toggle{flex:0 0 90px;justify-content:flex-end}
#reader.phone .toggle:after{
 content:'';width:35px;height:19px;border-radius:10px;background:
 radial-gradient(circle at 10px 50%,#d9ceb4 0 6px,transparent 7px),#3d5850;
 box-shadow:inset 0 0 0 1px #adc3b154
}
#reader.phone .toggle[aria-checked=true]:after{
 background:radial-gradient(circle at 25px 50%,#fff0c8 0 6px,transparent 7px),#397d64
}
#reader.phone .prefs .rows>button{padding-inline:4px;min-height:49px;border:0}
#reader.phone .prefs .rows>button:last-child{color:#edb298}

/* Inventory preserves the game's 5 x 3 cell positions. */
#reader.phone .bag{--gutter:clamp(9px,3.15cqw,23px)}
#reader.phone .bag .capline{flex-wrap:nowrap}
#reader.phone .bag .cap strong{font-size:clamp(19px,5.1cqw,27px);letter-spacing:0}
#reader.phone .bag .caption{letter-spacing:0;text-align:right}
#reader.phone .bag .range{display:flex;flex:none;align-items:center;gap:10px;
 color:#d1c5a4;font:normal var(--small)/1.25 var(--ui);letter-spacing:.035em}
#reader.phone .bag .range:before,#reader.phone .bag .range:after{
 content:'';height:1px;flex:1;background:linear-gradient(90deg,transparent,var(--line))
}
#reader.phone .bag .range:after{transform:rotate(180deg)}
#reader.phone .bag .rows{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(3px,1.1cqw,9px);flex:none}
#reader.phone .bag .rows button{
 border:0;box-shadow:none;gap:0;padding:1px 0 3px;flex-direction:column;justify-content:center;
 min-height:clamp(46px,14.8cqh,95px);background:linear-gradient(160deg,#305246b5,#1d4036a0);
 letter-spacing:0;line-height:1.15
}
#reader.phone .bag .rows button>span{
 font:normal clamp(11px,3.17cqw,16px)/1.24 var(--serif);max-width:100%;
 white-space:nowrap;overflow:hidden;text-overflow:ellipsis
}
#reader.phone .bag .rows button[data-on='true']{
 background:radial-gradient(ellipse at 50% 32%,#855632,#533922);
 box-shadow:inset 0 0 0 1px #e8c478
}
#reader.phone .bag .rows button[data-quantity]:after,#reader.phone .bag .rows button[data-badge]:before{
 position:absolute;background:#0c1e1dc9;color:#ffefc6;font:normal 11px/1.35 var(--ui);
 padding:0 3px;border-radius:2px;pointer-events:none
}
#reader.phone .bag .rows button[data-quantity]:after{content:attr(data-quantity);right:1px;bottom:calc(1.3em + 4px)}
#reader.phone .bag .rows button[data-badge]:before{content:attr(data-badge);left:1px;top:1px;background:#8e3827}
#reader.phone .bag .rows .picture{width:clamp(36px,min(11.6cqh,14cqw),73px)}
#reader.phone .bag .paper{gap:clamp(6px,2cqh,16px)}
#reader.phone .bag p{font:normal clamp(15px,4.25cqw,20px)/1.45 var(--serif);min-height:0;letter-spacing:0}
#reader.phone .bag .bar{gap:clamp(4px,1.6cqw,12px)}
#reader.phone .bag .bar button{font-size:clamp(16px,4.4cqw,21px)}
#reader.phone .bag .bar button.primary{flex-grow:1.24}

@container (max-width:352px){
 #reader.phone .leaf{--font:16px}
 #reader.phone .cap .caption{font-size:12px}
 #reader.phone .pick .rows button.line{gap:5px;letter-spacing:0}
 #reader.phone .pick .rows .picture{width:33px}
 #reader.phone .pick .rows button small{font-size:12px}
 #reader.phone .adjust .toggle{flex-basis:82px}
 #reader.phone .records .rows button{gap:8px;letter-spacing:.02em}
 #reader.phone .sign .portrait .picture{width:52px}
 #reader.phone .sign .cap{gap:10px}
 #reader.phone .sign .cap .caption{font-size:12px}
 #reader.phone .fact{font-size:14px}
 #reader.phone .adjust .plus{flex-basis:122px}
}
@container (max-height:417px){
 #reader.phone .leaf{--gap:8px;padding-block:11px}
 #reader.phone .cap{padding-bottom:6px}
 #reader.phone .pick .rows button{min-height:44px;padding-block:3px}
 #reader.phone .bag .rows button>span{position:absolute;clip-path:inset(50%);width:1px;height:1px}
 #reader.phone .bag .rows button[data-quantity]:after{bottom:2px}
 #reader.phone .bag .rows button{min-height:clamp(44px,15cqh,62px);padding:1px}
 #reader.phone .bag .rows .picture{width:clamp(37px,13.75cqh,56px)}
 #reader.phone .bag .range{font-size:12px}
 #reader.phone .records .rows button{min-height:clamp(53px,17.6cqh,74px);padding-block:3px}
 #reader.phone .records .rows{gap:4px}
 #reader.phone .records .save>small{margin-top:1px}
 #reader.phone .records p{font-size:13px}
 #reader.phone .opening .paper{gap:14px}
 #reader.phone .opening .rows{gap:6px}
 #reader.phone .opening .rows button{padding-block:6px}
 #reader.phone .narrative p{font-size:clamp(18px,5.2cqw,22px);line-height:1.63}
 #reader.phone .fact{min-height:31px}
 #reader.phone .records .rows button small{line-height:1.25}
 #reader.phone .bar{padding-top:6px}
}
/* With phone view locked, rotating a short screen must still expose the
   last five items. A swipe on the grid changes pages, not scroll position. */
@container (max-height:366px){
 #reader.phone .leaf.bag{
  --gap:clamp(2px,calc(6cqh - 13px),7px);
  --cell:clamp(32px,min(calc((100cqh - 129px)/3),calc(10cqh + 18px)),50px);
  padding-block:calc(var(--gap) + 2px)
 }
 #reader.phone .bag .cap{padding-bottom:var(--gap)}
 #reader.phone .bag .capline{gap:5px}
 #reader.phone .bag .cap strong{font-size:17px;line-height:1.15}
 #reader.phone .bag .cap .caption{font-size:12px}
 #reader.phone .bag .paper{gap:var(--gap)}
 #reader.phone .bag p{font-size:14px;line-height:1.25}
 #reader.phone .bag .rows{row-gap:var(--gap)}
 #reader.phone .bag .rows button{min-height:var(--cell)}
 #reader.phone .bag .rows .picture{width:calc(var(--cell) - 5px)}
 #reader.phone .bag .range{line-height:1.2}
 #reader.phone .bag .bar{padding-top:var(--gap)}
 #reader.phone .bag .bar button{min-height:44px}
}
/* When a locked phone is held sideways, stack three rows of 44px cells
   beside the item details. The page order and gesture surface stay intact.
   Battle bags have their own rail beside the field. */
@supports (grid-template-columns:subgrid){
 @media (orientation:landscape) and (min-width:530px) and (max-height:540px){
  body.phone-mode:not(.duel) #reader.phone[data-mode=bag]{
   --inset:max(10px,env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));
   --safe-top:max(53px,calc(env(safe-area-inset-top,0px) + 51px));
   --span:min(660px,calc(100vw - 2 * var(--inset)));
   left:calc(50% - var(--span) * .5);width:var(--span)
  }
  @container (min-width:444px){
   #reader.phone .leaf.bag{
    display:grid;width:100%;height:min(100%,240px);padding:7px 9px;
    grid-template-columns:minmax(185px,44fr) minmax(229px,56fr);
    grid-template-rows:auto minmax(0,1fr) 18px 44px;gap:5px 12px;
   }
   #reader.phone .bag .cap{grid-area:1/1;padding:0 0 5px;align-self:start}
   #reader.phone .bag .capline{flex-direction:column;align-items:start;gap:3px}
   #reader.phone .bag .cap strong{font-size:18px}
   #reader.phone .bag .caption{text-align:left;font-size:13px}
   #reader.phone .bag .paper{
    display:grid;grid-area:1/1/-1/-1;grid-template-columns:subgrid;grid-template-rows:subgrid;
    gap:inherit;overflow:visible;pointer-events:none
   }
   #reader.phone .bag .paper>*{pointer-events:auto}
   #reader.phone .bag p{
    grid-area:2/1;overflow:auto;font-size:15px;line-height:1.32;scrollbar-width:thin
   }
   #reader.phone .bag .range{grid-area:3/1;font-size:12px}
   #reader.phone .bag .rows{
    grid-area:1/2/-1/3;display:grid;grid-template-rows:repeat(3,minmax(44px,1fr));gap:3px 2px
   }
   #reader.phone .bag .rows button{min-height:44px}
   #reader.phone .bag .rows .picture{width:clamp(36px,calc(33cqh - 12px),63px)}
   #reader.phone .bag .bar{grid-area:4/1;gap:3px;border:0;padding:0}
   #reader.phone .bag .bar button{
    flex:1;min-width:44px;padding:0 1px;font-size:15px;letter-spacing:0
   }
  }
 }
}
@container (max-height:300px){
 #reader.phone .sign .portrait .picture{display:none}
 #reader.phone .sign .portrait .capline{flex-direction:row}
 #reader.phone .sign .paper{gap:8px}
 #reader.phone .sign .bar button{min-height:44px}
 #reader.phone .opening .bar{display:flex}
 #reader.phone .opening .rows button{min-height:44px}
 #reader.phone .opening .calligraphy canvas{max-width:180px}
}
@container (max-height:220px){
 #reader.phone .leaf.sign{padding-block:7px;--gap:5px}
 #reader.phone .sign .paper{gap:5px}
 #reader.phone .sign .cap strong{font-size:17px}
 #reader.phone .sign .name-ops button{min-height:44px}
 #phone-name-host,#reader.phone #phone-name-host #hero-name{min-height:46px;height:46px}
}
@container (max-height:184px){
 #reader.phone:not([data-caution='true']) .sign .cap{display:none}
}
@container (max-height:158px){
 #reader.phone .sign:focus-within .name-ops{display:none}
}
/* A landscape phone still uses the wide garden and the wide game.
   Only the two small character forms need the larger reader. */
body.short-setup #game{pointer-events:none}
#reader.phone.short-setup{
 --bottom-gap:6px;--safe-top:calc(env(safe-area-inset-top,0px) + 6px);
 --desired:var(--read-space);justify-content:center;
 padding-left:max(0px,calc(env(safe-area-inset-left,0px) - var(--read-left) + 8px))
}
#reader.phone.short-setup .leaf{
 width:100%;--gap:clamp(7px,2.65cqh,13px);--gutter:clamp(13px,4cqw,24px);
 --font:clamp(16px,4.4cqw,21px);--small:clamp(13px,3.3cqw,16px)
}
#reader.phone.short-setup .cap strong{font-size:clamp(21px,5.7cqw,27px)}
#reader.phone.short-setup .sign .paper{gap:var(--gap)}
#reader.phone.short-setup .bar{gap:clamp(6px,2cqw,12px)}
#reader.phone.short-setup .bar button{min-height:clamp(45px,14cqh,56px)}
#reader.phone.short-setup .sign .name-ops button{font-size:var(--font)}
#reader.phone.short-setup .roll .facts{
 grid-template-columns:repeat(4,minmax(0,1fr));column-gap:clamp(9px,3.3cqw,19px)
}
#reader.phone.short-setup .roll .fact{font-size:clamp(15px,3.93cqw,19px);min-height:clamp(32px,12cqh,50px)}
@container (min-height:262px){
 #reader.phone.short-setup .sign .portrait .picture{display:block;width:clamp(50px,17.5cqh,73px)}
 #reader.phone.short-setup .sign .portrait .capline{flex-direction:column}
}
@container (max-height:261px){
 #reader.phone.short-setup .roll .portrait .picture{display:none}
 #reader.phone.short-setup .roll .portrait .capline{flex-direction:row;align-items:center}
 #reader.phone.short-setup .leaf{--gap:5px;padding-block:7px}
}
@container (max-width:334px){
 #reader.phone.short-setup .roll .facts{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@container (max-height:176px){
 #reader.phone.short-setup .sign .name-ops{display:none}
 #reader.phone.short-setup .sign .cap strong{display:none}
}
`;

let stage,phone=false,shortSetup=false,phoneName,priorFront=-1;
function detachField(){
    if(field&&phoneName&&field.parentElement===phoneName)board.after(field);
    phoneName=null;
}
function editionChanged(compact=false){
    const next=compact||document.body.classList.contains('phone-mode');
    shortSetup=compact;
    document.body.classList.toggle('short-setup',compact);
    reader.classList.toggle('short-setup',compact);
    if(phone===next){
        geometryChanged=true;host.mark();return;
    }
    closeReader();
    active=null;
    phone=next;
    reader.classList.toggle('phone',phone);
    reader.removeAttribute('style');
    reader.removeAttribute('data-caution');
    geometryChanged=true;
    host.mark();
}
function phoneGeometry(){
    const r=(stage||board).getBoundingClientRect();
    const view=window.visualViewport;
    const top=Math.max(r.top,view?.offsetTop||0);
    const bottom=Math.min(r.bottom,innerHeight,view?view.height+view.offsetTop:innerHeight);
    reader.style.setProperty('--read-bottom',(innerHeight-bottom)+'px');
    let left=r.left,width=r.width;
    if(shortSetup){
        // A landscape keyboard can shrink the letterboxed game to a
        // fraction of the viewport. Use spare space beside it, keeping
        // both the edition switch and the tools physically tappable.
        const from=(view?.offsetLeft||0)+8;
        const to=Math.min(document.getElementById('tools').getBoundingClientRect().left-10,
            from+(view?.width||innerWidth)-16);
        width=Math.max(0,Math.min(to-from,536,Math.max(372,r.width*.66)));
        left=Math.max(from,Math.min(r.left+r.width*.033,to-width));
    }
    reader.style.setProperty('--read-left',left+'px');
    reader.style.setProperty('--read-width',width+'px');
    reader.style.setProperty('--read-space',Math.max(0,bottom-top)+'px');
    canShow=r.width>0&&bottom>top;
}

// Snapshot only the already-drawn images used by this page. The renderer
// retains ownership. No handles are pinned and no old UI sheets are read.
function picture(source,kind='picture',flip=false){
    const img=source&&globalThis.jyImages?.get(source);
    if(!img?.width||!img.height)return null;
    // Retain visible icons across cursor-only redraws without extending
    // the renderer's image lifetime. Handles are unique and monotonic.
    const key=source+'-'+Number(flip)+'-'+kind.replaceAll(' ','-');
    const prior=reader.querySelector('canvas[data-art="'+key+'"]');
    if(prior)return prior;
    const b=node('canvas',kind);
    b.dataset.art=key;
    const max=kind==='logo'?1080:kind==='picture face'?240:152;
    const scale=Math.min(1,max/Math.max(img.width,img.height));
    b.width=Math.max(1,Math.round(img.width*scale));b.height=Math.max(1,Math.round(img.height*scale));
    b.setAttribute('aria-hidden','true');
    const g=b.getContext('2d');
    if(!g)return null;
    if(flip){g.translate(b.width,0);g.scale(-1,1);}
    g.imageSmoothingEnabled=true;
    g.imageSmoothingQuality='high';
    g.drawImage(img,0,0,b.width,b.height);
    return b;
}
function isProfile(data){return data.mode==='stats'||data.mode==='martial';}
function flipPage(data,item){return item.index===(data.mode==='stats'?13:9);}
function cap(data){
    const header=node('header','cap');
    const art=data.mode==='notice'?null:picture(data.image,'picture face',data.mirror);
    if(art){header.classList.add('portrait');header.append(art);}
    const title=node('div','capline');
    if(data.title)title.append(headingName(data));
    if(data.caption)title.append(node('small','caption',data.caption));
    header.append(title);
    if(isProfile(data)){
        header.setAttribute('aria-live','polite');
        if(data.range)header.append(node('span','profile-index',data.range));
    }
    return header;
}
function phoneLogo(data){
    const line=node('div','calligraphy');
    const logo=picture(data.image,'logo');
    line.setAttribute('role','heading');
    line.setAttribute('aria-level','1');
    if(logo)line.append(logo);
    line.append(node('span',logo?'sr':'plain',data.title),node('span','seal',data.traditional?'重製':'重制'));
    return line;
}
function factsFor(data){
    const grid=node('div','facts');
    for(const [index,value] of data.facts.entries()){
        const parts=value.match(/^(.+?)(?:[：:]\s*|[\s　]+)(.+)$/);
        const fact=node('div','fact');
        if(parts){
            fact.append(node('span','',parts[1]),node('em',(data.highlights&(1<<index))?'high':'',parts[2]));
        }else fact.append(node('span','',value));
        grid.append(fact);
    }
    return grid;
}
function bindBag(rows,data){
    if(!host.api?.MenuSwipe)return;
    // Vertical movement over the actual grid keeps the same one-row and
    // three-row gestures as the upper canvas. Never interpret a swipe as use.
    rows.style.touchAction='none';
    let drag=null;
    rows.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0){drag=null;return;}
        drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    rows.addEventListener('pointercancel',()=>{drag=null;});
    rows.addEventListener('pointerup',e=>{
        if(!drag||drag.id!==e.pointerId||data!==active)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        drag=null;
        if(Math.abs(dy)<26||Math.abs(dy)<Math.abs(dx)*1.2)return;
        // The last page can contain just one item. Keep a full-page swipe
        // attainable within that shorter row even on a 320px-wide phone.
        const page=Math.max(33,rows.clientHeight*.6);
        const travel=(Math.abs(dy)>page?398:145)*Math.sign(dy);
        if(swipeMenu(host.api,660,530,660,530+travel)){
            e.preventDefault();host.mark();
        }
    });
}
function presentPhone(data){
    const mode=data.mode, same=mode===active?.mode;
    reader.dataset.mode=mode;
    reader.dataset.caution=!!data.caution;
    const previous=same&&['prefs','pick','shop','record'].includes(mode)?reader.querySelector('.paper')?.scrollTop:0;
    // A Chinese IME may synchronously send several changes. Editing must
    // never detach or replace the input being composed into.
    if(mode==='name'&&same&&field.parentElement===phoneName){
        Object.assign(active,data);
        const text=reader.querySelector('.caption');
        if(text)text.textContent=data.caption;
        const title=reader.querySelector('.cap strong');
        if(title)title.textContent=data.title;
        for(const item of data.actions){
            const span=reader.querySelector('button[data-key="'+item.key+'"] span');
            if(span)span.textContent=item.label;
        }
        return;
    }
    detachField();
    active=data;
    const category={title:'opening',name:'sign',load:'records',record:'records',talk:'narrative'}[mode]||mode;
    const leaf=node('div','leaf '+category);
    const paper=node('div','paper'),bar=node('div','bar');
    function send(item,left=false){
        if(data!==active||!host.active||reader.hidden)return;
        if(host.naming)field.blur();
        host.pointer(left?item.previousX:item.x,item.y,0);
        if(host.naming)field.value=host.api.Name();
        board.focus({preventScroll:true});
    }
    function control(item,cls='',left=false){
        const b=node('button',cls);
        b.type='button';b.dataset.key=item.key;b.dataset.index=item.index;
        b.dataset.on=!!item.selected;
        if(left){b.dataset.previous='true';b.dataset.key='prefPrevious';}
        if(item.selected)b.setAttribute('aria-current','true');
        tap(b,()=>send(item,left));
        return b;
    }
    function standard(item,primary=false){
        const b=control(item,primary?'primary':'');
        const pic=picture(item.image);
        if(pic)b.append(pic);
        b.append(node('span','',item.label));
        if(item.detail){
            b.classList.add('line');
            b.append(node('small','',item.detail));
        }
        return b;
    }
    function record(item){
        const b=control(item);
        const slot=item.index%16+1;
        const strings=item.label.split('　');
        const number=node('i','number',String(slot).padStart(2,'0'));
        number.setAttribute('aria-hidden','true');
        const save=node('span','save'),line=node('span');
        const level=item.detail.split('　')[0];
        line.append(node('span','',strings.slice(1).join('　')||item.label),node('span','origin',item.badge));
        const details=level+(item.more?'　'+item.more:'');
        save.append(line,node('small','',details));
        b.setAttribute('aria-label',item.label+' '+details+' '+(item.badge||''));
        b.append(number,save);
        return b;
    }
    function adjust(item){
        const row=node('div','adjust');
        const i=item.index;
        const label=node('label','',item.label);
        label.style.cursor='pointer';tap(label,()=>send(item));row.append(label);
        if([3,4,5,10].includes(i)){
            const toggle=control(item,'toggle');
            toggle.setAttribute('role','switch');
            toggle.setAttribute('aria-checked',String(item.detail==='开'||item.detail==='開'));
            toggle.setAttribute('aria-label',item.label);
            toggle.append(node('span','',item.detail));
            row.append(toggle);
        }else{
            const minus=control(item,'minus',true),plus=control(item,'plus');
            minus.textContent='‹';minus.setAttribute('aria-label',item.label+'−');
            plus.setAttribute('aria-label',item.label+' '+item.detail+' +');
            plus.append(node('span','',item.detail));
            row.append(minus,plus);
        }
        return row;
    }
    function slot(item){
        const b=standard(item);
        b.style.gridColumn=String(item.index%5+1);
        b.style.gridRow=String(Math.floor(item.index/5)+1);
        if(item.badge)b.dataset.badge=item.badge;
        if(item.count>1)b.dataset.quantity='×'+item.count;
        b.setAttribute('aria-label',item.label+(item.count>1?' ×'+item.count:'')+(item.badge?' '+item.badge:''));
        return b;
    }
    if(mode==='title'){
        paper.append(phoneLogo(data));
        const entries=data.rows.concat(data.actions);
        const rows=node('div','rows');
        const recent=entries.find(x=>x.key==='recent');
        const restart=entries.find(x=>x.key==='title'&&x.index===0);
        const load=entries.find(x=>x.key==='title'&&x.index===1);
        if(recent)rows.append(standard(recent,true));
        if(restart)rows.append(standard(restart,!recent));
        if(load)rows.append(standard(load));
        paper.append(rows);
        for(const item of [entries.find(x=>x.key==='settings'),entries.find(x=>x.key==='title'&&x.index===2)])
            if(item)bar.append(standard(item));
    }else if(mode==='name'){
        phoneName=node('div');phoneName.id='phone-name-host';
        const aux=node('div','name-ops');
        for(const item of data.actions)(item.key==='name'||item.key==='back'?bar:aux).append(standard(item,item.key==='name'));
        paper.append(cap(data),phoneName,aux);
    }else if(mode==='talk'){
        const voice=node('div',data.right?'voice right':'voice');
        const avatar=picture(data.image,'picture face',data.mirror);
        if(avatar)voice.append(avatar);
        if(data.title)voice.append(node('strong','',data.title));
        // The shared reader already removed the old fixed-width breaks.
        const text=node('p');
        // Keep a short name and both quotation marks together, even
        // alongside a floated portrait. Longer speech is free to wrap.
        let at=0;
        for(const part of data.body.matchAll(/“[^\n“”]{1,6}”/gu)){
            text.append(data.body.slice(at,part.index),node('span','phrase',part[0]));
            at=part.index+part[0].length;
        }
        text.append(data.body.slice(at));
        text.setAttribute('aria-live','polite');voice.append(text);
        paper.append(voice);
        for(const item of data.actions)bar.append(standard(item,true));
        if(data.actions.length===1)tap(paper,()=>send(data.actions[0]));
    }else{
        if(data.title||data.caption){
            const head=cap(data);
            if(mode==='ask'||mode==='notice')paper.append(head);
            else leaf.append(head);
        }
        if(mode==='notice'&&data.image){
            const art=picture(data.image);
            if(art)paper.append(art);
        }
        if(data.body){
            const text=node('p',mode==='help'?'instruction':'',data.body);
            paper.append(text);
        }
        if(data.facts.length)paper.append(factsFor(data));
        if(data.rows.length){
            const rows=node('div','rows');
            for(const item of data.rows){
                if(item.key==='pref'&&item.detail)rows.append(adjust(item));
                else if(item.key==='menuSlot')rows.append(slot(item));
                else if(mode==='load'||mode==='record')rows.append(record(item));
                else rows.append(standard(item));
            }
            if(mode==='bag')bindBag(rows,data);
            paper.append(rows);
        }
        if(mode==='bag'&&data.range)paper.append(node('div','range',data.range));
        for(const item of data.actions)bar.append(standard(item,isProfile(data)?flipPage(data,item):
            ['accept','continue','pref'].includes(item.key)||
            item.key==='menuKey'&&(item.index===13||item.index===89)));
        // Keep both navigation slots fixed, even when a page boundary
        // disables one of them. A second tap must never become Use.
        if(mode==='bag'&&bar.childElementCount>2){
            const paging=(a,b)=>bar.querySelector('[data-index="'+a+'"],[data-index="'+b+'"]');
            const ghost=label=>{
                const b=node('button','',data.traditional?label.replace('页','頁'):label);
                b.disabled=true;b.style.opacity='.42';return b;
            };
            bar.lastElementChild.before(paging(159,158)||ghost('上页'),paging(153,152)||ghost('下页'));
        }
        if(mode==='notice'&&data.actions.length===1){
            tap(paper,()=>send(data.actions[0]));
        }
    }
    leaf.append(paper);
    if(bar.childNodes.length)leaf.append(bar);
    releasePictures();
    reader.replaceChildren(leaf);
    reader.hidden=false;
    document.body.classList.add('reading');
    if(phoneName)phoneName.append(field);
    if(previous)paper.scrollTop=previous;
}
