// Project() in Navigation.cs before gestures.mjs converts to CSS pixels.
// The portrait shader expands the map vertically at a uniform scale.
export function sample(values){
    if(!values||values.length<13)return null;
    const [x,y,ox,oy,dx,dy,scale,ax,ay,flags,tx,ty,run,pose,legend=0,knock=0]=values;
    return {x,y,ox,oy,dx,dy,scale,ax,ay,flags,tx,ty,run,pose,legend,knock,
        free:!!(flags&1),moving:!!(flags&2),boat:!!(flags&4),
        ready:!!(flags&8),tall:!!(flags&16),route:!!(flags&32),closed:!!(flags&64)};
}

export function project(m,p,view,actor=false){
    const u=p.x-m.ox,v=p.y-m.oy;
    const x=(u-v)*18-m.dx+(actor?m.ax:0);
    const y=7.5+(u+v)*9-m.dy+(actor?m.ay:0);
    const unit=960*m.scale/183/(1-.00023*y);
    const rx=m.tall?view.h/1080:view.w/1920;
    return {x:view.x+view.w*.5+x*unit*rx,y:view.y+view.h*.5+y*unit*view.h/1080,
        tile:36*unit*rx};
}

export const inside=(n,a,b)=>Math.min(Math.max(n,a),Math.max(a,b));
export const intersects=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export const outdoors=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>10&&x<459&&y>10&&y<459;

export function bounds(node,canvas){
    const box=node.getBoundingClientRect(),rect=canvas.getBoundingClientRect();
    const kx=node.clientWidth/box.width||1,ky=node.clientHeight/box.height||1;
    const w=rect.width*kx,h=rect.height*ky;
    const x=(rect.left-box.left)*kx,y=(rect.top-box.top)*ky;
    const right=Math.min(node.clientWidth,x+w,(innerWidth-box.left)*kx);
    const bottom=Math.min(node.clientHeight,y+h,(innerHeight-box.top)*ky);
    const left=Math.max(0,x,-box.left*kx);
    const top=Math.max(0,y,-box.top*ky);
    const narrow=right-left<530;
    const exclusions=[
        {x:left,y:top,w:Math.min((right-left)*.48,385),h:narrow?81:Math.min(88,h*.135)},
        {x:right-Math.min((right-left)*.56,390),y:top,w:Math.min((right-left)*.56,390),h:narrow?88:75}
    ];
    for(const block of document.querySelectorAll('#tools,#traveller,#jy-expeditions,#pad .arrows,#pad .commands,[data-world-avoid]')){
        const r=block.getBoundingClientRect();
        if(r.width>0&&r.height>0)exclusions.push({x:(r.left-box.left)*kx-7,y:(r.top-box.top)*ky-7,
            w:r.width*kx+14,h:r.height*ky+14});
    }
    return {x,y,w,h,left,right,top,bottom,narrow,exclusions};
}

