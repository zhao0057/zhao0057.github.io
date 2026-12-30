import {clamp} from './terrain.mjs';

// Classic presentation. No full-screen card, mode badge, counter, quest
// panel or exit objective. All copy is the same text used by the chapter.
const layout=String.raw`
<style>
:host{display:block;position:absolute;inset:0;isolation:isolate;overflow:hidden;container-type:size;z-index:1;
 --gold:#d6b976;--deep:#0b2722;--ink:#112f29;--paper:#f6ecd5;
 --kai:KaiTi,STKaiti,"Kaiti SC",FangSong,serif;--song:"Songti SC",SimSun,"Noto Serif CJK SC",serif;
 background:#142622;color:var(--paper);font:20px/1.45 var(--song);text-align:left;user-select:none;touch-action:none}
*{box-sizing:border-box}
main,canvas{position:absolute;inset:0;display:block;width:100%;height:100%;outline:none;overflow:hidden}
main{--space:clamp(16px,2.75cqh,38px)}
canvas:active{cursor:grabbing}
button{border:none;background:none;color:inherit;font:inherit;appearance:none;cursor:pointer;padding:0;transition:color .14s}
button:hover,button:focus-visible{color:#ffdd93}
button:focus-visible{outline:1px solid #e9c475;outline-offset:3px}
[hidden]{display:none!important}
h1,p{margin:0}
header,nav,.dialog,.tip,.guide,.pin,.load{position:absolute}
header{top:var(--space);left:var(--space);pointer-events:none;max-width:55%;
 padding:8px 34px 9px 18px;border-left:3px double var(--gold);color:#ffe9bb;
 background:linear-gradient(95deg,#0b2825f5 15%,#0b2825d4 75%,#0b282500)}
h1{font:bold clamp(23px,3.2cqh,36px)/1.2 var(--kai);letter-spacing:.1em;text-shadow:0 2px 4px #081610}
nav{top:var(--space);right:var(--space);display:flex;align-items:center;height:clamp(38px,5.6cqh,58px);
 border:1px solid #c6ab70;box-shadow:0 2px 9px #10191540,inset 0 0 0 2px #10261f;
 background:linear-gradient(118deg,#0a2c25ec,#132c26e8);border-radius:2px}
nav button{display:flex;align-items:center;gap:8px;padding:0 16px;height:100%;font:600 clamp(17px,2.25cqh,25px)/1 var(--kai);letter-spacing:.065em}
nav button+button:before{content:"";width:1px;height:53%;margin:0 8px 0 -15px;background:#90805c}
nav svg{height:1.12em;width:1.12em;stroke:#e3be71;stroke-width:1.55;fill:none;stroke-linecap:round;stroke-linejoin:round}
nav button[aria-pressed=true]{color:#ffdf91}
.guide,.tip,.pin{font:bold clamp(17px,2.38cqh,26px)/1.43 var(--kai);text-shadow:0 1px 3px #14281e;
 background:#102e28ee;border:1px solid #cfa866;padding:6px 14px;box-shadow:0 3px 11px #15261d40;letter-spacing:.04em}
.guide{top:calc(var(--space) + 5.8cqh);left:var(--space);pointer-events:none}
.tip{bottom:var(--space);left:50%;transform:translateX(-50%);pointer-events:none}
.pin{white-space:nowrap;left:0;top:0;z-index:1;padding:4px 13px;border-radius:2px;line-height:1.2}
.pin:after{content:'';position:absolute;bottom:-5px;left:50%;border:1px solid #d3ad6d;border-left:0;border-top:0;height:8px;width:8px;background:#15342d;transform:rotate(45deg) translateX(-3px)}
.dialog{left:50%;bottom:3.25cqh;transform:translateX(-50%);width:min(90cqw,1500px);
 border:1px solid #c6a66c;box-shadow:0 7px 28px #050f0d77,0 0 0 2px #0c201d,inset 0 0 0 3px #0c211e,inset 0 0 0 4px #877549;
 background:linear-gradient(102deg,#0b2d28fc 4%,#102e28f8 54%,#0c2521fb);
 cursor:pointer;text-shadow:0 1px 3px #061914;overflow:hidden;
 padding:clamp(15px,2.35cqh,34px) clamp(35px,3.2cqw,75px) clamp(18px,2.85cqh,36px)}
.dialog:before,.dialog:after{position:absolute;content:'';height:14px;width:14px;border:2px solid #dfbc75}
.dialog:before{left:7px;top:7px;border-bottom:0;border-right:0}
.dialog:after{right:7px;bottom:7px;border-top:0;border-left:0}
.dialog h2{font:bold clamp(22px,3.28cqh,37px)/1.27 var(--kai);color:#e5c47f;margin:0 0 .23em;letter-spacing:.095em}
.dialog .body{font:500 clamp(19px,2.86cqh,34px)/1.64 var(--song);letter-spacing:.048em;white-space:pre-line;max-height:27cqh;overflow:auto;scrollbar-width:thin}
.actions{position:absolute;right:1.3cqw;bottom:1.25cqh}
.actions button{color:#f0cb83;width:2em;height:2em;font-size:19px;display:grid;place-items:center}
.actions button:after{content:'';width:0;height:0;border:8px solid transparent;border-top:10px solid currentColor;margin-top:14px}
.load{inset:0;background:#10241f}
</style>
<main tabindex="-1" role="application" aria-label="走访">
<canvas aria-label="场景"></canvas>
<header><h1></h1></header>
<div class="guide" hidden></div>
<button class="pin" hidden data-press="site"></button>
<nav><button data-press="guide" title="指路（H）"><svg viewBox="0 0 24 24"><path d="m4 4 5-2 6 3 5-2v17l-5 2-6-3-5 2ZM9 2v17m6-14v17"/></svg>指路</button>
<button data-press="focus" hidden>归位</button>
<button data-press="leave" title="离开（Esc）"><svg viewBox="0 0 24 24"><path d="m9 4-6 6 6 6M3 10h11q7 0 7 7v2"/></svg>离开</button></nav>
<div class="tip" role="status" hidden></div>
<section class="dialog" aria-live="polite" hidden><h2></h2><p class="body"></p>
<div class="actions"><button data-press="close" aria-label="继续"></button></div></section>
<div class="stick" hidden><i></i></div><div class="load"></div>
</main>`;

