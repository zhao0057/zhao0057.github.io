// Anchor an observation to the drawing the player sees. The walk-to tile is
// separate from the drawing, e.g. a gate cannot be stepped on. Cast is
// explicitly tied to a chapter and observation, never inferred from names.
import {at,clamp,distance} from './terrain.mjs';
import {onStage,bySide} from './roster.mjs';
const focus={
    contest:['','', '@'],medicine:['@','',''],pond:['pavilion','lantern','moon'],
    remembrance:['incense','','@'],lion:['embark','','cage'],
    winter:['stain','@','snowhome'],cascade:['imperial','', 'waterfall'],
    backroom:['cupboard','stonebox','coffin'],formation:['column','',''],aftergarden:['','', '@'],
    training:['sweets','@','training'],study:['teapot','letterdesk','incense'],map:['inkcase','patches',''],
    awning:['shop','stall','cart'],iron:['dish','@','ironwindow'],meeting:['bench','bench','board'],
    prison:['hatch','post','doublecage'],tower:['pledge','mirror',''],prayer:['','', 'brick'],
    baoyue:['board','mirror',''],hills:['winestandard','','kiosk'],yamen:['gate','', 'yamen'],
    barge:['lantern','','zither'],boat:['chips','','oars'],lakeside:['','writing',''],visitor:['','letterdesk',''],
    parade:['sack','','sack'],highstand:['greenflag','','highstand'],sickroom:['screen','', 'canopy'],
    steppe:['camp','@',''],doorway:['mansion','', 'teapot'],firelane:['house','well','white'],
    drawbridge:['@','',''],mourning:['','memorial','basket'],shrine:['','', ''],
    stele:['inscription','',''],birthday:['urn','','giftbox'],ginkgo:['@','moon','ginkgo'],
    peonies:['pavilion','white','peony'],dais:['','',''],wine:['twocups','twocups',''],
    firetower:['','pagoda','@'],escorts:['tigerflag','craneflag','swallowflag'],
    southgate:['craneflag','',''],palace:['@','','chair'],coffin:['','stone','coffin'],
    palacegate:['sedan','royalArch','imperial']
};
const lift={
    remedy:.36,kerchief:.27,combedcot:.28,swing:.47,pole:.53,stepladder:.52,handmill:.45,shortblade:.035,
    millet:.04,butterflies:.41,grassbook:.05,pairedshapes:.04,longblade:.04,puddle:.025,straw:.07,bush:.22,stone:.08,hooves:.035,rift:-.05,
    cottage:.48,pine:.87,snowinn:.52,gatehouse:.71,wheelmark:.04,
    wick:.48,goban:.32,brokencrook:.05,woodenmast:.92,canopy:.54,ashes:.04,tree:.79,cushion:.08,scrolls:.18,
    blaze:.67,whiteflag:.76,blackflag:.76,shields:.48,jadebed:.26,blades:.035,parchment:.05,yellowroses:.87,
    ironbed:.165,swordtomb:.18,mossfoot:.42,blueherb:.2,glassrock:.7,redflower:.26,paperfold:.065,emptycliff:.57,grave:.47,
    irondoor:.65,breach:.19,chain:.045,metalbox:.17,darts:.08,hooves:.04,washbasin:.43,commandflag:.56,
    fault:.4,axes:.055,carving:.41,swordhilt:.34,buns:.27,biscuit:.05,blossom:.25,sheath:.22,lampstand:.4,
    stain:.035,teapot:.37,letterdesk:.45,incense:.29,hatch:.09,doublecage:.57,post:.75,mirror:.52,
    sweets:.34,training:.51,patches:.34,inkcase:.35,cupboard:.49,stonebox:.19,mirrorcase:.32,
    snowhome:.41,chip:.06,chips:.03,brick:.03,seat:.12,coffin:.29,chair:.33,coffinlid:.3,
    ginkgo:.79,giftbox:.12,sack:.31,well:.28,waterfall:.63,lantern:.57,cart:.52,altar:.26,
    inscription:.58,memorial:.59,twocups:.29,basket:.27,zither:.37,peony:.19,oars:.05,mansion:.48,
    craneflag:.69,swallowflag:.69,tigerflag:.69,greenflag:.69,winestandard:.64,highstand:1.48
};
const landmarks=new Set(['mansion','pavilion','shop','house','white','camp','imperial','gate','pagoda','yamen','snowhome','coffin','highstand','doublecage']);
function speaker(g,q,entry){
    const {id,name}=entry;
    const w=g.world;
    if(id===g.hero.id||g.people.some(p=>p.id===id)||w.blocked(q.x,q.y))return null;
    const key=w.index(q.x,q.y);
    w.solids.add(key);
    // The character's tile becomes a soft destination, never a blocked corridor.
    if(!w.connected()||g.sites.some(p=>!w.path(g.hero,p,true))){
        w.solids.delete(key);
        return null;
    }
    w.interiors=w.interiors.filter(p=>w.index(p.x,p.y)!==key);
    const person={x:q.x,y:q.y,id,name,dir:[g.hero.x-q.x,g.hero.y-q.y],lastMove:-10,phase:0};
    g.people.push(person);
    return person;
}
export function arrange(g){
    g.people=[];
    const stage=g.world.venue?.stage;
    const list=g.world.venue?.focus||focus[stage]||[];
    for(const q of g.sites){
        const type=list[q.index];
        if(type&&type!=='@'){
            const prop=g.world.props.filter(v=>v.kind===type).sort((a,b)=>distance(a,q)-distance(b,q))[0];
            if(prop)q.subject=prop;
        }
        const entry=onStage(g.spec,q.index,type==='@');
        if(!entry)continue;
        // The figure stands by the evidence. The object remains clickable
        // and the displayed text is still exactly the authored observation.
        if(q.subject)q.witness=speaker(g,q,entry);
        else q.person=speaker(g,q,entry);
    }
    const extra=bySide(g.spec);
    if(extra){
        const site=g.sites[extra.index],p=speaker(g,extra,extra);
        if(p){
            p.dir=[site.x-p.x,site.y-p.y];
            site.companion=p;
        }
    }
}
export function clearView(scene,c,clean){
    const g=scene.g,t=scene.tile;
    if(clean||g.open||g.result)return;
    const active=g.desired(),guided=g.lightUntil>g.now;
    for(const q of g.markers){
        if(q.done||q.role!=='site')continue;
        const subject=q.subject,person=q.person;
        const actor=scene.screen(g.hero),foot=scene.screen(q);
        const target=scene.screen(subject||person||q);
        const h=subject?(lift[subject.kind]??.52)*subject.scale:person?.91:.09;
        const marked=guided&&active===q;
        const hovered=scene.hover===q;
        const approach=g.world.canReach(g.hero,q);
        const wide=subject&&landmarks.has(subject.kind);
        if(subject?.kind==='snowhome')target.x+=.46*t;
        const radius=t*(wide?.51:person?.21:subject?.3:.224);
        const ty=target.y-h*t;
        const sy=person?target.y-t*.5:ty;
        const hit={x:target.x,y:sy,w:radius,h:person?t*.48:wide?t*.46:t*.26,q};
        scene.hits.push(hit);
        scene.hits.push({x:foot.x,y:foot.y,w:t*.23,h:t*.16,q});
        if(q.witness)scene.hits.push({x:foot.x,y:foot.y-t*.54,w:t*.21,h:t*.45,q});
        if(q.companion){
            const pos=scene.screen(q.companion);
            scene.hits.push({x:pos.x,y:pos.y-t*.38,w:t*.2,h:t*.39,q});
        }
        const near=approach||distance(g.hero,q)<1.9;
        const canLabel=marked||hovered||near&&!g.pending;
        const pulsing=scene.reduced?.75:.5+.5*Math.sin(g.now*3.1+q.index*.78);
        const byHero=Math.abs(target.x-actor.x)<t*.23&&ty>actor.y-t*1.1&&ty<actor.y+t*.02;
        if(!g.pending&&!byHero){
            const x=target.x,y=ty+(person?-t*.085:0);
            const s=clamp(t*(marked?.096:.067),7,17)*(.82+.18*pulsing);
            c.save();c.translate(x,y);
            c.globalAlpha=marked||hovered?.98:.6+.4*pulsing;
            const a=c.createRadialGradient(0,0,0,0,0,s*2.6);
            a.addColorStop(0,'#ffe592ac');a.addColorStop(1,'#f8c15300');
            c.fillStyle=a;c.fillRect(-s*3,-s*3,s*6,s*6);
            c.beginPath();
            for(let j=0;j<8;j++){
                const d=j%2?.25:1,angle=j*Math.PI*.25;
                c.lineTo(Math.cos(angle)*s*d*.84,Math.sin(angle)*s*d*1.19);
            }
            c.closePath();c.lineWidth=1.55;c.strokeStyle='#725421c4';c.stroke();c.fillStyle='#fff8cf';c.fill();
            c.restore();
        }
        if(canLabel)scene.labels.push({q,p:at(target.x,ty),text:person?.name||q.title,
            priority:(hovered?4:marked?3:active===q?2:1)});
    }
}

