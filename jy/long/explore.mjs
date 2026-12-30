import * as art from './art.mjs';
import {prepareLocals} from './art/locals.mjs';
import {Expedition,knownFacts,normalize} from './roam/game.mjs';
import {Scene} from './roam/scene.mjs';
import {HUD} from './roam/hud.mjs';
import {FieldHUD} from './roam/field.mjs';
import {controls} from './roam/control.mjs';

// The caller owns story progression. Nothing here opens save slots, changes
// party statistics or commits clues before the player has actually read them.
export async function explore(root,spec,ctx={}){
    const prior=knownFacts(normalize(spec),ctx.found);
    if(ctx.signal?.aborted)return {status:'back',found:prior};
    const events=new AbortController();
    const ui=ctx.natural===true?new FieldHUD(root,events.signal):new HUD(root,events.signal);
    let frame=0,game,scene,control,observer;
    let done,fail,active=true;
    const completion=new Promise((ok,no)=>{done=ok;fail=no});
    function stop(){
        if(!active)return;
        active=false;
        const result=game?.result||{status:'back',found:game?.found.slice()||prior};
        if(game?.fieldVisit&&result.status==='arrived'){
            try{done({...result,frame:scene.frame()})}catch(e){fail(e)}
        }else done(result);
    }
    const freeze=()=>{control?.release()};
    const resize=()=>{scene?.resize();ui.resize();freeze()};
    let last=0,wasFrozen=false;
    function reset(initial){
        scene?.clear();
        game=initial||new Expedition(spec,{...ctx,found:game.found,fromStart:true});
        scene=new Scene(ui.canvas,game,art);
        ui.bind(game,scene);last=0;
        wasFrozen=false;
        scene.draw(0);ui.sync();ui.ready();
    }
    function tick(ms){
        try{
            if(!active)return;
            if(game.result){stop();return}
            if(!ui.host.isConnected){stop();return}
            const dt=Math.min(.1,Math.max(0,(ms-(last||ms))*.001));last=ms;
            const input=control.sample();
            for(let seconds=dt;seconds>1e-8;seconds-=1/90){
                game.advance(Math.min(seconds,1/90),input);
                if(game.open&&!game.inline||game.result)break;
            }
            if(game.frozen&&!wasFrozen)freeze();
            wasFrozen=!!game.frozen;
            if(!game.open||game.inline||ui.generation!==game.generation){
                scene.draw(dt);ui.sync();ui.generation=game.generation;
            }
            frame=requestAnimationFrame(tick);
        }catch(e){fail(e)}
    }
    try{
        ctx.signal?.addEventListener('abort',stop,{once:true,signal:events.signal});
        // Decide who is actually on this floor before requesting any figures.
        // Keep the pending board private so aborting a load cannot return a blank frame.
        const initial=new Expedition(spec,{...ctx,found:prior});
        const ready=Promise.all([art.prepareArt(initial.actorIds),prepareLocals(initial)]);
        await Promise.race([ready,completion]);
        if(!active)return await completion;
        reset(initial);control=controls(ui,events.signal,reset);
        observer=new ResizeObserver(resize);observer.observe(ui.main);
        window.addEventListener('resize',resize,{signal:events.signal});
        frame=requestAnimationFrame(tick);
        return await completion;
    }finally{
        active=false;
        cancelAnimationFrame(frame);
        events.abort();
        observer?.disconnect();
        control?.release();scene?.clear();ui.dispose();
    }
}
