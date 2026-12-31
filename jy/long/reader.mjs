import {entries,bookName} from './chronicle/entries.mjs';
import {speech,speechStyle,choices} from './chronicle/speech.mjs';
import {journalStyle} from './chronicle/style.mjs';
import {dialoguePages,cueId,observation,uninterrupted,accountMiddle,accountReply} from './pace.mjs';
import {points} from './points.mjs';
import {stories,key as segmentKey,byKey,encounter,lines} from './stories.mjs';
import {places,near,totals,start,mention,commit,townStops,roomStops,pastime,recordVisit,itinerary} from './progress.mjs';
import {placedFace} from './casting.mjs';
import {partyName} from './catalog.mjs';
import {encounters,visitText,countLines} from './streets.mjs';
import {portrait,portraitFrame} from './art.mjs';
import {css} from './reading-style.mjs';

// The only variable text received from the save file is the player's name.
// Neither DOM ids nor module paths are ever recovered from imported content.
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strokes={
 bag:'M7 3h10l-3 5c7 4 10 14-2 14S3 12 10 8zM7 8h10m-7 7 2-2 2 2-2 2z',
 back:'M14 5l-7 7 7 7M7 12h13',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15M4 12l2-3 2 2m8 4l3-4 2 3',
 close:'M5 5l14 14M5 19L19 5',guide:'M4 22V4m0 0c6-6 9 5 16-1v11c-7 6-10-5-16 1',
 save:'M4 3h12l5 5v13H3V3zM7 3v7h9V3m-9 18v-7h10v7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 .7-1 2m0 3v.2',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
 walk:'M4 12L21 3l-8 18-2-8z',
 book:'M3 6l13-3 4 1.5v14L7 22l-4-2zm4 16V8l13-3.5M3 6l4 2m3 3l7-2m-7 5l6-1.5',
};
const ico=(name)=>name?`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${strokes[name]}"/></svg>`:'';
function button(key,text,style='',icon='',brief=false){
 return `<button type="button" data-act="${key}" class="btn ${style}" aria-label="${escapeText(text)}">${ico(icon)}<span${brief?' class="hide-xs"':''}>${text}</span></button>`;
}
const actions=(...buttons)=>`<div class="actions${buttons.filter(Boolean).length>1?' pair':''}">${buttons.join('')}</div>`;
const head=(title,sub,control='',back='返回')=>`<header class="bar"><div class="lead">${button('back',back,'back','back',true)}<div><h1>${title}</h1>${sub?'<small>'+sub+'</small>':''}</div></div>${control}</header>`;
const fold=(title,body,footer,meta='')=>`<section class="book-frame panel"><div><div class="kicker">${meta||'行旅札记'}</div><h2>${title}</h2></div><div class="scroll notes">${body}</div>${footer}</section>`;
const identity=(who,s)=>who==='我'?escapeText(s.hero||'少侠'):who==='_'?'旁白':escapeText(who);
function imageFor(who,id){
 const magnify=id!==null?portraitFrame(id):0;
 const framing=magnify?';background-size:auto '+magnify+'%;background-position:50% 0':'';
 const src=id!==null?'background-image:url(&quot;'+escapeText(portrait(id))+'&quot;)'+framing:'';
 if(who==='_')return '';
 return `<span class="face" aria-hidden="true">${src?`<span class="pic" style="${src}"></span>`:`<span class="seal">${escapeText(who.slice(-2))}</span>`}</span>`;
}
function inputs(dom,signal,main,back,initial,fallthrough,taps){
 return new Promise(resolve=>{
   const life=new AbortController(), local=life.signal;
   let pressed=null;
   const finish=k=>{
      if(local.aborted)return;
      life.abort();signal.removeEventListener('abort',stop);
      resolve(k);
   };
   const stop=()=>finish('abort');
   if(signal.aborted){stop();return}
   signal.addEventListener('abort',stop,{once:true});
   const keyNode=target=>target?.closest?.('button[data-act]:not(:disabled)')||
      (target?.closest?.('.live-talk')?dom.querySelector('.talkcard[data-act=next]'):null);
   const nav=k=>Array.from(dom.querySelectorAll('button[data-act]:not(:disabled)')).find(q=>q.dataset.act===k);
   const focus=q=>{if(q){q.focus({preventScroll:true});q.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})}};
   const aim=nav(initial);
   if(aim)focus(aim);else dom.querySelector('.surface')?.focus({preventScroll:true});
   const clear=()=>{pressed=null};
   const moved=e=>pressed&&e.pointerId===pressed.id&&
       Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>(pressed.kind==='mouse'?7:12);
   dom.addEventListener('pointerdown',e=>{
      const q=e.isPrimary&&e.button===0?keyNode(e.target):null;
      clear();
      if(!q)return;
      const previous=taps.last,choice=q.classList.contains('pick');
      // Rapid clicks may turn several pages. They must never carry over
      // onto a newly opened decision, or skip its first reply.
      if(previous&&(choice||previous.choice)&&previous.kind===e.pointerType&&
         performance.now()-previous.time<365&&
         Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<=(e.pointerType==='mouse'?10:21)){
         e.preventDefault();e.stopPropagation();return;
      }
      pressed={q,choice,id:e.pointerId,kind:e.pointerType,x:e.clientX,y:e.clientY};
   },{capture:true,signal:local});
   window.addEventListener('pointermove',e=>{if(moved(e))clear()},{capture:true,signal:local});
   window.addEventListener('pointerup',e=>{if(moved(e))clear()},{capture:true,signal:local});
   dom.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||e.buttons)return;
      const pick=e.target.closest?.('.answers .pick');
      if(pick&&pick!==dom.activeElement)focus(pick);
   },{signal:local});
   dom.addEventListener('pointercancel',clear,{signal:local});
   window.addEventListener('blur',clear,{signal:local});
   window.addEventListener('resize',clear,{signal:local});
   dom.addEventListener('click',e=>{
       const q=keyNode(e.target),orig=pressed;
       pressed=null;
       if(q&&(!e.detail||orig?.q===q)){
          if(e.detail&&orig)taps.last={choice:orig.choice,x:orig.x,y:orig.y,kind:orig.kind,time:performance.now()};
          e.stopPropagation();finish(q.dataset.act);
       }
   },{signal:local});
   dom.addEventListener('contextmenu',e=>{e.preventDefault();finish(back)},{signal:local});
   window.addEventListener('keydown',e=>{
      if(local.aborted||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
      const key=(dom.querySelector('.answers .pick')&&
          ({KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'})[e.code])||e.key;
      const active=dom.activeElement;
      if(key==='Tab') {
         const all=[...dom.querySelectorAll('button:not([hidden]):not(:disabled),summary')];
         if(!all.length)return;
         const idx=all.indexOf(active);
         if(idx===-1||(!e.shiftKey&&idx===all.length-1)||(e.shiftKey&&idx===0)){
             e.preventDefault();focus(all[e.shiftKey?all.length-1:0]);
         }
         return;
      }
      const arrow=key.startsWith('Arrow');
      if(active?.localName==='summary'&&['Enter',' '].includes(key))return;
      if(!arrow&&!['Escape','Backspace','Enter',' ','e','E','f','F','1','2','j','J','m','M','i','I','Home','End','PageUp','PageDown'].includes(key))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(!arrow&&e.repeat)return;
      // Reading a saved conversation should never pick a reply in the live one.
      const log=dom.querySelector('.recollection');
      if(log&&['Home','End','ArrowUp','ArrowDown'].includes(key)){
         log.scrollTop=key==='Home'?0:key==='End'?log.scrollHeight:log.scrollTop+(key==='ArrowUp'?-1:1)*Math.max(50,log.clientHeight*.16);
         return;
      }
      const replies=dom.querySelectorAll('.answers [data-act]');
      if(replies.length>1&&arrow){
         if(e.repeat)return;
         return focus(['ArrowUp','ArrowLeft'].includes(key)?replies[0]:replies[replies.length-1]);
      }
      if(key==='Escape'||key==='Backspace')return finish(back);
      if(key==='Enter'||key===' '||/^[ef]$/i.test(key)){
         const hit=keyNode(active);
         if(hit)return finish(hit.dataset.act);
         if(main&&nav(main))return finish(main);
         return focus(dom.querySelector('.pick')||dom.querySelector('button'));
      }
      if(key==='1'||key==='2'){if(nav('pick-'+(Number(key)-1)))finish('pick-'+(Number(key)-1));return}
      if(key==='m'||key==='M'){if(nav('atlas'))finish('atlas');return}
      if(key==='i'||key==='I'){if(nav('satchel'))finish('satchel');return}
      if(/^[ji]$/i.test(key)&&fallthrough){finish(back);return}
      if(!arrow&&key.startsWith('Page')){
         const scroller=active?.closest('.scroll')||dom.querySelector('.sheets .scroll,.chapters,.booklist,.scroll');
         if(scroller)scroller.scrollBy({top:(key==='PageUp'?-1:1)*scroller.clientHeight*.85});
         return;
      }
      if(key==='ArrowRight'&&nav('next')){if(!e.repeat)finish('next');return}
      if(key==='ArrowLeft'&&nav('prior')){if(!e.repeat)finish('prior');return}
      const all=[...dom.querySelectorAll('button[data-act]:not([hidden]):not(:disabled)')];
      let idx=all.indexOf(active);
      if(key==='Home'||key==='End')return focus(all[key==='Home'?0:all.length-1]);
      if(idx<0)return focus(nav(main)||all[0]);
      const step=key==='ArrowUp'||key==='ArrowLeft'?-1:1;
      const isVertical=key==='ArrowDown'||key==='ArrowUp';
      const xy=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
      const [x,y]=xy(active);
      const weight=button=>{
        const [a,b]=xy(button);
        const [along,across]=isVertical?[b-y,a-x]:[a-x,b-y];
        return step*along>5?Math.abs(along)+Math.abs(across)*2.8:Infinity;
      };
      const choices=all.filter(q=>Number.isFinite(weight(q))).sort((a,b)=>weight(a)-weight(b));
      focus(choices[0]||all[(idx+step+all.length)%all.length]);
   },{signal:local,capture:true});
 });
}

export async function runJournal(root,{info,snapshot:s,page='books',place=null,encounterKey=null,position=null,speed=1,setSpeed,battleSpeed,setBattleSpeed,cue,signal,mountTools,nativeBattle}){
 const v=info.state;
 const person=escapeText(s.hero||'少侠');
 const okWorld=s.kind==='world';
 const where=okWorld?{x:s.x,y:s.y}:{x:s.worldX,y:s.worldY};
 const here=points.find(p=>near(p,s));
 const ctx=trait=>({...s,signal,cue,speed,mountTools,rank:totals(v).rank,trait,natural:true,
       setSpeed:next=>{if((next===1||next===2)&&speed!==next){speed=next;setSpeed?.(next)}}});
 const host=document.createElement('section');host.id='journey-reader';
 const dom=host.attachShadow({mode:'open'});
 dom.innerHTML=`<style>${css}${journalStyle}${speechStyle}</style><div class="bg"></div><div class="shade"></div><div class="surface" tabindex="-1"></div>`;
 const bg=dom.querySelector('.bg'),surface=dom.querySelector('.surface'),shade=dom.querySelector('.shade');
 const scene=async load=>{
    if(signal.aborted)return {status:'back'};
    // Some activities attach a shadow root to the supplied host. A shadow root
    // cannot be detached, so a reused host could swallow the entire next street.
    const arena=document.createElement('div');
    arena.className='journey-location';arena.style.cssText='position:absolute;inset:0;overflow:hidden;';
    root.replaceChildren(arena);
    try{return await load(arena)}
    finally{
       arena.remove();
       if(!signal.aborted)root.replaceChildren(host);
    }
 };
 let sceneFrame=null,notice='',storyKey='';
 // Dialogue overlays the town or the real, still visible DOS room. Keep the
 // unlabelled frame in memory only. No bitmap or DOM handle enters a save.
 function ground(layer,memory=''){
    sceneFrame=layer||null;
    if(memory)host.dataset.memory=memory;
    else delete host.dataset.memory;
    if(sceneFrame)sceneFrame.className='street-ground';
 }
 function sceneBackground(active){
    const native=!!active&&!sceneFrame&&s.kind==='scene';
    root.toggleAttribute('data-underlay',native);
    host.toggleAttribute('data-native',native);
    host.toggleAttribute('data-field',active);
    if(!active)return;
    if(bg.firstChild!==sceneFrame)bg.replaceChildren(...(sceneFrame?[sceneFrame]:[]));
    shade.className='shade field-shade';
    bg.toggleAttribute('data-reading',true);
 }
 const base=(id=v.current)=>Math.min(v.records[id].inFlight?.n??v.records[id].steps.length,stories[id].length-1);
 const scrollAt=new Map(),taps={};
 async function ask(html,{id=v.current,n=base(id),talk=false,main='',back='back',focus='',scroll='',exit=false,view='journal',live=false}={}){
   if(signal.aborted)return 'abort';
   if(!host.isConnected)root.replaceChildren(host);
   sceneBackground(live);
   if(view==='journal'){
      bg.replaceChildren();
   }
   host.dataset.view=view;if(view==='journal'){delete host.dataset.book;delete host.dataset.chapter}
   else{host.dataset.book=id;host.dataset.chapter=n}
   surface.className='surface'+(talk?' talk':'')+(live&&view==='dialogue'?' live-talk':'');
   surface.innerHTML=html;
   const areas=[...surface.querySelectorAll('.scroll')];
   if(scroll&&scrollAt.has(scroll))scrollAt.get(scroll).forEach((y,i)=>{if(areas[i])areas[i].scrollTop=y});
   const key=await inputs(dom,signal,main,back,focus,exit,taps);
   // Turning a page, backing up a line and browsing the journal are quiet.
   if(!signal.aborted&&view==='choice'&&key.startsWith('pick-'))cue?.(2,0);
   if(scroll)scrollAt.set(scroll,areas.map(q=>q.scrollTop));
   return key;
 }
 const heading=t=>'<div class="section-heading">'+escapeText(t)+'</div>';
 const saving=()=>okWorld?button('save','存档','minor','save'):button('save-help','存档','minor','save');
 const closeAction=k=>['abort','exit','save'].includes(k)?{status:k==='save'?'save':'exit'}:null;
 const tab=(key,text,on)=>`<button type="button" data-act="${key}" aria-pressed="${on}">${text}</button>`;
 const actionLabel=m=>m.id===0?'杂记':m.side?'支线':'主线';
 const locationLabel=note=>escapeText(note.where+(note.subject&&note.subject!==note.where?'　·　'+note.subject:''));
 const written=(note,ix,all)=>{
    const where=locationLabel(note),volume=bookName(note.id);
    return `<button class="written" type="button" data-act="entry-${ix}">
      <span class="entry-seal${note.side||!note.id?' side':''}">${actionLabel(note)}</span>
      <span class="memo-body"><span class="topic"><strong>${where}</strong>${all?'<em>'+volume+'</em>':''}</span>
      <span class="extract">${escapeText(note.summary)}</span></span>${ico('next')}</button>`;
 };
 const retain={id:-1,type:'both',last:''};
 // This is deliberately a closed reading loop. No record is ever a travel
 // command, and the album has no link back into its playable scene.
 async function listSatchel(){
    const origin=v.hearings?.length?(await import('./chronicle/origins.mjs')).origin:null;
    const notes=entries(v,origin);
    const available=[...new Set(notes.map(e=>e.id))];
    available.sort((a,b)=>(a||999)-(b||999));
    if(!available.includes(retain.id))retain.id=-1;
    const town=stack.some(w=>w.page==='town');
    function covers(){
       return `<aside class="spines scroll" aria-label="分卷">${[-1,...available].map(id=>
         tab('spine'+id,ico('book')+(id<0?'全部往事':bookName(id)),retain.id===id)).join('')}</aside>`;
    }
    for(;;){
       const {id,type,last}=retain;
       const name=id===-1?'往事':bookName(id);
       const options=id===0?[]:[['both','全部'],['main','主线'],['side','支线']];
       const rows=notes.map((q,i)=>(id===-1||q.id===id)&&
          (id===0||type==='both'||q.id!==0&&(type==='side')===q.side)?written(q,i,id===-1):'').join('');
       const caption=rows?'':`<p class="blank-leaf">${notes.length?'此页尚空':'纸上还没有落笔。'}</p>`;
       const toolbar=actions(button('help','操作','minor','help',true),saving());
       const leaf=head('行记',person,toolbar,town?'返回':'合上')+
         `<div class="notebook">${covers()}<section class="sheets">
          <div class="journal-title"><h2>${name}</h2><div>${options.map(([k,t])=>tab(k,t,type===k)).join('')}</div></div>
          <div class="scroll journal-lines" aria-label="往事">${rows+caption}</div></section></div>`;
       const main=rows.match(/data-act="(entry-\d+)"/)?.[1]||'back';
       const a=await ask(leaf,{view:'journal',exit:true,main,scroll:'diary'+id+type,focus:last});
       if(a==='save-help'||a==='help'){await help(a==='save-help');continue}
       if(a.startsWith('spine')){
          retain.id=Number(a.slice(5));retain.type='both';retain.last=a;continue;
       }
       if(options.some(([k])=>a===k)){retain.type=a;retain.last=a;continue}
       if(!a.startsWith('entry-'))return a;
       const note=notes[Number(a.slice(6))];
       if(!note)continue;
       retain.last=a;
       const speech=note.rows.map(([actor,text])=>actor&&actor!=='_'?
          `<p><b>${identity(actor,s)}</b>${escapeText(text)}</p>`:
          `<p class="narrate">${escapeText(text)}</p>`).join('');
       const detail=head('行记',person,'','返回')+`<div class="notebook">
          ${covers()}<section class="sheets">
          <div class="journal-title"><h2>${locationLabel(note)}</h2>
          <span>${note.id?bookName(note.id)+' · ':''}${actionLabel(note)}</span></div>
          <div class="scroll recollection" aria-label="旧事"><div class="leaf-text">${speech}</div></div></section></div>`;
       const answer=await ask(detail,{view:'journal',exit:true,main:'back'});
       if(answer==='abort')return answer;
       if(answer.startsWith('spine')){retain.id=Number(answer.slice(5));retain.type='both';retain.last=answer}
    }
 }
 async function help(save=false){
    const text=save?'<p>回到大地图后，可以从行记存档。</p>':
      '<p>点地面走动，点人物交谈，点身边的物件查看。方向键也能移动。</p>'+
      '<p>按住左键跟随鼠标，松开停步。右键可停步，站定后右键可打开菜单。中键拖动画面。退格键可出门或离开城镇。</p>'+
      '<p>点击对话或按回车、空格继续。右键或 Esc 返回。</p>'+
      '<p>按 I 打开物品，J 翻行记，M 看地图。城里按 Esc 可打开队伍菜单。</p>';
    const body=`<section class="help">${text}<h3>存档</h3><p>加强版使用本机独立三档。换设备前请先从系统菜单导出存档。</p></section>`;
    await ask(head('行记',person)+fold(save?'存档':'操作',body,actions(button('back','返回','strong'))),{main:'back',view:'journal'});
 }
 // Do not move the camera or replace the room when reading a line.
 function card(who,text,prior){
    const face=who==='我'?0:placedFace(storyKey,who);
    return speech({who,text,name:identity(who,s),face,image:face==null?'':imageFor(who,face),
       prior,top:false,right:who==='我',memory:host.dataset.memory});
 }
 const speak=([who,text],prior)=>ask(card(who,text,prior),{talk:true,live:true,main:'next',view:'dialogue'});
 // Condense adjacent short narration into one speech box. Keep the stored
 // cursor in source-line units, and never join across a change of scenery.
 async function say(id,n,blocks){
    const rows=blocks.flatMap(lines),trip=v.records[id].inFlight;
    const key=segmentKey(id,n);
    const groups=dialoguePages(key,trip.phase,rows);
    let at=trip.line;
    while(at<rows.length&&!signal.aborted){
       if(trip.line!==at){trip.line=at;info.touch()}
       const end=groups.find(j=>j>at)??rows.length;
       const a=await speak([rows[at][0],rows.slice(at,end).map(x=>x[1]).join('')],at>0);
       if(a==='next')at=end;
       else if(a==='prior')at=groups.findLast(j=>j<at)??0;
       else return false;
    }
    return !signal.aborted;
 }
 async function listen(id,n,trip,c,count,keep){
    const spoken=[];
    for(;;){
       const i=c.facts.findIndex((q,i)=>i<count&&!trip.found.includes(cueId(i)));
       if(i<0)return true;
       if(signal.aborted)return false;
       const action=await speak(observation(c.facts[i]),spoken.length>0);
       if(action==='next'){
          const a=cueId(i);spoken.push(a);keep([...trip.found,a]);
       }else if(action==='prior'&&spoken.length){
          const a=spoken.pop();keep(trip.found.filter(q=>q!==a));
       }else return false;
    }
 }
 function question(title,options){
    return ask(choices({title,options:options.map(option=>option[0])}),
       {talk:true,live:true,view:'choice',main:'pick-0',focus:'pick-0'});
 }
 async function pick(c){
    const key=await question(c.ask,c.options);
    return key.startsWith('pick-')?Number(key.slice(5)):-1;
 }
 async function play(q){
    const {id,n,node:c}=q,r=v.records[id];
    if(n<r.steps.length)return;
    if(!start(v,s,id,n,q.key))return;
    const p=r.inFlight;
    storyKey=q.key;
    info.touch();
    const change=phase=>{p.phase=phase;p.line=0;info.touch()};
    while(!signal.aborted){
      switch(p.phase){
        case 'start':{
          if(!await say(id,n,[c.before]))return;
          change('explore');break;
        }
        case 'explore':{
          const keep=found=>{p.found=found.slice();info.touch()};
          // Each fact is recorded after its final word. Leaving a conversation
          // halfway through reopens on that exact line, including legacy saves
          // in which the player found the last or middle object first.
          if(!await listen(id,n,p,c,c.need,keep))return;
          change('investigate');break;
        }
        case 'investigate':
          if(!await say(id,n,[accountMiddle(q.key,c)]))return;
          change('choose');break;
        case 'choose':{
          if(uninterrupted(q.key)){p.choice=0;change('answer');break}
          const decision=await pick(c);
          if(decision<0)return;
          p.choice=decision;change('answer');break;
        }
        case 'answer':{
          const fight=!!encounter(id,n,c,p.choice);
          if(!await say(id,n,[accountReply(q.key,c,p.choice)])){
             if(uninterrupted(q.key))return;
             p.choice=-1;change('choose');break;
          }
          change(fight?'battle':'after');break;
        }
        case 'battle':{
          const field=encounter(id,n,c,p.choice);
          if(sceneFrame)sceneBackground(true);
          // A choice lasts for one exchange. Read the actual party again
          // on load, after a retreat or after a change of companions.
          const role=nativeBattle?.companion?.(q.key,p.choice);
          const ally=role&&s.party.find(a=>a.id===role),hero=s.party?.find(a=>a.id===0);
          let duelist=0;
          if(ally&&hero){
             const who=await question(field.title+'，谁来接招？',[
                [partyName[role]+'　气血 '+ally.hp],['我来　气血 '+hero.hp]
             ]);
             if(who!=='pick-0'&&who!=='pick-1'){
                if(!signal.aborted){p.choice=-1;change('choose')}
                return;
             }
             if(who==='pick-0')duelist=role;
          }
          if(nativeBattle?.caution?.(q.key,p.choice,duelist)){
             const risk='这一阵须'+(duelist?partyName[duelist]:'')+'独自应战。'+field.foe+'出手极快，眼下恐怕接不住。';
             const answer=await question(risk,[['暂避锋芒'],['上前领教']]);
             if(answer!=='pick-1'){
                if(!signal.aborted){p.choice=-1;change('choose')}
                return;
             }
          }
          const use=c.options[p.choice][1];
          // At this boundary all dialog handlers are disposed and no walk is pending.
          let result=nativeBattle?await nativeBattle(q.key,p.choice,signal,duelist):{status:'unsupported'};
          if(result.status==='unsupported'&&!signal.aborted){
             const {playBattle}=await import('./battle.mjs');
             const restoreMusic=cue?.(3,7);
             try{result=await scene(host=>playBattle(host,field,{...ctx(use),battleSpeed:battleSpeed?.(),setBattleSpeed}))}
             finally{if(typeof restoreMusic==='function')restoreMusic()}
          }
          if(result.status==='won'||result.status==='lost'){
             // DOS has already settled training, consumables and injuries.
             // Use that same roster inside this town without another trip.
             const updated=nativeBattle?.snapshot?.();
             if(updated)Object.assign(s,updated);
          }
          if(result.status==='error')notice='这场交手未能开始，进度留在交手之前。';
          if(result.status!=='won'){
             if(!signal.aborted){p.choice=-1;change('choose')}
             return;
          }
          change('after');break;
        }
        case 'after':{
          if(!await say(id,n,[c.after]))return;
          commit(v,id);
          info.touch();scrollAt.delete('book-'+id);
          notice='';
          return;
        }
        default:throw new Error('未识别的新篇阶段');
      }
    }
 }
 // Witness the story on site. Looking at a second detail later is a review,
 // not a second roll for the same benefit. A coda has a separate cursor.
 async function leisure(d){
    const k=d.key,q=encounters[k],{done,later,coda,returning}=itinerary(v,d,s);
    if(!q||later||signal.aborted)return;
    storyKey=k;
    const replay=done&&!coda;
    if(replay){
        const last=lines(returning?q.coda:q.after).at(-1);
        if(last)await speak(last,false);
        return;
    }
    if(!done)mention(v,'#'+k);
    let rec=v.talks[k];
    if(!rec||rec.coda!==coda){
       rec=v.talks[k]={choice:rec?.choice??-1,line:0,coda};
       info.touch();
    }
    const count=countLines(q.before);
    while(!signal.aborted){
       const rows=lines(visitText(q,rec.choice,coda));
       if(!coda&&rec.line===count&&rec.choice===-1){
          const a=await question(q.ask,q.options);
          if(!a.startsWith('pick-'))return;
          rec.choice=Number(a.slice(5));info.touch();continue;
       }
       const act=await speak(rows[rec.line],rec.line>0);
       if(act==='prior'){
          if(!coda&&rec.line===count)rec.choice=-1;
          else rec.line=Math.max(0,rec.line-1);
          info.touch();continue;
       }
       if(act!=='next'||signal.aborted)return;
       if(rec.line+1<rows.length||(!coda&&rec.choice===-1)){
          rec.line++;info.touch();continue;
       }
       if(!recordVisit(v,s,k,coda))return;
       if(rec.choice===-1)delete v.talks[k];
       else{rec.coda=false;rec.line=0}
       info.touch();scrollAt.delete('satchel');scrollAt.delete(d.at);
       notice='';
       return;
    }
 }
 const stack=[];
 let view={page,place,id:v.current,position};
 const push=o=>{stack.push(view);view=o};
 const back=()=>{view=stack.pop()};
 const repeatStop=key=>townStops(v,s,view.place).find(q=>q.key===key&&!['later','hidden'].includes(q.status));
 try{
   while(view&&!signal.aborted){
     const id=view.page==='books'?v.current:view.id||v.current;
     const which=view.page;
     let action=null;
     if(which==='books'||which==='satchel')action=await listSatchel();
     else if(which==='find'){
        const q=byKey.get(encounterKey);
        if(!view.consumed&&q&&roomStops(v,s,s.scene).some(a=>a.key===encounterKey)){
           view.consumed=true;
           ground(null);
           action=await play(q);
        }
        if(!action||action==='back'){back();continue}
     }
     else if(which==='town'&&view.place){
        const p=view.place;
        if(!okWorld||p.original||!near(p,s)){back();continue}
        const {enterTown}=await import('./town.mjs');
        ground(null);
        const alert=notice;notice='';
        const next=await scene(node=>enterTown(node,p,{...ctx(),stops:townStops(v,s,p),spawn:view.position||null,notice:alert}));
        view.position=next.position;
        if([1,2].includes(next.position?.speed)&&speed!==next.position.speed){
            speed=next.position.speed;setSpeed?.(speed);
        }
        if(['pack','team','settings'].includes(next.status))return next;
        if(next.status==='notes'){push({page:'satchel',id});continue}
        if(next.status!=='visit'){back();continue}
        if(!repeatStop(next.key))continue;
        ground(next.frame,next.memory);
        const d=pastime.get(next.key),q=byKey.get(next.key);
        if(d?.at===p.id)action=await leisure(d);
        else if(q?.node.at===p.id)action=await play(q);
        if(!action||action==='back')continue;
     }
     else if(which==='atlas'){
        const {openAtlas}=await import('./atlas/atlas.mjs');
        const next=await scene(node=>openAtlas(node,{
           points,here:where,seen:v.seen,guide:v.guide,
           preferred:view.place?.id||v.guide||null,onWorld:okWorld,signal
        }));
        if(next.status==='back'){back();continue}
        if(next.status==='guide'){
           v.guide=next.id||null;info.touch();
           return {status:'exit'};
        }
        const p=places.get(next.id);
        if(next.status==='open'&&p){
           if(okWorld)return {status:'walk',id:p.id};
           v.guide=p.id;info.touch();return {status:'exit'};
        }
        back();continue;
     }else{back();continue}
     const result=closeAction(action);
     if(result){
        if(result.status==='save'){
           const town=stack.findLast(w=>w.page==='town'&&w.position);
           if(town)result.position=town.position;
        }
        return result;
     }
     if(action==='back'){back();continue}
     if(action==='atlas'){push({page:'atlas',id});continue}
   }
   return {status:'exit',notice};
 }finally{
   bg.replaceChildren();host.remove();
 }
}

