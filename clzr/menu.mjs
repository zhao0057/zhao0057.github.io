import {UI,$,button as b,wrap,head,pic,bar,clock,downloadSave,writeSetting} from './ui.mjs';
import {esc,wait,tween,now,icon} from './view.mjs';
import {Game,create,roll,validate,clamp} from './game.mjs';
import {availableCheckpoints,clearCheckpoint,isCheckpoint,progressOf,readSlot,recoverySlot,writeCheckpoint,writeSlot} from './storage.mjs';

const slotName=id=>id==='auto'?'自动':id===recoverySlot?'上份自动备份':isCheckpoint(id)?'退出前进度':'存档 '+id;
const shelfText={empty:'空档',corrupt:'存档异常，可导出原始文件',unavailable:'浏览器存储不可用'};
const writeText={conflict:'另一个页面已改动这份存档，请重新查看。当前进度可手动保存或导出。',
  quota:'浏览器存储空间不足，请导出当前进度。',unavailable:'浏览器存储不可用，请导出当前进度。',
  busy:'另一个页面正在保存，请稍后重试或导出当前进度。'};
const failedSave=error=>writeText[error?.code]||'存档写入失败，请导出当前进度。';

function downloadRaw(id,raw){
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),link=document.createElement('a');
  link.href=url;link.download='苍龙逐日-'+slotName(id)+'-原始备份.clzr';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}

