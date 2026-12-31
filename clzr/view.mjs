import {prepareArt,drawActor,shade,prepareShadows,portraitFrame,portrait} from './art/cast.mjs';
import {guestObject,boatKey,relic,useText,paintRelic} from './relics.mjs';
import {Game,DIR,clamp,manhattan,heroFace} from './game.mjs';
import {Land,hash,caveSet,material,rock,road,diamond} from './land.mjs';
export {portraitFrame,portrait};
export const now=()=>performance.now();
export const tick=()=>new Promise(r=>requestAnimationFrame(r));
export const wait=t=>new Promise(r=>setTimeout(r,t));
export const ease=t=>t*t*(3-2*t);
export const esc=s=>String(s??'').replace(/[<>&"']/g,t=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[t]));
export async function tween(ms,fn){
  const begin=now();let t=0;
  do{t=ms<=0?1:Math.min(1,(now()-begin)/ms);fn(t);if(t<1)await tick()}while(t<1);
}
const K=128/36,roleSheet=new Map();
const download=new Map();
const get=name=>fetch(name).then(r=>{if(!r.ok)throw Error('无法读取 '+name);return r.json()});
export async function artwork(){
  const [atlas,figures,corners]=await Promise.all(['atlas','figures','corners'].map(t=>get('./art/'+t+'.json')));
  return {atlas,figures,corners};
}
function page(i){
  if(!download.has(i)){
    const img=new Image();img.decoding='async';img.src='./art/p'+i+'.webp';
    const ready=img.decode().then(()=>{
      roleSheet.set(i,img);
      return img;
    }).catch(e=>{download.delete(i);throw e});
    download.set(i,ready);
  }
  return download.get(i);
}
export function icon(atlas,id){
  const a=atlas['i'+id];if(!a)return '';
  const [p,x,y,w,h]=a;
  return '<svg class="itemimg" aria-hidden="true" viewBox="'+[x,y,w,h].join(' ')+'"><image href="./art/p'+p+'.webp" x="0" y="0"/></svg>';
}
const baseFace={73:255,74:256,75:220,30:249,66:237,52:115};
export class View{
  constructor(canvas,g,data,opt){
    Object.assign(this,data);this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});prepareShadows(this.c);
    this.g=g;this.opt=opt;this.land=new Land(this);
    this.camera=null;this.player=null;this.battle=null;this.motion=null;this.fx=null;this.hover=null;this.pointer=null;
    this.hits=[];this.tip=null;this.dirty=true;this.pins=false;this.anim=new Map();this.mapkey='';this.stamp=-1;this.update();
  }
  get global(){return !this.battle&&this.g.sc<0}
  get size(){return this.global?480:64}
  get cave(){return this.battle?[16,17,18,25,28].includes(this.battle.field):caveSet.has(this.g.sc)}
  get island(){return this.battle?this.battle.field===31:this.g.sc===104}
  get edge(){return this.cave?'rock':this.global||this.island?'water':(this.battle?this.battle.field===0:[0,2,3,6,39].includes(this.g.sc))?'snow':'grass'}
  update(){
    const w=this.canvas.clientWidth||innerWidth,h=this.canvas.clientHeight||innerHeight;
    this.ratio=Math.max(1,Math.min(window.devicePixelRatio||1,2,2600/w,1680/h));
    this.w=w;this.h=h;
    this.canvas.width=Math.ceil(w*this.ratio);this.canvas.height=Math.ceil(h*this.ratio);
    this.dirty=true;
  }
  read(l,x,y){
    if(this.battle)return this.battle.map[l*4096+y*64+x]||0;
    if(this.global)return this.g.world[l][y*480+x];
    return this.g.layer(l,x,y);
  }
  height(x,y){
    if(this.global||this.battle||x<0||y<0||x>=64||y>=64)return 0;
    // Snowfield remnants retain indoor foundation height in the source map.
    if(this.island||this.g.sc===2&&material(this.g.layer(0,x,y)>>1)==='snow')return 0;
    return clamp(this.g.layer(4,x,y),0,54)*K;
  }
  // Reproject the foot as well as sprites at step height for level changes.
  floor(x,y){
    const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
    if(!u&&!v)return this.height(x,y);
    return (this.height(a,b)*(1-u)+this.height(a+1,b)*u)*(1-v)+(this.height(a,b+1)*(1-u)+this.height(a+1,b+1)*u)*v;
  }
  project(x,y,z=this.floor(x,y)){
    return {x:((x-y)*64-this.ox)*this.scale,y:((x+y)*32-z-this.oy)*this.scale};
  }
  unproject(X,Y){
    const u=(X/this.scale+this.ox)/64,v=(Y/this.scale+this.oy)/32;
    let x=Math.round((v+u)/2),y=Math.round((v-u)/2);
    if(!this.global&&!this.battle){
      let score=Infinity,ox=x,oy=y;
      for(let dx=-1;dx<=4;dx++)for(let dy=-1;dy<=4;dy++){
        const a=ox+dx,b=oy+dy;if(a<0||b<0||a>63||b>63)continue;
        const p=this.project(a,b),s=Math.abs(p.x-X)+Math.abs(p.y-Y)*2;
        if(s<=score){score=s;x=a;y=b}
      }
    }
    return {x,y};
  }
  spriteFace(code,d){return this.g.speaker(this.rawSpriteFace(code,d))}
  rawSpriteFace(code,d){
    if(relic(code,this.g.sc,d)||boatKey(code))return -1;
    const talk=this.g.db.dface[d?.[2]]??-1,extra=guestObject(code,this.g.sc,d);
    if(code<=0&&extra!=null)return extra;
    if(code===3043)return talk>0?talk:240;
    if(code===2549)return 255;if(code===4125)return 256;
    if(code===2553||code===2554||code===2555)return d?.[2]===31?223:220;
    if(code>=2501&&code<=2528)return 0;
    if(code<2500||code>=2749&&code<=2846)return -1;
    if(this.atlas['d'+code]&&code<4100&&code!==2605)return -1;
    const candidate=this.g.db.sprite[code];
    if(talk>0&&(!candidate||candidate===talk||d?.[2]>=100&&d[2]<200))return talk;
    if(candidate!=null)return candidate;
    const fallback=this.figures[code];
    if(fallback!=null)return baseFace[fallback]??(fallback<77?fallback:({77:197,78:197,79:197,80:196,105:223,106:223,107:211,108:212,109:213}[fallback]||190));
    return talk>0?talk:extra??-1;
  }
  eventInfo(id){
    const d=this.g.event(id);
    if(!d)return null;
    const code=this.anim.get(id)??(d[5]>>1),face=this.spriteFace(code,d);
    const active=d[2]>0||d[3]>0;
    let name='',verb='查看';
    if(face>=0){
      name=this.g.who(face);verb='交谈';
    }else [name,verb]=useText(this.g.sc,id,d,code,code<=0?this.g.layer(1,d[9],d[10])>>1:0)??['','查看'];
    return {id,d,x:d[9],y:d[10],code,face,active,name,verb,kind:'event'};
  }
  async load(){
    this.frame();
    const set=new Set(),faces=new Set([0]);
    for(const o of this.objects()){
      if(o.art)set.add(o.art[0]);if(o.face!=null&&o.face>=0)faces.add(this.g.db.faces[o.face]||0);
    }
    await Promise.all([prepareArt([...faces]),...[...set].map(page)]);
    this.dirty=true;
  }
  frame(){
    const ui=this.battle,sc=this.g.sc,w=this.w,h=this.h;
    const key=ui?'war'+ui.field:'map'+sc+'-'+this.g.terrain;
    if(key!==this.mapkey){this.land.reset();this.mapkey=key}
    const base=clamp(Math.min(w/1400,h/810),.7,1.7);
    const focus=this.camera||this.player||this.g.s;
    const multi=[1.25,1,.78,.58][this.opt.zoom??1]??1;
    this.scale=ui?(ui.scale||base*.92):base*(this.global?.87:1.1)*multi;
    const x=focus.x,y=focus.y,z=focus.z??this.floor(x,y);
    const X=(x-y)*64,Y=(x+y)*32-z;
    const cx=ui?.cx??.5,cy=ui?.cy??(this.talk?.49:.58);
    this.ox=X-w*cx/this.scale;this.oy=Y-h*cy/this.scale;
    this.lw=w/this.scale;this.lh=h/this.scale;
  }
  objects(){
    const start=this.ox-390,end=this.ox+this.lw+390,n=this.size,W=this.global,B=this.battle;
    const arr=[];let serial=0;
    const add=(key,x,y,rise,extra)=>{
      const art=this.atlas[key];if(art)arr.push({x,y,rise,art,key,sort:x+y,serial:serial++,...extra});
    };
    for(let row=Math.floor((this.oy-180)/32);row<=(this.oy+this.lh+610)/32;row++){
      let j=Math.floor(start/64);if((j+row)&1)j++;
      for(;j<=end/64;j+=2){
        const x=(row+j)/2,y=(row-j)/2;
        if(x<0||y<0||x>=n||y>=n)continue;
        const cell=y*n+x;
        if(W){
          const over=this.g.world[1][cell]>>1,building=this.g.world[2][cell]>>1;
          if(over>800&&!road(over))add('w'+over,x,y,0);
          if(building>0&&building!==2500){
            const scene=this.g.symbols.get(cell);
            add('w'+building,x,y,0,{building,scene});
          }
          continue;
        }
        const prop=this.read(1,x,y)>>1,z=this.height(x,y);
        const index=B?-1:this.g.idAt(x,y),ev=index>=0?this.eventInfo(index):null;
        const attached=ev?.active&&ev.code<=0&&ev.face<0?ev:null;
        // The island and its battlefield use a solid ring of 1,596
        // identical impassable scenery cells as an off-map boundary.
        if(prop>0&&prop!==7500&&!(prop===2290&&this.island)){
          if(rock(prop)){
            const blank=this.land.rockfaces?.empty;
            const south=x<63&&!blank?.[cell+1]&&!rock(this.read(1,x+1,y)>>1),west=y<63&&!blank?.[cell+64]&&!rock(this.read(1,x,y+1)>>1);
            if(!attached&&(south||west)&&hash(x,y)>.22)add('s'+prop,x+(south?.41:0),y+(west?.41:0),z);
          }else if(prop>2500){
            const face=this.spriteFace(prop);
            if(face>=0)arr.push({x,y,rise:z,sort:row,face,serial:serial++});
            else add('d'+prop,x,y,z);
          }else if((prop!==1143&&prop!==1144||hash(x,y)<.39)&&!(this.cave&&prop>=2204&&prop<=2219)){
            const key=!B&&!Object.hasOwn(this.g.s.tiles,this.g.sc*24576+4096+cell)&&this.corners[this.g.sc*4096+cell]||'s'+prop;
            add(key,x,y,z,{prop,ev:attached});
          }
        }
        if(!B){
          if(ev){
            const shape=relic(ev.code,this.g.sc,ev.d),boat=boatKey(ev.code);
            if(shape)arr.push({x,y,rise:z,shape,sort:row+(shape==='seal'?-.01:.01),serial:serial++,ev});
            else if(boat)add(boat,x,y,z,{ev});
            else if(ev.face>=0)arr.push({x,y,rise:z,face:ev.face,sort:row+.015,serial:serial++,ev});
            else if(ev.code>0)add((ev.code<2501?'s':'d')+ev.code,x,y,z,{ev});
          }
          const roof=this.read(2,x,y)>>1;
          if(roof>0)add((roof>2500?'d':'s')+roof,x,y,Math.max(0,this.read(5,x,y))*K,{roof});
        }
      }
    }
    if(B){
      for(const u of B.units)if(u.hp>0||u.hurt){
        const p=u.anim||u;
        arr.push({x:p.x,y:p.y,sort:p.x+p.y+.03,serial:serial++,unit:u,face:this.g.roleFace(u.i),rise:0});
      }
    }else{
      const p=this.player||this.g.s;
      const boat=W&&this.g.water(Math.round(p.x),Math.round(p.y));
      if(boat)add('w'+(3715+this.g.s.dir*4+(Math.floor(now()/178)%4)),p.x,p.y,0,{hero:true});
      else arr.push({x:p.x,y:p.y,sort:p.x+p.y+.02,serial:serial++,hero:true,face:0,rise:this.floor(p.x,p.y)});
    }
    arr.sort((a,b)=>a.sort-b.sort||a.serial-b.serial);return arr;
  }

  draw(nowTime=now()){
    this.frame();const c=this.c,r=this.ratio,z=this.scale,u=z*r;
    c.setTransform(u,0,0,u,-this.ox*u,-this.oy*u);c.imageSmoothingEnabled=true;
    this.land.paint(c,this.ox-1,this.oy-1,this.lw+2,this.lh+2);
    this.hits=[];const W=this.global,B=this.battle,g=this.g;
    if(B)B.grid?.(c,this,nowTime);
    const hero=this.player||g.s,H=(hero.x-hero.y)*64,V=(hero.x+hero.y)*32-this.floor(hero.x,hero.y);
    const list=this.objects();
    const friends=B?B.units.filter(a=>a.hp>0).map(a=>[(a.x-a.y)*64,(a.x+a.y)*32,a.x+a.y]):[[H,V,hero.x+hero.y]];
    const labels=[];
    const walkCells=B?.manual&&!B.action?B.nodes.map(t=>[(t.x-t.y)*64,(t.x+t.y)*32,t.x+t.y]):[];
    if(!B&&this.pointer&&!this.talk){
      const m=this.pointer,X=(m.x-m.y)*64,Y=(m.x+m.y)*32-this.height(m.x,m.y);
      c.beginPath();c.ellipse(X,Y,26+Math.sin(nowTime*.006)*3,12,0,0,Math.PI*2);c.fillStyle='#ffc86745';c.fill();
      c.strokeStyle='#fff1b6';c.lineWidth=2.2/z;c.stroke();
    }
    const live=new Set();
    for(const o of list){
      const {x,y,rise,face,ev,unit,art}=o,X=(x-y)*64,Y=(x+y)*32-rise;
      if(o.shape){
        const hot=this.hover?.kind==='event'&&this.hover.id===ev.id;
        const [dx,dy,w,h]=paintRelic(c,o.shape,ev.code,X,Y,hot,nowTime);
        if(ev.active){
          if(o.shape==='seal')this.hit(ev,X-64,Y-35,128,64,true);
          else this.hit(ev,X+dx,Y+dy,w,h);
          if(hot&&o.shape!=='seal')labels.push([ev,X,Y+dy-6]);
        }
        continue;
      }
      if(art){
        const [k,sx,sy,w,h,ax,ay,den,mat,base]=art,ratio=K/den*(o.prop===1466?.71:1);
        const ix=X-ax*ratio,iy=Y+(8.5+(base||-5))*K-ay*ratio,ww=w*ratio,hh=h*ratio;
        if(ix+ww<this.ox-2||ix>this.ox+this.lw+2||iy+hh<this.oy-2||iy>this.oy+this.lh+2)continue;
        live.add(k);const img=roleSheet.get(k);
        if(!img){void page(k).then(()=>{this.dirty=true});continue}
        const fade=!o.hero&&hh>47&&friends.some(([px,py,z0])=>x+y>z0+.02&&px>ix-20&&px<ix+ww+20&&py-94<iy+hh&&py>iy+4);
        const covers=!fade&&hh>43&&walkCells.some(([px,py,depth])=>x+y>depth&&px+32>ix&&px-32<ix+ww&&py+14>iy&&py-14<iy+hh);
        if(fade||covers)c.globalAlpha=fade?(mat===2?.28:.25):.38;
        if(W&&[2,4,13].includes(mat))shade(c,X,Y,ww*.39,ww*.12,.35);
        c.drawImage(img,sx,sy,w,h,ix-.45,iy-.26,ww+.9,hh+.52);
        c.globalAlpha=1;
        if(o.scene!=null){
          const id=o.scene,known=g.s.seen.includes(id);
          const obj={id,x,y,kind:'gate',name:g.db.place[id],verb:g.canEnter(id)?'进入':'查看',known};
          this.hit(obj,ix+ww*.04,iy+hh*.12,ww*.92,hh*.9);
          if(this.pins||this.hover?.kind==='gate'&&this.hover.id===id||manhattan(o,g.s)<3)labels.push([obj,X,iy-8]);
        }
        if(ev?.active){
          this.hit(ev,ix,iy,ww,hh);
          if(this.hover?.kind==='event'&&this.hover.id===ev.id)labels.push([ev,X,iy-6]);
        }
        continue;
      }
      if(face==null||face<0)continue;
      const id=g.db.faces[face]??91;
      const heroSize=W?98:134;
      let frame=0,pose='idle',dir=[1,0],scale=heroSize;
      if(o.hero){
        pose=hero.walk?'walk':hero.pose??'idle';frame=hero.frame??0;dir=DIR[g.s.dir]||[1,0];
      }else if(unit){
        pose=unit.pose||'idle';frame=unit.frame||0;dir=unit.dir||[unit.ally?1:-1,0];scale=118;
        c.beginPath();c.ellipse(X,Y,39,17,0,0,Math.PI*2);
        c.fillStyle=unit.ally?'#104742b0':'#6d1c15c0';c.fill();c.strokeStyle=B.actor===unit?'#ffe085':unit.ally?'#54edd4':'#fb7250';c.lineWidth=4;c.stroke();
      }else{
        dir=hero.x-hero.y<x-y?[-1,0]:[1,0];if(ev&&this.anim.has(ev.id))pose='attack';
      }
      drawActor(c,X,Y+3,{id,dir,pose,frame,battle:!!unit,weapon:unit?.weapon,progress:unit?.progress},scale);
      if(ev?.active){
        this.hit(ev,X-42,Y-scale-4,84,scale+18);
        if(this.hover?.kind==='event'&&this.hover.id===ev.id&&!this.talk)labels.push([ev,X,Y-scale-10]);
      }
      if(unit)this.hit({kind:'unit',x:unit.x,y:unit.y,unit},X-38,Y-scale,76,scale+18);
    }
    if(!B&&!this.talk&&!W){
      for(const p of g.ports()){
        if(p.x<0||p.y<0||p.x>63||p.y>63||!g.pass(p.x,p.y))continue;
        const X=(p.x-p.y)*64,Y=(p.x+p.y)*32-this.height(p.x,p.y);
        const node={...p,kind:'exit',name:p.to<0?'离开':g.db.place[p.to],verb:p.to<0?'离开':'前往'};
        this.hit(node,X-59,Y-24,118,49);
        const phase=Math.sin(nowTime*.004)*3;
        c.save();c.translate(X,Y+phase);c.strokeStyle='#ffe89b';c.shadowColor='#18110b';c.shadowBlur=6;c.lineJoin='round';c.lineWidth=4/z;
        for(const k of [-8,1]){c.beginPath();c.moveTo(-13,k);c.lineTo(0,k+6);c.lineTo(13,k);c.stroke()}
        c.restore();
        const ports=g.ports();
        if(!ports.some(q=>q.to===p.to&&((q.x===p.x-1&&q.y===p.y)||(q.y===p.y-1&&q.x===p.x))))labels.push([node,X,Y-23]);
      }
    }
    if(B)B.over?.(c,this,nowTime);
    c.setTransform(r,0,0,r,0,0);
    const gradient=c.createRadialGradient(this.w*.5,this.h*.49,this.h*.25,this.w*.5,this.h*.5,Math.hypot(this.w,this.h)*.52);
    gradient.addColorStop(0,'#12100d00');gradient.addColorStop(.67,'#18100b0c');gradient.addColorStop(1,this.cave?'#101215ae':'#091c2072');
    c.fillStyle=gradient;c.fillRect(0,0,this.w,this.h);
    if(this.talk||B)return;
    for(const [ev,X,Y]of labels){
      if(this.tip&&ev.id===this.tip.id&&ev.kind===this.tip.kind)continue;
      const title=ev.name||ev.verb;
      this.label(c,ev,title,(X-this.ox)*z,(Y-this.oy)*z);
    }
    if(this.tip&&!(g.sc===21&&this.tip.id>=1&&this.tip.id<=9)){
      const t=this.tip,p=this.project(t.x,t.y);
      const label=t.kind==='gate'?t.name+'  ·  '+t.verb:t.name?t.name+'  ·  '+t.verb:t.verb;
      const above=p.y-(t.face>=0?150:t.kind==='gate'?168:88)*z;
      let top=(V-this.oy-(W?101:137))*z;
      for(const hit of this.hits){
        if(hit.data===t||hit.data.kind===t.kind&&hit.data.id===t.id)top=Math.min(top,hit.y);
        else if(hit.data.kind==='event'&&hit.data.face>=0&&Math.abs(hit.x+hit.w/2-p.x)<105*z&&hit.y+hit.h>=top)top=Math.min(top,hit.y);
      }
      this.label(c,t,'E  '+label,p.x,Math.min(above,top-25),true);
    }
    if(visibleCount(nowTime,this.stamp)){
      this.stamp=nowTime;
      for(const k of roleSheet.keys())if(roleSheet.size>25&&!live.has(k)){roleSheet.delete(k);download.delete(k)}
    }
  }
  hit(data,X,Y,w,h,diamond=false){
    this.hits.push({data,diamond,x:(X-this.ox)*this.scale,y:(Y-this.oy)*this.scale,w:w*this.scale,h:h*this.scale});
  }
  pick(u,v){
    for(let j=this.hits.length-1;j>=0;j--){
      const p=this.hits[j];if(u>=p.x&&u<=p.x+p.w&&v>=p.y&&v<=p.y+p.h){
        if(p.diamond&&Math.abs((u-p.x)/p.w-.5)+Math.abs((v-p.y)/p.h-.5)>.5)continue;
        return p.data;
      }
    }return null;
  }
  label(c,data,text,x,y,hot=false){
    if(x<-110||y<-65||x>this.w+110||y>this.h+80)return;
    const f=clamp(this.h*.023,16,24);c.save();c.font='bold '+f+'px KaiTi,STKaiti,serif';c.textAlign='center';c.textBaseline='middle';
    const w=c.measureText(text).width+28,h=f+15;
    x=clamp(x,w/2+7,this.w-w/2-7);y=clamp(y,h/2+10,this.h-h/2-6);
    c.translate(x,y);c.shadowColor='#07191699';c.shadowBlur=5;c.shadowOffsetY=3;
    c.beginPath();c.roundRect(-w/2,-h/2,w,h,6);c.fillStyle=hot?'#792d1bed':'#142e29e6';c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
    c.strokeStyle=hot?'#ffdd8b':'#d7b175';c.lineWidth=1.4;c.stroke();c.fillStyle='#fff0cb';c.fillText(text,0,1);c.restore();
    this.hits.push({data,x:x-w/2,y:y-h/2,w,h});
  }
}
function visibleCount(t,last){return t-last>1100}
