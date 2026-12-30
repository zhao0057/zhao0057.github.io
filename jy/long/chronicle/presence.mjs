import {faces,partyName} from '../catalog.mjs';
import {supporting} from '../town/company.mjs';

// The key is the person, never the portrait or distance from the player.
// A scene may still tell a story about someone who is not living there.
// Such an account belongs to its site, not to a second walking actor.
const aliases=new Map([['萧峰','乔峰'],['圆性','袁紫衣'],['小玄子','康熙'],
    ['小宝','韦小宝'],['桂小宝','韦小宝'],['桂公公','韦小宝'],['东方耳','乾隆']]);
export function identity(name){
    const who=String(name||'').split('·')[0];
    return aliases.get(who)||who;
}
// The base game already owns these map appointments, including people who
// become companions or disappear as the result of a decision. Do not undo
// those changes by placing a second instance in an extension.
const native=new Set([...Object.values(partyName),'霍青桐','白万剑','韦小宝','乔峰',
    '丘处机','洪七公','周伯通','范遥','苗人凤','张三丰','谢逊','杨逍']);
// The snowbank and cave only unlock after 146.4 has shown the departure.
// Min Rou can still be in the temple on the trip to Lingxiao. Once the
// identity has been settled at the guild, only the shrine tells that story.
const relics=new Set(['146.1','146.2','146.5','146.s1.1','146.s2.1','146.s2.2','146.s3.2',
    'xy-stars']); // The drum tells of the muster only after the rescue in 153.6.
const firstSiege=new Set(['xy-city','xy-door','xy-camp']);
function occupied(v,s){
    const reserved=new Set(native);
    if(s?.islandOpen||s?.scene===75||v.visited?.includes(75)||
       v.hearings?.some(([,k])=>k===420||k===423||k>=465&&k<=469)){
        reserved.add('郭靖');
        reserved.add('黄蓉');
    }
    for(const p of s?.party||[]){
        const name=partyName[p.id]||p.name;
        if(name)reserved.add(identity(name));
    }
    return reserved;
}
const exists=s=>s&&(s.status==='ready'||s.status==='side'||s.status==='active');
export function castLocations(v,s,list){
    const taken=occupied(v,s),location=new Map();
    // All towns use the same candidates in catalogue order. An interrupted
    // encounter keeps its cast. Resuming a particular book, pointing at a
    // door or crossing a district boundary is not a story change.
    const prioritise=q=>q.status==='active'?0:q.status==='ready'?1:2;
    const pastTemple=(v.records?.[154]?.steps?.length??0)>=4;
    // The two sieges are years apart. A later visitor can still examine
    // the original object, even if its speaker has moved on.
    const condor=v.records?.[153]?.steps?.length??0;
    const afterHan=condor>=2||v.records?.[15301]?.steps?.length>0||v.records?.[15303]?.steps?.length>0;
    const candidates=list.filter(q=>exists(q)&&!relics.has(q.key)&&
        !(condor>0&&firstSiege.has(q.key))&&!(afterHan&&q.key==='xy-han')&&
        !(pastTemple&&q.key==='154.s1.2'));
    candidates.sort((a,b)=>prioritise(a)-prioritise(b));
    for(const q of candidates){
        const names=supporting(q.key);
        if(Number.isInteger(q.face)&&q.speaker)names.unshift(q.speaker);
        for(const raw of names){
            const who=identity(raw);
            if(!who||who==='_'||taken.has(who)||!Number.isInteger(faces[raw]))continue;
            location.set(who,q.key);
            taken.add(who);
        }
    }
    return location;
}
export function applyCast(q,location){
    const here=name=>location.get(identity(name))===q.key;
    const isHere=exists(q)&&here(q.speaker);
    const cast=exists(q)?supporting(q.key).filter(here):[];
    if(isHere)return {...q,cast};
    return {...q,cast,speaker:'',face:null,action:'查看'};
}