export const menu={
  title(focus){
    this.saveSession=null;
    this.clearNotice();this.halt();this.busy=false;this.active=false;this.next=null;this.play.innerHTML='';this.hide();this.cover.hidden=false;
    this.guide.innerHTML='';this.hud.replaceChildren();this.view.battle=null;this.fighter=null;
    this.snd.play(1);
    const can=readSlot(this.db,'auto'),backup=can.kind==='ready'?null:readSlot(this.db,recoverySlot);
    const options=[...(can.state?[['continue',can.state.completed?'回望江湖':'再续前缘']]:[]),
      ...(backup?.state?[['recover','恢复上份自动存档']]:[]),
      ...(availableCheckpoints(this.db).some(s=>s.state)?[['resume-exit','恢复退出前进度']]:[]),
      ['start','初入江湖'],['load','读取存档'],['config','游戏设置'],['credits','制作名单']];
    const el=$('entry');
    el.innerHTML=options.map(([key,label])=>'<button data-act="'+key+'">'+label+'</button>').join('');
    const enter=k=>{
      if(k==='continue')this.openSave('auto');
      if(k==='recover'||k==='resume-exit')this.slots('load',()=>this.title(k));
      if(k==='start')this.makeHero();
      if(k==='load')this.slots('load',()=>this.title('load'));
      if(k==='config')this.options(()=>this.title('config'));
      if(k==='credits')this.credits(()=>this.title('credits'));
    };
    const mark=target=>{for(const btn of el.children)btn.classList.toggle('chosen',btn===target)};
    el.onclick=e=>{if(e.target.dataset.act)enter(e.target.dataset.act)};
    el.onpointerover=el.onfocusin=e=>{if(e.target.dataset.act)mark(e.target)};
    mark([...el.children].find(btn=>btn.dataset.act===focus)||el.children[0]);
  },
  makeHero(oldName='徐小侠',r=roll(this.db)){
    const attrib=[[17,'生命'],[41,'内力'],[60,'资质'],[43,'攻击'],[45,'防御'],[44,'轻功'],[50,'拳掌'],[51,'御剑'],[52,'耍刀'],[53,'奇门'],[54,'暗器'],[46,'医疗']];
    const draw=()=>attrib.map(([i,n])=>'<div>'+n+'<b>'+r[i]+(i===41?(r[40]?' 阳':' 阴'):'')+'</b></div>').join('');
    this.show(wrap(head('初入江湖')+'<div class="row identity">'+pic(0)+'<div class="grow"><label for="given">少侠尊姓大名？</label><input id="given" autocomplete="off" maxlength="10" value="'+esc(oldName)+'"><div class="muted">出身小村 · 十六岁</div></div></div><div class="attributes">'+draw()+'</div><div class="row actions">'+b('roll','重掷属性')+b('ok','踏入江湖','strong')+'</div>','create'),async k=>{
      if(k==='back')return this.title('start');
      if(k==='roll'){r=roll(this.db);this.modal.querySelector('.attributes').innerHTML=draw();return}
      const s=$('given').value.trim().replace(/\s+/g,' ');
      if(!s)return this.notice('请先写下姓名');
      const auto=readSlot(this.db,'auto');
      if((auto.kind==='ready'||auto.kind==='corrupt')&&!await this.ask('开始新旅程？','开始','取消',
        (auto.kind==='corrupt'?'浏览器中的自动存档有损坏。':'')+'原自动进度会保留为上份自动备份，手动存档保留。'))return this.makeHero(s,r);
      this.hide();this.cover.hidden=true;this.busy=true;
      for(const text of this.db.intro){
        const action=await this.page('<div class="intro"><article><h3>序　章</h3><div class="line"></div>'+esc(text)+'</article><div class="row">'+b('skip','略过序章','minor')+b('next','继续 ›','strong')+'</div></div>',(key,done)=>done(key));
        if(action==='skip')break;
      }
      if(await this.install(create(this.db,s,r),true,{expectedAuto:auto.raw,replaceAuto:true})===false)this.makeHero(s,r);
    },{key:k=>{if(k==='Enter'&&document.activeElement?.id==='given'){this.panel.act('ok');return true}}});
  },
  ending(){
    const g=this.g,s=g.s;
    this.halt(true);this.active=false;this.busy=false;this.next=null;
    this.cover.hidden=true;this.play.replaceChildren();
    this.snd.play(23);
    const placed=new Set(g.collectedBooks);
    const books=Array.from({length:14},(_,j)=>placed.has(144+j)?this.db.itemName[144+j][0]:'·');
    const names=s.party.slice(1).map(i=>esc(g.name(i))).join('、');
    const summary=[['足迹',s.seen.length+' 处'],['胜场',s.won],['天书',placed.size+' 卷']];
    const html='<section class="finale" role="dialog" aria-label="通关留念"><div class="final-paper scroll">'+
      '<div class="overline"><i></i>苍龙逐日<i></i></div><h2>全剧终</h2>'+
      '<p class="couplet">'+books.slice(0,7).join('')+'<br>'+books.slice(7).join('')+'</p>'+
      '<p class="final-hero">'+esc(s.name)+'　<span>'+g.hero[15]+' 级</span></p>'+
      '<div class="final-stats">'+summary.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('')+'</div>'+
      '<p class="final-team">'+(names?'同行　'+names:'独行江湖')+'</p>'+
      '<div class="final-actions">'+b('journal','回看行记')+b('credits','制作名单')+b('export','导出留念')+b('title','返回标题','strong')+'</div></div></section>';
    this.show(html,async k=>{
      const back=()=>this.ending();
      if(k==='journal')return this.journal(back);
      if(k==='credits')return this.credits(back);
      if(k==='export')return downloadSave(s);
      if(k==='title'||k==='back')return this.leaveToTitle(back);
    });
  },
  credits(back){
    this.show(wrap(head('制作名单')+'<div class="scroll recall" style="white-space:pre-line"><p>《苍龙逐日》独立重制</p><small class="muted">故事与游戏数据来自本机提供的《金庸群侠传之苍龙逐日》。以下为原作人员表。</small><div class="line"></div>'+esc(this.db.credits.replaceAll('*','\n'))+'</div>','recap'),back);
  },
  options(back,audio=false){
    const opt=this.opt;
    const choices=(key,name,values)=>'<div class="setting"><strong>'+name+'</strong><div class="row">'+values.map(([v,t])=>b(key+'/'+v,t,'minor'+(v===opt[key]?' on':''))).join('')+'</div></div>';
    const volume=(key,n)=>'<label>'+n+'<input aria-label="'+n+'" type="range" min="0" max="100" value="'+Math.round(opt[key]*100)+'" data-vol="'+key+'"></label>';
    this.show(wrap(head('游戏设置')+'<div class="scroll">'+choices('speed','大地图速度',[[1,'1×'],[2,'2×'],[4,'4×']])+choices('roomSpeed','场景速度',[[1,'1×'],[2,'2×']])+choices('combat','战斗速度',[[1,'1×'],[2,'2×']])+
      choices('zoom','镜头距离',[[0,'近景'],[1,'标准'],[2,'远景'],[3,'超远']])+choices('text','对话字号',[[0,'紧凑'],[1,'标准'],[2,'大字']])+volume('music','音乐')+volume('sfx','战斗音效')+
      '<p class="muted">点击地面行走，点击人物或物品靠近互动。方向键或 WASD 沿原地图单格行走（W ↗　D ↘　S ↙　A ↖），右键停步，面向目标按 E 互动，退格键寻路至出口。B 行囊，C 队伍，J 行记，M 地图。F1 设置，F2 镜头，F3 音量。战斗点亮格走位，数字键选招，回车确认。未选招时空格调息，右键或 Esc 返回。全景可看全部落脚点，点小地图可近看。</p></div>','options'),k=>{
      if(k==='back')return back();
      const [key,value]=k.split('/');opt[key]=+value;writeSetting(opt);this.view.dirty=true;
      for(const btn of this.modal.querySelectorAll('.setting [data-act]')){
        const [group]=btn.dataset.act.split('/');
        if(group===key){btn.classList.toggle('on',btn.dataset.act===k);btn.setAttribute('aria-pressed',String(btn.dataset.act===k))}
      }
    });
    if(audio)this.modal.querySelector('[data-vol="music"]').focus();
    for(const el of this.modal.querySelectorAll('[data-vol]'))el.oninput=()=>{opt[el.dataset.vol]=+el.value/100;this.snd.play(this.snd.track);writeSetting(opt)};
  },
  menu(){
    this.show(wrap(head('行走江湖')+'<div class="menu-grid">'+[['party','人物状态'],['bag','行囊物品'],['journal','江湖行记'],['map','山河地图'],['save','保存进度'],['load','读取存档'],['settings','游戏设置'],['title','回到标题']].map(([id,t])=>b(id,t)).join('')+'</div>','menu'),async k=>{
      const back=()=>this.menu();
      if(k==='back')this.hide();
      if(k==='settings')this.options(back);
      if(k==='title')return this.leaveToTitle(back);
      if(k==='save'||k==='load')this.slots(k,back);
      if(k==='map')this.map(back);
      if(k==='party')this.party(0,0,back);
      if(k==='bag')this.bag('all',null,back);
      if(k==='journal')this.journal(back);
    });
  },
  bindSlot(options={}){
    const previous=Object.hasOwn(options,'expectedAuto')?null:readSlot(this.db,'auto');
    const raw=previous?previous.kind==='corrupt'?undefined:previous.raw:options.expectedAuto;
    const token=globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    this.saveSession={game:this.g,raw,replace:!!options.replaceAuto,pending:null,next:null,snapshot:null,
      warned:false,committed:false,checkpointId:'pending.'+token,restore:options.restoreCheckpoint};
  },
  checkpointOnLeave(){
    const session=this.saveSession;
    if(!this.active||this.busy||this.fighter||!session||session.game!==this.g)return;
    this.syncTime();
    const progress=progressOf(this.g.s);
    if(progress!==session.progress&&progress!==session.checkpoint?.progress){
      const raw=writeCheckpoint(this.db,this.g.s,session.checkpointId);
      if(raw!==null)session.checkpoint={raw,progress};
    }
    void this.auto();
  },
  async leaveToTitle(back){
    const session=this.saveSession,panel=this.panel;
    if(panel?.leaving)return;
    if(panel)panel.leaving=true;
    if(session?.manual)await session.manual;
    if(this.panel!==panel||this.saveSession!==session)return;
    const saved=this.active?await this.auto(true):await (session?.pending??session?.committed);
    // Esc, opening a different menu, or loading another game cancels the
    // pending transition, even if the background write succeeded.
    if(this.panel!==panel||this.saveSession!==session)return;
    if(!saved&&!await this.ask('离开当前进度？','离开','继续',
      '自动存档未能写入。继续游玩可使用「保存进度」或「导出当前进度」。'))return back();
    this.title();
  },
  async auto(force=false){
    if(!this.active||this.busy&&!force||this.fighter)return false;
    const session=this.saveSession;
    if(!session||session.game!==this.g)return false;
    this.syncTime();
    const {saved,...state}=session.game.s;
    session.next=JSON.stringify(state);
    if(session.pending)return session.pending;
    const current=()=>this.saveSession===session&&this.g===session.game;
    const flush=async()=>{
      while(session.next&&current()){
        const data=session.next;
        session.next=null;
        if(data===session.snapshot)continue;
        try{
          const state=JSON.parse(data),out=await writeSlot(this.db,state,'auto',{
            expected:session.raw,backup:session.replace,guard:current,
          });
          session.raw=out.raw;session.snapshot=data;session.replace=false;
          session.warned=false;session.committed=true;this.savedAt=out.date;
          session.progress=progressOf(state);
          if(session.checkpoint?.progress===session.progress){
            clearCheckpoint(session.checkpointId,session.checkpoint.raw);
            session.checkpoint=null;
          }
          if(session.restore){
            clearCheckpoint(session.restore.id,session.restore.raw);
            session.restore=null;
          }
        }catch(error){
          session.next=null;session.committed=false;
          if(current()&&error?.code!=='cancelled'&&!session.warned){
            session.warned=true;this.notice(failedSave(error),4500);
          }
          return false;
        }
      }
      return current()&&session.committed;
    };
    session.pending=flush().finally(()=>{session.pending=null});
    return session.pending;
  },
  syncTime(){
    const t=now();if(this.lastTick&&this.active&&!document.hidden)this.g.s.elapsed+=Math.round(Math.max(0,t-this.lastTick));
    this.lastTick=t;
  },
  async openSave(id,selected,auto){
    const record=readSlot(this.db,id);
    if(record.kind!=='ready'||selected&&selected.raw!==record.raw){this.notice('这份存档已更改或无法读取，请重新选择。');return false}
    const expectedAuto=id==='auto'?record.raw:(auto??readSlot(this.db,'auto')).raw;
    this.hide();this.cover.hidden=true;
    const storage={expectedAuto,replaceAuto:id!=='auto'};
    if(isCheckpoint(id))storage.restoreCheckpoint={id,raw:record.raw};
    return await this.install(record.state,false,storage)!==false;
  },
  slots(kind,back){
    const load=kind==='load',ids=load?['auto',recoverySlot,...availableCheckpoints(this.db).map(c=>c.id),'1','2','3','4','5']:['1','2','3','4','5'];
    const listed=new Map(ids.map(id=>[id,readSlot(this.db,id)]));
    const entries=ids.map(id=>{
      const record=listed.get(id),s=record.state;
      if(id===recoverySlot&&!s&&record.kind!=='corrupt')return '';
      const desc=s?esc(s.name)+'　'+(s.completed?'已通关':s.scene<0?'江湖':this.db.place[s.scene])+'　'+s.actors[0][15]+' 级':'';
      const date=s?new Date(s.saved||s.started).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'';
      const disabled=load?!s:record.kind==='unavailable';
      const exportButton=typeof record.raw==='string'?b('export/'+id,s?'导出':'导出原始文件','minor'):'';
      return '<div class="row"><div class="grow"><strong>'+slotName(id)+'　'+desc+'</strong><small class="muted">'+
        (s?clock(s.elapsed)+'　'+date:shelfText[record.kind])+'</small></div>'+
        b('choose/'+id,load?'读取':'保存',!load&&!s?'strong':'',disabled)+exportButton+'</div>';
    }).join('');
    const redraw=()=>this.slots(kind,back);
    const actions=(load?b('import','导入存档','minor'):'')+(this.active?b('export/live','导出当前进度','minor'):'');
    this.show(wrap(head(load?'读取存档':'保存进度')+'<div class="scroll">'+entries+'</div><div class="line"></div><div class="row">'+actions+
      '<span class="muted grow">仅保存在本机浏览器，可导出备份。</span></div>','slots'),async k=>{
      if(k==='back')return back();
      const [op,id]=k.split('/');
      if(this.panel?.writing&&op!=='export')return;
      if(op==='export'){
        if(id==='live'){
          this.syncTime();downloadSave(this.g.s);
        }else{
          const record=readSlot(this.db,id);
          if(typeof record.raw==='string')downloadRaw(id,record.raw);
          else this.notice('这份存档现在无法导出。');
        }
        return;
      }
      if(op==='import'){
        const input=$('importer'),panel=this.panel;input.value='';
        input.onchange=async()=>{
          input.onchange=null;
          const file=input.files[0];if(!file||panel!==this.panel)return;
          let state;
          try{
            if(file.size>10e6)throw Error();
            state=validate(this.db,JSON.parse(await file.text()));
          }catch{
            if(panel===this.panel)this.notice('文件无效，请选择《苍龙逐日》的独立存档');
            return;
          }
          await this.saveSession?.manual;
          await this.saveSession?.pending;
          if(panel!==this.panel)return;
          const auto=readSlot(this.db,'auto');
          if(!await this.ask('载入「'+state.name+'」的存档？','载入','取消',
            '原自动进度会保留为上份自动备份，手动存档保留。'))return redraw();
          this.hide();this.cover.hidden=true;
          if(await this.install(state,false,{expectedAuto:auto.raw,replaceAuto:true})===false)redraw();
        };input.click();return;
      }
      if(op!=='choose')return;
      const panel=this.panel;
      if(this.saveSession?.manual)await this.saveSession.manual;
      await this.saveSession?.pending;
      if(panel!==this.panel||panel.writing)return;
      const selected=readSlot(this.db,id);
      if(selected.raw!==listed.get(id)?.raw){
        this.notice('档位已更新，请核对后重新选择。',3000);
        return redraw();
      }
      if(load){
        if(selected.kind!=='ready'){this.notice('这份存档已更改或无法读取，请重新选择。');return redraw()}
        const auto=readSlot(this.db,'auto');
        if((this.active||id!=='auto'&&auto.kind!=='empty')&&!await this.ask('读取这份存档？','读取','取消',
          id==='auto'?'当前未保存的进度会被替换。':'原自动进度会保留为上份自动备份，当前未保存的进度会被替换。'))return redraw();
        if(!await this.openSave(id,selected,auto))redraw();
        return;
      }
      if(selected.kind==='unavailable'){this.notice(writeText.unavailable);return redraw()}
      const game=this.g,session=this.saveSession;
      if(selected.kind!=='empty'){
        if(!await this.ask('覆盖存档 '+id+'？','保存','取消',
          selected.kind==='corrupt'?'这份存档有损坏。可先取消并导出原始文件。':''))return redraw();
        // The confirmation temporarily replaced the list. Keep the world
        // paused and show the write in progress instead of exposing the map.
        redraw();
      }
      if(!session||this.g!==game||!this.active||this.saveSession!==session)return;
      const progress=this.panel;
      progress.writing=true;
      for(const el of this.modal.querySelectorAll('[data-act^="choose/"]')){
        el.disabled=true;
        if(el.dataset.act==='choose/'+id)el.textContent='保存中';
      }
      try{
        this.syncTime();
        // Snapshot now. The browser's origin lock can take a moment, and
        // walking after returning must not change what this click saved.
        session.manual=writeSlot(this.db,structuredClone(game.s),id,{
          expected:selected.raw,guard:()=>this.g===game&&this.active&&this.saveSession===session
        }).catch(error=>({error}));
        const result=await session.manual;
        if(this.saveSession===session)this.notice(result.error?failedSave(result.error):'已保存到第 '+id+' 档');
      }finally{
        session.manual=null;
        if(this.panel===progress)redraw();
      }
    });
  }
};
