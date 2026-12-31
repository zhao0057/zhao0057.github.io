import {describeEvent} from './acts.mjs';
// The notebook is a read model. It cannot start a scene, evaluate a gate,
// select a destination, move a party member, or modify progression.
import {byKey,key as storyKey,lines,byId,mainOf} from '../stories.mjs';
import {places,pastime} from '../progress.mjs';
import {visitText,encounters} from '../streets.mjs';
import {dialoguePages,observation,accountMiddle,accountReply,uninterrupted} from '../pace.mjs';

const books=new Map([...byId.values()].filter(r=>!r.side).map(r=>[r.id,r.book]));
const atScene=new Map([...places.values()].filter(q=>q.original).map(q=>[q.scene,q.title]));
atScene.set(14,'高昌迷宫');
const streetVolume={
 'bj-tea':150,'bj-street':150,'bj-sword':152,'hz-tide':152,
 'hz-mask':148,'hz-wine':148,'hz-stove':148,'hz-ghost':148,
 'xy-city':148,'xy-door':148,'xy-camp':148,'xy-han':153,'xy-wall':153,'xy-stars':153
};
export const bookName=id=>books.get(id)||'江湖杂记';
const row=(who,text)=>[who||'_',text];
const lastText=rows=>rows.findLast(r=>r?.[1]?.trim())?.[1]||'';
const phases=['start','explore','investigate','choose','answer','battle','after'];

// Include the page that was on the screen when the player closed the
// conversation. For out-of-order objects we know exactly which were touched.
export function heardStory(v,q){
 const {node:c,id,n,key}=q,rec=v.records[id];
 const done=n<rec.steps.length,p=done?null:rec.inFlight;
 if(!done&&p?.n!==n)return [];
 const phase=p?.phase,rows=[];
 function collect(k,block){
    const a=lines(block);
    if(k!==phase){rows.push(...a);return}
    const end=dialoguePages(key,k,a).find(i=>i>p.line)??a.length;
    rows.push(...a.slice(0,end));
 }
 const passed=k=>done||phases.indexOf(phase)>phases.indexOf(k);
 collect('start',c.before);
 if(!passed('start'))return rows;
 const found=done?c.facts.map((_,i)=>i):p.found.map(i=>i.charCodeAt(0)-97);
 for(const idx of found)if(c.facts[idx])rows.push(observation(c.facts[idx]));
 // The player already saw the current line when they closed the dialogue.
 // Match listen() without confirming that observation or advancing a save.
 if(phase==='explore'){
    const current=c.facts.find((_,i)=>i<c.need&&!found.includes(i));
    if(current)rows.push(observation(current));
 }
 if(!passed('explore'))return rows;
 collect('investigate',accountMiddle(key,c));
 if(!passed('choose'))return rows;
 const choice=done?rec.steps[n]:p.choice;
 if(choice!==0&&choice!==1)return rows;
 const reply=accountReply(key,c,choice),label=c.options[choice][0];
 // A spoken choice can be the only question before another person's reply.
 // Skip stage directions, automatic passages, and prompts expanded by 我.
 if(!uninterrupted(key)&&/[？！。]$/.test(label)&&!reply.startsWith('我|'))rows.push(['我',label]);
 collect('answer',reply);
 if(passed('battle'))collect('after',c.after);
 return rows;
}
function heardVisit(v,d){
 const k=d.key,t=v.talks?.[k],episode=encounters[k],done=v.outings.includes(k);
 if(!episode||(!done&&!t))return [];
 // Some early saves retained the outing but not its answer. Both alternatives
 // would be invented history. Retain only the shared opening and ending.
 const rows=t?.choice===0||t?.choice===1?lines(visitText(episode,t.choice,false)):
     [...lines(episode.before),...(done?lines(episode.after):[])];
 if(!done)return rows.slice(0,t.line+1);
 if(v.addenda?.includes(k))rows.push(...lines(episode.coda));
 else if(t?.coda)rows.push(...lines(episode.coda).slice(0,t.line+1));
 return rows;
}
function record(id,side,key,where,rows,done=false){
 return {id,side:!!side,key,where,rows,done,summary:lastText(rows)};
}
const local=k=>k.startsWith('#')?k.slice(1):null;
function tale(v,key){
 const k=local(key);
 if(k){
    const d=pastime.get(k);
    if(!d)return;
    const rows=heardVisit(v,d);
    if(!rows.length)return;
    const done=v.outings.includes(k)&&!v.talks?.[k]?.coda&&(v.talks?.[k]?.choice>=0);
    return record(streetVolume[k],true,key,d.title,rows,done);
 }
 const q=byKey.get(key);
 if(!q)return;
 const rows=heardStory(v,q);
 if(!rows.length)return;
 const town=places.get(q.node.at);
 const done=v.records[q.id].steps.length>q.n;
 return record(mainOf(q.id),q.route.side,key,done?q.node.title:town?.title||'途中',rows,done);
}