// Find a legible spot near the roof. If its approach is off screen, project
// the aiming ray onto the safe rectangle. Keep the actual marker fixed.
export function label(view,q,hero,w,h,far,extra=[]){
    const lo=view.left+8,hi=view.right-8-w;
    const top=view.top+8,last=view.bottom-12-h;
    const mid=(view.left+view.right)*.5,base=(view.top+view.bottom)*.5;
    const dx=q.x-mid,dy=q.y-base;
    let x=q.x-w/2,y=q.y-q.tile*.79-h;
    if(far){
        const fx=dx===0?Infinity:(view.right-view.left-w-24)*.5/Math.abs(dx);
        const fy=dy===0?Infinity:(view.bottom-view.top-h-24)*.5/Math.abs(dy);
        const ratio=Math.min(fx,fy);
        x=mid+dx*ratio-w*.5;y=base+dy*ratio-h*.5;
    }
    const avatar={x:hero.x-hero.tile*.27,y:hero.y-hero.tile*.94,w:hero.tile*.54,h:hero.tile*1.06};
    const avoid=[...view.exclusions,avatar,...extra];
    const bx=inside(x,lo,hi),by=inside(y,top,last);
    const choices=[[bx,by]];
    // Prefer a small nudge around a toolbar over moving the label right
    // across its roof. Especially important in a locked portrait layout.
    for(const r of view.exclusions){
        if(!intersects({x:bx,y:by,w,h},r))continue;
        choices.push([r.x-w-1,by],[r.x+r.w+1,by],[bx,r.y+r.h+1],[bx,r.y-h-1]);
        if(!far&&view.narrow&&view.h<=420)choices.push([q.x<mid?lo:hi,r.y+r.h+1]);
    }
    if(!far){
        choices.push([q.x-w*.5,q.y+q.tile*.24],[q.x+q.tile*.48,q.y-h*.5-q.tile*.39],
            [q.x-w-q.tile*.48,q.y-h*.5-q.tile*.39]);
    }
    const sw=hi-lo,sh=last-top;
    for(let r=1;r<12;r++){
        for(let side of [1,-1]){
            choices.push([bx,by+side*h*r*.64],[bx+side*r*w*.35,by]);
        }
    }
    for(const offset of [.25,.5,.75])choices.push([lo+sw*offset,top+sh*.67],[lo+sw*offset,top+sh*.25]);
    let chosen=null;
    for(const [cx,cy]of choices){
        const rect={x:inside(cx,lo,hi),y:inside(cy,top,last),w,h};
        if(!avoid.some(b=>intersects(rect,b))){chosen=rect;break}
    }
    if(!chosen){
        // In narrow landscape mode, the pad, menu and traveller can occupy
        // different rows. Test their corner intersections before giving up.
        const xs=[lo,hi,bx],ys=[top,last,by];
        for(const r of avoid){
            xs.push(r.x-w-1,r.x+r.w+1);
            ys.push(r.y-h-1,r.y+r.h+1);
        }
        let best=Infinity;
        for(const x of xs)for(const y of ys){
            if(x<lo||x>hi||y<top||y>last)continue;
            const penalty=(x-bx)**2+(y-by)**2;
            if(penalty>=best)continue;
            const rect={x,y,w,h};
            if(!avoid.some(v=>intersects(rect,v))){chosen=rect;best=penalty}
        }
    }
    return chosen;
}

// One cached drawing per town. The drawing and all four doors share the
// same centre, world axes and tile pitch. Keep the centre in world space
// even while the camera pans around a stationary traveller.
export function citySite(m,a,box,close){
    const center=project(m,a,box),scale=center.tile/100,span=a.cols+a.rows;
    const w=50*span+64,h=25*span+195;
    const x=center.x-w*.5*scale,y=center.y-(span*12.5+150)*scale;
    const doors=a.fronts.map(d=>project(m,d,box));
    let i=a.main;
    for(let j=0;j<4;j++){
        // Guide to the main gate unless the traveller is already much
        // closer to a side gate. All four doors remain clickable.
        const z=doors[j],old=doors[i];
        const seen=q=>q.x>box.left&&q.x<box.right&&q.y>box.top&&q.y<box.bottom;
        if(!close&&!seen(z))continue;
        if((!close&&!seen(old))||dist(m,a.mouths[j])+(close?0:1)<dist(m,a.mouths[i]))i=j;
    }
    const n=doors[i],roof={...n,y:n.y-n.tile*.09};
    const size=Math.min(1.12,Math.min(a.cols,a.rows)/5);
    const hits=doors.map((d,j)=>{
        const k=d.tile*size*(j===a.main?1:.78);
        return {x:d.x-.34*k,y:d.y-.62*k,w:.68*k,h:.74*k};
    });
    return {w:w*scale,h:h*scale,x,y,width:w,height:h,scale,n,roof,hits,side:i,hit:hits[i],
        depth:center.y+span*12.5*scale};
}
