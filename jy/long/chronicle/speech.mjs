// Same virtual frame and typography as Hud.Conversation and Hud.Decision.
// Reader owns the actual page cursor, input, native room and save position.
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const u=n=>'calc('+n+' * var(--pt))';
const box=(x,y,w,h)=>'left:'+u(x)+';top:'+u(y)+';width:'+u(w)+';height:'+u(h);

// As in DialogueText.Lines, keep closing punctuation and short quoted names
// with their text. An explicit newline is still a hard break.
function wrap(text,columns){
 const end=c=>'。，；：？！、．…）］】〉》＞」』”’'.includes(c);
 const open=c=>'（［【〈《＜「『“‘'.includes(c);
 const out=[];
 for(const row of String(text??'').split(/\r?\n/)){
   const chars=Array.from(row);
   for(let i=0;;){
     const n=chars.length-i;
     if(n<=columns){out.push(chars.slice(i).join(''));break}
     let stop=i+columns;
     while(stop>i&&(end(chars[stop])||open(chars[stop-1])))stop--;
     if(stop-i<Math.floor(columns/2))stop=i+columns;
     const start=chars.lastIndexOf('“',stop-1);
     if(start>=i+Math.floor(columns/2)&&chars.indexOf('”',start)>=stop)stop=start;
     // Prefer a natural pause over leaving one short word on the last line.
     const tail=i+n-stop;
     const floor=i+Math.max(tail<5?Math.floor(columns*.44):Math.floor(columns*2/3),n-columns);
     for(let j=stop;j>=floor;j--){
       if('。，；：？！、．'.includes(chars[j-1])&&!end(chars[j])){stop=j;break}
     }
     out.push(chars.slice(i,stop).join(''));
     i=stop;
   }
 }
 return out;
}

// The small repeating alpha texture from Ink.cs. Make it once per session,
// including the same subtractive generator used by seeded System.Random.
function paper(){
 if(typeof document==='undefined')return 'none';
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const pen=canvas.getContext('2d');
 if(!pen)return 'none';
 const tile=pen.createImageData(128,128),px=tile.data,seed=new Int32Array(56);
 const m=2147483647,sub=(a,b)=>a>=b?a-b:a-b+m;
 let a=seed[55]=161803398-129,b=1;
 for(let i=1;i<55;i++){
   seed[i*21%55]=b;
   [a,b]=[b,sub(a,b)];
 }
 for(let r=0;r<4;r++)for(let i=1;i<=55;i++)seed[i]=sub(seed[i],seed[1+(i+30)%55]);
 for(let i=0;i<128*128;i++){
   const j=1+i%55;
   const n=Math.floor((seed[j]=sub(seed[j],seed[1+(i+21)%55]))*9/m);
   px[i*4]=n<4?176:5;px[i*4+1]=n<4?175:13;px[i*4+2]=n<4?150:12;px[i*4+3]=n<4?n:n-4;
 }
 pen.putImageData(tile,0,0);
 return 'url("'+canvas.toDataURL()+'")';
}

// Gold rules are vector strokes so that thin lines and corner ornaments
// stay crisp at the browser's own device pixel ratio.
function rim(w,h,extra=''){
 const rect=(d,color,width)=>'<rect x="'+d+'" y="'+d+'" width="'+(w-d*2)+'" height="'+(h-d*2)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
 const shade=(d,y,col)=>`<path fill="${col}" d="M${-d} ${y}H0V${h}H${w}V${y}H${w+d}V${h+y+3}H${-d}Z"/>`;
 const corners=[0,1,2,3].map(i=>{
   const right=i%2,bottom=i>1;
   return `<g transform="translate(${right?w-10:10} ${bottom?h-10:10}) scale(${right?-1:1} ${bottom?-1:1})">
   <path d="M0 35V0H35" stroke="#f1c782b4" stroke-width="2"/><path d="M8 0V8H0" stroke="#f1c782" stroke-width="1.5"/></g>`;
 }).join('');
 return `<svg aria-hidden="true" class="jy-rim" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
 ${shade(3,5,'#000c0b51')}${shade(8,10,'#0008062a')}${rect(0,'#0c1611dc',3)}${rect(2,'#f1c782c5',2)}${rect(9,'#f1c7823a',1)}${corners}${extra}</svg>`;
}

