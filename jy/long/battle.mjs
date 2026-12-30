import {prepareFigures} from './tactics/tableau.mjs';
import {create} from './tactics/field.mjs';
import {Encounter} from './tactics/encounter.mjs';
import {sheet} from './tactics/lacquer.mjs';
import {NaturalEncounter} from './tactics/natural.mjs';
import {orderSheet} from './tactics/orders.mjs';

// A battle owns only this subtree and its copied roster. A defeat can be
// retried here without a second entry into the story or a save-file write.
export async function playBattle(root,spec={},ctx={}){
    if(ctx.signal?.aborted)return {status:'back',turns:0};
    const signals=new AbortController();
    const host=document.createElement('section');
    const natural=ctx.natural===true;
    host.className=natural?'jy-duel jd-classic':'jy-duel';host.tabIndex=-1;
    host.setAttribute('aria-label',String(spec.title||'战场'));
    const style=document.createElement('style');
    style.textContent=natural?sheet+orderSheet:sheet;
    const loading=document.createElement('div');
    loading.className='jd-wait';
    const name=document.createElement('strong');name.textContent=spec.title||'狭路相逢';
    const info=document.createElement('small');info.textContent='布阵中…';
    loading.append(name,info);host.append(style,loading);
    const previous=document.activeElement;
    root.replaceChildren(host);
    host.focus({preventScroll:true});
    let scene=null;
    return new Promise((resolve,reject)=>{
        const finish=(status,turns,error)=>{
            if(signals.signal.aborted)return;
            signals.abort();
            scene?.dispose();
            host.remove();
            if(previous?.isConnected)previous.focus?.({preventScroll:true});
            if(error)reject(error);
            else resolve({status,turns});
        };
        ctx.signal?.addEventListener('abort',()=>finish('back',scene?.g.turn??0),{once:true,signal:signals.signal});
        const initial=create(spec,ctx);
        const open=async()=>{
            try{await prepareFigures(initial);}
            catch{
                if(signals.signal.aborted)return;
                info.textContent='战场画面未能载入';
                const retry=document.createElement('button'),back=document.createElement('button');
                retry.type=back.type='button';retry.textContent='重新载入';back.textContent='返回';
                retry.className='jd-primary';back.className='jd-neutral';
                retry.onclick=()=>{retry.remove();back.remove();info.textContent='布阵中…';open();};
                back.onclick=()=>finish('back',0);
                loading.append(retry,back);retry.focus();return;
            }
            if(signals.signal.aborted)return;
            loading.remove();
            const Board=natural?NaturalEncounter:Encounter;
            try{scene=new Board(host,spec,ctx,signals.signal,finish,initial);}
            catch(error){finish('back',0,error);}
        };
        void open();
    });
}
