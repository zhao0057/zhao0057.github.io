// A town lends its frozen background to the original game. The live game
// still owns the hit boxes, inputs, item effects, party and save operations.
function backdrop(stage,frame,api){
    if(!frame?.width||!frame?.height||!api.LongOverlay)return null;
    const layer=document.createElement('div'),hud=document.createElement('canvas');
    layer.id='long-native-panel';
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0';
    const fill='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    frame.style.cssText=fill+';object-fit:cover';
    hud.style.cssText=fill;
    const paint=hud.getContext('2d');
    if(!paint)return null;
    layer.append(frame,hud);stage.append(layer);
    let previous;
    return {
        remove(){layer.remove()},
        update(flags){
            // The accessible HTML reader owns small screens and yes/no
            // prompts. Never show a second painted copy under that dialog.
            const reader=document.getElementById('reader');
            const id=api.LongOverlay();
            hud.hidden=!id||!!(flags&0x8000)||!!reader&&!reader.hidden;
            if(hud.hidden)return;
            const revision=api.LongOverlayRevision?.();
            if(revision!==undefined&&revision===previous)return;
            const src=globalThis.jyImages?.get(id);
            layer.hidden=!src;
            if(!src)return;
            if(hud.width!==src.width||hud.height!==src.height){
                hud.width=src.width;hud.height=src.height;
            }
            // Ink reuses one transparent sheet for multiple selections.
            paint.globalCompositeOperation='copy';
            paint.drawImage(src,0,0);
            previous=revision;
        }
    };
}

// Yield control back to the normal resumeTown path only once the DOS menu
// has actually opened and closed. HotAction(1) queues several key presses.
export function openNativePanel({stage,api,info,origin,state,next,signal,notify}){
    const epoch=info.epoch,v=info.state,stay=v.stay;
    let layer,seen=false,started,last=0;
    const finish=(returning=false)=>{
        signal.removeEventListener('abort',abort);
        layer?.remove();
        if(!returning&&info.state===v&&v.stay===stay)delete v.stay;
        return false;
    };
    const abort=()=>finish();
    const same=s=>s.kind==='world'&&s.run===origin.run&&s.slot===origin.slot&&
        s.x===origin.x&&s.y===origin.y&&!s.notifyFailed;
    try{
        layer=backdrop(stage,next.frame,api);
        signal.addEventListener('abort',abort,{once:true});
        if(next.status==='settings'){
            api.Key(-1,true,false);api.Key(-1,false,false);
        }else api.HotAction(next.status==='pack'?1:2);
    }catch(e){
        finish(true);notify('暂时无法打开菜单');
        return null;
    }
    return (t,flags)=>{
        if(epoch!==info.epoch||v.stay!==stay||signal.aborted)return finish();
        // Battle, a change of map and title screens belong to the
        // original game. A freshly loaded slot may have a bookmark of its own.
        const front=(flags>>8)&15;
        if((flags&(2|8|32|0xff0000))||(front>0&&front<=4))return finish();
        started??=t;
        try{
            layer?.update(flags);
            const travel=!!(flags&16);
            if(seen&&!travel&&t-last<180)return true;
            last=t;
            const s=state();
            if(!same(s))return finish();
            if(s.page==='Panel'||front>=5)seen=true;
            if(travel&&s.free&&seen)return finish(true);
            if(!seen&&t-started>1200){
                notify('暂时无法打开菜单');
                return finish(travel&&s.free);
            }
            return true;
        }catch(e){
            console.warn('无法继续显示城镇菜单',e);
            return finish();
        }
    };
}

