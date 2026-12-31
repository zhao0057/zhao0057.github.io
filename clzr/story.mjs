// Branch offsets are relative to the next 16-bit instruction, not event numbers.
import {enlistHuo} from './muster.mjs';
import {promptFor} from './choice.mjs';
import {clamp,dirOf} from './game.mjs';
export async function run(g,code,id,used,emit,{random=Math.random,trace}={}){
  const {db,s}=g,sc=g.sc,row=db.events[code],lines=[];
  if(used>=0&&!g.accepts(code,used))return 'unused';
  if(!row)throw Error('事件不存在 · '+code);
  const here=i=>i===-2?sc:i;
  const send=(type,args={})=>emit({type,code,id,...args});
  const give=async(i,n,show)=>{
    if(n>0&&i>=144&&i<=157){
      if(g.count(i)>0||g.bookReturned(i))return;
      n=1;
    }
    const change=g.give(i,n);if(show&&change)await send('item',{i,n:change});
  };
  const line=(n,face,side)=>send('talk',{n,face,side,text:db.talk[n]});
  let pc=0,budget=row.length+512,end='ok',faded=false;
  loop:while(pc<row.length){
    if(--budget<0||pc<0)throw Error('剧情跳转异常 · '+code+' / '+pc);
    const start=pc,op=row[pc],size=op===-1?1:db.sizes[op];
    if(!size||pc+size>row.length)throw Error('剧情指令异常 · '+code+' / '+pc);
    const args=row.slice(pc+1,pc+size),[a,b,c,d,e,f]=args;pc+=size;
    const branch=yes=>{pc+=args[args.length-(yes?2:1)]};
    trace?.({code,id,start,op,args});
    switch(op){
      case -1:case 7:break loop;
      case 0:if(!faded)await send('paint');break;
      case 1:lines.push(start);await line(a,b,c);break;
      case 2:case 32:
        // The inn and the village debt lack the return after their refusal
        // line. Stop before the debit, rest, shovel and event-state writes.
        if(op===32&&a===174&&(code===697||code===1002)&&g.count(a)<-b)break loop;
        await give(a,b,op===2);break;
      case 3:g.setEvent(here(a),b===-2?id:b,args.slice(2));break;
      case 4:branch(used===a);break;
      case 5:case 9:case 11:{
        branch(await send('ask',promptFor(code,start,op)));break;
      }
      case 6:{
        if(faded){await send('fade',{out:false});faded=false}
        const won=await send('fight',{battle:a,flag:d});pc+=won?b:c;if(won)s.won++;break;
      }
      case 10:{
        if(s.party.length>=6||s.party.includes(a))break;
        const items=g.addRole(a);
        if(s.party.includes(a))await send('join',{i:a,items});break;
      }
      case 12:g.rest();await send('rest');break;
      case 13:case 14:{
        const out=op===14;
        if(faded!==out){await send('fade',{out});faded=out}break;
      }
      case 15:end='loss';break loop;
      case 16:branch(s.party.includes(a));break;
      case 17:g.setTile(here(a),b,c,d,e);break;
      case 18:branch(g.count(a)>0);break;
      case 43:{
        const pedestal=sc===25&&code>=929&&code<=942;
        branch(pedestal?!g.bookReturned(a):g.count(a)>0);break;
      }
      case 19:s.x=a;s.y=b;await send('locate',{x:a,y:b});break;
      case 20:branch(s.party.length>=6);break;
      case 21:if(a>0)s.party=s.party.filter(i=>i!==a);break;
      case 22:for(const i of s.party)g.role(i)[41]=0;break;
      case 25:await send('pan',{x:a,y:b,toX:c,toY:d});break;
      case 26:{
        // Fields are talk, use-item, step. The original dispatch reverses
        // the two stack arguments a second time at the callee.
        const loc=here(a),i=b===-2?id:b,t=g.event(i,loc);if(t)g.setEvent(loc,i,[, ,t[2]+c,t[3]+d,t[4]+e]);break;
      }
      case 27:case 44:await send('act',{actors:op===27?[[a,b,c]]:[[a,b,c],[d,e,f]]});break;
      case 28:case 29:{
        const val=g.role(a)[op===28?56:43];branch(val>=b&&val<=c);break;
      }
      case 30:{
        s.dir=dirOf(c-a,d-b);
        await send('walk',{x:a,y:b,toX:c,toY:d,faded});s.x=c;s.y=d;break;
      }
      case 31:branch(g.count(174)>=a);break;
      case 33:{
        const p=g.role(a);const idx=p.slice(63,73).indexOf(b);
        if(idx<0)g.teach(a,-1,b);else p[73+idx]=Math.min(999,p[73+idx]+100);
        if(c)await send('note',{text:g.name(a)+'习得「'+db.skillName[b]+'」'});break;
      }
      case 34:case 45:case 46:case 47:case 48:{
        const [slot,title]=({34:[60,'资质'],45:[44,'轻功'],46:[42,'内力'],47:[43,'攻击'],48:[18,'生命']})[op];
        const r=g.role(a),prev=r[slot];r[slot]=clamp(prev+b,0,slot===60?100:32767);
        if(op===48||op===46)r[slot-1]=r[slot];
        if(prev!==r[slot])await send('note',{text:g.name(a)+' · '+title+' '+(b>0?'+':'')+(r[slot]-prev)});
        break;
      }
      case 35:g.teach(a,b,c,d);break;
      case 37:g.hero[56]=clamp(g.hero[56]+a,0,100);break;
      case 39:if(!s.opened.includes(a))s.opened.push(a);break;
      case 40:s.dir=a;break;
      case 41:{
        const r=g.role(a),carried=r.slice(83,87),found=carried.indexOf(b),idx=found<0?carried.indexOf(-1):found;
        if(idx>=0){r[83+idx]=b;r[87+idx]=(found<0?0:r[87+idx])+c;if(r[87+idx]<=0){r[83+idx]=-1;r[87+idx]=0}}
        break;
      }
      case 42:branch(s.party.some(i=>g.role(i)[14]===1));break;
      case 50:branch(args.slice(0,5).every(i=>g.count(i)>0));break;
      case 52:await send('note',{text:'镜中所见 · 品德 '+g.hero[56]});break;
      // The stone door spans the centre and two jambs. The HD centre
      // sheet already contains the complete arch. Only animate it here.
      // The following original op 3 sets passability and all event flags.
      case 57:
        if(g.event(3)?.[5]===7748)await send('act',{actors:[[3,7748,7804]],stoneGate:true});
        break;
      case 60:branch(g.event(b,here(a))?.[5]===c);break;
      case 62:s.completed=true;end='ending';break loop;
      case 64:{
        const sel=Math.min(4,Math.floor(random()*5)),store=db.shop[sel],stock=s.shop[sel];
        const j=await send('shop',{sel,stock,store,line:db.talk[2974]});
        if(Number.isInteger(j)&&j>=0&&j<5&&stock[j]>0){
          const cost=store[j+10];
          if(g.count(174)<cost)await line(2975,223,0);
          else{g.give(174,-cost);stock[j]--;await give(store[j],1,true);await line(2976,223,0)}
        }break;
      }
      case 66:await send('music',{i:a});break;
      case 67:await send('sound',{i:a});break;
      default:throw Error('未实现的事件指令 '+op+' · '+code+' / '+start);
    }
  }
  // Accepting on the first visit takes the same path as 590 but omits
  // its island assignment in the MOD. Both successful branches say 2570.
  if(code===589&&sc===60&&lines.includes(133)&&row[134]===2570)enlistHuo(g);
  g.remember(code,sc,lines);
  if(faded&&end==='ok')await send('fade',{out:false});
  return end;
}
