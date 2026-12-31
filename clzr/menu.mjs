import {UI,$,button as b,wrap,head,pic,bar,clock,readSave,save,downloadSave,writeSetting} from './ui.mjs';
import {esc,wait,tween,now,icon} from './view.mjs';
import {Game,create,roll,validate,clamp} from './game.mjs';
export const menu={
  title(focus){
    this.clearNotice();this.halt();this.busy=false;this.active=false;this.next=null;this.play.innerHTML='';this.hide();this.cover.hidden=false;
    this.guide.innerHTML='';this.hud.replaceChildren();this.view.battle=null;this.fighter=null;
    this.snd.play(1);
    const can=readSave(this.db,'auto');
    const options=[...(can?[['continue',can.completed?'回望江湖':'再续前缘']]:[]),['start','初入江湖'],['load','读取存档'],['config','游戏设置'],['credits','制作名单']];
    const el=$('entry');
    el.innerHTML=options.map(([key,label])=>'<button data-act="'+key+'">'+label+'</button>').join('');
    const enter=k=>{
      if(k==='continue')this.openSave('auto');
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
      if(readSave(this.db,'auto')&&!await this.ask('开始新旅程？','开始','取消','会替换自动进度，手动存档保留。'))return this.makeHero(s,r);
      this.hide();this.cover.hidden=true;this.busy=true;
      for(const text of this.db.intro){
        const action=await this.page('<div class="intro"><article><h3>序　章</h3><div class="line"></div>'+esc(text)+'</article><div class="row">'+b('skip','略过序章','minor')+b('next','继续 ›','strong')+'</div></div>',(key,done)=>done(key));
        if(action==='skip')break;
      }
      await this.install(create(this.db,s,r),true);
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
    this.show(html,k=>{
      const back=()=>this.ending();
      if(k==='journal')return this.journal(back);
      if(k==='credits')return this.credits(back);
      if(k==='export')return downloadSave(s);
      if(k==='title'||k==='back')return this.title();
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
      '<p class="muted">点击地面行走，点击人物或物品靠近互动。方向键或 WASD 沿原地图单格行走（W ↗　D ↘　S ↙　A ↖），右键停步，面向目标按 E 互动，退格键寻路至出口。B 行囊，C 队伍，J 行记，M 地图。F1 设置，F2 镜头，F3 音量。战斗点亮格走位，数字键选招，空格休息或确认，右键或 Esc 返回。</p></div>','options'),k=>{
      if(k==='back')return back();
      const [key,value]=k.split('/');opt[key]=+value;writeSetting(opt);this.view.dirty=true;this.options(back);
    });
    if(audio)this.modal.querySelector('[data-vol="music"]').focus();
    for(const el of this.modal.querySelectorAll('[data-vol]'))el.oninput=()=>{opt[el.dataset.vol]=+el.value/100;this.snd.play(this.snd.track);writeSetting(opt)};
  },
  menu(){
    this.show(wrap(head('行走江湖')+'<div class="menu-grid">'+[['party','人物状态'],['bag','行囊物品'],['journal','江湖行记'],['map','山河地图'],['save','保存进度'],['load','读取存档'],['settings','游戏设置'],['title','回到标题']].map(([id,t])=>b(id,t)).join('')+'</div>','menu'),async k=>{
      const back=()=>this.menu();
      if(k==='back')this.hide();
      if(k==='settings')this.options(back);
      if(k==='title'){this.auto(true);this.title()}
      if(k==='save'||k==='load')this.slots(k,back);
      if(k==='map')this.map(back);
      if(k==='party')this.party(0,0,back);
      if(k==='bag')this.bag('all',null,back);
      if(k==='journal')this.journal(back);
    });
  },
  auto(force=false){
    if(!this.active||this.busy&&!force||this.fighter)return false;
    try{this.syncTime();save(this.db,this.g.s,'auto');this.savedAt=Date.now();return true}
    catch(e){if(!this.warned){this.warned=true;this.notice('浏览器未能保存进度，请在菜单中导出存档。',4500)}return false}
  },
  syncTime(){
    const t=now();if(this.lastTick&&this.active&&!document.hidden)this.g.s.elapsed+=Math.round(Math.max(0,t-this.lastTick));
    this.lastTick=t;
  },
  async openSave(k){
    const s=readSave(this.db,k);
    if(!s)return this.notice('这份存档无法读取');
    this.hide();this.cover.hidden=true;await this.install(s,false);
  },
  slots(kind,back){
    const load=kind==='load',slots=['auto','1','2','3','4','5'];
    const entries=slots.map((k,i)=>{
      if(i===0&&!load)return '';
      const s=readSave(this.db,k);
      const desc=s?esc(s.name)+'　'+(s.completed?'已通关':s.scene<0?'江湖':this.db.place[s.scene])+'　'+s.actors[0][15]+' 级':'';
      const date=s?new Date(s.saved||s.started).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'';
      return '<div class="row"><div class="grow"><strong>'+(i?'存档 '+i:'自动')+'　'+desc+'</strong><small class="muted">'+(s?clock(s.elapsed)+'　'+date:s===null?'空档':'存档异常，无法读取')+'</small></div>'+b('choose/'+k,load?'读取':'保存',!load&&!s?'strong':'',load&&!s)+(s?b('export/'+k,'导出','minor'):'')+'</div>';
    }).join('');
    const redraw=()=>this.slots(kind,back);
    this.show(wrap(head(load?'读取存档':'保存进度')+'<div class="scroll">'+entries+'</div><div class="line"></div><div class="row">'+(load?b('import','导入存档','minor'):b('export/live','导出当前进度','minor'))+'<span class="muted grow">仅保存在本机浏览器，可导出备份。</span></div>','slots'),async k=>{
      if(k==='back')return back();
      const [op,id]=k.split('/');
      if(op==='export'){const s=id==='live'?this.g.s:readSave(this.db,id);if(s)downloadSave(s);return}
      if(op==='import'){
        const input=$('importer');input.value='';
        input.onchange=async()=>{
          const file=input.files[0];if(!file)return;
          try{
            if(file.size>4e6)throw Error();
            const state=validate(this.db,JSON.parse(await file.text()));
            if(!await this.ask('载入「'+state.name+'」的存档？','载入','取消','只替换自动进度，手动存档保留。'))return redraw();
            this.hide();this.cover.hidden=true;await this.install(state,false);
          }catch{this.notice('文件无效，请选择《苍龙逐日》的独立存档');redraw()}
        };input.click();return;
      }
      if(load){
        if(this.active&&!await this.ask('读取这份存档？','读取','取消','当前未手动保存的进度会被替换。'))return redraw();
        return this.openSave(id);
      }
      if(readSave(this.db,id)!==null&&!await this.ask('覆盖存档 '+id+'？','保存','取消'))return redraw();
      try{this.syncTime();save(this.db,this.g.s,id);this.notice('已保存到第 '+id+' 档');redraw()}
      catch{this.notice('存档写入失败，请使用导出功能');redraw()}
    });
  }
};