// Move the existing controls, including their sound, save and display
// handlers, out of the paused (inert) map for the lifetime of a town HUD.
export function townTools({root,stage,nav,tools,align,signal}){
    const panel=document.getElementById('panel');
    const capture={signal,capture:true};
    let mounted=null;
    function settings(){
        if(panel?.open)document.getElementById('close-tools')?.click();
        mounted?.action('settings');
    }
    // Register before the town installs its movement keys. A browser
    // dialog remains in charge of Escape, tabbing and button activation.
    window.addEventListener('keydown',e=>{
        if(!mounted)return;
        if(panel?.open){e.stopImmediatePropagation();return}
        if(mounted.layer.hidden||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
        if(e.code==='F1'){
            e.preventDefault();e.stopImmediatePropagation();
            if(!e.repeat)settings();
        }else if(mounted.layer.contains(e.target)&&['Space','Enter','NumpadEnter'].includes(e.code)){
            e.stopImmediatePropagation();
        }
    },capture);
    panel?.addEventListener('click',e=>{
        if(!mounted||!e.target.closest?.('[data-key="F1"]'))return;
        e.preventDefault();e.stopImmediatePropagation();settings();
    },capture);
    return (action,release,leave)=>{
        mounted?.dispose();
        if(signal.aborted||!tools||!nav||!stage||typeof action!=='function')return;
        const stop=new AbortController(),listen={signal:stop.signal};
        const town=root.querySelector('.long-town');
        const mask=town?.shadowRoot?.querySelector('.mask');
        const layer=document.createElement('div');
        layer.id='long-town-tools';
        layer.style.cssText='position:absolute;z-index:12;pointer-events:none;container-type:inline-size';
        const style=document.createElement('style');
        style.textContent=`
#long-town-tools #tools,#long-town-tools #jy-expeditions{pointer-events:auto}
#long-town-tools #tools{opacity:1}
body:not(.phone-mode) #long-town-tools #tools{top:max(2.45%,env(safe-area-inset-top));right:max(1.4%,env(safe-area-inset-right))}
body:not(.phone-mode) #long-town-tools #tools :is(#find,#party){display:grid}
`;
        layer.append(style);
        // Keep the town's own contextual exit in the shared toolbar. Its
        // label changes with each doorway and the whole button leaves with us.
        if(leave)nav.prepend(leave);
        const replace=[tools,nav].map(node=>{
            const slot=document.createComment(node.id),hidden=node.hidden;
            node.replaceWith(slot);node.hidden=false;layer.append(node);
            return ()=>{node.hidden=hidden;slot.replaceWith(node)};
        });
        root.append(layer);
        window.dispatchEvent(new CustomEvent('jy:town-tools',{detail:true}));
        function arrange(){
            layer.hidden=!!town?.dataset.view||!!mask&&!mask.hidden;
            if(layer.hidden)return;
            const a=stage.getBoundingClientRect(),b=root.getBoundingClientRect();
            Object.assign(layer.style,{left:a.left-b.left+'px',top:a.top-b.top+'px',
                width:a.width+'px',height:a.height+'px'});
            align();
        }
        const motions=new MutationObserver(arrange),layout=new ResizeObserver(arrange);
        if(town)motions.observe(town,{attributes:true,attributeFilter:['data-view']});
        if(mask)motions.observe(mask,{attributes:true,attributeFilter:['hidden']});
        layout.observe(stage);layout.observe(root);
        window.addEventListener('jy:edition',arrange,listen);
        layer.addEventListener('click',e=>{
            const b=e.target.closest('button');
            if(!b||layer.hidden||panel?.open)return;
            // The original web controls clear the DOS input queue. A town
            // also owns a walk target and its own set of held arrows.
            if(b.id==='open-tools'||b.id==='edition'){release?.();return}
            const command=b===leave?'leave':b.hasAttribute('data-journal')?'bag':b.hasAttribute('data-atlas')?'map':
                ({pack:'pack',party:'team',find:'act','move-speed':'speed'})[b.id];
            if(!command)return;
            e.preventDefault();e.stopImmediatePropagation();action(command);
        },{...listen,capture:true});
        const dispose=()=>{
            if(stop.signal.aborted)return;
            signal.removeEventListener('abort',dispose);stop.abort();
            motions.disconnect();layout.disconnect();
            leave?.remove();replace.forEach(restore=>restore());layer.remove();mounted=null;
            window.dispatchEvent(new CustomEvent('jy:town-tools',{detail:false}));
        };
        mounted={layer,action,dispose};
        signal.addEventListener('abort',dispose,{once:true});
        arrange();
        return dispose;
    };
}