// A route picked on a person ends face-to-face, not in the same screen
// column as the person. The destination still has to pass Ground's sight,
// reach, corner and occupancy checks. Held directions remain unassisted.
export function approach(g,q){
    const w=g.world;
    const direct=w.path(g.hero,q,true);
    const target=q.person||q.subject||q;
    if(!direct||target===q&&!g.people.length)return direct;
    const price=p=>{
        const dx=target.x-p.x,dy=target.y-p.y;
        const screen=Math.abs((dx-dy)*.5),depth=(dx+dy)*.25;
        const overlap=screen<.43&&depth>-.94&&depth<.7;
        // Even where the scene is built around an object, leave both faces
        // in view when the dialogue starts or the reader freezes the shot.
        const hides=g.people.some(a=>Math.abs(p.x-p.y-a.x+a.y)<.84&&Math.abs(p.x+p.y-a.x-a.y)<3.48);
        const closeToFire=w.venue?.stage==='bonfire'&&Math.abs(p.x-p.y)<1.7&&Math.abs(p.x+p.y-12)<3.85;
        return (hides?20:0)+(closeToFire?6:0)+Math.abs(screen-(q.person?.56:.84))*.6+
            (overlap?10:0)+(depth>.15?(q.person?1.9:3.8):0)+Math.abs(depth)*.45+distance(p,target)*.45;
    };
    const merit=route=>{
        let total=0,prev=g.hero;
        for(const p of route){total+=distance(p,prev);prev=p}
        return price(prev)+total*.48;
    };
    let best=direct,cost=merit(direct);
    for(let x=q.x-1;x<=q.x+1;x++)for(let y=q.y-1;y<=q.y+1;y++){
        const p=at(x,y);
        if(w.blocked(x,y)||!w.canReach(p,q))continue;
        const route=w.path(g.hero,p);
        if(!route)continue;
        const value=merit(route);
        if(value+.001<cost){best=route;cost=value}
    }
    return best;
}