export function speech({who,name,text,face,image,prior,top,right,memory}){
 const named=who!=='_'&&!!(name||who);
 const hasFace=named&&face!=null&&!!image;
 const w=hasFace?1504:1240,x=(1920-w)/2,tx=hasFace&&!right?348:72;
 const arrow=w-(hasFace&&right?331:49);
 const px=right?w-277:42;
 const reverse=right&&face!==107&&face!==114;
 const portrait=hasFace?`<span class="jy-portrait${reverse?' mirror':''}" style="${box(px,41,235,243)}">${image}</span>`:'';
 const header=named?`<span class="jy-name" style="left:${u(tx)}"><span class="name">${name||escape(who)}</span></span>`:'';
 const rows=wrap(text,21),n=rows.length;
 // Keep the original three- and four-line sizes. Retain room for a longer aside
 // without inventing another page or cutting off the final sentence.
 const pitch=n<=3?66:n===4?51:Math.min(48,Math.floor(205/(n-1)));
 const size=n<=3?46:Math.min(39,Math.floor(pitch*.82));
 const y=n<=4?(named?122:98)+Math.trunc((3-n)*pitch/4):(named?91:60);
 const body=rows.map(row=>'<span>'+escape(row)+'</span>').join('');
 const mark=`<path d="M${arrow-12} 271l12 9 12 -9" stroke="#f1c782" stroke-width="3"/>`;
 const rewind=prior?'<button type="button" data-act="prior" tabindex="-1" hidden>上句</button>':'';
 const trace=memory?`<span class="jy-memory" style="top:${u(top?13:645)}">${escape(memory)}</span>`:'';
 return `<div class="jy-speech"><div class="jy-stage">
 <button type="button" class="talkcard jy-panel${hasFace?'':' aside'}${who==='我'?' hero':''}" data-act="next" style="${box(x,top?60:692,w,325)}">
   ${rim(w,325,mark)}${portrait}${header}
   <span class="utter" style="${box(tx,y-pitch/2,1040,n*pitch)};font-size:${u(size)};line-height:${u(pitch)}">${body}</span>
 </button>${trace}${rewind}</div></div>`;
}

export function choices({title,options}){
 const rows=wrap(title,18),h=278+rows.length*73;
 const trim=`<path d="M510 46l7 7-7 7-7-7Z" fill="#df6041"/>
 <path d="M73 ${h-136}h874" stroke="#f1c7827d"/>
 <path d="M65 ${h-136}l3 3 3-3-3-3ZM949 ${h-136}l3 3 3-3-3-3Z" fill="#f1c782"/>`;
 const prompt=rows.map(s=>'<span>'+escape(s)+'</span>').join('');
 const keys=options.map((s,i)=>{
   const size=Math.min(35,Math.floor(386/Math.max(1,Array.from(s).length))-5);
   return `<button type="button" class="pick" data-act="pick-${i}" style="font-size:${u(size)}"><strong>${escape(s)}</strong></button>`;
 }).join('');
 return `<div class="jy-speech jy-veil"><div class="jy-stage">
 <section class="jy-panel jy-choice" aria-label="${escape(title)}" style="${box(450,Math.floor((1080-h)/2),1020,h)}">
 ${rim(1020,h,trim)}<div class="prompt">${prompt}</div><div class="answers">${keys}</div>
 </section></div></div>`;
}

