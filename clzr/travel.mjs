import {clamp,dirOf,manhattan,DIR} from './game.mjs';
import {esc,now} from './view.mjs';
import {$,writeSetting} from './ui.mjs';
import {stepRule,headings,directions,stickDirection} from './stride.mjs';
import {toolbar,vector} from './controls.mjs';
export const travel={
  // Motion is transient. Save files contain only completed cells, never a half step.
  halt(stop=false){
    this.path=[];this.goal=null;this.hold=null;this.keys?.clear();this.tapped=null;this.afterStep=null;
    if(this.view){this.view.pointer=null;this.view.hover=null}
    this.releaseStick();
    if(stop){this.step=null;if(this.view)this.view.player=null}
  },
  free(){return this.active&&!this.busy&&!this.panel&&!this.next&&!this.fighter},
  refresh(){
    if(!this.view||!this.active)return;
    const g=this.g;
    if(!this.free()){this.hud.hidden=true;this.guide.hidden=true;this.view.tip=null;return}
    this.hud.hidden=false;this.guide.hidden=false;
    const title=g.sc<0?'江湖':g.location;
    const details=g.sc<0?(g.count(182)?g.s.x+'，'+g.s.y:''):g.sc===21?'沼泽 · 手动探路':'';
    const key=[g.sc,!!details,this.pace(),this.opt.zoom].join('-');
    if(this.hudkey!==key){
      this.hudkey=key;
      this.hud.innerHTML='<div class="place"><strong>'+esc(title)+'</strong>'+(details?'<small>'+details+'</small>':'')+'</div><div class="tools">'+
        toolbar(this)+'</div>';
      this.guide.innerHTML='';
      if(g.sc>=0&&g.sc!==21){
        const ports=g.ports().filter(p=>p.x<64&&p.y<64);
        if(ports.length){
          const label=ports.some(p=>p.to<0)?'离开':('返回'+g.db.place[ports[0].to]);
          this.hud.querySelector('.tools').insertAdjacentHTML('afterbegin','<button data-tool="exit" title="循路走到出口　退格键" class="long exit-btn">'+vector('exit')+esc(label)+'</button>');
        }
      }
      if(g.sc===70&&!g.s.seen.some(i=>i!==70)&&!g.s.won)this.guide.innerHTML+='<span class="keyhint">点击人物交谈 · 靠近后打开行囊可使用物品</span>';
    }
    if(g.sc<0&&details){const el=this.hud.querySelector('.place small');if(el&&el.textContent!==details)el.textContent=details}
    this.view.tip=this.path.length||this.step?null:this.nearest();this.view.dirty=true;
  },
  nearest(){
    const g=this.g,{x,y,dir}=g.s;
    const u=x+DIR[dir][0],v=y+DIR[dir][1];
    if(g.sc<0){
      const i=g.gates.get(v*480+u);
      if(i!=null)return {id:i,x:u,y:v,kind:'gate',name:g.db.place[i],verb:g.canEnter(i)?'进入':'查看'};
    }else if(u>=0&&u<64&&v>=0&&v<64){
      const info=this.view.eventInfo(g.idAt(u,v));
      if(info?.active)return info;
    }
    return null;
  },
  pace(){return this.g.sc<0?this.opt.speed:this.opt.roomSpeed},
  intent(){return [...this.keys].at(-1)},
  tool(k){
    if(!this.free())return;
    // Finish the current step before resolving the target. Never interact from
    // the previous tile or carry a buffered action across a scripted event.
    if((k==='find'||k==='bag')&&this.step){
      const face=this.tapped;
      this.halt();this.afterStep={k,face};return;
    }
    const back=()=>this.hide();
    if(k==='zoom'||k==='speed'){
      if(k==='zoom')this.opt.zoom=(this.opt.zoom+1)%4;
      if(k==='speed'){
        if(this.g.sc<0)this.opt.speed=this.opt.speed===4?1:this.opt.speed*2;
        else this.opt.roomSpeed=this.opt.roomSpeed===1?2:1;
      }
      writeSetting(this.opt);if(k==='zoom')this.notice('镜头 · '+['近景','标准','远景','超远'][this.opt.zoom],900);this.refresh();return;
    }
    if(k==='exit'){
      if(this.g.sc<0||this.g.sc===21)return;
      this.halt(true);
      const g=this.g,ports=g.ports();
      const targets=ports.some(p=>p.to===-1)?ports.filter(p=>p.to===-1):ports;
      const route=g.route(targets);
      if(!route)return this.notice('通路被挡住了。');
      if(!route.length)return void this.cross(targets.find(t=>!manhattan(t,g.s)));
      this.setPath(route);return;
    }
    this.halt(true);
    if(k==='find')return this.interact();
    if(k==='settings'||k==='audio')return this.options(back,k==='audio');
    if(k==='menu')this.menu();
    if(k==='log')this.journal(back);
    if(k==='map')this.map(back);
    if(k==='bag')this.bag('all',null,back);
    if(k==='party')this.party(0,0,back);
  },
  interact(){
    if(!this.free())return;
    const g=this.g,t=this.nearest();
    this.halt(true);
    if(t)return this.activate(t);
    const pos=g.s,idx=g.sc>=0?g.idAt(pos.x,pos.y):-1;
    if(g.event(idx)?.[2]>0)return this.activate(this.view.eventInfo(idx));
    if(g.sc>=0){
      const [dx,dy]=DIR[g.s.dir];
      const door=g.ports().find(p=>p.x===pos.x+dx&&p.y===pos.y+dy);
      if(door&&g.pass(door.x,door.y)){this.setPath([door]);return}
    }
    this.notice('请面向人物或物品',950);
  },
  activate(t){
    if(!this.free()||!t)return;
    const g=this.g;
    if(t.kind==='gate'){
      const door=g.doors(t.id).find(p=>manhattan(p,g.s)<=1);
      if(!door)return this.walkTo(t);
      if(!g.canEnter(t.id))return this.notice(g.db.scene[t.id][9]===2?'山壁陡峭，轻功尚有不及。':'门扉紧闭。');
      g.s.dir=dirOf(door.x-g.s.x,door.y-g.s.y);return void this.cross(t);
    }
    if(t.kind==='exit')return void this.cross(t);
    if(manhattan(g.s,t)>1)return this.walkTo(t);
    const d=g.event(t.id);
    if(!d)return;
    g.s.dir=dirOf(t.x-g.s.x,t.y-g.s.y);
    if(d[2]>0)return void this.story(d[2],t.id);
    if(d[3]>0)this.bag('all',null,()=>this.hide(),t);
  },
  async cross(t,previous=null){
    if(!t||!this.free())return;
    const g=this.g,physical=[...this.keys];this.halt(true);
    // Some outgoing thresholds carry a progression script (notably 苗人凤居).
    // Run it on the old map, before the world transition loses the local event.
    if(g.sc>=0&&manhattan(g.s,t)===0){
      const {scene,x,y}=g.s,id=g.idAt(x,y),code=g.event(id)?.[4];
      if(code>0){
        const safe={...structuredClone(g.s),...previous};
        const ok=await this.story(code,id,-1,false,safe);
        if(ok===false&&g.s===safe||!this.free()||scene!==g.sc||x!==g.s.x||y!==g.s.y)return;
      }
    }
    this.busy=true;this.refresh();
    if(previous)Object.assign(g.s,previous);
    this.auto(true);const before=structuredClone(g.s);
    await this.shade(true);
    try{
      if(t.kind==='gate'){if(!g.enter(t.id))return}else g.travel(t);
      this.follow();await this.view.load();this.view.draw();this.song();
    }catch(e){
      g.s=before;g.reindex();this.follow();this.song();this.problem(e);return;
    }finally{await this.shade(false);this.busy=false;this.refresh()}
    if(!await this.onStep(before,physical)){
      this.resumeKeys(physical);this.auto();
    }
  },
  song(){
    const g=this.g;let n=g.sc<0?19:g.db.scene[g.sc][7];
    if(n<=0)n=g.sc===70?2:(this.snd.track||2);
    this.snd.play(n);
  },
  resumeKeys(list){
    if(!this.free())return;
    for(const k of list)if(this.held.has(k))this.keys.add(k);
  },
  async onStep(before,physical=[...this.keys]){
    const g=this.g;if(g.sc<0)return false;
    const {x,y,scene}=g.s,id=g.idAt(x,y),d=g.event(id);
    if(!(d?.[4]>0))return false;
    const path=this.path,goal=this.goal;
    const silent=await this.story(d[4],id,-1,false,before);
    if(silent&&this.free()&&scene===g.sc&&g.s.x===x&&g.s.y===y){
      if(path.length||goal){
        // A silent script may have moved the target, sealed a door or removed the NPC.
        const target=goal?.kind==='event'?this.view.eventInfo(goal.id):goal;
        if(target?.active)this.walkTo(target);
        else if(!target&&path.length)this.walkTo(path.at(-1));
      }
      this.resumeKeys(physical);
    }
    return true;
  },
  follow(){
    const v=this.view;v.camera=null;v.player=null;v.hover=null;v.tip=null;v.pointer=null;v.dirty=true;
  },
  setPath(path,goal=null){
    this.halt();this.path=path;this.goal=goal;this.view.pointer=path.at(-1)||null;this.view.tip=null;
    if(!path.length&&!this.step)this.finishPath();
  },
  finishPath(){
    const t=this.goal;this.goal=null;this.view.pointer=null;
    if(t&&this.free())this.activate(t);
    this.refresh();
  },
  walkTo(t){
    if(!this.free())return;
    const g=this.g,v=this.view,from=this.step?.to||g.s;
    if(g.sc===21&&!manhattan(t,from))return;
    if(g.sc===21&&manhattan(t,from)>1){
      const p=v.project(t.x,t.y),me=v.project(from.x,from.y);
      return this.direct(this.screenDir(p.x-me.x,p.y-me.y));
    }
    if(g.sc===21&&t.kind==='event'&&manhattan(t,from)===1&&!this.step)return this.activate(t);
    let goals=[t],action=null;
    if(t.kind==='gate'){goals=g.doors(t.id).flatMap(p=>g.near(p.x,p.y));action=t}
    else if(t.kind==='event'){goals=g.near(t.x,t.y);action=t}
    else if(t.kind!=='exit'&&!g.pass(t.x,t.y))goals=g.near(t.x,t.y);
    let path=g.route(goals,from);
    if(!path&&t.kind!=='event'&&t.kind!=='gate'&&!g.pass(t.x,t.y)){
      const outer=g.near(t.x,t.y).flatMap(q=>g.near(q.x,q.y));
      path=g.route(outer,from);
    }
    if(!path){this.notice('这里走不过去。',940);return}
    this.setPath(path,action);
  },
  atPointer(x,y){
    const g=this.g,v=this.view;
    const hit=v.pick(x,y);if(hit&&hit.kind!=='unit')return hit;
    const p=v.unproject(x,y);
    if(g.sc<0){
      const k=p.y*480+p.x,index=g.world[4][k]*480+g.world[3][k];
      const id=g.gates.get(k)??g.symbols.get(index);
      if(id!=null)return {...p,id,kind:'gate',name:g.db.place[id],verb:'进入'};
    }else{
      const d=v.eventInfo(g.idAt(p.x,p.y));if(d?.active)return d;
      const door=g.ports().find(t=>!manhattan(p,t));if(door)return {...door,kind:'exit'};
    }
    return p;
  },
  screenDir(dx,dy){return stickDirection(dx,dy,this.hold?.dir)},
  direct(dir){
    if(!dir||this.step||!this.free())return;
    const g=this.g,{to,face,enter}=stepRule(g,dir);
    if(enter!=null){
      g.s.dir=face;this.refresh();this.activate({...to,id:enter,kind:'gate'});return;
    }
    if(!to){
      if(g.s.dir!==face){g.s.dir=face;this.refresh()}
      return;
    }
    this.startStep(to,face);
  },
  startStep(to,heading){
    const g=this.g,{x,y}=g.s;if(!g.pass(to.x,to.y)||manhattan(to,g.s)!==1)return;
    const a=to.x-x,b=to.y-y;
    const facing=heading??dirOf(a,b);
    g.s.dir=facing;
    const speed=this.pace();
    const dist=Math.hypot((a-b)*.88,(a+b)*.6);
    const ms=(g.sc<0?146:174)*dist/speed*(g.sc<0&&g.s.party.some(i=>g.role(i)[24]===230)?.72:1);
    this.step={from:{x,y},to,ms,at:this.strideTime??now()};this.view.tip=null;
  },
  advance(t){
    const v=this.view,g=this.g;this.strideTime=null;if(!this.free())return;
    if(this.step){
      const {from:a,to:b,ms,at}=this.step,u=clamp((t-at)/ms,0,1);
      v.player={x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,walk:true,frame:Math.floor(t/100*this.pace()**.38)%4};
      v.dirty=true;
      if(u<1)return;
      this.step=null;v.player=null;g.s.x=b.x;g.s.y=b.y;this.moved=t;
      this.strideTime=Math.max(t-36,at+ms);
      if(g.sc>=0){
        const port=g.ports().find(p=>!manhattan(p,b));
        if(port){void this.cross(port,a);return}
        if(g.at(b.x,b.y)?.[4]>0){void this.onStep({...structuredClone(g.s),...a});return}
      }
      if(this.afterStep){
        const {k,face}=this.afterStep;this.afterStep=null;
        if(face)g.s.dir=directions[face];
        this.refresh();this.tool(k);return;
      }
      if(!this.path.length)this.finishPath();
      else if(g.sc<0)this.refresh();
      if(!this.free())return;
    }
    if(this.path.length){
      const first=this.path.shift();
      if(g.pass(first.x,first.y)&&manhattan(g.s,first)===1)this.startStep(first);
      else {this.halt();this.refresh()}
      return;
    }
    if(this.keys.size||this.tapped){
      const d=this.tapped||this.intent();this.tapped=null;
      if(d)this.direct(d);
    }else if(this.hold&&(this.hold.drag||t-this.hold.at>240)){
      const h=this.hold,p=v.project(g.s.x,g.s.y);h.active=true;
      h.dir=this.screenDir(h.x-(h.touch&&h.drag?h.x0:p.x),h.y-(h.touch&&h.drag?h.y0:p.y));
      if(h.dir)this.direct(h.dir);
    }else if(this.moved&&t-this.moved>690){this.moved=0;this.auto()}
  },
  releaseStick(){if(this.pad)this.pad.hidden=true},
  stick(h){
    if(!h.touch||!h.drag||!this.pad)return;
    const pad=this.pad,dist=Math.hypot(h.x-h.x0,h.y-h.y0),q=dist>36?36/dist:1;
    pad.style.left=h.x0+'px';pad.style.top=h.y0+'px';
    pad.firstElementChild.style.transform='translate('+(h.x-h.x0)*q+'px,'+(h.y-h.y0)*q+'px)';
    pad.hidden=false;
  },
  bindTravel(){
    this.pad=$('controlpad');
    this.path=[];this.keys=new Set();this.held=new Set();this.hold=null;
    for(const el of [this.hud,this.guide])el.onclick=e=>{
      const k=e.target.closest('[data-tool]')?.dataset.tool;if(k)this.tool(k)
    };
    const c=this.view.canvas;
    c.onpointerdown=e=>{
      if(this.fighter||!this.free()||e.button!==0||!e.isPrimary)return;
      const x=e.clientX,y=e.clientY;
      this.hold={x0:x,y0:y,x,y,id:e.pointerId,touch:e.pointerType==='touch',at:now(),target:this.atPointer(x,y)};
      c.setPointerCapture(e.pointerId);this.path=[];this.goal=null;this.keys.clear();this.tapped=null;this.afterStep=null;this.view.pointer=null;
    };
    c.onpointermove=e=>{
      if(!this.free())return;
      const x=e.clientX,y=e.clientY,h=this.hold;
      if(h&&h.id===e.pointerId){h.x=x;h.y=y;h.drag=h.drag||Math.hypot(h.x0-x,h.y0-y)>13;this.stick(h);return}
      if(e.pointerType!=='touch'){
        const hit=this.atPointer(x,y);c.style.cursor=hit.kind?'pointer':'default';
        if(hit.id!==this.view.hover?.id||hit.kind!==this.view.hover?.kind){this.view.hover=hit.kind?hit:null;this.view.dirty=true}
      }
    };
    c.onpointerup=e=>{
      if(e.button!==0||!e.isPrimary)return;
      this.releaseStick();
      if(this.fighter)return this.fighter.click(e.clientX,e.clientY);
      const h=this.hold;if(!h||h.id!==e.pointerId)return;
      this.hold=null;if(h.active||!this.free())return;
      this.walkTo(h.target);
    };
    c.onpointercancel=c.onlostpointercapture=e=>{if(this.hold?.id===e.pointerId){this.hold=null;this.releaseStick()}};
    c.onpointerleave=()=>{this.view.hover=null;this.view.dirty=true};
    window.addEventListener('keyup',e=>{const dir=headings[e.key.toLowerCase()];if(dir){this.held.delete(dir);this.keys.delete(dir)}});
  },
  travelKey(e){
    if(!this.free())return false;const k=e.key.toLowerCase(),dir=headings[k];
    if(dir){
      if(e.repeat)return true;
      this.path=[];this.goal=null;this.view.pointer=null;this.hold=null;this.releaseStick();
      this.held.add(dir);this.keys.delete(dir);this.keys.add(dir);this.afterStep=null;
      if(this.step)this.tapped=dir;
      else {this.tapped=null;this.strideTime=null;this.direct(dir)}
      return true;
    }
    if(e.repeat)return false;
    if(['e',' ','enter'].includes(k)){this.tool('find');return true}
    const tool={f1:'settings',f2:'zoom',f3:'audio',backspace:'exit',b:'bag',i:'bag',c:'party',m:'map',j:'log',escape:'menu',v:'speed',z:'zoom',tab:'menu'}[k];
    if(tool){this.tool(tool);return true}
    if(k==='shift'){this.view.pins=!this.view.pins;this.view.dirty=true;return true}
    return false;
  }
};