const hide=(el,yes)=>{if(el.hidden!==!!yes)el.hidden=!!yes};
const write=(el,value)=>{if(el.textContent!==value)el.textContent=value};
export class FieldHUD {
    constructor(root,signal){
        this.host=document.createElement('div');
        this.host.className='long-exploration';
        this.dom=this.host.attachShadow({mode:'open'});
        this.dom.innerHTML=layout;
        root.appendChild(this.host);
        const one=s=>this.dom.querySelector(s);
        for(const k of ['main','canvas','h1','h2'])this[k]=one(k);
        for(const k of ['stick','pin','actions','dialog','body','load','tip','guide'])this[k]=one('.'+k);
        this.knob=one('.stick i');
        this.hit=new WeakMap();
        this.hint=one('[data-press="guide"]');
        this.reset=one('[data-press="focus"]');
        this.main.focus({preventScroll:true});
        this.main.addEventListener('click',e=>{
            const b=e.target.closest('button');
            if(b&&!b.hidden)this.command?.(b.dataset.press,this.hit.get(b));
            else if(e.target.closest('.dialog')&&this.g?.open)this.command?.('close');
        },{signal});
    }
    bind(g,view){
        this.g=g;this.scene=view;
        write(this.h1,g.spec.title);
        write(this.guide,g.spec.goal);
        this.panelGeneration=-1;
    }
    resize(){}
    ready(){hide(this.load,true)}
    sync(){
        const g=this.g,v=this.scene,read=g.open?.site;
        const guided=g.lightUntil>g.now&&!read;
        if(this.panelGeneration!==g.generation){
            this.panelGeneration=g.generation;
            hide(this.dialog,!read);
            if(read){
                write(this.h2,read.title);write(this.body,read.text);
                this.body.scrollTop=0;
            }
            this.main.focus({preventScroll:true});
        }
        hide(this.reset,!!read||Math.hypot(v.pan.x,v.pan.y)<8);
        hide(this.hint,!!read);
        if(this.hint.getAttribute('aria-pressed')!==String(guided))this.hint.setAttribute('aria-pressed',String(guided));
        hide(this.guide,!guided);
        const msg=g.notice?.until>g.now&&!read?g.notice.text:'';
        hide(this.tip,!msg);
        if(msg)write(this.tip,msg);
        const label=v.labels.reduce((a,b)=>!a||a.priority<b.priority?b:a,null);
        hide(this.pin,!label||!!read);
        if(!label||read)return;
        const q=label.q;
        if(q!==this.hit.get(this.pin)){
            write(this.pin,label.text);
            this.pin.setAttribute('aria-label',(q.person?'交谈　':'查看　')+label.text);
            this.hit.set(this.pin,q);
        }
        const p=label.p,a=v.screen(g.hero),W=v.size.x,H=v.size.y;
        const w=this.pin.offsetWidth,h=this.pin.offsetHeight;
        let x=clamp(p.x-w*.5,12,W-w-12);
        let y=clamp(p.y-h-20,12,H-h-12);
        if(y<80&&(x<330||x+w>W-258))y=84;
        if(x<a.x+v.tile*.25&&x+w>a.x-v.tile*.25&&y<a.y+4&&y+h>a.y-v.tile*1.13){
            y=clamp(a.y-v.tile*1.17-h,12,H-h-12);
        }
        this.pin.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
    }
    dispose(){this.host.remove()}
}