// Keep layout local to the reader's shadow root. --pt is one logical pixel
// of the fitted 1920 x 1080 HUD, even when the game itself is letterboxed.
export const speechStyle=`
:host(:is([data-view=dialogue],[data-view=choice])){background:transparent}
:host(:is([data-view=dialogue],[data-view=choice])) .surface.talk{display:block;inset:0;max-width:none;padding:0}
:host(:is([data-view=dialogue],[data-view=choice])) .shade,
:host(:is([data-view=dialogue],[data-view=choice])) .bg:after{display:none}
.jy-speech{position:absolute;inset:0;container-type:size;isolation:isolate}
.jy-speech.jy-veil{background:#0513138e}
.jy-stage{--pt:min(.0520833333vw,.0925925926vh);
 --jy-serif:"Noto Serif SC SemiBold","Noto Serif SC","Noto Serif CJK SC","Source Han Serif SC","Songti SC","STSong",
 "KaiTi","Kaiti SC","STKaiti","BiauKai","DFKai-SB","SimSun","PMingLiU","Microsoft YaHei UI","Microsoft YaHei","PingFang SC",
 "Hiragino Sans GB","Noto Sans CJK SC","Noto Sans SC","Source Han Sans SC","Microsoft JhengHei","Heiti SC","SimHei",sans-serif;
 --gold:#f1c782;--paper:#f6efdc;--grain:${paper()};
 position:absolute;inset:0;width:${u(1920)};height:${u(1080)};margin:auto}
@supports(width:1cqw){.jy-stage{--pt:min(.0520833333cqw,.0925925926cqh)}}
.jy-speech .jy-stage .jy-panel:is(button,section){
 position:absolute;display:block;margin:0;padding:0;overflow:visible;
 min-height:0;min-width:0;border:none;border-radius:0;
 background:var(--grain) 0 0/${u(128)} ${u(128)} repeat,linear-gradient(#14292af7,#0e191af4);
 box-shadow:none;
 font:400 ${u(46)}/1 var(--jy-serif);text-align:left;letter-spacing:normal;color:var(--paper);
 font-kerning:none;font-variant-ligatures:none}
.jy-speech .jy-stage button.talkcard::before,.jy-speech .jy-stage button.talkcard::after{content:none}
.jy-stage button.talkcard:active{filter:none}
.jy-stage button.talkcard:focus-visible{outline-offset:${u(-3)}}
.jy-speech .jy-stage .jy-rim{display:block;position:absolute;inset:0;width:100%;height:100%;overflow:visible;
 stroke:none;stroke-width:1;stroke-linejoin:miter;stroke-linecap:butt;fill:none;pointer-events:none}
.jy-portrait{position:absolute}
.jy-stage .jy-memory{position:absolute;left:50%;transform:translateX(-50%);
 color:#f4d9a3;background:#132928ed;box-shadow:inset 0 0 0 ${u(1.5)} #c79858a8;
 padding:0 ${u(25)};font:500 ${u(26)}/${u(48)} var(--jy-serif);
 letter-spacing:${u(3)};white-space:nowrap;pointer-events:none}
.jy-speech .jy-stage button.talkcard .face{
 position:absolute;inset:0;display:block;width:100%;height:100%;aspect-ratio:auto;border:none;box-shadow:none;
 background:linear-gradient(#493d32,#c19b5a);border-radius:0;overflow:hidden}
.jy-portrait:after,.jy-speech .jy-stage .face:after{content:"";position:absolute;pointer-events:none;
 inset:${u(-8)};border:${u(2)} solid #f1c7829a;box-shadow:none}
.jy-speech .jy-stage .face:after{inset:0;border-color:#f1c782a8}
.jy-speech .jy-stage .face .pic{position:absolute;inset:0;background:transparent no-repeat center/100% 100%;animation:none}
.jy-portrait.mirror .pic{transform:scaleX(-1)}
.jy-stage .jy-name{position:absolute;top:${u(31)};height:${u(44)};width:${u(1012)};color:var(--gold);
 font-size:${u(31)};letter-spacing:${u(4)};display:flex;align-items:center;white-space:pre}
.jy-stage .jy-name:before{content:"";width:${u(12)};height:${u(12)};background:#df6041;
 clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);margin-left:${u(-1)};margin-right:${u(18)}}
.jy-stage .jy-name:after{content:"";flex:1;margin-left:${u(24)};margin-top:${u(3)};height:${u(1)};
 background:linear-gradient(90deg,#f1c78288,transparent)}
.jy-speech .jy-stage button .utter{position:absolute;display:block;text-align:left;letter-spacing:${u(3)};
 white-space:pre;padding:0;color:var(--paper);font-family:var(--jy-serif);text-shadow:none}
.jy-stage .utter>span,.jy-stage .prompt>span{display:block;height:1lh}
.jy-stage .jy-choice:before,.jy-stage .jy-choice:after{content:"";position:absolute;top:${u(52)};height:${u(1)};width:${u(252)}}
.jy-stage .jy-choice:before{left:${u(225)};background:linear-gradient(90deg,transparent,#f1c782a1)}
.jy-stage .jy-choice:after{right:${u(225)};background:linear-gradient(90deg,#f1c782a1,transparent)}
.jy-stage .jy-choice .prompt{position:absolute;top:${u(89.5)};left:${u(56)};width:${u(908)};
 font-size:${u(33)};line-height:${u(73)};text-align:center;letter-spacing:${u(4)};white-space:pre}
.jy-stage .prompt>span:last-child{font-size:${u(44)};color:var(--gold)}
.jy-choice .answers{position:absolute;bottom:${u(31)};left:${u(72)};width:${u(876)};
 display:flex;justify-content:center;gap:${u(36)}}
.jy-stage .answers button.pick{width:${u(420)};height:${u(87)};flex:0 1 auto;display:flex;align-items:center;justify-content:center;gap:0;
 padding:0;margin:0;min-height:0;text-align:center;white-space:nowrap;
 background:#203c3a;box-shadow:inset 0 0 0 ${u(2)} #f1c7827d;border:0;border-radius:0;letter-spacing:${u(5)};
 color:var(--paper);text-shadow:${u(1.5)} ${u(3)} #040e0d9d;transition:none}
.jy-stage .answers button.pick strong{font:inherit;color:inherit;padding-left:${u(5)}}
.jy-stage .answers button.pick:focus-visible{outline:none!important}
.jy-stage .answers button.pick:focus,.jy-stage .answers:not(:focus-within) button.pick:first-child{
 background:#843b2b;box-shadow:inset 0 0 0 ${u(2)} #f1c782bc}
@media(hover:hover){
 .jy-stage .answers button.pick:hover{color:#fff8e4;box-shadow:inset 0 0 0 ${u(2)} #f1c782}
 .jy-stage .answers button.pick:hover:not(:focus){background:#2b4a45} #f1c782bc}
}
`;
