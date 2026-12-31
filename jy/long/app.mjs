import {register,rememberTown,resumeTown,places,updateWorld,near,roomStops,byKey} from './progress.mjs';
import {sample} from './landmarks/projection.mjs';
import {installFindings} from './findings.mjs';
import {points} from './points.mjs';
import {installLandmarks} from './landmarks/landmarks.mjs';
import {openSaveMenu,returnFromTownPicker} from './save-menu.mjs';
import {openNativePanel,townTools} from './native-panel.mjs';
import {nativeBattles} from './native-battle.mjs';

const fieldStyles=`
#jy-expeditions{position:absolute;right:max(1.4%,env(safe-area-inset-right));top:var(--journey-top,80px);
 display:flex;align-items:center;background:#0c2825ed;z-index:6;border:1px solid #dfba7fc9;
 border-radius:5px;padding:0;box-shadow:0 2px 8px #0a171648;overflow:hidden;isolation:isolate}
#jy-expeditions[hidden],body.preparing #jy-expeditions,body.duel #jy-expeditions{display:none!important}
#jy-expeditions button{font:bold clamp(15px,1.32vw,22px)/1 var(--serif);color:#fcdca3;
 min-height:clamp(41px,3.1vw,54px);display:flex;align-items:center;gap:6px;justify-content:center;
 padding:3px 11px;touch-action:manipulation;cursor:pointer;white-space:nowrap}
#jy-expeditions button+button{background:#77412873;border-left:1px solid #d4af7266;padding-inline:12px}
#jy-expeditions button:active,#jy-expeditions button:hover{background:#91512e;color:white}
#jy-expeditions button:focus-visible{outline:2px solid #fff0b4;outline-offset:-3px}
#jy-expeditions svg{width:1.24em;height:1.24em;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
body.phone-mode #jy-expeditions{right:var(--travel-right)}
@media(max-width:520px){#jy-expeditions button{font-size:15px;height:42px;padding:0 8px;gap:4px}#jy-expeditions button+button{padding-inline:11px}}
@media(max-height:400px){#jy-expeditions button{min-height:36px;padding-inline:8px}#jy-expeditions button svg{width:17px;height:17px}}
/* On a wide stage, the two travel controls stay on the same baseline
   in the world, an original room and a town. Use the measured toolbar
   bounds: hiding a tool or changing the canvas scale changes its width. */
body:not(.phone-mode) #jy-expeditions[data-inline]{
 top:var(--travel-y);right:var(--travel-x);border:0;box-shadow:none;overflow:visible;
 gap:var(--travel-gap);background:transparent}
body:not(.phone-mode) #jy-expeditions[data-inline] button{
 font:normal clamp(14px,1.07cqw,23px)/1 var(--ui);background:#0e2221dd;
 border:1px solid #e6c48cbd;box-shadow:0 2px 5px #080f0e52,inset 0 0 0 2px #0c2423;
 min-height:0;height:var(--travel-size);padding:0 .81em 0 .67em;gap:.28em;
 color:#ffe1a5;border-radius:40px}
body:not(.phone-mode) #jy-expeditions[data-inline] [data-atlas]{padding:0;width:var(--travel-size)}
body:not(.phone-mode) #jy-expeditions[data-inline] [data-atlas] svg{width:52%;height:52%}
body:not(.phone-mode) #jy-expeditions[data-inline] [data-journal] svg{width:1.24em;height:1.24em}
body:not(.phone-mode) #jy-expeditions[data-inline] button:is(:hover,:active){background:#755032;border-color:#f5d197}
body:not(.phone-mode) #stage>#jy-expeditions[data-inline]{opacity:.76;transition:opacity .2s}
body:not(.phone-mode) #stage>#jy-expeditions[data-inline]:is(:hover,:focus-within){opacity:1}
@media (pointer:fine){
 body.idle:not(.phone-mode) #stage>#jy-expeditions[data-inline]:not(:hover,:focus-within){opacity:0}
}
#journey-frame{position:fixed;inset:0;width:100%;height:100%;isolation:isolate;background:#102824;z-index:51000;
 touch-action:none;overflow:hidden;overscroll-behavior:none;--ui:"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif;
 --serif:"STKaiti","KaiTi","Songti SC","SimSun",serif}
#journey-frame[data-underlay]{background:transparent}
#stage[inert]>.long-finds,#stage[inert]>#traveller,#stage[inert]>#tools{visibility:hidden}
#journey-frame .loading-entry{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:22px;
 font:600 20px var(--serif);color:#ffdb9c}
#journey-frame .loading-entry button{padding:12px 24px;border:1px solid #ecc383;border-radius:4px;cursor:pointer}
`;
const fieldHtml=`<button type="button" data-journal title="天书行记（J）" aria-label="天书行记">
<svg viewBox="0 0 24 24"><path d="M3 6l13-3 4 1.5v14L7 22l-4-2zm4 16V8l13-3.5M3 6l4 2m3 3l7-2m-7 5l6-1.5"/></svg>
<span>行记</span></button>
<button type="button" data-atlas title="江湖舆图（M）" aria-label="江湖舆图">
<svg viewBox="0 0 24 24"><path d="M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15M4 12l2-3 2 2m8 4l3-4 2 3"/></svg>
</button>`;

