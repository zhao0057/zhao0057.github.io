// Keep the original #verb untouched. The scene cue borrows its current
// typography and frame, including any edition-specific styling.
const styleKeys=['font','letter-spacing','color','background','border','padding','box-shadow','white-space'];

export function project(m,rect,x,y){
    const sx=(m[8]&8)?rect.height/1080:rect.width/1920;
    const sy=rect.height/1080;
    return {x:rect.left+rect.width/2+(x-960)*sx,y:rect.top+y*sy,sx,sy};
}

export function aim(m,rect,p,shape){
    const q=project(m,rect,p[0],p[1]);
    const [dx,dy,rx,ry]=shape;
    const tile=192*m[7],x=q.x+dx*tile*q.sx,y=q.y-dy*tile*q.sy;
    return {x,y,w:rx*tile*q.sx,h:ry*tile*q.sy,deskScale:shape[4]==='desk'?q.sx/q.sy:0};
}

export function under(m,rect,p,box,cursor){
    const {x,y}=cursor;
    if(box.deskScale){
        // The painted top runs along the two isometric axes (±1/2).
        // Undo the screen scaling separately to handle portrait cropping.
        const dx=(x-box.x)*.5,dy=(y-box.y)*box.deskScale;
        if(Math.abs(dx-dy)>box.w||Math.abs(dx+dy)>box.h*box.deskScale)return false;
    }else if(((x-box.x)/box.w)**2+((y-box.y)/box.h)**2>1)return false;
    // The hero in the foreground is not a clickable part of the object.
    const hero=project(m,rect,m[5],m[6]),tile=192*m[7];
    if(p[1]<=m[6]&&Math.abs(x-hero.x)<tile*hero.sx*.24&&
       y>hero.y-tile*hero.sy*1.18&&y<hero.y+tile*hero.sy*.05)return false;
    return true;
}

export function badges(host){
    const native=document.getElementById('verb');
    const root=document.createElement('div');
    root.id='jy-findings';root.hidden=true;
    root.style.cssText='position:fixed;top:0;left:0;z-index:4;pointer-events:none';
    const shadow=root.attachShadow({mode:'open'});
    const text=document.createElement('div');
    text.style.cssText='font:16px/1.25 var(--serif);letter-spacing:.14em;color:#ffdf9e;background:#0d231fec;'+
        'border:1px solid #dfb7749e;box-shadow:0 3px 10px #0d1f1c40;padding:.3em .62em;white-space:nowrap';
    shadow.append(text);host.append(root);
    function measure(){
        if(!native)return;
        const css=getComputedStyle(native);
        for(const k of styleKeys)text.style.setProperty(k,css.getPropertyValue(k));
    }
    measure();
    function clear(){if(!root.hidden){root.hidden=true;text.textContent=''}}
    function draw(m,rect,entry,touch){
        if(!entry||native&&!native.hidden){clear();return}
        const {box,mouse,shortcut}=entry;
        const hero=project(m,rect,m[5],m[6]);
        const caption=shortcut&&!touch?'E 调查':'调查';
        if(text.textContent!==caption)text.textContent=caption;
        // A pointer gets the same verb beside the cursor as an original prop.
        // For keyboard travel keep it near the hand, away from either face.
        const left=mouse?mouse.x+16:hero.x+(box.x>hero.x?-1:1)*Math.max(32,hero.sx*79*m[7])-(box.x>hero.x?88:0);
        let top=mouse?mouse.y-39:hero.y-hero.sy*97*m[7]-16;
        // Do not cover the paper, or the hero's face beside it.
        if(mouse&&box.deskScale)top=Math.min(top,box.y-(box.w/box.deskScale+box.h)*.5-39);
        const x=Math.max(5,Math.min(left,innerWidth-100));
        const y=Math.min(innerHeight-42,Math.max(6,top));
        const move='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
        if(root.style.transform!==move)root.style.transform=move;
        if(root.hidden)root.hidden=false;
    }
    return {root,measure,draw,clear};
}
