// Use the exact floor and depth sorting of a playable scene during its lead-in.
// Nothing in this file owns a timer, a key handler, or a saved game.
import * as art from './art.mjs';
import {prepareLocals} from './art/locals.mjs';
import {faces} from './catalog.mjs';
import {Expedition} from './roam/game.mjs';
import {Scene} from './roam/scene.mjs';

function at(name,x,y,dir=[1,0],id=faces[name]){
    return !id?null:{id,name,x,y,dir,lastMove:-10,phase:0};
}
function arrangeCamp(g,beat){
    // 书剑恩仇录（中）2303–2329. The white-clad girl comes out of
    // the group. The man she chooses isn't revealed until the last lines.
    const ribbon=beat==='ribbon',sing=beat==='sing';
    const chen=faces['陈家洛·回疆']??faces.陈家洛;
    g.people=[
        at('木卓伦',4.31,6.73),
        at('霍青桐',4.57,5.49),
        at('霍阿伊',5.41,4.07,[.2,1]),
        at('香香公主',ribbon?7.31:sing?5.32:4.22,ribbon?5.32:sing?8.07:7.85),
        at('陈家洛',8.33,5.05,[0,1],chen)
    ].filter(Boolean);
    g.hero.dir=[-1,-.7];
}
export async function storyFrame(root,spec,ctx,beat='visit'){
    if(ctx.signal?.aborted||!root?.isConnected)return null;
    const g=new Expedition(spec,ctx);
    if(g.spec.id==='15202-1'&&beat!=='visit')arrangeCamp(g,beat);
    await Promise.all([art.prepareArt(g.actorIds),prepareLocals(g)]);
    if(ctx.signal?.aborted||!root.isConnected)return null;
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='visibility:hidden;position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    root.appendChild(canvas);
    let scene;
    try{
        scene=new Scene(canvas,g,art);
        if(!scene.size)return null;
        // Match the settled camera on the first frame. Avoid a visible glide
        // when opening a saved conversation near a wall.
        scene.center=scene.framed(g.hero);
        const out=scene.frame();
        out.dataset.floor=spec.id;
        out.dataset.beat=beat;
        return out;
    }finally{
        scene?.clear();
        canvas.remove();
    }
}

