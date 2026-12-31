import {button as b,wrap,head,pic,bar,clock,spokenText,isNarration} from './ui.mjs';
import {standDown,waitingSpot} from './muster.mjs';
import {talkName} from './residents.mjs';
import {esc,icon} from './view.mjs';
import {clamp,manhattan} from './game.mjs';
import {names,yin,holder,nextLevel,trainCost,requirements,effects,special,assign,medicate,assist,skillLv} from './progression.mjs';
import {material,hash} from './land.mjs';
const tabs=[['all','全部'],['0','随身'],['1','装备'],['2','秘籍'],['3','丹药'],['4','暗器']];
const num=n=>'<span class="digits">'+n+'</span>';
const empty=s=>'<div class="empty">'+s+'</div>';
const gauge=(r,k,max,cls='')=>'<div><div class="row spread"><span>'+names[k]+'</span>'+num(r[k]+' / '+max)+'</div>'+bar(r[k],max,cls)+'</div>';
const stat=(n,x)=>'<div class="row spread"><span>'+n+'</span>'+num(x)+'</div>';
const tag=(v,cls='')=>'<span class="trait '+cls+'">'+v+'</span>';
const slotField=q=>q[41]===2?61:q[39]+23;
function itemEffects(db,id){
  if(id<0||!db.item[id])return '<span class="muted">空</span>';
  const list=effects(db.item[id]);
  if(db.item[id][41]===2&&db.item[id][36]>0)list.unshift((db.skillName[db.item[id][36]]||'武学')+' · 武学');
  return list.length?list.map(x=>'<span>'+esc(x)+'</span>').join(''):'<span class="muted">无属性变化</span>';
}
function compareItem(g,id,person){
  const q=g.db.item[id],old=g.role(person)[slotField(q)],kind=q[41]===2?'练功':'装备';
  if(old===id)return '<section class="comparison"><strong>当前已'+kind+'</strong><p class="muted">点下方同行可卸下或停止修炼；点其他同行会转移。</p></section>';
  return '<section class="comparison" aria-label="'+kind+'对比"><div class="compare-head"><strong>更换对比</strong><span class="muted">'+esc(g.name(person))+'</span></div><div class="compare-grid">'+
    '<div><small>当前'+kind+'</small><b>'+esc(old>=0?g.db.itemName[old]:'未选择')+'</b><div class="compare-effects">'+itemEffects(g.db,old)+'</div></div>'+
    '<div class="compare-next"><small>选择后</small><b>'+esc(g.db.itemName[id])+'</b><div class="compare-effects">'+itemEffects(g.db,id)+'</div></div></div></section>';
}
function roster(g,current){
  return '<nav class="members scroll">'+g.s.party.map((i,j)=>{
    const a=g.role(i);
    return b('who/'+j,pic(g.face(i))+'<div class="grow"><strong>'+esc(g.name(i))+'</strong><div class="muted">等级 '+a[15]+'</div>'+bar(a[17],a[18])+'</div>','member'+(j===current?' on':''))
  }).join('')+'</nav>';
}
function skills(g,i){
  const r=g.role(i);
  return r.slice(63,73).map((id,j)=>{
    if(!g.db.skill[id]||id<=0)return '';
    const q=g.db.skill[id],v=r[73+j],l=skillLv(v);
    return '<div class="artskill"><div class="row spread"><strong>'+esc(g.db.skillName[id])+'</strong><span class="gold">'+l+' 级</span></div>'+bar(l===10?100:v%100,100,'golden')+
      '<div class="muted">'+(['单体','直线','十字','范围'][q[15]]||'单体')+' · 距离 '+q[27+l]+' · 耗内 '+Math.ceil(l/2)*q[16]+'</div></div>';
  }).join('')||empty('尚未习得武功');
}
export const sheets={
  party(j=0,tab=0,back=()=>this.hide()){
    const g=this.g,db=g.db,m=g.s.party.length;
    j=(j+m)%m;const i=g.s.party[j],a=g.role(i),rank=g.rank(i),xp=nextLevel(db,a);
    const reserve=g.sc===104&&waitingSpot(g,i);
    const left='<div class="row identity">'+pic(g.face(i))+'<section class="grow"><h2>'+esc(g.name(i))+'</h2>'+
      '<div class="row wrap">'+tag('等级 '+a[15])+tag(yin[a[40]]+'性内力')+(a[58]?tag('左右互搏'):'')+'</div>'+
      '<div class="muted">'+(xp?'阅历  '+a[16]+' / '+xp:'已至满级')+'</div>'+(xp?bar(a[16],xp,'golden'):'')+'</section></div>';
    let content='';
    if(tab===0){
      content='<div class="stats"><div><div class="vitals">'+gauge(a,17,a[18])+gauge(a,41,a[42],'mp')+gauge(a,21,100,'st')+'</div>'+
        '<div class="two">'+[60,56,19,20,55,57].map(k=>stat(names[k],a[k])).join('')+'</div></div>'+
        '<div><div class="numbers">'+[['攻击',rank.atk],['防御',rank.def],['轻功',rank.spd]].map(([name,v])=>'<div>'+name+'<strong>'+v+'</strong></div>').join('')+'</div>'+
        '<div class="two">'+[50,46,51,47,52,48,53,49,54,59].map(k=>stat(names[k],a[k])).join('')+'</div></div></div>';
    }else{
      const train=trainCost(db,a);
      content='<div class="loadout"><div class="gear">'+[23,24,61].map((s,k)=>{
        const id=a[s];
        return b('gear/'+s,(id>=0?icon(this.view.atlas,id):'<span class="itemimg vac">＋</span>')+'<div class="grow"><span class="muted">'+['兵器','防具','修炼'][k]+'</span><div>'+esc(db.itemName[id]||'未选择')+'</div>'+
          (k===2&&id>=0?(train?bar(a[62],train,'golden')+'<small>'+a[62]+' / '+train+'</small>':train===0?'<small>战后提升</small>':'<small>已练成</small>'):'')+'</div>','gearbtn');
      }).join('')+'</div><div class="skill-list">'+skills(g,i)+'</div></div>';
    }
    const html='<div class="row spread heading"><h2>同行侠客</h2><div class="row">'+(m>1?b('prev','‹ 上一位','minor')+'<span class="muted">'+(j+1)+' / '+m+'</span>'+b('next','下一位 ›','minor'):'')+b('back','返回','minor')+'</div></div><div class="line"></div>'+ '<div class="inside">'+roster(g,j)+'<article class="person scroll">'+left+
      '<div class="row sectiontabs">'+b('stats','人物状态',tab===0?'on':'')+b('skills','武学与装备',tab===1?'on':'')+'</div>'+content+
      '<div class="row wrap person-actions">'+b('drug','服药')+b('aid','医疗','',a[46]<=0)+b('cure','解毒','',a[48]<=0)+
      (reserve?b('leave','回营待命','minor'):g.sc!==104&&db.leave.includes(i)?b('leave','暂别','minor'):'')+'</div></article></div>';
    const reopen=()=>this.party(j,tab,back);
    this.show(wrap(html,'sheet party-sheet'),async k=>{
      if(k==='back')return back();
      if(k==='prev'||k==='next')return this.party(j+(k==='prev'?-1:1),tab,back);
      if(k.startsWith('who/'))return this.party(+k.slice(4),tab,back);
      if(k==='stats'||k==='skills')return this.party(j,k==='skills'?1:0,back);
      if(k==='drug')return this.bag('3',null,reopen,null,i);
      if(k.startsWith('gear/')){
        const field=+k.slice(5);
        return this.bag(field===61?'2':'1',a[field]>=0?a[field]:null,reopen,null,i,field);
      }
      if(k==='aid'||k==='cure'){
        const detox=k==='cure',who=await this.select(wrap(head(detox?'解毒':'医疗')+'<div class="choose-list">'+g.s.party.map(p=>{
          const t=g.role(p);
          return b('id/'+p,pic(g.face(p))+'<span class="grow">'+esc(g.name(p))+'</span><span>'+t[17]+' / '+t[18]+'　'+(detox?'毒 '+t[20]:'伤 '+t[19])+'</span>','person-pick',detox?!t[20]:t[17]===t[18]&&!t[19]);
        }).join('')+'</div>','recap'));
        if(who!=='back'){
          const id=+who.slice(3),result=assist(a,g.role(id),detox);
          this.notice(result.length?g.name(id)+' · '+result.join('，'):detox?'未能解毒':'伤势过重，未能医治');this.auto();
        }
        reopen();
      }
      if(k==='leave'){
        if(g.sc===104){
          if(!reserve||!await this.ask('让'+g.name(i)+'回营待命？','回营待命','留在队中','本场尚未开战，可以在岛上原处再邀同行。'))return reopen();
          if(!standDown(g,i))return reopen();
          this.hide();this.follow();this.auto();this.refresh();await this.view.load();
          this.notice(g.name(i)+' 已回营待命',1200);
          return;
        }
        const yes=await this.ask('与'+g.name(i)+'暂别？','暂别','留在队中','日后可回小村再邀同行。');
        if(!yes)return reopen();this.hide();await this.story(100+2*db.leave.indexOf(i));
      }
    },{key:k=>{
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','q','Q','e','E'].includes(k)){this.party(j+(['ArrowUp','ArrowLeft','q','Q'].includes(k)?-1:1),tab,back);return true}
      if(k==='Tab'){this.party(j,1-tab,back);return true}
      if(k.toLowerCase()==='c'){back();return true}
    }});
    this.modal.querySelector('.member.on')?.scrollIntoView({block:'nearest',inline:'nearest'});
  },
  bag(filter='all',id=null,back=()=>this.hide(),target=null,person=null,field=null){
    const g=this.g,{db}=g,art=this.view.atlas;
    const ids=Object.keys(g.s.bag).map(Number).filter(i=>g.count(i)&&(filter==='all'||String(db.item[i][41])===filter)&&
      (field==null||field===61||db.item[i][39]===field-23)).sort((a,b)=>db.item[a][41]-db.item[b][41]||a-b);
    if(!ids.includes(id))id=ids[0];
    const t=target||this.nearest(),canUse=t?.kind==='event'&&g.event(t.id)?.[3]>0&&manhattan(g.s,t)<=1;
    const heading='<div class="row spread heading"><h2>随身行囊</h2><span class="gold">银两 '+num(g.count(174))+'</span>'+b('back','‹ 返回','minor')+'</div><div class="line"></div>';
    const filters=field==null?tabs.map(([k,n])=>b('tab/'+k,n,filter===k?'on':'')).join(''):'<h3>'+esc(g.name(person))+' · '+({23:'兵器',24:'防具',61:'修炼'})[field]+'</h3>';
    const tiles=ids.map(i=>{
      const h=holder(g,i),label=h>=0?(db.item[i][41]===2?'修炼中 · ':'已装备 · ')+g.name(h):'';
      return b('id/'+i,icon(art,i)+'<span>'+esc(db.itemName[i])+'</span>'+(g.count(i)>1?'<small>×'+g.count(i)+'</small>':'')+(h>=0?'<em title="'+esc(label)+'"></em>':''),'tile'+(id===i?' on':''),false,label?'当前'+label:'');
    }).join('');
    const q=db.item[id],who=q?holder(g,id):-1;
    const detail=()=>{
      if(!q)return empty('暂无物品');
      const type=q[41],req=requirements(g,id,person);
      const changes=effects(q);
      const title='<div class="item-title row">'+icon(art,id)+'<div><h3>'+esc(db.itemName[id])+'</h3><small class="muted">'+(type===1?(q[39]?'防具':'兵器'):tabs[type+1][1])+(who>=0?' · '+esc(g.name(who))+(type===2?'修炼中':'已装备'):'')+'</small></div></div>'+
        '<div class="desc">'+esc(db.itemText[id])+'</div>';
      const info='<div class="row wrap traits">'+[...changes.map(s=>tag(s)),...req.map(t=>tag(esc(t.text),t.ok?'plain':'low'))].join('')+'</div>';
      const comparison=[1,2].includes(type)?compareItem(g,id,person??(who>=0?who:g.s.party[0])):'';
      const targets=[1,2,3].includes(type)?comparison+'<div class="pickers">'+g.s.party.map(i=>{
        const a=g.role(i),missing=requirements(g,id,i).filter(t=>!t.ok);
        return b('use/'+i,pic(g.face(i))+'<div class="grow"><strong>'+esc(g.name(i))+'</strong><div class="muted">'+
          (type===3?'命 '+a[17]+'/'+a[18]+'　内 '+a[41]+'/'+a[42]:who===i?(type===2?'修炼中':'已装备'):missing.length?'<span class="warn">'+esc(missing[0].text)+'</span>':'可'+(type===1?'装备':'修炼'))+'</div></div><span class="gold">'+
          (who===i?(type===2?'停练':'卸下'):who>=0?'转给':type===3?'服用':type===2?'修炼':'装备')+'</span>','person-pick'+(person===i?' on':''),who!==i&&!!missing.length,missing.map(x=>x.text).join('，'));
      }).join('')+'</div>':(id===182?b('map','展开山河图','strong'):type===4?'<p class="muted">战斗时可选用暗器。</p>':
        canUse?b('present','使用'+esc(db.itemName[id]),'strong'):'<p class="muted">靠近可互动的人或物后使用。</p>');
      return title+info+targets;
    };
    const reload=()=>this.bag(filter,id,back,target,person,field);
    this.show(wrap(heading+'<nav class="row filters">'+filters+(field==null?'<span class="ownership-key">菱标：已由同行持有</span>':'')+'</nav><div class="inside bag"><div class="tiles scroll">'+(tiles||empty('行囊中没有这类物品'))+'</div><aside class="detail scroll">'+detail()+'</aside></div>','sheet bag-sheet'),async (k,el,e)=>{
      if(k==='back')return back();
      if(k==='map')return this.map(reload);
      if(k==='present'&&canUse){
        const code=g.event(t.id)[3],ops=db.events[code];
        if(!g.accepts(code,id)||ops[0]===4&&ops[1]!==id&&ops[3]===0&&[0,7].includes(ops[4])){
          this.notice('这件物品在此处用不上。');return;
        }
        this.hide();await this.story(code,t.id,id);return;
      }
      if(k.startsWith('tab/'))return this.bag(k.slice(4),null,back,target,person);
      if(k.startsWith('id/')){id=Number(k.slice(3));return reload()}
      if(!k.startsWith('use/'))return;
      const i=+k.slice(4);
      if(e?.pointerType==='touch'&&q[41]!==3&&person!==i){person=i;return reload()}
      person=i;
      if(q[41]===3){
        const result=medicate(g,id,i);
        this.notice(result.length?g.name(i)+' · '+result.join('，'):'未见疗效，物品已保留。');
      }else{
        if(who>=0&&who!==i){
          const ok=await this.ask('将'+db.itemName[id]+'从'+g.name(who)+'转给'+g.name(i)+'？','转给'+g.name(i),'取消','原持有人会立即卸下此物品。');
          if(!ok)return reload();
        }
        if(special(id)&&who!==i&&g.role(i)[14]!==2){
          const ok=await this.ask('确定修炼'+db.itemName[id]+'？','坚持修炼','取消','欲练此功，必先自宫。此举无法撤销。');
          if(!ok)return reload();
        }
        if(!assign(g,id,i))return this.notice('条件未满足');
        this.notice(g.name(i)+' · '+(who===i?(q[41]===1?'卸下':'停练'):q[41]===1?'装备':'修炼')+db.itemName[id]);
      }
      this.auto();if(field!==null)return back();reload();
    },{key:(k,e)=>{
      if(k.toLowerCase()==='b'){back();return true}
      if(!ids.length||e.target.closest('.detail,.filters'))return false;
      if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(k)){
        const cols=getComputedStyle(this.modal.querySelector('.tiles')).gridTemplateColumns.split(' ').length;
        const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[k];
        id=ids[clamp(ids.indexOf(id)+d,0,ids.length-1)];reload();return true;
      }
      if([' ','Enter'].includes(k)){
        if(!e.repeat)this.modal.querySelector('.detail button:not(:disabled)')?.focus();return true;
      }
    }});
    if(q&&[1,2].includes(q[41])){
      const preview=i=>{const box=this.modal.querySelector('.comparison');if(box)box.outerHTML=compareItem(g,id,i)};
      this.modal.querySelectorAll('.person-pick').forEach((el,j)=>{
        const i=g.s.party[j];el.addEventListener('pointerenter',()=>preview(i));el.addEventListener('focus',()=>preview(i));
      });
    }
    this.modal.querySelector('.tile.on')?.scrollIntoView({block:'nearest'});
  },

  journal(back=()=>this.hide(),index=0){
    const g=this.g,db=g.db,events=[...g.s.journal].reverse(),selected=events[index];
    const title=head('江湖行记');
    const line=(code,p,scene)=>{
      const a=db.events[code],n=a[p+1],raw=db.talk[n];
      return [isNarration(a[p+3],n)?'':talkName(g,scene,a[p+2],raw),spokenText(n,raw)];
    };
    const options=events.map(([code,scene,pcs],j)=>{
      const item=pcs.map(p=>line(code,p,scene)),who=item.find(l=>l[0]&&l[0]!==g.s.name)?.[0]||item[0]?.[0];
      return b('read/'+j,'<div><strong>'+esc(db.place[scene]||'江湖')+'</strong>　'+esc(who||'见闻')+'</div><small>'+esc(item[0]?.[1]||'')+'</small>','j-entry'+(j===index?' on':''));
    }).join('');
    const detail=selected?selected[2].map(p=>{
      const [who,text]=line(selected[0],p,selected[1]);return '<div><b>'+esc(who)+'</b><p>'+esc(text)+'</p></div>';
    }).join(''):empty('还没有记下见闻。');
    const scroll=this.modal.querySelector('.journal-list')?.scrollTop||0;
    this.show(wrap(title+'<div class="row spread trail"><span>'+esc(g.s.name)+' · '+clock(g.s.elapsed)+'</span><span>足迹 '+g.s.seen.length+'　天书 '+g.collectedBooks.length+' / 14</span></div>'+
      '<div class="inside diary"><div class="scroll journal-list">'+options+'</div><div class="scroll recall">'+detail+'</div></div>','sheet'),
      k=>k==='back'?back():this.journal(back,+k.slice(5)),{key:k=>{
        if(k.toLowerCase()==='j'){back();return true}
        if(k==='ArrowUp'||k==='ArrowDown'){this.journal(back,clamp(index+(k==='ArrowUp'?-1:1),0,Math.max(0,events.length-1)));return true}
      }});
    this.modal.querySelector('.journal-list').scrollTop=scroll;
    this.modal.querySelector('.j-entry.on')?.scrollIntoView({block:'nearest'});
  },
  map(back=()=>this.hide()){
    const g=this.g,db=g.db,s=g.s;
    const known=s.seen.filter(i=>g.doors(i).length);
    const here=g.sc<0?g.s:{x:s.wx,y:s.wy};
    let active=known.includes(s.last)?s.last:known[0];
    const coords=p=>g.count(182)?'（'+p.x+'，'+p.y+'）':'';
    const list=known.map(i=>b('go/'+i,esc(db.place[i]),'place-pick')).join('');
    const ht=head('山河图')+'<div class="inside atlas"><div class="cartogram"><canvas width="960" height="960" aria-label="山河图，赤印为当前位置"></canvas></div>'+
      '<aside><strong class="gold">所在 · '+esc(g.location)+'</strong><span class="muted">朱砂为所在处'+coords(here)+'</span><div class="line"></div><h3>到访过的地方</h3><div class="scroll places">'+list+'</div>'+
      '<div id="waypoint" class="muted"></div>'+b('walk','循路前往','strong',g.sc>=0||!known.length,g.sc<0?'':'离开场景后可前往')+'</aside></div>';
    const go=()=>{
      if(g.sc>=0||active==null)return;
      const path=g.route(g.doors(active).flatMap(p=>g.near(p.x,p.y)));
      if(!path)return this.notice('尚未找到通路。');
      this.hide();this.setPath(path);if(!path.length)this.notice('已在附近。');
    };
    this.show(wrap(ht,'sheet map-sheet'),k=>{
      if(k==='back')return back();
      if(k==='walk')return go();
      if(k.startsWith('go/')){active=+k.slice(3);draw()}
    },{key:k=>{if(k.toLowerCase()==='m'){back();return true}}});
    const c=this.modal.querySelector('canvas'),ctx=c.getContext('2d');
    if(!this.chart){
      const img=document.createElement('canvas');img.width=480;img.height=480;
      const context=img.getContext('2d'),px=context.createImageData(480,480);
      const water=[77,123,127],colors={grass:[204,189,141],water,snow:[227,224,191],sand:[219,179,119],moss:[145,153,104]};
      for(let k=0;k<480*480;k++){
        const mat=material(g.world[0][k]/2,true);
        const rgb=colors[mat]||colors.grass;
        const d=(g.world[2][k]?-35:g.world[1][k]?-12:0)+hash(k,k%18)*16-8;
        px.data.set([rgb[0]+d,rgb[1]+d,rgb[2]+d,255],k*4);
      }
      context.putImageData(px,0,0);this.chart=img;
    }
    const draw=()=>{
      ctx.drawImage(this.chart,0,0,960,960);ctx.lineWidth=3;
      const dot=(p,r,fill)=>{ctx.beginPath();ctx.arc(p.x*2,p.y*2,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#f8e8ba';ctx.stroke()};
      for(const i of known){
        const pt=g.doors(i)[0];dot(pt,7,'#14352f');
        this.modal.querySelector('[data-act="go/'+i+'"]').classList.toggle('on',i===active);
      }
      if(active!=null){
        const pt=g.doors(active)[0];dot(pt,13,'#e6af42');
        ctx.font='bold 30px KaiTi, serif';ctx.textAlign='center';ctx.fillStyle='#142929';ctx.lineWidth=5;
        const x=clamp(pt.x*2,76,884),y=pt.y*2<66?pt.y*2+50:pt.y*2-24;
        ctx.strokeText(db.place[active],x,y);ctx.fillText(db.place[active],x,y);
        this.modal.querySelector('#waypoint').textContent=g.sc>=0?'在大地图上可循路前往':db.place[active]+coords(pt);
      }
      dot(here,9,'#be2e15');
    };
    draw();c.onclick=e=>{
      const z=c.getBoundingClientRect(),x=(e.clientX-z.left)*480/z.width,y=(e.clientY-z.top)*480/z.height;
      const dist=i=>{const p=g.doors(i)[0];return Math.hypot(x-p.x,y-p.y)};
      const i=known.reduce((a,q)=>a==null||dist(q)<dist(a)?q:a,null);
      if(i!=null&&dist(i)<14){active=i;draw();this.modal.querySelector('.place-pick.on').scrollIntoView({block:'nearest'})}
    };
  }
};