// The renderer already dealt with split quotes across original pages.
// Only reflow the pages the player actually saw; do not fetch a closing line.
export function printed(s){
 return s.replace(/(?:．|\.){2,}/g,'……').replaceAll('．','。').replaceAll('什麽','什么')
    .replace(/\n+(?=[，。！？：；”’、）])/g,'').trim();
}

// Three ordered streams share the counts present at the instant a change was
// shown. The old optional sequence keeps finished stories and encounters mixed.
export function entries(v,origin){
 const records=[],streets=v.outings.map(k=>'#'+k);
 const seen=new Set(),order=v.sequence||[];
 const completed=[...order,...v.journal,...streets];
 const placed=new Set([...v.journal,...streets]);
 const valid=completed.filter(k=>placed.has(k)&&!seen.has(k)&&seen.add(k));
 const acts=v.events||[],heard=v.hearings||[];
 const inProgress=new Map();
 for(const [id,rec] of Object.entries(v.records)){
    if(rec.inFlight)inProgress.set(storyKey(Number(id),rec.inFlight.n),0);
 }
 for(const k of Object.keys(v.talks||{}))if(!v.outings.includes(k))inProgress.set('#'+k,0);
 const waiting=[];
 for(const [k,at] of Object.entries(v.reading||{})){
    if(inProgress.delete(k))waiting.push([k,at]);
 }
 // Do not make an undated older conversation the newest thing forever.
 for(const k of inProgress.keys())waiting.push([k,0]);
 waiting.sort((a,b)=>a[1]-b[1]);
 let written=0,group,count=0,partial=0;
 function beforeNext(){
    while(partial<waiting.length&&waiting[partial][1]<=count){
       const note=tale(v,waiting[partial++][0]);
       group=null;
       if(note)records.push(note);
    }
    count++;
 }
 function insertBefore(count){
   while(written<count&&written<valid.length){
      beforeNext();
      const note=tale(v,valid[written++]);
      group=null;
      if(note)records.push(note);
   }
 }
 // An older save can prove ownership without an observed date. Keep those
 // books together at the back, without attributing an unobserved meeting.
 for(const id of v.books){
    if(acts.some(([type,key])=>type===1&&key===id))continue;
    const title='《'+bookName(id)+'》';
    records.push(record(id,false,'book'+id,title,[row('_','得天书'+title+'。')],true));
 }
 function append(key,where,script,room,a){
    // Examining a knife socket and fitting the blade often result in
    // two consecutive K records. Keep each socket as a single encounter.
    const source=script===647||script===648?645:script===649||script===650?646:script;
    const id=a.volume||0,side=!!a.side,cluster=[source,id,side,room].join('.');
    const place=atScene.get(room)||where||'途中';
    if(group?.cluster!==cluster){
       group={...record(id,side,key,place,[]),cluster};
       records.push(group);
    }
    const text=printed(a.text);
    group.rows.push(row(a.who,text));
    // Retain a meaningful observed change in a long conversation even
    // when the last line is just a farewell.
    if(!group.subject&&a.who&&a.who!=='我'&&a.who!=='_')group.subject=a.who;
    if(!group.event||key.startsWith('act')){
       group.summary=text;
       if(key.startsWith('act'))group.event=true;
    }
 }
 let j=0;
 for(let i=0;i<=heard.length;i++){
    while(j<acts.length&&acts[j][4]<=i){
       const act=acts[j++],a=describeEvent(act,bookName);
       insertBefore(act[5]);beforeNext();
       if(a.book){
          const title='《'+bookName(a.book)+'》';
          records.push(record(a.book,false,'book'+a.book,title,[row('_',a.text)],true));
          group=null;
       }else append('act'+j,null,act[2],act[3],a);
    }
    if(i===heard.length)break;
    const [talk,script,scene,pages,journal,outings]=heard[i];
    insertBefore(journal+outings);beforeNext();
    const a=origin?.(talk,script,pages);
    if(!a?.text)continue;
    if([481,482,483,571,592].includes(script)){
       // The optional enquiry at Gaosheng Inn concerns Mt. Wuliang.
       append('talk'+talk,a.place,script,scene,{...a,volume:147,side:true});
    }else append('talk'+talk,a.place,script,scene,a);
 }
 insertBefore(valid.length);beforeNext();
 return records.reverse();
}


