import * as art from './art.mjs';
import {prepareLocals} from './art/locals.mjs';
import {controls} from './roam/control.mjs';
import {Town} from './town/walk.mjs';
import {companyFaces} from './town/company.mjs';
import {TownView} from './town/view.mjs';
import {TownHUD} from './town/hud.mjs';

// A freely walkable region. Only an explicit, reachable authored stop can
// request a visit. The caller owns plot gates, the old game and persistence.
export async function enterTown(root,place,ctx={}){
    const back={status:'back',key:null,position:ctx.spawn||null};
    if(ctx.signal?.aborted)return back;
    const events=new AbortController(),{signal}=events;
    const g=new Town(place,ctx),hud=new TownHUD(root,g,signal);
    let scene,input,observer,frame=0,last=0,active=true,resolve,reject;
    const completion=new Promise((ok,no)=>{resolve=ok;reject=no});
    const stop=()=>{
        if(active){active=false;resolve({...back,position:g.savePosition()})}
    };
    const resize=()=>{
        const changed=scene?.resize();
        hud.resize();input?.release();
        if(changed&&g.open)scene.draw(0);
    };
    let version=-1;
    function render(dt){
        if(version!==g.generation){
            version=g.generation;input?.release();
            scene?.clear();
            scene=new TownView(hud.canvas,g,art);
            hud.bind(scene);
        }
        // Freeze the street while a sheet is visible. The resize handler
        // repaints it only if its physical drawing buffer was reset.
        if(g.open&&hud.dialog===g.open)return;
        scene.draw(dt);hud.sync();
    }
    function tick(now){
        try{
            if(!active)return;
            if(!hud.host.isConnected){stop();return}
            const dt=Math.min(.1,Math.max(0,(now-(last||now))*.001));last=now;
            const axes=input.sample();
            for(let left=dt;left>1e-8&&!g.open&&!g.result;left-=1/90){
                g.advance(Math.min(left,1/90),axes);
                if(g.generation!==version)break;
            }
            if(g.result){
                if(g.natural&&['visit','pack','team','settings'].includes(g.result.status))resolve({...g.result,frame:scene.snapshot()});
                else resolve(g.result);
                return;
            }
            render(dt);
            frame=requestAnimationFrame(tick);
        }catch(err){reject(err)}
    }
    try{
        ctx.signal?.addEventListener('abort',stop,{once:true,signal});
        const faces=[g.hero.id,...g.stops.map(q=>q.face).filter(Number.isInteger)];
        if(g.natural)faces.push(...companyFaces(g.stops));
        // Reuse the sheets when returning from a conversation in the same
        // visit. The journal cancels this signal on leaving the town.
        const visit=ctx.signal||signal;
        const ready=Promise.all([art.prepareArt([...new Set(faces)],visit),prepareLocals(g,visit)]);
        await Promise.race([ready,completion]);
        if(!active)return await completion;
        input=controls(hud,signal,stop);hud.release=input.release;
        render(0);
        observer=new ResizeObserver(resize);observer.observe(hud.main);
        window.addEventListener('resize',resize,{signal});
        frame=requestAnimationFrame(tick);
        return await completion;
    }finally{
        active=false;events.abort();cancelAnimationFrame(frame);
        observer?.disconnect();input?.release();scene?.clear();hud.dispose();
    }
}
