// The world renderer and the town use separate surfaces. Reserve the exact
// silhouette of the standing or walking pose instead of blurring a circle
// out of the wall. There are four facings and four moving poses per facing.
// Cache small alpha-only masks by pose, never a copy of the WebGL frame.
function silhouette(img){
    const buffer=document.createElement('canvas');
    const h=buffer.height=Math.min(img.height,300),w=buffer.width=Math.ceil(h*img.width/img.height);
    const ctx=buffer.getContext('2d');
    for(let i=0;i<3;i++)ctx.drawImage(img,0,0,w,h);
    ctx.globalCompositeOperation='source-in';ctx.fillRect(0,0,w,h);
    const url='url("'+buffer.toDataURL('image/png')+'")';
    buffer.width=1;
    return url;
}

export function foreground(api){
    const poses=new Map();
    const exact=api?.LongWalker&&CSS.supports('mask-composite','exclude');
    function find(m){
        if(!exact||m.boat||!(m.pose>=2501&&m.pose<=2528))return;
        // Four direction groups. The original gait repeats two of the
        // same frames. Retain only the distinct contours.
        const n=(m.pose-2501)%7,key=m.pose-(n===3||n===6?1:0);
        if(!poses.has(key)){
            const [id,ox,oy,k,side,foot]=api.LongWalker();
            const img=globalThis.jyImages?.get(id);
            if(!img||!(img.width>1&&img.height>1))return;
            poses.set(key,{url:silhouette(img),w:img.width/k,h:img.height/k,x:ox/k,y:oy/k,side,foot});
        }
        return poses.get(key);
    }
    function apply(q,m,view,hero,left,top,touches){
        const el=q.art.style,im=touches&&find(m);
        if(im){
            // Same upright sprite and perspective as assets/Shaders/stage.vert.
            // At the hero's scale the variation in pitch is below a CSS pixel.
            const dx=im.side+m.ax-m.dx,dy=im.foot+m.ay-m.dy;
            const unit=h=>960*m.scale/183/(1-.00023*(dy+h*.34));
            const rx=m.tall?view.h/1080:view.w/1920,ry=view.h/1080;
            const sx=unit(im.y*.5)*rx;
            const x=view.x+view.w*.5+(dx-im.x)*sx-left;
            const y=view.y+view.h*.5+(dy-im.y)*unit(im.y)*ry-top;
            const bottom=(dy-im.y+im.h)*unit(im.y-im.h)*ry;
            if(q.mask!==im){
                el.maskImage='linear-gradient(#000,#000),'+im.url;
                el.maskRepeat='no-repeat';el.maskComposite='exclude';q.mask=im;
            }
            el.maskPosition='0 0,'+x+'px '+y+'px';
            el.maskSize='100% 100%,'+im.w*sx+'px '+(bottom+view.y+view.h*.5-top-y)+'px';
        }else{
            if(q.mask){
                el.maskRepeat='';el.maskComposite='';el.maskPosition='';el.maskSize='';q.mask=null;
            }
            // A boat and an older cached assembly have no walking silhouette.
            const cx=hero.x-left,cy=hero.y-top-hero.tile*.46;
            el.maskImage=touches?'radial-gradient(ellipse '+hero.tile*.34+'px '+hero.tile*.68+'px at '+cx+'px '+cy+'px, transparent 76%,#000 100%)':'none';
        }
    }
    return apply;
}
