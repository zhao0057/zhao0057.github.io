import {talkName} from './residents.mjs';
import {musicFile} from './score.mjs';
import {speakerPortrait,closeup} from './art/speech.mjs';
import {esc,portrait,portraitFrame,icon,wait,now} from './view.mjs';
import {clamp,heroFace,SAVEKEY,validate} from './game.mjs';
export const $=id=>document.getElementById(id);
export const button=(action,text,cls='',disabled=false,hint='')=>'<button type="button" class="btn '+cls+'" data-act="'+esc(action)+'"'+(disabled?' disabled':'')+(hint?' title="'+esc(hint)+'"':'')+'>'+text+'</button>';
export const wrap=(body,cls='')=>'<div class="dim"><section class="panel '+cls+'" role="dialog" aria-modal="true">'+body+'</section></div>';
export const head=(title,back='返回')=>'<div class="row spread heading"><h2>'+esc(title)+'</h2>'+button('back','‹ '+back,'minor')+'</div><div class="line"></div>';
export const pic=(id,style='')=>{
  const zoom=portraitFrame(id);
  return '<figure class="portrait '+style+'"><img src="'+portrait(id)+'" alt="" draggable="false"'+(zoom?' class="guest" style="height:'+zoom+'%"':'')+'></figure>';
};
export const bar=(val,max,css='')=>'<div class="bar '+css+'"><b style="width:'+clamp(100*val/(max||1),0,100)+'%"></b></div>';
export const clock=t=>String(Math.floor(t/3600000)).padStart(2,'0')+':'+String(Math.floor(t/60000)%60).padStart(2,'0');
export const clampVol=n=>clamp(Number(n)||0,0,1);
// The DOS text included hard column padding and used a closing glyph at
// both ends of certain quotations. Format for the page and the two readers.
// Preserve the raw text for scene-name overrides, scripts, saves and replay.
const paddedLines=new Set([493,527,775,846,1511,1517,1552,2632,2672,3254,3258,3535,3559,3580,3682]);
// The source has two literally missing Big5 glyphs (??) and a few
// unambiguous homophones. Only fix the matching line, never arbitrary input.
const proofread=new Map([
  [271,['此人不是刺??','此人不是刺猬']],
  [272,['取一堆漂亮老婆','娶一堆漂亮老婆']],
  [349,['获得不耐烦了','活得不耐烦了']],
  [444,['这妞真标志啊','这妞真标致啊']],
  [1353,['??，华山派','咦，华山派']],
  [1969,['结合起来的的独门','结合起来的独门']],
  [2996,['我刚教你得剑法','我刚教你的剑法']],
  [3821,['你得队伍已满','你的队伍已满']]
]);
// Event 62 removes Wei from the inn. The following third-person status
// message is delivered by the original as face 225 on the left.
export const isNarration=(side,n)=>side===2||n===274;
export function spokenText(n,line){
  if(!line)return line;
  const correction=proofread.get(n);
  if(correction)line=line.replace(correction[0],correction[1]);
  if(paddedLines.has(n))line=line.replace(/[ 　]+/g,'');
  if(n===3049)line=line.replace('‘嵩山十三太保”','“嵩山十三太保”');
  if(line.includes('”')){
    const count=line.match(/[“”]/g).length;
    if(count%2===0){
      let j=0;
      line=line.replace(/[“”]/g,()=>j++%2?'”':'“');
    }
  }
  return line;
}
export class Sound{
  constructor(pref){
    this.pref=pref;this.audio=new Audio();this.audio.loop=true;this.audio.preload='none';this.track=-1;
    this.sfx=new Set();this.user=false;this.effectAt=0;
  }
  adjust(){this.audio.volume=this.pref.music*.6;for(const p of this.sfx)p.volume=this.pref.sfx*.37}
  play(cue){
    const i=musicFile(cue);
    if(i!==null&&this.track!==cue){
      this.audio.src='./audio/HD'+String(i).padStart(2,'0')+'.m4a';this.track=cue;
    }
    this.adjust();if(!this.pref.music){this.audio.pause();return}
    if(this.track>=0&&this.audio.paused&&this.user)void this.audio.play().catch(()=>{});
  }
  unlock(){if(!this.user){this.user=true;this.play(this.track<0?1:this.track)}}
  hit(n,atk=false){
    if(!this.pref.sfx||n<0||now()-this.effectAt<85)return;
    const url='./audio/'+(atk?'ATK':'E')+String(n%(atk?24:53)).padStart(2,'0')+'.m4a';
    const p=new Audio(url);this.sfx.add(p);p.volume=this.pref.sfx*.37;this.effectAt=now();
    p.onended=p.onerror=()=>this.sfx.delete(p);void p.play().catch(p.onended);
  }
}
export function settings(){
  let s={};try{s=JSON.parse(localStorage.getItem(SAVEKEY+'options')||'{}')||{}}catch{}
  const oneOf=(v,list,d)=>list.includes(v)?v:d;
  return {music:clampVol(s.music??.45),sfx:clampVol(s.sfx??.52),zoom:oneOf(s.zoom,[0,1,2,3],1),
    speed:oneOf(s.speed,[1,2,4],1),roomSpeed:oneOf(s.roomSpeed,[1,2],1),combat:oneOf(s.combat,[1,2],1),text:oneOf(s.text,[0,1,2],1),
    journal:s.journal!==false};
}
export function writeSetting(pref){try{localStorage.setItem(SAVEKEY+'options',JSON.stringify(pref))}catch{}}
export function readSave(db,id){
  try{
    const data=localStorage.getItem(SAVEKEY+id);if(!data)return null;
    const state=validate(db,JSON.parse(data));return state;
  }catch{return false}
}
export function save(db,s,id){
  const date=Date.now(),newValue=JSON.stringify({...s,saved:date});
  validate(db,JSON.parse(newValue));
  const k=SAVEKEY+id;
  localStorage.setItem(k,newValue);
  if(localStorage.getItem(k)!==newValue)throw Error('进度没有写入磁盘');
  return date;
}
export function downloadSave(s){
  const data=JSON.stringify({...s,saved:Date.now()});
  const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download='苍龙逐日-'+s.name.replace(/[^\w\u3400-\u9fff]/g,'')+'-'+new Date().toISOString().slice(0,10)+'.clzr';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
export function hearKeys(e){return !e.isComposing&&!e.metaKey&&!e.ctrlKey&&!e.altKey}
export function menuNav(e,el){
  const k=e.key,items=[...el.querySelectorAll('button:not([disabled])')].filter(b=>b.offsetWidth&&b.offsetHeight);
  if(!items.length)return false;
  const i=items.indexOf(document.activeElement);
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(k)){
    const d=k==='ArrowLeft'||k==='ArrowUp'||k==='Tab'&&e.shiftKey?-1:1;
    const j=i<0?0:(i+d+items.length)%items.length;items[j].focus();return true;
  }
  if(k==='Enter'||k===' '){
    const b=i<0?el.querySelector('button.strong:not([disabled])')||items[0]:items[i];
    if(!e.repeat)b.click();return true;
  }
  return false;
}
export class UI{
  constructor(){
    this.modal=$('modal');this.play=$('play');this.hud=$('hud');this.cover=$('cover');this.guide=$('guide');
    this.opt=settings();this.snd=new Sound(this.opt);this.noticeId=0;this.panel=null;this.skip=false;
    // A browser may snap a tap in the gap to a nearby answer. By the time
    // click fires even its coordinates can be adjusted. Check the raw touch.
    const guardChoice=e=>{
      const btn=e.target.closest('.confirm button'),point=e.changedTouches[0];
      if(btn&&point&&e.cancelable&&!btn.contains(document.elementFromPoint(point.clientX,point.clientY)))e.preventDefault();
    };
    for(const type of ['touchstart','touchend'])this.modal.addEventListener(type,guardChoice,{passive:false});
    this.modal.addEventListener('click',e=>{
      const el=e.target.closest('button[data-act]');
      if(el&&!el.disabled)this.panel?.act(el.dataset.act,el,e);
      else if(e.target.classList.contains('dim')&&this.panel?.escape!==false)this.panel?.act('back');
    });
  }
  clearNotice(){this.localNotice=false;clearTimeout(this.noticeId);$('notice').classList.remove('show')}
  notice(msg,ms=1900,local=false){
    this.localNotice=local;
    const n=$('notice');clearTimeout(this.noticeId);n.innerText=msg;
    n.classList.add('show');this.noticeId=setTimeout(()=>n.classList.remove('show'),ms);
  }
  show(html,act,{escape=true,key=null}={}){
    if(this.localNotice)this.clearNotice();
    this.halt?.();this.panel={act,escape,key};this.modal.innerHTML=html;this.hud.hidden=true;this.guide.hidden=true;
  }
  hide(){
    this.panel=null;this.modal.replaceChildren();this.hud.hidden=!!this.busy||!this.active;
    this.guide.hidden=this.hud.hidden;this.refresh?.();
  }
  select(html,opt={}){
    return new Promise(resolve=>{
      this.show(html,k=>{if(k==='back'&&opt.escape===false)return;this.hide();resolve(k)},opt);
    });
  }
  async ask(text,yes='确定',no='取消',sub=''){
    const out=await this.select(wrap('<h2>'+esc(text)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+
      '<div class="row">'+button('back',no)+button('yes',yes,'strong')+'</div>','confirm'),
      {key:k=>{if(k==='n'||k==='N'||k==='y'||k==='Y'){this.panel.act(k.toLowerCase()==='y'?'yes':'back');return true}}});
    return out==='yes';
  }
  // A negative story branch may cost a life or a companion. Only an explicit
  // selection may answer. Dismissing a dialog is not a negative answer.
  storyChoice({question,accept,reject}){
    return new Promise(resolve=>{
      const choose=()=>{
        const recap=this.history?.length?button('recap','回看对话','minor'):'';
        const title=esc(question).replace(/([。，])(?=.)/g,'$1<wbr>');
        const html='<h2>'+title+'</h2><div class="row answers">'+
          button('back',esc(reject))+button('yes',esc(accept),'strong')+'</div>'+recap;
        this.show(wrap(html,'confirm branch'),k=>{
          if(k==='recap')return this.recap(choose);
          if(k!=='back'&&k!=='yes')return;
          this.hide();resolve(k==='yes');
        },{escape:false,key:(k,e)=>{
          const answer=(which)=>{if(!e.repeat)this.panel.act(which);return true};
          if(k==='n'||k==='N')return answer('back');
          if(k==='y'||k==='Y')return answer('yes');
          if(recap&&k.toLowerCase()==='r')return answer('recap');
          if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(k)){
            const yes=k==='ArrowRight'||k==='ArrowDown';
            this.modal.querySelector(yes?'[data-act=yes]':'[data-act=back]').focus();
            return true;
          }
          if((k===' '||k==='Enter')&&!this.modal.contains(document.activeElement)){
            // A fast double advance must not choose a story branch.
            this.modal.querySelector('[data-act=yes]').focus();return true;
          }
          return k==='Escape';
        }});
      };
      choose();
    });
  }
  async page(html,extra){
    return new Promise(resolve=>{
      const done=(sel='next')=>{if(this.next!==done)return;this.next=null;this.play.replaceChildren();resolve(sel)};
      this.play.innerHTML=html;this.next=done;
      this.play.onclick=e=>{
        const k=e.target.closest('[data-act]')?.dataset.act;
        if(k==='skip'||k==='recap')extra?.(k,done);else done();
      };
    });
  }
  async note(text,item=-1){
    await this.page('<div class="dim message"><div class="panel row">'+(item>=0?icon(this.view.atlas,item):'')+'<strong>'+esc(text)+'</strong><span class="continue">⌄</span></div></div>');
  }
  // Keep a few decoded speakers ready as the player approaches. Attach
  // the decoded node itself. Paging must never wait on a slow image fetch.
  speechArt(id){
    const pool=this.speechPics??=new Map();
    if(pool.has(id))return pool.get(id);
    const img=new Image(),bust=closeup(id,img),zoom=!bust&&portraitFrame(id);
    img.alt='';img.draggable=false;
    if(zoom){img.className='guest';img.style.height=zoom+'%'}
    const rec={img,loaded:false,left:bust?.left??false};
    rec.ready=new Promise(resolve=>{
      img.onload=async()=>{
        try{await img.decode()}catch{}
        rec.loaded=img.naturalWidth>0;
        if(!rec.loaded&&pool.get(id)===rec)pool.delete(id);
        resolve(rec.loaded);
      };
      img.onerror=()=>{if(pool.get(id)===rec)pool.delete(id);resolve(false)};
      img.src=bust?.url??portrait(id);
    });
    if(pool.size>=12)pool.delete([...pool.keys()].find(k=>k!==0));
    pool.set(id,rec);
    return rec;
  }
  async talk(e){
    const g=this.g,face=g.speaker(e.face),hero=heroFace(face),story=isNarration(e.side,e.n),reverse=e.side===1||e.side===4;
    const portraitId=speakerPortrait(g,e);
    const speaker=story?'':talkName(g,g.sc,face,e.text),who=esc(speaker);
    this.view.exchange={...e,face,speaker,side:story?2:e.side};
    this.view.talk=true;this.view.dirty=true;
    const open=e.code===691,canSkip=open||this.repeated;
    const tools=(this.history.length>1?button('recap','回看','minor'):'')+(canSkip?button('skip','略过','minor'):'');
    const box='<div class="talkpad"><div class="panel dialogue '+(story?'narrate':reverse?'reverse':'')+'">'+
      (story?'':'<figure class="portrait"><span class="signature" aria-hidden="true">'+esc(Array.from(speaker)[0]??'')+'</span></figure>')+'<section class="speech"><div class="row spread"><h3>'+who+'</h3><div class="row">'+tools+'</div></div><p></p><span class="continue" aria-hidden="true">⌄</span></section></div></div>';
    const chars=Array.from(spokenText(e.n,e.text));
    let from=0;
    do{
      const promise=this.page(box,(k,done)=>{
        if(k==='recap')this.recap();
        if(k==='skip'){
          this.show(wrap('<h2>略过这段对话？</h2><p>剧情照常推进，之后可在行记回看。</p><div class="row">'+button('back','继续阅读')+button('yes','略过','strong')+'</div>','confirm'),k=>{
            this.hide();if(k==='yes'){this.skip=true;done()}
          });
        }
      });
      if(!story){
        const slot=this.play.querySelector('figure'),art=this.speechArt(portraitId);
        slot.dataset.art=String(portraitId);slot.dataset.face=String(face);
        slot.classList.toggle('looks-left',art.left);
        if(art.loaded)slot.replaceChildren(art.img);
        else art.ready.then(ok=>{if(ok&&slot.isConnected)slot.replaceChildren(art.img)});
      }
      const p=this.play.querySelector('p');p.style.fontSize=['.98em','1.12em','1.26em'][this.opt.text];
      // Commit only what actually fitted on screen when advancing. Reflowing
      // mid-sentence must neither consume hidden words nor duplicate earlier pages.
      let end=from;
      const fit=()=>{
        if(!p.isConnected)return;
        const space=p.parentElement.clientHeight-p.previousElementSibling.offsetHeight;
        let lo=Math.min(from+1,chars.length),hi=chars.length;
        while(lo<hi){
          const mid=Math.ceil((lo+hi)/2);p.textContent=chars.slice(from,mid).join('');
          if(p.scrollHeight<=space+1)lo=mid;else hi=mid-1;
        }
        if(lo<chars.length)while(lo>from+1&&(/[。！？，、：…；”》）]/.test(chars[lo])||/[“《（]/.test(chars[lo-1])))lo--;
        end=lo;p.textContent=chars.slice(from,end).join('');
      };
      this.fitDialogue=fit;fit();
      const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(fit):null;
      observer?.observe(p.parentElement);
      try{await promise}finally{observer?.disconnect();if(this.fitDialogue===fit)this.fitDialogue=null}
      from=end;
    }while(from<chars.length&&!this.skip);
  }
  recap(back=()=>this.hide()){
    const lines=this.history.map(t=>{
      const n=t.n??this.g.db.talk.indexOf(t.text);
      const name=isNarration(t.side,n)?'':talkName(this.g,this.g.sc,t.face,t.text);
      return '<div><b>'+esc(name)+'</b><p>'+esc(spokenText(n,t.text))+'</p></div>';
    }).join('');
    this.show(wrap(head('方才交谈')+'<div class="scroll recall">'+lines+'</div>','recap'),back,{key:k=>{if(k.toLowerCase()==='r'){back();return true}}});
    const body=this.modal.querySelector('.recall');body.scrollTop=body.scrollHeight;
  }
}
