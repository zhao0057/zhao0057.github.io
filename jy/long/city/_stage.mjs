// The city plays run on the same input clock as street visits, with no access to native saves.
const style=`
:host{--gold:#f0c481;--paper:#fff2ce;--jade:#142c28;--line:#cda76e6b;--verm:#a64328;
 --serif:"STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif;
 --ui:"Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif;
 position:absolute;inset:0;display:block;overflow:hidden;color:var(--paper);font:clamp(16px,1.17vw,23px)/1.62 var(--ui);
 isolation:isolate;user-select:none;-webkit-user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent;
 background:radial-gradient(ellipse 78% 74% at 25% 38%,#5f422a8f,#0c1c1bda),#191c16;
 -webkit-text-size-adjust:100%;text-align:left}
*{box-sizing:border-box}button{appearance:none;font:inherit;color:inherit;cursor:pointer;user-select:none;touch-action:manipulation;
 -webkit-appearance:none;display:inline-flex;align-items:center;justify-content:center;
 padding:.62em 1em;min-height:44px;gap:.38em;border-radius:3px;line-height:1.3;
 border:1px solid var(--line);background:linear-gradient(#29483f,#102625);box-shadow:0 3px 9px #100e092f}
button:disabled{opacity:.5;cursor:default}
button:focus-visible{outline:3px solid #fff2a7;outline-offset:-3px}
button:active:not(:disabled){filter:brightness(1.26)}
@media(hover:hover){button:hover:not(:disabled){border-color:#ffd396;filter:brightness(1.09)}}
[hidden]{display:none!important}
.pane{position:absolute;inset:max(16px,min(3.6vh,2vw),env(safe-area-inset-top)) max(2.7vw,env(safe-area-inset-right)) max(18px,3vh,env(safe-area-inset-bottom)) max(2.7vw,env(safe-area-inset-left));display:grid;
 grid-template-rows:auto 1fr;gap:2.1vh;max-width:1960px;margin:auto}
header{display:flex;align-items:center;gap:clamp(9px,1.35vw,24px);min-width:0}
header button{border-color:#b6936277;min-width:43px;white-space:nowrap}
header button i{font:1.2em var(--ui);font-style:normal}
h1,h2,p,small{margin:0}
h1,h2,strong,.tag{font-family:var(--serif)}
h1{line-height:1.3;color:#f5d092;font-size:clamp(22px,2vw,41px);letter-spacing:.04em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
small{display:block;font-size:.86em;line-height:1.5;color:#d4c4a6}
header>div{flex:1;min-width:0}
main{min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(306px,29%);gap:min(2vw,29px);overflow:hidden}
.art{position:relative;overflow:hidden;min-height:0;width:100%;display:grid;place-items:center;isolation:isolate;
 background:radial-gradient(ellipse 75% 70% at 50% 30%,#925733,#3c251c),#281a11;
 border:1px solid #a9784f;box-shadow:inset 0 0 0 4px #271b17,inset 0 0 0 5px #d2aa6852;border-radius:3px}
.art .scene{position:relative;display:grid;align-content:center;justify-items:center;width:100%;height:100%;min-width:0;min-height:0}
.art svg{display:block;max-width:100%;max-height:100%}
.story{min-height:0;display:flex;flex-direction:column;gap:min(1.5vw,2.4vh);padding:min(3.5vh,2vw);
 background:radial-gradient(ellipse 100% 55% at 20% 0,#24453c,#102a27),#102723;
 border:1px solid #d5a970;box-shadow:inset 0 0 0 4px #102623,inset 0 0 0 5px #b396614c;border-radius:3px}
.text{flex:1;min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b6905387 #1127240f}
.text *{touch-action:pan-y}
.tag{display:flex;align-items:center;gap:.62em;letter-spacing:.065em;line-height:1.4;color:#edc480;font-weight:600}
.tag:before{content:"";display:block;background:#da693e;width:.58em;height:.58em;transform:rotate(45deg);margin-left:2px}
.tag:after{content:"";height:1px;background:linear-gradient(90deg,#c29e648a,#c29e641a);flex:1}
h2{color:var(--paper);font-size:clamp(26px,2.3vw,43px);margin:.55em 0;line-height:1.4;letter-spacing:.035em}
.story p{color:#f1dfc2;line-height:1.84;margin-bottom:.6em}
.story p.lead{font:clamp(20px,1.6vw,31px)/1.65 var(--serif);color:#faebc8}
.story p.tip{font-size:.92em;color:#ced6bb}
.story p.tip b,em{color:#f9cf80;font-style:normal}
.story .status{color:#ffdc92;font-size:.97em;line-height:1.55}
.status:empty{display:none}
footer{display:flex;flex-wrap:wrap;gap:.5em;padding-top:.95em;border-top:1px solid var(--line)}
footer button{flex:1 1 auto;min-height:48px}
button.primary{background:linear-gradient(145deg,#b75131,#8b321e);color:#fff6db;
 border-color:#eab874;box-shadow:inset 0 0 0 2px #8c3926,0 3px 8px #110d0c3d;font-weight:600}
.help{position:absolute;inset:0;display:grid;align-items:center;justify-items:center;background:#061312b5;z-index:8;padding:18px;touch-action:pan-y}
.help .story{width:min(98%,620px);max-height:94%;padding:clamp(18px,3.8vw,40px)}
@media(max-width:1040px){.story{padding:20px;gap:12px}main{gap:14px}.story p{line-height:1.63}}
@media(max-width:745px) and (min-height:481px), (max-aspect-ratio:4/5){
 .pane{inset:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(9px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));gap:9px}
 header{gap:8px}header button{padding:.5em .7em}header button i+span{display:none}
 header small{font-size:12px}h1{font-size:21px}
 main{display:grid;grid-template-columns:1fr;grid-template-rows:minmax(0,1.23fr) minmax(226px,1fr);gap:8px}
 .story{padding:15px 16px;gap:6px;text-wrap:pretty}
 .story .tag{font-size:14px}.text h2{font-size:22px;margin:.3em 0;line-height:1.24}
 .story .text p,.story .text p.lead{font:16px/1.58 var(--ui);margin:.35em 0}
 .story .text p.tip,.story .status{font-size:14px}
 footer{gap:6px;padding-top:7px}footer button{min-height:44px;font-size:15px;padding:8px 10px}
}
@media(max-height:690px) and (min-height:481px) and (max-width:745px){
 .pane{gap:6px}.story{padding:12px;gap:4px}.story .text p,.story .text p.lead{font-size:15px;line-height:1.49}
 .story .text h2{font-size:20px}.story .text .tag{display:none}.story footer{border:0;padding-top:3px}
}
@media(max-height:480px){
 :host{font-size:14px}.pane{inset:7px max(7px,env(safe-area-inset-right)) max(7px,env(safe-area-inset-bottom)) max(7px,env(safe-area-inset-left));gap:6px}
 header{gap:8px}header small{display:none}header button{min-height:36px;padding:.32em .7em}header h1{font-size:20px}
 main{grid-template-columns:minmax(0,1fr) minmax(201px,37%);gap:6px;grid-template-rows:1fr}
 .story{padding:12px;gap:4px}.text h2{font-size:20px;margin:0 0 6px}.text .tag{display:none}
 .story .text p,.story .text p.lead,.story .text p.tip,.story .status{font:14px/1.5 var(--ui);margin-bottom:.32em}
 footer{gap:5px;padding:3px 0 0;border:0}footer button{min-height:38px;padding:5px 8px}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
export const btn=(key,title,primary=false,disabled=false)=>`<button type="button" data-op="${key}"${primary?' class="primary"':''}${disabled?' disabled':''}>${title}</button>`;
export const done=(label='回到街上')=>btn('done',label,true);
export const pick=(v,n=1)=>Array.from({length:n},(_,i)=>v[i%v.length]);
export function shuffled(values){
 const out=values.slice();
 for(let n=out.length;n>1;n--){
   const j=Math.floor(Math.random()*n);
   [out[n-1],out[j]]=[out[j],out[n-1]];
 }
 return out;
}

export function tour(root,ctx,d,extra,help,create){
 if(ctx.signal?.aborted)return Promise.resolve({status:'back'});
 return new Promise((resolve,reject)=>{
    const el=document.createElement('section');
    const sh=el.attachShadow({mode:'open'}),events=new AbortController();
    const signal=events.signal,listen=(a,k,f,capture=false)=>a.addEventListener(k,f,{capture,signal});
    let run=0,current=null,restore=null,destroyed=false,refresh=0;
    const exit=(status='back',error)=>{
       if(destroyed)return;
       destroyed=true;events.abort();cancelAnimationFrame(refresh);
       el.remove();
       if(error)reject(error);else resolve({status});
    };
    try{
       el.className='street-play';el.dataset.activity=d.key;el.tabIndex=-1;
       el.setAttribute('aria-label',d.label);root.replaceChildren(el);el.focus({preventScroll:true});
       sh.innerHTML=`<style>${style}${extra}</style><div class="pane">
        <header><button type="button" data-op="back" aria-label="返回街上"><i aria-hidden="true">←</i><span>返回</span></button>
        <div><h1>${ctx.returning?d.returnTitle:d.label}</h1><small>${d.title} · ${ctx.completed?'重游':d.district}</small></div>
        ${btn('help','玩法')}</header>
        <main><section class="art"></section><section class="story">
          <div class="text" tabindex="0"></div><div class="status" role="status"></div><footer></footer>
        </section></main></div>
        <div class="help" role="dialog" aria-label="玩法" hidden><section class="story"><div class="text">
          <div class="tag">${ctx.returning?d.returnSource:d.source}</div><h2>${ctx.returning?d.returnTitle:d.label}</h2>${help}
          <p class="tip">可用方向键选取，回车确认，Esc 返回。${ctx.completed?'已记入行囊，重游不重复结算。':'完成后记入行囊。'}</p>
        </div><footer>${btn('reset','重来')}${btn('resume','继续',true)}</footer></section></div>`;
       const q=s=>sh.querySelector(s);
       const pane=q('.pane'),art=q('.art'),story=q('main .text'),status=q('.status'),footer=q('main footer'),modal=q('.help');
       const enabled=()=>Array.from((modal.hidden?pane:modal).querySelectorAll('button:not(:disabled)')).filter(a=>a.offsetWidth>0&&!a.closest('[hidden]'));
       const cue=n=>{try{ctx.cue?.(2,n)}catch{}};
       const focus=a=>a?.focus({preventScroll:true});
       const message=(s,ok=true)=>{status.textContent=s;status.style.color=ok?'':'#ffb49b';cue(ok?3:1)};
       const render=(body,step,title,copy,actions,note='',selection='')=>{
          const was=sh.activeElement?.matches(':focus-visible');
          const last=was&&sh.activeElement?.dataset?.op;
          if(body!=null)art.innerHTML=body;
          story.innerHTML=`<div class="tag">${step}</div><h2>${title}</h2>${copy}`;story.scrollTop=0;
          footer.innerHTML=actions;status.textContent=note;status.style.color='';
          el.toggleAttribute('data-completed',!!footer.querySelector('[data-op=done]'));
          if(was)focus(enabled().find(x=>x.dataset.op===(selection||last))||footer.querySelector('.primary')||art.querySelector('button:not(:disabled)'));
       };
       const show=open=>{
          if(open)restore=sh.activeElement;
          modal.hidden=!open;pane.inert=open;
          focus(open?q('[data-op=resume]'):restore?.isConnected?restore:el);
       };
       const start=()=>{run++;current=create({art,render,message,cue,sh,ctx,signal,el,d});current.draw()};
       const act=(op,e)=>{
          if(destroyed||!op)return;
          try{
             if(!modal.hidden){
                if(['resume','back'].includes(op))show(false);
                if(op==='reset'){show(false);start()}
                return;
             }
             if(op==='back'){exit();return}
             if(op==='help'){show(true);return}
             if(op==='done'){
                if(el.hasAttribute('data-completed')){cue(3);exit('won')}
                return;
             }
             if(op==='reset'){start();return}
             current.handle(op,e);
          }catch(error){exit('back',error)}
       };
       listen(ctx.signal||signal,'abort',()=>exit());
       listen(sh,'contextmenu',e=>{e.preventDefault();act('back',e)});
       listen(sh,'click',e=>{
          const b=e.target.closest?.('button[data-op]');
          if(!b||b.disabled)return;
          e.stopPropagation();act(b.dataset.op,e);
       });
       listen(window,'keydown',e=>{
          if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
          const k=e.key;
          if(!['Tab','Escape','Backspace','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(k))return;
          e.preventDefault();e.stopImmediatePropagation();
          if(!k.startsWith('Arrow')&&e.repeat)return;
          if(k==='Escape'||k==='Backspace')return act('back',e);
          const all=enabled(),cur=sh.activeElement,index=all.indexOf(cur);
          if(!all.length)return;
          if(k===' '&&modal.hidden&&!cur?.closest('header,footer')&&current.space?.())return;
          if(k==='Enter'||k===' '){
             const b=index!==-1?cur:all.find(n=>n.matches('.primary'))||all.find(n=>n.closest('.art'));
             if(b)b.click();return;
          }
          const dir=k==='Tab'?(e.shiftKey?-1:1):k==='ArrowDown'||k==='ArrowRight'?1:-1;
          if(k.startsWith('Arrow')&&modal.hidden&&current.arrow?.(k,cur))return;
          const vertical=k==='ArrowDown'||k==='ArrowUp';
          if(index>=0&&k!=='Tab'){
             const centre=q=>{const r=q.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
             const [x,y]=centre(cur);
             const score=q=>{const [u,v]=centre(q),[a,b]=vertical?[v-y,u-x]:[u-x,v-y];return a*dir>4?Math.abs(a)+2.7*Math.abs(b):Infinity};
             const next=all.filter(q=>Number.isFinite(score(q))).sort((a,b)=>score(a)-score(b))[0];
             if(next){focus(next);return}
          }
          const first=all.find(b=>b.closest('.art'))||all.find(b=>b.matches('.primary'))||all[0];
          focus(index===-1?first:all[(index+dir+all.length)%all.length]);
       },true);
       start();
    }catch(error){exit('back',error)}
 });
}

