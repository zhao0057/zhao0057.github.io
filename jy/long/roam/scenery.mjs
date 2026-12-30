import {board} from './floors.mjs';
import {woodcut} from './woodcuts.mjs';
import {subjectArt} from './subjects.mjs';
import {houses} from './venues.mjs';
import {facade} from '../town/houses.mjs';
import {furnish} from '../town/chambers.mjs';
import {clamp} from './terrain.mjs';
import {campArt,flame} from './bonfire.mjs';
import {relic} from './relics.mjs';
import {keepsake} from './keepsakes.mjs';

// The base and the proscenium pieces use the same canonical tile as Scene.
// Only visible silhouettes in front of the party, clue or route lose opacity.
const large=new Set(['gatehouse','platform','pagoda','arch','pavilion','camp','royalArch','inscription']);
const trees=new Set(['tree','pine','plum','bamboo','willow','ginkgo']);
function extent(q,fig){
    const k=q.kind;
    if(k==='feltTent')return [1.02,1.06];
    if(k==='blaze')return [.41,.97];
    if(houses.has(k)||large.has(k)||k==='snowinn'||k==='waterfall')return [1.4,(fig?.foot||244)/128];
    if(trees.has(k))return [.67,1.83];
    if(k==='doublecage')return [1.04,1.61];
    if(k==='memorial'||k==='statue'||k==='screen'||k==='bookcase'||k==='column')return [.49,1.46];
    if(q.low)return [.23,.24];
    return [.463,.9];
}
export function stageMap(g,game,art){
    const base=board(g);
    const props=new Map();
    const baked=q=>q.kind==='yellowroses'||g.venue.stage==='roof'&&q.kind==='gatehouse';
    for(const q of g.props){
        if(baked(q))continue;
        const opt={...q,house:houses.has(q.kind),large:large.has(q.kind),key:q.seed||1};
        let fig=campArt(q)||relic(q)||keepsake(q)||subjectArt(q)||woodcut(q,g.venue)||facade(opt,g.kind);
        const flip=!fig&&q.flip;
        if(!fig)fig=furnish(q);
        props.set(q,{fig,flip,extent:extent(q,fig)});
    }
    return {
        draw:base.draw,
        piece(c,q,p,tile,scene){
            if(baked(q))return;
            const {fig,flip,extent}=props.get(q),s=q.scale*tile;
            let alpha=1;
            if(!q.flat){
                const cover=(o,actor)=>{
                    if(!o||o.done)return;
                    const u=scene.screen(o);
                    const dy=p.y-u.y,dx=Math.abs(p.x-u.x);
                    if(dy<0||dy>s*extent[1]+.012*tile)return;
                    if(!actor&&(extent[1]<.95||dy<tile*.18))return;
                    const w=s*extent[0]+tile*(actor?.13:.09);
                    const fade=clamp((dx-w+tile*.32)/(tile*.32),0,1);
                    alpha=Math.min(alpha,(actor?.18:.64)+(actor?.82:.36)*fade);
                };
                cover(game.hero,true);cover(game.ally,true);
                for(const guard of game.guards)cover(guard,true);
                for(const person of game.people||[])cover(person,true);
                if(!game.fieldVisit)for(const m of game.markers)cover(m,false);
            }
            if(fig){
                c.save();c.globalAlpha*=alpha;c.translate(p.x,p.y);c.scale((flip?-1:1)*s/128,s/128);
                c.drawImage(fig.img,-fig.w*.5,-fig.foot,fig.w,fig.h);
                if(q.kind==='blaze'||q.kind==='roast')flame(c,scene.reduced?0:game.now,q.kind==='roast');
                c.restore();
            }else art.drawProp(c,p.x,p.y,{...q,alpha},tile);
        },
        dispose(){
            base.dispose();
            for(const {fig} of props.values())if(fig)fig.img.width=fig.img.height=1;
            props.clear();
        }
    };
}