export function installJourney({api,active,notify,pause,clear,lock,cue,drive,setSpeed}){
    const info=register(),events=new AbortController(),signal=events.signal;
    const css=document.createElement('style');css.textContent=fieldStyles;document.head.append(css);
    const stage=document.getElementById('stage'),tools=document.getElementById('tools');
    const nav=document.createElement('nav');nav.id='jy-expeditions';nav.hidden=true;
    nav.setAttribute('aria-label','加强版行旅');nav.innerHTML=fieldHtml;stage.append(nav);
    const speed=()=>api.DoubleWalk?.()?2:1;
    // The walkable additions borrow the same saved camera setting as the
    // world. Only ask for the snapshot on entry or an explicit F2 press.
    const lens=cycle=>{
        if(cycle){api.Key(-2,true,false);api.Key(-2,false,false);}
        const {prefs,notice}=JSON.parse(api.View());
        return {zoom:prefs.Magnify,label:notice};
    };
    let opened=false,saving=false,ready=false,epoch=-1,lastAt=-Infinity,lastSignature='',wasVisible=false;
    let finishPicker=null;
    let run=null,press=0,lastGuide=false,opening=0;
    const state=()=>{
        const s=JSON.parse(api.LongSnapshot());
        if(s.kind==='world')s.boat=!!sample(api.LongMap())?.boat;
        return s;
    };
    const allow=()=>!opened&&!saving&&active()&&!document.body.hidden&&!signal.aborted;
    const field=installFindings({api,host:stage,speed,
        read:scene=>({stops:roomStops(info.state,run,scene)}),
        enter:(scene,key)=>{
            if(!ready||!allow())return false;
            const s=state();
            if(!s.free||s.run!==run?.run||!roomStops(info.state,s,scene).some(q=>q.key===key))return false;
            const p=places.get(byKey.get(key)?.node.at);
            if(!p||!near(p,s))return false;
            open('find',p,key).catch(e=>console.error('未能进入这段故事',e));
            return true;
        }
    });
    const map=installLandmarks({host:stage,canvas:document.getElementById('game'),points,api,
        getState:state,enter:p=>open('town',p),active:()=>ready&&allow()});
    function align(){
        const r=stage.getBoundingClientRect(),t=tools.getBoundingClientRect();
        const inline=r.width>=840&&t.left-r.left>r.width*.45&&t.height>=34&&t.height<=84;
        nav.toggleAttribute('data-inline',inline);
        if(inline){
            const gap=parseFloat(getComputedStyle(tools).columnGap)||7;
            for(const [name,n]of Object.entries({x:r.right-t.left+gap,y:t.top-r.top,size:t.height,gap})){
                const prop='--travel-'+name,value=n+'px';
                if(nav.style.getPropertyValue(prop)!==value)nav.style.setProperty(prop,value);
            }
        }
        const y=Math.max(8,Math.ceil(t.bottom-r.top)+7);
        if(nav.style.getPropertyValue('--journey-top')!==y+'px')nav.style.setProperty('--journey-top',y+'px');
    }
    const ro=new ResizeObserver(align);
    ro.observe(tools);ro.observe(stage);
    window.addEventListener('jy:edition',align,{signal});
    window.addEventListener('resize',align,{signal});
    const saveWatch=e=>{
        // The bookmark is consumed on returning to the room. Writing to the
        // local database may finish one frame later. Compare actual progress.
        const saved=JSON.parse(e.detail);
        delete saved.stay;
        const current={...info.state};delete current.stay;
        if(JSON.stringify(saved)===JSON.stringify(current))info.saved();
    };
    window.addEventListener('jy:long-saved',saveWatch,{signal});
    window.addEventListener('beforeunload',e=>{
        if(!info.dirty||!run||run.slot<0)return;
        e.preventDefault();e.returnValue='';
    },{signal});
    function guide(id){
        if(lastGuide===id)return;
        lastGuide=id;map.guide(id);
    }
    function observe(s){
        if(s.run>0&&s.slot>=0)drive.longRun(s.slot,s.run);
        if(epoch!==info.epoch){
            run=null;epoch=info.epoch;lastSignature='';lastGuide=false;
        }
        if(s.run>0&&s.slot>=0)run=s;
        if(!run||!s.free)return;
        const sig=[s.kind,s.scene,s.x,s.y,s.boat,s.run,s.scriptSeq,s.party.map(q=>q.id).join(','),Object.keys(s.items).join(',')].join(':');
        if(sig!==lastSignature){
            lastSignature=sig;
            updateWorld(info.state,s);
        }
        guide(info.state.guide);
    }
    let nativePanel=null;
    const battles=nativeBattles({api,pause,clear:clearInput,cue});
    function sync(t,flags){
        if(battles?.tick())return;
        if(signal.aborted||opened)return;
        ready=true;
        if(nativePanel){
            if(!allow()||nativePanel(t,flags)){nav.hidden=true;field.hide();return}
            nativePanel=null;lastAt=-Infinity;wasVisible=false;
        }
        if(finishPicker&&allow()&&!finishPicker(t))finishPicker=null;
        const entering=(flags&16)!==0&&(flags&(2|4|8|32|128))===0;
        if(!allow()||!entering){
            nav.hidden=true;wasVisible=false;lastAt=-Infinity;field.hide();
            return;
        }
        if(t<lastAt||t-lastAt>=185||!wasVisible){
            const s=state();lastAt=t;observe(s);
            if(s.free&&info.state.stay){
                const resume=resumeTown(info.state,s);
                delete info.state.stay;
                finishPicker=null;
                if(resume){
                    open('town',resume.place,null,resume.position).catch(e=>console.error('未能回到上次驻足的地方',e));
                    return;
                }
            }
            if(s.slot<0||!['scene','world'].includes(s.kind)){nav.hidden=true;wasVisible=false;field.hide();return}
            if(!wasVisible){align();wasVisible=true}
            nav.hidden=false;
        }
        field.tick();
    }
    function clearInput(){clear();window.dispatchEvent(new Event('jy:inspect'))}
    async function goSave(s,position){
        const stay=rememberTown(info.state,s,position);
        if(stay)info.state.stay=stay;
        saving=true;lock(true);clearInput();
        try{
            const result=await openSaveMenu(api,{active:()=>!opened&&active(),signal});
            if(stay&&result.ok)finishPicker=returnFromTownPicker(api,s);
            if(!result.ok&&result.message)notify(result.message);
        }finally{saving=false;lock(false);clearInput();lastAt=-Infinity}
    }
    async function open(page='books',place=null,encounterKey=null,position=null){
        if(!allow()||!ready)return;
        let s=state();
        const request=++opening;
        const travelling=s=>s.slot>=0&&s.page==='Play'&&(s.kind==='world'||s.kind==='scene');
        if(!s.free&&!place&&(page==='books'||page==='atlas')&&travelling(s)){
            // Keep the first tap. Let the current tile settle without sending
            // a key to an arrival event, a new scene, or another save slot.
            const initial=s,deadline=performance.now()+560;
            clearInput();
            do{
                await new Promise(requestAnimationFrame);
                if(request!==opening||!allow()||nav.hidden||performance.now()>deadline)return;
                s=state();
                if(!travelling(s)||s.run!==initial.run||s.scriptSeq!==initial.scriptSeq||
                   s.kind!==initial.kind||s.scene!==initial.scene)return;
            }while(!s.free);
        }
        if(!s.free||s.slot<0||!(s.kind==='world'||s.kind==='scene'))return;
        if(place&&!near(place,s))return;
        observe(s);opened=true;press=performance.now();
        const currentEpoch=info.epoch;
        const journal=document.createElement('div');journal.id='journey-frame';journal.tabIndex=-1;
        journal.setAttribute('role','dialog');journal.setAttribute('aria-modal','true');journal.setAttribute('aria-label','天书行记');
        if(page==='find'||page==='town')journal.dataset.underlay='';
        else journal.innerHTML='<div class="loading-entry">翻开行记…</div>';
        nav.hidden=true;
        clearInput();pause(true);
        document.body.append(journal);journal.focus({preventScroll:true});
        const trip=new AbortController();const cancel=()=>trip.abort();
        signal.addEventListener('abort',cancel,{once:true});
        let next;
        try{
            const {runJournal}=await import('./reader.mjs');
            if(!trip.signal.aborted)next=await runJournal(journal,{info,snapshot:s,page,place,encounterKey,position,
                speed:speed(),setSpeed,lens,cue,signal:trip.signal,
                battleSpeed:()=>api.DoubleBattle?.()?2:1,setBattleSpeed:n=>api.SetDoubleBattle?.(n===2),
                nativeBattle:battles?.forJournal(journal,s,trip.signal),
                mountTools:townTools({root:journal,stage,nav,tools,align,signal:trip.signal})});
        }catch(e){
            console.error('新篇加载中止',e);
            notify('新篇暂时没能打开。已保留本次游玩进度。');
        }finally{
            trip.abort();signal.removeEventListener('abort',cancel);journal.remove();
            opened=false;lastAt=-Infinity;wasVisible=false;lastSignature='';
            if(!signal.aborted){pause(false);guide(info.state.guide);map.refresh()}
        }
        if(!next||currentEpoch!==info.epoch||signal.aborted)return;
        if(next.notice)notify(next.notice);
        if(next.status==='pack'||next.status==='team'||next.status==='settings'){
            const stay=rememberTown(info.state,s,next.position);
            if(!stay){notify('无法记住城内位置');return}
            info.state.stay=stay;
            finishPicker=null;clearInput();
            nativePanel=openNativePanel({stage,api,info,origin:s,state,next,signal,notify});
            return;
        }
        if(next.status==='save')return goSave(s,next.position);
        if(next.status==='walk'){
            requestAnimationFrame(()=>{
                if(!allow()||epoch!==currentEpoch)return;
                if(!map.walkTo(next.id))notify('已标记'+(places.get(next.id)?.title||'目标')+'，请在大地图启程');
            });
        }
    }
    const launch=which=>open(which).catch(err=>{console.error('新篇异常',err);notify('新篇暂时无法打开')});
    nav.addEventListener('click',e=>{
        if(performance.now()-press<250)return;
        if(e.target.closest('[data-journal]'))launch('books');
        if(e.target.closest('[data-atlas]'))launch('atlas');
    },{signal});
    window.addEventListener('keydown',e=>{
        if(e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||!allow()||nav.hidden)return;
        if(!['KeyJ','KeyM'].includes(e.code)||e.target?.closest?.('input,textarea,dialog'))return;
        e.preventDefault();e.stopImmediatePropagation();launch(e.code==='KeyM'?'atlas':'books');
    },{capture:true,signal});
    return {sync,cityTap:map.cityTap,dispose(){events.abort();field.dispose();map.dispose();ro.disconnect();nav.remove();css.remove()}};
}


