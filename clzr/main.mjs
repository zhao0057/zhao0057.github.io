import {Game,create,validate,clamp,manhattan} from './game.mjs';
import {UI,$,button as b,wrap,head,pic,clock,readSave,save,downloadSave,writeSetting,menuNav,hearKeys} from './ui.mjs';
import {View,artwork,icon,wait,tween,ease,esc,now,tick} from './view.mjs';
import {run} from './story.mjs';
import {menu} from './menu.mjs';
import {sheets} from './sheets.mjs';
import {travel} from './travel.mjs';
class App extends UI{
  async start(){
    const req=async(url,kind)=>{const q=await fetch(url);if(!q.ok)throw Error('资源无法载入 · '+url);return q[kind]()};
    const [db,buf,art]=await Promise.all([req('./data/wulin.json','json'),req('./data/atlas.bin','arrayBuffer'),artwork()]);
    this.db=db;this.buf=buf;this.g=new Game(db,buf);
    this.view=new View($('world'),this.g,art,this.opt);this.bindTravel();
    this.active=false;this.busy=false;this.snd.play(1);this.title();this.listen();
    let last=0;
    const frame=t=>{
      if(this.active&&!document.hidden){
        this.advance(t);
        if(this.view.dirty||!this.panel&&(this.fighter&&!this.fighter.manual||t-last>(this.fighter?40:this.view.talk?360:80))){
          this.view.dirty=false;this.view.draw(t);last=t;
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  listen(){
    window.addEventListener('resize',()=>{this.view.update();this.fighter?.frame?.();if(this.fighter?.manual)this.fighter.status()});
    window.addEventListener('pointerdown',()=>this.snd.unlock(),{capture:true});
    window.addEventListener('blur',()=>{this.hold=null;this.tapped=null;this.held.clear();this.keys.clear();this.releaseStick()});
    document.addEventListener('visibilitychange',()=>{
      this.lastTick=now();
      if(document.hidden){if(this.free())this.auto();this.snd.audio.pause();this.hold=null;this.tapped=null;this.held.clear();this.keys.clear();this.releaseStick()}
      else{this.snd.play(this.snd.track);this.view.dirty=true}
    });
    window.addEventListener('pagehide',()=>{if(this.active&&!this.busy&&!this.fighter)this.auto()});
    window.addEventListener('contextmenu',e=>{
      if(e.target instanceof HTMLInputElement)return;
      e.preventDefault();
      if(this.panel){if(this.panel.escape!==false)this.panel.act('back');return}
      if(this.fighter){this.fighter.key('Escape');return}
      if(this.free()){
        if(this.path.length||this.step||this.hold||this.keys.size){this.halt(true);this.refresh();return}
        this.menu();
      }
    });
    window.addEventListener('keydown',e=>{
      if(!hearKeys(e))return;
      const k=e.key;this.snd.unlock();
      if(this.panel){
        if(k==='Escape'&&this.panel.escape!==false){this.panel.act('back');e.preventDefault();return}
        if(this.panel.key?.(k,e)){e.preventDefault();return}
        if(e.target instanceof HTMLInputElement)return;
        if(menuNav(e,this.modal))e.preventDefault();return;
      }
      if(this.next){
        if(['Enter',' ','e','E','ArrowDown','ArrowRight'].includes(k)){e.preventDefault();if(!e.repeat)this.next()}
        if(k==='Escape'){const skip=this.play.querySelector('[data-act=skip]');skip?.click()}
        if(k.toLowerCase()==='r')this.play.querySelector('[data-act=recap]')?.click();
        return;
      }
      if(!this.cover.hidden){
        const entry=$('entry'),chosen=entry.querySelector('.chosen');
        if(chosen&&(k==='Enter'||k===' ')){e.preventDefault();if(!e.repeat)chosen.click()}
        else if(['ArrowUp','ArrowDown','Tab'].includes(k)){
          e.preventDefault();const up=k==='ArrowUp'||k==='Tab'&&e.shiftKey;
          (up?chosen?.previousElementSibling||entry.lastElementChild:chosen?.nextElementSibling||entry.firstElementChild)?.focus();
        }return;
      }
      if(this.fighter){e.preventDefault();if(!e.repeat)this.fighter.key(k);return}
      if(this.travelKey(e))e.preventDefault();
    });
  }
  async shade(out){
    $('veil').classList.toggle('on',out);await wait(out?190:135);
  }
  async install(s,newGame){
    this.clearNotice();this.busy=true;this.active=false;this.halt(true);this.fighter=null;this.hudkey=null;
    this.g=new Game(this.db,this.buf,s);const v=this.view;
    v.g=this.g;v.battle=null;v.talk=false;v.mapkey='';v.land.reset();v.anim.clear();this.follow();
    this.lastTick=now();this.cover.hidden=true;this.hud.hidden=true;this.guide.hidden=true;
    $('veil').classList.add('on');
    try{
      await v.load();this.active=true;v.draw();this.song();await this.shade(false);
      this.busy=false;
      if(s.completed){this.auto();this.ending();return}
      if(newGame)await this.story(691,0,-1,true);
      else{this.auto();this.refresh()}
    }catch(error){$('veil').classList.remove('on');this.title();this.problem(error)}
  }
  problem(e){console.error(e);this.notice('本次操作未完成 · '+e.message,4200)}
  async story(code,id=-1,used=-1,opening=false,fallback=null){
    if(this.busy||!code)return;
    this.clearNotice();this.halt(true);this.busy=true;this.hud.hidden=true;this.guide.hidden=true;
    const g=this.g,v=this.view;v.tip=null;this.skip=false;
    this.repeated=g.s.journal.some(e=>e[0]===code);this.history=[];
    const original=structuredClone(g.s);let silent=true,rested=false;
    const restore=async()=>{
      g.s=fallback||original;g.reindex();v.anim.clear();v.mapkey='';v.land.reset();this.follow();this.hudkey=null;
      v.talk=false;v.battle=null;v.player=null;this.fighter=null;this.next=null;this.panel=null;
      this.modal.innerHTML='';this.play.innerHTML='';this.skip=false;$('veil').classList.remove('on');
      this.song();try{await v.load()}finally{this.busy=false;this.refresh()}
    };
    const play=async e=>{
      if(e.type==='rest'){rested=true;return}
      if(!['paint','music','sound'].includes(e.type))silent=false;
      if(e.type==='talk')this.history.push(e);
      if(this.skip&&['paint','talk','pan','act','sound','fade','note','join','item','locate','walk'].includes(e.type)){
        if(e.type==='walk'||e.type==='locate'){v.player=null;v.camera=null}
        return;
      }
      if(e.type==='talk')return this.talk(e);
      if(e.type==='paint'){v.dirty=true;return}
      if(['ask','shop','fight'].includes(e.type)){
        this.skip=false;v.talk=false;v.dirty=true;
        if($('veil').classList.contains('on'))await this.shade(false);
      }
      if(e.type==='ask')return this.ask(e.question,e.accept,e.reject);
      if(e.type==='music'){this.snd.play(e.i);return}
      if(e.type==='sound'){this.snd.hit(e.i);return}
      if(e.type==='fade'){
        if(!e.out){await v.load();v.draw()}
        return this.shade(e.out);
      }
      if(e.type==='fight')return this.fight(e.battle,e.flag);
      if(e.type==='shop')return this.shop(e);
      if(e.type==='note')return this.note(e.text);
      if(e.type==='join'){
        await this.note(g.name(e.i)+' 加入队伍');for(const [i,n]of e.items)await this.note('获得 '+this.db.itemName[i]+' × '+n,i);return;
      }
      if(e.type==='item')return this.note((e.n>0?'获得 ':'交出 ')+this.db.itemName[e.i]+' × '+Math.abs(e.n),e.i);
      if(e.type==='locate'){v.camera=null;v.player=null;v.dirty=true;return}
      if(e.type==='walk'||e.type==='pan'){
        const walking=e.type==='walk',dist=Math.abs(e.toX-e.x)+Math.abs(e.toY-e.y);
        v.talk=false;
        if(walking)v.camera=null;
        if(e.faded||$('veil').classList.contains('on'))return;
        const dur=clamp(dist*(walking?149:74)/this.opt.roomSpeed,120,2300);
        await tween(dur,t=>{
          const p=walking?t:ease(t);
          const pos={x:e.x+(e.toX-e.x)*p,y:e.y+(e.toY-e.y)*p};
          if(walking)v.player={...pos,walk:true,frame:Math.floor(t*dist*1.6)%4};
          else v.camera=pos;v.dirty=true;
        });
        if(walking)v.player=null;return;
      }
      if(e.type==='act'){
        await tween(500/this.opt.roomSpeed,p=>{
          for(const [i,start,last]of e.actors){
            if(i===-1)v.player={x:g.s.x,y:g.s.y,pose:'attack',frame:Math.floor(p*3.99)};
            else v.anim.set(i,Math.floor((start+p*(last-start))/2));
          }
          v.dirty=true;
        });
        v.anim.clear();v.player=null;
      }
    };
    try{
      const end=await run(g,code,id,used,play);this.skip=false;v.talk=false;this.follow();
      this.next=null;this.play.innerHTML='';$('veil').classList.remove('on');
      if(end==='loss'){
        const retry=await this.ask('此战惜败','重新挑战','返回战前','重新挑战会从本次事件开始。');
        if(retry){
          g.s=original;g.reindex();this.busy=false;this.song();
          return this.story(code,id,used,opening,fallback);
        }
        await restore();this.auto();return false;
      }
      await v.load();v.dirty=true;this.busy=false;this.auto();this.refresh();
      if(end==='ending')this.ending();
      else if(code>=929&&code<=942&&used>=144&&used<=157&&!g.count(used)){
        this.notice('《'+g.db.itemName[used]+'》已归位',1150);
      }else if(rested&&(code===30||code===690)){
        const blocked=g.s.party.filter(i=>g.role(i)[19]>=34||g.role(i)[20]>0);
        if(blocked.length)this.notice(blocked.map(i=>g.name(i)).join('、')+'因重伤或中毒，歇息后未能恢复。',3300);
        else this.notice('歇息完毕',1050);
      }
      return silent&&end==='ok';
    }catch(error){
      await restore();
      if(opening)this.title();else this.auto();
      if(error.retreat)this.notice(error.message);else this.problem(error);
      return false;
    }
  }
  async shop(e){
    const {store,stock}=e;
    const body=stock.map((v,i)=>v>0?b(i,icon(this.view.atlas,store[i])+'<div class="grow">'+esc(this.db.itemName[store[i]])+'</div><span class="gold">'+store[i+10]+' 两</span>','shop-button'):'').join('');
    const k=await this.select(wrap(head('行商')+'<div class="row spread"><p>'+esc(e.line)+'</p><span class="gold">'+this.g.count(174)+' 两</span></div><div class="scroll">'+(body||'货物售罄')+'</div>','recap'));
    return k==='back'?-1:Number(k);
  }
  async fight(id,flag){const {combat}=await import('./battle.mjs');return combat(this,id,flag)}
}
Object.assign(App.prototype,menu,travel,sheets);
const app=new App();
async function init(){
  await app.start();
}
init().catch(e=>{console.error(e);$('entry').innerHTML='<span class="loading">未能载入绘卷</span><button onclick="location.reload()">重新载入</button>'});
