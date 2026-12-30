import {create,waiting} from './field.mjs';
import {battleArea} from './placement.mjs';
import {Tableau,prepareFigures} from './tableau.mjs';

// The reader owns the returned, detached canvas. Never create an Encounter
// here: that would start the keyboard, sound and turn loop before the choice.
export async function battleFrame(root,spec,ctx={},{after=false}={}){
    ctx.signal?.throwIfAborted();
    const g=create(spec,ctx);
    await prepareFigures(g,after);
    ctx.signal?.throwIfAborted();
    const bounds=root?.getBoundingClientRect(),canvas=document.createElement('canvas');
    const w=bounds?.width||innerWidth,h=bounds?.height||innerHeight;
    const view=new Tableau(canvas,g,after);
    try{
        const active=waiting(g)[0]||g.leader;
        view.classic=true;
        view.resize(w,h,battleArea(w,h,g.party.length));
        view.focus(active.p,true);
        view.draw({still:true,busy:true,active,after},0,null,0);
    }finally{view.dispose(true);}
    canvas.style.pointerEvents='none';
    canvas.setAttribute('aria-hidden','true');
    return canvas;
}
