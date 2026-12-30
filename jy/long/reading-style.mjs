// Isolated typography and controls for the expanded chronicle, incl. iOS safe areas.
export const css=`
:host{--dark:#0d2422;--jun:#142f2c;--ink:#eee4c7;--gold:#f4ce8b;--light:#fff8e8;--muted:#c8c5b0;--verm:#dd7446;--line:#e9bd7647;
 --brush:"STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif;
 --type:"Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif;
 --edge:max(14px,min(3vw,4vh));position:absolute;inset:0;display:block;isolation:isolate;
 background:#0b2120;color:var(--ink);font:clamp(15px,1.03vw,21px)/1.55 var(--type);overflow:hidden;
 -webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;
 user-select:none;-webkit-user-select:none;text-align:left;touch-action:none}
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
h1,h2,h3,p,small,figure{margin:0}
h1,h2,h3,strong{font-family:var(--brush);line-height:1.2}
h1{font-size:clamp(24px,2.45vw,46px);letter-spacing:.08em;color:var(--gold)}
h2{font-size:clamp(21px,1.85vw,36px);color:var(--light);font-weight:bold}
button{font:inherit;color:inherit;cursor:pointer;letter-spacing:inherit;appearance:none;-webkit-appearance:none;
 display:flex;align-items:center;justify-content:center;gap:.43em;border:0;background:none;padding:0;margin:0;touch-action:manipulation;position:relative}
button:disabled{cursor:default;opacity:.68}
button:focus-visible{outline:2px solid #ffe2a5!important;outline-offset:-3px}
button:not(:disabled):active{filter:brightness(1.23)}
svg,.icon{width:1.23em;height:1.23em;stroke:currentColor;stroke-width:1.65;stroke-linejoin:round;stroke-linecap:round;fill:none;flex:none}
small{display:block;font-size:.88em;line-height:1.55;color:var(--muted)}
b{font-weight:600}
i,em{font-style:normal}
.bg,.bg canvas,.shade,.paper{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.bg{z-index:-2;overflow:hidden}
.bg canvas{object-fit:cover}
.bg:after{content:"";position:absolute;inset:0;background:
 radial-gradient(ellipse at 55% 30%,#08090900 10%,#0c25216e 80%),
 linear-gradient(0deg,#05161691,#07151303 66%,#061e1e8a)}
.shade{z-index:-1;background:linear-gradient(105deg,#0b2220dc 15%,#0b222094 76%,#112927bb)}
.shade.quiet{background:linear-gradient(#0612123a,#0617171c 28%,#091817a3)}
.bg .walk{position:absolute;bottom:39%;height:min(34vh,28vw);width:auto;max-width:37%;object-fit:contain;left:50%;transform:translateX(-55%);filter:drop-shadow(2px 4px 2px #371e12aa)}
.bg:not([data-reading]) :is(.walk,.foot){display:none}.bg .foot{position:absolute;bottom:37%;left:50%;width:min(27vh,22vw);height:min(4vh,3vw);transform:translateX(-50%);background:radial-gradient(ellipse,#2e1911ad,transparent 71%)}
.surface{position:absolute;inset:max(var(--edge),env(safe-area-inset-top)) max(var(--edge),env(safe-area-inset-right)) max(var(--edge),env(safe-area-inset-bottom)) max(var(--edge),env(safe-area-inset-left));
 margin:auto;max-width:1720px;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(9px,1.8vh,24px);outline:none}
.bar,.bottom,.lead,.row,.actions,.breadcrumbs{display:flex;align-items:center;gap:clamp(9px,1.2vw,22px)}
.bar,.bottom,.row{justify-content:space-between}
.bar{min-width:0}
.bar .lead{gap:13px;min-width:0}.bar .lead div{min-width:0}
.bar h1{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bar small{color:#e1d4b7}
.bar .actions,.bottom .actions,.row .actions{flex-shrink:0;gap:8px}
.back,.btn{display:inline-flex;flex:none;min-height:44px;border:1px solid #d2af728c;line-height:1.3;
 font-size:1em;border-radius:3px;color:#ffe5b3;background:linear-gradient(#213f39e6,#102d2bee);
 padding:.65em 1.1em;box-shadow:0 2px 0 #020c0e42;text-shadow:0 1px 2px #19191455;white-space:nowrap}
.back{padding:.58em .91em}
.btn.strong{color:#fff5d6;background:linear-gradient(135deg,#b45633,#8c3a1c);border-color:#f1b468;box-shadow:inset 0 0 0 2px #873724,0 2px 8px #0617187a}
.btn.minor{border-color:var(--line);color:#f2e2bf}.btn.clean{border-color:transparent;background:none;box-shadow:none}
.btn.compact{padding-inline:.87em}
@media(hover:hover){.back:hover,.btn:not(:disabled):hover{color:white;background:#345840;border-color:#ecce92}.btn.strong:hover{background:#ae5124}.btn.clean:hover{background:#ffffff0d;border-color:var(--line)}}
.scroll{min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;
 scrollbar-color:#b4905e85 #09201c30;scrollbar-width:thin;outline:none;scroll-padding:10px}
.scroll,.scroll *{touch-action:pan-y}
.scroll::-webkit-scrollbar{width:6px;height:6px}.scroll::-webkit-scrollbar-thumb{background-color:#b4905e85;border-radius:4px}
.panel{position:relative;border:1px solid #debd80b5;background:
 radial-gradient(ellipse at 0 0,#2c4d4180,transparent 75%),linear-gradient(130deg,#132d2bfc,#0b201ffd);
 border-radius:3px;box-shadow:inset 0 0 0 3px #102625,inset 0 0 0 4px #ebbe713d,0 12px 36px #01161640}
.stamp{font:bold .94em/1 var(--brush);color:#ffdec3;background:#9a3a23;letter-spacing:.08em;border:1px solid #d88559;border-radius:2px;
 box-shadow:inset 0 0 0 2px #a53c23,inset 0 0 0 3px #ffcc9855;display:inline-block;text-align:center;padding:.4em .45em;white-space:nowrap;flex-shrink:0}
.ink{color:var(--gold)}.weak{color:var(--muted)}
.split{display:grid;min-height:0;grid-template-columns:minmax(248px,30%) minmax(0,1fr);gap:min(1.5vw,24px)}
.inset{padding:clamp(12px,1.55vw,28px)}
.cover{background-image:linear-gradient(170deg,#15332f80 7%,#0b2522e0 53%,#0e2422 95%);display:flex;flex-direction:column;gap:1em;justify-content:flex-start}
.cover .sky{position:relative;margin:0 0 auto;min-height:12vh;display:flex;align-items:flex-start;gap:12px;color:#ebd09a}
.cover .sky:after{content:"";position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,#e2bc74ae,transparent)}
.cover .sky strong{font-size:clamp(30px,3.1vw,64px);line-height:1.35;letter-spacing:.08em;text-shadow:0 2px 8px #061512}
.seal{background:linear-gradient(#be4b2d,#8f311e);writing-mode:vertical-rl;font:bold .98em/1 var(--brush);color:#ffe2b4;letter-spacing:.16em;padding:.45em .3em .35em;box-shadow:inset 0 0 0 1.8px #8b3d28,inset 0 0 0 2.8px #f7ce9177}
.cover .subtitle{color:var(--light);font:clamp(18px,1.62vw,32px)/1.6 var(--brush);text-wrap:pretty}
.cover .whisper{font-size:.94em;color:var(--muted);line-height:1.8}
.cover .where{display:grid;gap:6px}
.cover .row{justify-content:flex-start;gap:8px}
.cover .where b{font:600 1.13em var(--brush);color:#f7d398}
.cover .actions{display:flex;flex-wrap:wrap;gap:8px}
.cover .actions>button{flex:1}
.booklist{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(12px,2.3vw,38px);align-content:start}
.book{border-bottom:1px solid var(--line);padding:clamp(12px,1.85vh,22px) .5em;display:grid;grid-template-columns:auto 1fr auto;gap:.94em;text-align:left;min-height:clamp(76px,11vh,135px)}
.book:last-child,.book:nth-last-child(2){border-bottom-color:transparent}
.book .spine{display:grid;align-content:center;justify-content:center;border:1px solid #cab68048;
 min-width:2.22em;min-height:3em;color:#d4cca8;font:1.01em var(--brush);background:#04161173;
 box-shadow:inset 3px 0 #cab6802b,inset 5px 0 #0e211fc9,inset 6px 0 #cab68030;letter-spacing:.03em}
.book .spine.hot{color:#ffe4a7;background:#8b3a27;border-color:#efac6c96;box-shadow:inset 3px 0 #370d0f52,inset 5px 0 #e0ac6333}
.book .label{display:grid;gap:.25em;min-width:0}
.label strong{color:#fff2cd;font-size:clamp(18px,1.5vw,31px);text-wrap:balance}
.book small{color:#d0cdba}.book .locked{color:#bcc4b0}
.book .num{font:600 1em var(--type);color:#f4cf8e}
.book .num.off{font-size:.84em;color:#b2bcac}
@media(hover:hover){.book:hover,.entry:hover{background:#f2d79211}}
.book.current{background:linear-gradient(90deg,#f3c7761a,transparent)}
.bottom{gap:12px;color:#ddccb2}.bottom small{color:#e6d8bb}
.bottom em{color:#ffda95}.bottom .progress{display:flex;align-items:center;gap:12px}
.bars{height:4px;display:flex;flex:1;background:#ffffff24;min-width:60px;max-width:126px}
.bars i{height:100%;background:var(--gold)}
.chapters{display:flex;flex-direction:column;gap:0}
.entry{border-top:1px solid var(--line);padding:clamp(12px,2vh,26px) .5em;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:.98em}
.entry:first-child{border-top:0}
.entry.current{background:linear-gradient(90deg,#dcb0691a,transparent)}
.entry .mark{display:grid;align-content:center;justify-items:center;gap:2px;width:2.6em;font-family:var(--brush);font-weight:bold;color:#cbbb94}
.mark .diamond{display:block;border:1px solid #e9bd766d;width:.73em;height:.73em;transform:rotate(45deg);margin:4px;background:#102522}
.current .mark .diamond{background:#e88e55;border-color:#ffe4a5}
.done .mark .diamond{background:#92c19b;border-color:#bff1c7}
.entry .label{display:grid;gap:4px;min-width:0}
.entry .label small{color:#cdd0bd}
.entry .actions{gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:25vw}
.entry .actions button{min-width:5.2em}
.entry.unavailable strong{color:#c8cebb}
.entry .label b{font-size:.93em;color:var(--gold);font-weight:normal}
.main-label{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px .8em}
.section-heading{padding:.7em .35em;display:flex;align-items:center;gap:.85em;font:600 1.08em var(--brush);color:var(--gold)}
.section-heading:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,var(--line),transparent)}
.guide{display:flex;align-items:center;gap:8px}
.guide span{display:flex;gap:7px;align-items:center}
.help{display:grid;gap:.6em;line-height:1.8}
.help h3{color:var(--gold);font-size:1.25em;margin-top:.5em}
.help dl{margin:0;display:grid;gap:.44em;grid-template-columns:minmax(4.25em,auto) 1fr}.help dd{margin:0}.help dt{color:var(--gold)}
.book-frame{width:min(100%,980px);margin:auto;display:grid;grid-template-rows:auto minmax(0,1fr) auto;max-height:100%;
 gap:clamp(12px,2vh,30px);padding:clamp(18px,min(3.5vw,4.2vh),52px);align-self:center;justify-self:center;grid-area:2/1;min-height:0}
.book-frame .kicker,.note .kicker{font:600 1.05em/1.3 var(--brush);letter-spacing:.18em;color:var(--gold);display:flex;align-items:center;gap:10px}
.kicker:before{content:"";width:.55em;height:.55em;background:#d1683b;transform:rotate(45deg)}
.kicker:after{content:"";height:1px;flex:1;background:linear-gradient(90deg,#dab66e6e,transparent)}
.book-frame h2{font-size:clamp(22px,min(2.65vw,4.4vh),44px);margin-top:.5em;line-height:1.45;text-wrap:pretty}
.book-frame .actions{flex-wrap:wrap;justify-content:flex-end;gap:9px}
.book-frame p{font-size:1.02em;color:#e0d8c2}
.pick{display:flex;align-items:center;gap:14px;padding:1.03em 1.3em;border:1px solid #e6c68473;
 width:100%;color:#efdcba;background:linear-gradient(100deg,#28473f,#142e2d);text-align:left;justify-content:flex-start;min-height:70px}
.pick+.pick{margin-top:.78em}
.pick .number{font:1.55em var(--brush);color:#dabe87;border:1px solid #ddbb7857;display:grid;place-items:center;width:1.64em;height:1.64em;border-radius:50%;flex:none}
.pick .pick-text{display:grid;gap:3px;flex:1}
.pick strong{font-size:clamp(20px,1.66vw,31px);color:#ffe2a2}
.pick small{color:#ded4bc}
.pick .tag{font-size:.84em;color:#e5cf9f}
@media(hover:hover){.pick:hover{border-color:#f7d08b;background:linear-gradient(100deg,#72452f,#40251b)}}
.pick:focus-visible .number{background:#883721;border-color:var(--gold)}
.notes details{margin-top:1em;color:#e0cfaf}
.notes summary{display:flex;align-items:center;cursor:pointer;min-height:42px}.notes summary:before{content:"＋";margin-right:7px}
.notes details[open] summary:before{content:"－"}.notes p{font-size:.96em;line-height:1.7;margin-top:.45em;color:#dedbcb}
.notes p em{color:var(--gold)}
.talk .bar{align-items:flex-start}
.talk .lead{padding:.56em 1.28em .6em .94em;display:flex;align-items:center;color:#efd7a1;
 background:linear-gradient(102deg,#0c211ef2,#0d2420bf 86%,#0d242000);border-left:3px solid #d76b3f;max-width:calc(100% - 100px);gap:.72em}
.talk .lead strong{font-size:clamp(17px,1.45vw,31px)}
.talk .lead small{font-size:.9em;line-height:1.5;color:#f0e2bd}
.talk .bottom{grid-area:3/1;display:block;position:relative;width:min(97%,1490px);margin:auto}
.talkcard{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(16px,2.2vw,44px);
 align-items:center;min-height:clamp(151px,23vh,360px);text-align:left;cursor:pointer;
 padding:clamp(14px,1.65vw,34px) clamp(20px,2.2vw,50px);
 background:radial-gradient(ellipse at 0 0,#2e5046ab,transparent 68%),linear-gradient(110deg,#0c2422fc,#0b201fee);
 border:2px solid #e9c282;box-shadow:inset 0 0 0 4px #0c2523,inset 0 0 0 5px #c9a96680,0 7px 30px #0a171667}
.talkcard.aside{grid-template-columns:minmax(0,1fr)}
.talkcard .face{width:clamp(108px,min(13vw,21vh),250px);aspect-ratio:1;border:1px solid #ebca8d;box-shadow:0 0 0 4px #152820,0 0 0 5px #e2bf7677;
 position:relative;overflow:hidden;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 95%,#cda964,#71502c 72%,#3a2a19)}
.face .pic{position:absolute;inset:0;background-position:center bottom;background-size:contain;background-repeat:no-repeat}
.face:after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 2px #38271c;z-index:2}.face .seal{font-size:clamp(20px,min(3.5vw,5vh),50px);box-shadow:inset 0 0 0 3px #7e3024,inset 0 0 0 4px #d59a6f;transform:rotate(-4deg)}
.talkcard .copy{display:grid;gap:clamp(8px,1.2vh,18px);align-self:stretch;align-content:center;min-width:0;padding-block:.2em}
.talkcard .copy .kicker{font:600 clamp(18px,min(1.77vw,3.8vh),36px)/1.25 var(--brush);color:var(--gold);
 display:flex;align-items:center;gap:.5em;min-width:0}
.copy .name{max-width:68%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.talkcard .copy .utter{font:clamp(23px,min(2.13vw,4.2vh),46px)/1.55 var(--brush);color:#fff7e5;text-shadow:0 1px 3px #0818188e;
 padding-right:1em;line-break:strict;overflow-wrap:anywhere;word-break:normal}
.talkcard.aside .utter{color:#f3e4c5}
.dots{display:inline-flex;gap:5px;flex-shrink:0;justify-content:flex-end;margin-left:auto}
.dots i{width:6px;height:6px;background:#dcc08a30;border-radius:50%}
.dots i.read{background:#dab677b8}.dots i.now{background:#ffcb73;border-radius:0;transform:rotate(45deg)}
.turn{position:absolute;right:1.12em;bottom:1em;color:#f6c688;display:flex;align-items:center;gap:7px;font-size:.9em;white-space:nowrap}
.turn svg{width:1.45em;height:1.45em}
.retro{display:grid;align-content:start;gap:1.15em;padding-right:8px}
.retro .quote{display:grid;grid-template-columns:5em auto;align-items:baseline;gap:8px;line-height:1.7}
.retro .quote b{font:600 1.1em var(--brush);color:#f4cb87}
.retro .quote.narr span{color:#c4c6ae}.retro .quote.narr b{color:#b4b49e;font-weight:400}
.retro .wide{line-height:1.8;color:#d6cfb7;border-left:2px solid #8db89f;padding-left:12px}.retro .wide b{color:#bddfc4}
.chip{font-size:.9em;color:#bce2be;border-bottom:1px solid #8ab79866;padding-bottom:.35em}
@media(max-width:1000px){
 .back,.btn{padding-inline:.8em}.entry .actions{max-width:26vw}.book{gap:.73em}
 .booklist{column-gap:16px}.entry{gap:.7em}.split{grid-template-columns:minmax(220px,29%) minmax(0,1fr)}
 .book .spine{min-width:1.9em}.bar .lead{gap:10px}
 .cover .sky strong{font-size:clamp(26px,3.2vw,42px)}
}
@media(max-width:810px),(max-height:540px){:host{--edge:max(8px,min(2.1vw,2vh));font-size:14px}
 .surface{gap:8px}.bar .lead{gap:7px}.bar .actions{gap:5px}
 .booklist{grid-template-columns:1fr}.book{min-height:72px}.book:nth-last-child(2){border-bottom-color:var(--line)}
 .book .spine{min-width:2.12em}.book .label strong,.entry .label strong{font-size:19px}
 .entry .actions{max-width:27vw}.entry{gap:.45em}.entry .mark{width:2.15em}
 .entry .actions .btn{padding:.53em .56em}
 .back,.btn{padding-inline:.7em}.bottom .progress{gap:7px}.bars{min-width:45px}
 .cover .sky{min-height:10vh}.cover .whisper{font-size:14px;line-height:1.6}.cover .subtitle{font-size:17px}
 .talkcard .copy .utter{font-size:clamp(19px,2.65vw,25px)}
 .book-frame{width:min(96%,750px)}
 .book-frame .actions{gap:6px}
}
@media(max-width:710px) and (min-height:481px){
 .split{display:flex;flex-direction:column;gap:8px}
 .cover{flex-shrink:0;max-height:min(34vh,245px);gap:8px}
 .cover .sky{min-height:0;align-items:center;gap:10px}.cover .sky:after{display:none}.cover .sky strong{font-size:23px;letter-spacing:.04em;line-height:1.15}
 .cover .seal{writing-mode:horizontal-tb;padding:.4em .5em}
 .cover .subtitle{line-height:1.45}.cover .where{gap:3px}
 .cover .actions{display:flex;flex-wrap:nowrap}.cover .actions>button{min-width:0;padding-inline:.35em}
 .bottom{gap:6px}.bottom small{font-size:12px}.bottom .actions{gap:5px}
 .bar h1{font-size:22px}.bar small{font-size:12px}
 .bar .btn,.bar .back{padding-inline:9px}
 .bar .hide-xs{display:none}.bar .back svg{width:1.4em;height:1.4em}
 .book{padding:11px .5em}
 .entry{padding:.82em .3em;column-gap:7px;row-gap:6px}
 .entry .actions{max-width:30vw;gap:6px}
 .entry .actions.pair{grid-column:2/-1;justify-content:flex-start;max-width:none}
 .entry .actions .btn{padding:.55em .68em}
 .book-frame{width:100%;gap:12px;padding:17px}
 .book-frame h2{font-size:22px;line-height:1.34}.pick{padding:.85em .72em;gap:.6em}
 .pick strong{font-size:19px}.pick small{font-size:13px}.pick .tag{font-size:13px}.pick .number{font-size:18px}
 .talk .bottom{width:100%}.talk .lead{display:grid;gap:4px;max-width:calc(100% - 80px)}
 .talkcard{padding:16px 16px 28px;gap:14px;align-items:start;min-height:clamp(154px,26vh,265px)}
 .talkcard .copy{display:contents}.talkcard .face{width:clamp(65px,18vw,100px);grid-area:1/1}
 .talkcard .copy .kicker{align-self:center;grid-area:1/2;font-size:21px;display:flex;align-items:center;flex-wrap:wrap}
 .talkcard .copy .kicker:after{display:none}.talkcard .copy .utter{grid-column:1/-1;font-size:clamp(19px,5.25vw,26px);padding-right:0;line-height:1.5}
 .talkcard .dots{width:100%;justify-content:flex-start;margin:4px 0 0 1em}
 .talkcard.aside .copy .kicker{grid-area:1/1}.talkcard.aside .dots{width:auto;margin-left:auto}
 .talkcard .face .seal{font-size:18px}
 .bg .walk{height:24vh;bottom:44%;max-width:50%}.bg .foot{bottom:43%;width:18vh;height:3vh}
 .turn{bottom:.55em;right:.85em}.retro .quote{grid-template-columns:4.35em auto}
}
@media(max-width:385px) and (min-height:481px){
 .surface{gap:6px}.inset{padding:11px}
 .bar .btn,.bar .back{padding-inline:8px}.bar h1{font-size:20px;letter-spacing:.02em}
 .cover .sky strong{font-size:21px}.cover .subtitle{font-size:16px}
 .cover .whisper{font-size:13px}.book .num.off{font-size:12px}
 .entry .label strong{font-size:17px}.book-frame{padding:14px}
 .pick{gap:8px;padding:9px}.pick strong{font-size:18px}
 .talkcard{gap:10px;padding:15px 14px 25px}.dots{gap:4px}.dots i{height:5px;width:5px}
}
@media(max-height:480px){
 :host{font-size:13px;--edge:7px}.surface{gap:5px}
 .bar{min-height:39px}.bar .lead{gap:7px}.bar h1{font-size:20px}
 .bar .lead small,.bar .hide-xs{display:none}.bar .actions{gap:4px}
 .btn,.back{min-height:38px;padding:.52em .72em}
 .inset{padding:10px 12px}.split{grid-template-columns:minmax(172px,31%) 1fr;gap:6px}
 .cover{gap:7px}.cover .sky{min-height:0}.cover .sky:after{display:none}
 .cover .sky strong{font-size:21px}.cover .whisper{font-size:13px}
 .book{min-height:61px;padding:7px}.entry{padding:8px .3em}.entry .actions{gap:4px;max-width:24vw}
 .entry .label strong{font-size:17px}
 .book-frame{width:min(99%,850px);gap:6px;padding:14px 18px}
 .book-frame h2{font-size:19px;line-height:1.32;margin-top:3px}.book-frame .kicker{font-size:14px}
 .pick{padding:.52em 1em;min-height:56px}.pick+.pick{margin-top:5px}.pick .number{font-size:18px}.pick strong{font-size:17px}
 .talk .lead{padding:.42em .9em}.talkcard{min-height:114px;padding:12px 17px;gap:15px}
 .talkcard .face{width:clamp(70px,min(17vw,26vh),120px)}.talkcard .copy{gap:5px}
 .talkcard .copy .kicker{font-size:17px}.talkcard .copy .utter{font-size:clamp(17px,2.5vw,22px);line-height:1.42}
 .talk .bottom{width:99%}.turn{bottom:9px;right:11px}.bg .walk{height:31vh;bottom:42%}.bg .foot{bottom:41%}
}
@media(min-width:2000px){.surface{max-width:min(88vw,2300px)}.talk .bottom{width:min(90%,2120px)}.book-frame{width:min(80%,1300px)}}
@media(prefers-reduced-motion:no-preference){.pick,.btn{transition:background-color .13s,border-color .12s}
 .talkcard .face .pic{animation:ink .16s ease-out}@keyframes ink{from{opacity:.5}to{opacity:1}}}

.bg>.plate{position:absolute;inset:0;object-fit:cover;object-position:47% 61%;width:100%;height:100%}
.bg>.plate~.foot,.bg>.plate~.walk{left:47%}
.cover{background:
  linear-gradient(165deg,#0a211f85,#0718172b 22%,#0c231feb 58%,#0b2321 82%),
  var(--view,radial-gradient(ellipse at 20% 0,#455d4e90,#0a2320a0)) center top/auto 82% no-repeat,#0b2320}
.cover .sky strong{text-shadow:0 2px 4px #081814,0 0 19px #081814,0 1px 2px #081814}
.shelf{min-height:0;display:grid;gap:.66em;grid-template-rows:auto minmax(0,1fr)}
.hubs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.55em}
.hubs .btn{position:relative;gap:.66em;background:linear-gradient(120deg,#15453ff2,#192e29d8);padding:.58em .8em;font:600 clamp(19px,1.45vw,28px)/1.1 var(--brush);letter-spacing:.12em}
.hubs .btn:nth-child(2){background:linear-gradient(120deg,#6e3c29,#2c2723)}
.hubs .btn:nth-child(3){background:linear-gradient(120deg,#484531,#272b25)}
.hubs .btn svg{width:1.01em}.hubs .btn:hover{border-color:#eed08b}
.gain{display:flex;align-items:center;gap:1.2em;margin-bottom:.8em}
.gain strong{font:600 1.45em var(--brush);color:#fbda96}
.notes .source{color:#bbbba9;font-size:.88em}.notes .chip{color:#acd1ae}
.bag-empty{display:grid;gap:1.1em;justify-items:center;text-align:center;align-content:center;flex:1}
.bag-empty strong{font-size:1.4em}.bag-picture{display:flex;justify-content:center}
.satchel-icon{display:block;width:clamp(90px,12vw,182px);aspect-ratio:1/1;background-repeat:no-repeat}
.artifact{display:flex;align-items:center;gap:1.7em;margin:1em auto}.artifact h3{color:#f0cc87;font-size:1.36em}
.artifact .satchel-icon{flex:none}.artifact .where{margin:.9em 0}
.shelf .booklist{padding:clamp(7px,1.25vw,24px);grid-template-rows:repeat(7,minmax(55px,1fr));align-content:stretch}
.shelf .book{min-height:0;padding:.34em .35em;gap:clamp(7px,1.1vw,21px)}
.shelf .label small{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.shelf .spine{min-height:2.5em}
@media(min-width:811px) and (min-height:541px) and (max-height:700px){
 .shelf .booklist{padding:6px 12px;grid-template-rows:repeat(7,minmax(45px,1fr))}
 .shelf .book{padding-block:.16em}.shelf .label strong{font-size:18px}.shelf .label small{font-size:12px;line-height:1.3}
 .shelf .spine{min-height:2.25em}
}
@media(max-width:810px),(max-height:540px){
 .shelf .booklist{padding:6px 10px;grid-template-rows:none;grid-auto-rows:minmax(60px,auto)}
 .shelf .book:nth-last-child(2){border-bottom-color:var(--line)}
 .hubs{gap:6px}.hubs .btn{font-size:17px;padding:.46em .4em;letter-spacing:.05em;gap:.4em}
 .shelf{gap:6px}.bottom .btn{padding-inline:.62em}.bottom .bars{display:none}
}
@media(max-width:710px) and (min-height:481px){
 .shelf{flex:1 1 0}
 .cover{padding:12px 15px;background:linear-gradient(102deg,#0a231ff9,#0c211fa1 77%,#10241e78),
   var(--view,linear-gradient(120deg,#243a31,#17352e)) center 38%/cover}
 .cover .bag-picture{display:none}.cover .whisper{display:none}
 .cover .where small{font-size:.86em}.cover .where b{font-size:1em}
 .cover .actions .btn{padding:8px 7px}
 .cover .subtitle{font-size:16px;text-shadow:1px 1px 3px #051212}
 .cover .actions{order:2}.artifact{display:grid;justify-items:center;gap:.8em}
 .bottom .progress small{font-size:12px}.bottom:has(.actions button:nth-child(3)) .progress{display:none}
 .bottom:has(.actions button:nth-child(3)) .actions{width:100%;justify-content:flex-end}
 .bottom .actions .btn{padding-inline:.6em}
 .shelf .booklist{align-content:start}
}
@media(max-width:416px) and (max-height:735px){
 .cover{padding:11px 13px;gap:6px}
 .cover .subtitle{font-size:15px}
 .cover .where{display:none}
 .bar .lead>div{overflow:hidden}.bar .lead small{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .book-frame .notes{font-size:14px}
 .bottom .progress small{font-size:11px}
}
@media(max-width:365px){
 .bar .btn,.bar .back{padding-inline:6px}
 .bar .lead{gap:5px}.bar .lead small{font-size:11px}
 .bottom .progress{display:none}.bottom .actions{flex:1;justify-content:flex-end}
}
@media(max-height:480px){
 .bottom .progress{display:none}
 .bottom{justify-content:flex-end}
 .hubs .btn,.bottom .btn{min-height:36px;font-size:15px;padding-block:5px}
 .shelf .booklist{grid-auto-rows:minmax(53px,auto)}
 .cover .where,.cover .whisper,.cover .bag-picture{display:none}
}

.bg>.plate{object-position:47% 64%}
.bg>.plate~.walk{bottom:36%;transform:translateX(-51%)}
.bg>.plate~.foot{bottom:34%}
@media(max-width:710px) and (min-height:481px){
 .bg>.plate~.walk{height:min(25vh,57vw)}
 .bg>.plate~.foot{bottom:34.6%}
 .cover .subtitle{line-height:1.45}
}

@media(max-aspect-ratio:1/1){
 .bg>.plate[src*="xiangbridge."]{object-position:69% 64%}
 .bg>.plate[src*="xianghouse."]{object-position:54% 64%}
 .bg>.plate[src*="xiangtemple."]{object-position:57% 64%}
 .bg>.plate[src*="xiangarmy."]{object-position:56% 64%}
}

/* Both native locations and new maps keep the same standing characters behind
   dialogue. No modal index, task counters, score card or keyboard-only choice. */
:host([data-native]){background:transparent}
:host([data-field]) .bg{background:none}
.bg .street-ground{object-fit:cover;object-position:50% 53%}
.shade.field-shade{background:linear-gradient(transparent 65%,#04131345)}
:host([data-field]) .surface{position:absolute;inset:0;max-width:none;display:flex;flex-direction:column;justify-content:flex-end;
   padding:0 max(2.2vw,12px) max(2.3vh,15px);cursor:default;gap:0}
:host([data-field]) .surface.live-talk{cursor:pointer}
.talk-tools{display:flex;position:absolute;right:max(2.4vw,15px);top:max(2.4vh,14px);gap:10px;margin:0;z-index:3}
.talk-tools .btn{color:#ffe3b2;background:#0c2423e6;border:1px solid #c7ac7f99;border-radius:70px;font:500 clamp(14px,1.1vw,22px)/1.3 var(--type);padding:.68em .92em}
.talk-tools .btn:hover,.talk-tools .btn:focus-visible{background:#624327}
:host([data-field]) .bottom{width:min(84vw,1690px);margin:0 auto;max-height:78vh;overflow:visible;display:block}
:host([data-field]) .talkcard,:host([data-field]) .reply{
 background:linear-gradient(102deg,#0c2020f7,#112928fa 49%,#0e2020f7);
 border:2px solid #e4c384;box-shadow:inset 0 0 0 4px #0c2423,inset 0 0 0 5px #c4aa72a3,0 2px 9px #120f0a80;
 color:#fff7e5;padding:clamp(17px,2.65vh,42px) clamp(30px,2.38vw,62px);position:relative;isolation:isolate}
:host([data-field]) .talkcard{gap:min(3vw,54px);min-height:min(26.4vh,300px)}
:host([data-field]) .talkcard.aside{min-height:min(18.8vh,214px)}
:host([data-field]) .talkcard .copy{display:flex;flex-direction:column;align-items:stretch;align-self:center;gap:.44em}
:host([data-field]) .talkcard .face{width:min(12.5vw,20vh,258px);border-color:#d4b27c}
:host([data-field]) .talkcard .copy .kicker{font-size:clamp(19px,min(1.72vw,3.2vh),39px);letter-spacing:.06em}
:host([data-field]) .talkcard .copy .utter{line-height:1.48;font-size:clamp(22px,min(2.25vw,4.05vh),50px);text-wrap:pretty}
:host([data-field]) .talkcard.hero .face{grid-column:2;grid-row:1}
:host([data-field]) .talkcard.hero{grid-template-columns:minmax(0,1fr) auto}
:host([data-field]) .talkcard:before,:host([data-field]) .talkcard:after,.reply:before,.reply:after{
 position:absolute;content:"";pointer-events:none;border:solid #e4c384;inset:5px auto auto 5px;
 width:15px;height:15px;border-width:2px 0 0 2px}
:host([data-field]) .talkcard:after,.reply:after{inset:auto 5px 5px auto;border-width:0 2px 2px 0}
:host([data-field]) .turn{right:1em;bottom:.94em;color:var(--gold)}
:host([data-field]) .turn svg{width:1.63em;height:1.63em}
:host([data-field]) .reply{width:min(71vw,1290px);margin:auto;max-height:70vh;overflow:auto;scrollbar-width:thin}
.reply .prompt{font:clamp(23px,2.05vw,44px)/1.46 var(--brush);color:#ffebc2;text-align:center;text-wrap:balance;padding-bottom:.65em}
.reply .answers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.05em}
.reply .pick{display:flex;align-items:center;justify-content:center;text-align:center;margin:0;min-height:min(8.1vh,106px);
  padding:.76em 1em;background:linear-gradient(175deg,#284b43,#16322e);border:1px solid #b39a69b8;line-height:1.3}
.reply .pick strong{font:600 clamp(18px,1.62vw,36px)/1.34 var(--brush);text-wrap:balance;color:#fff2d1}
.reply .pick:is(:hover,:focus-visible){background:linear-gradient(180deg,#845638,#593622);border-color:#fac979}
@media(max-width:1100px){:host([data-field]) .bottom{width:93vw}:host([data-field]) .reply{width:min(93vw,900px)}}

/* The optional notebook is opened only by the player, never after a scene. */
:host([data-view=replay]) .surface{grid-template-rows:auto minmax(0,1fr)}
:host([data-view=replay]) .shade{background:linear-gradient(145deg,#041916d9,#071918e6)}
:host([data-view=replay]) .bar .lead div{display:flex;align-items:baseline;gap:1.15em;flex-wrap:wrap}
:host([data-view=replay]) .bar .lead small{font:clamp(16px,1.43vw,27px) var(--brush);color:#dacbb1}
.leaf{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:clamp(14px,2.2vw,42px);min-height:0}
.painting,.paper-notes{display:grid;grid-template-rows:minmax(0,1fr) auto;min-width:0;min-height:0}
.painting{padding:0 0 .45em}
.panorama{width:100%;height:100%;min-height:0;cursor:zoom-in;
 background:var(--view,linear-gradient(#21332e,#152925)) center/contain no-repeat}
.inscription{text-align:center;display:flex;align-items:center;gap:1em;justify-content:center;
 font:clamp(18px,1.58vw,34px)/1.5 var(--brush);letter-spacing:.12em;color:#f1d6a4;padding:.6em .25em 0}
.inscription:after,.inscription:before{content:'';height:1px;flex:1;background:linear-gradient(90deg,#c5985e,#c5985e0a)}
.inscription:before{transform:scaleX(-1)}
.paper-notes{padding:clamp(16px,2.1vw,36px) clamp(16px,1.95vw,44px) clamp(12px,1.4vw,24px);
 background:linear-gradient(130deg,#19342eee,#0d2422f7 70%);border:1px solid #d8b37899;box-shadow:inset 0 0 0 4px #0c2423,inset 0 0 0 5px #dbb97655}
.recollection{font:clamp(18px,1.55vw,31px)/1.62 var(--brush);color:#f6ecd7;padding:0 1.1em .8em .24em}
.recollection p{margin:0 0 .62em;overflow-wrap:anywhere;text-wrap:pretty;line-break:strict}
.recollection p.spoken{color:#faf6e8}
.recollection p b{display:inline-block;margin-right:.8em;color:var(--gold);font-weight:600}
.recollection p.detail{color:#dddbbf;padding-left:.7em;border-left:2px solid #82ac9b99;font-size:.96em}
.recollection p.detail b{color:#bacfb9}
.recollection .section-heading{font-size:1em;color:#f9da9d;margin-block:.7em}
.source-line{padding-top:.78em;border-top:1px solid #b58f5577;font-size:clamp(13px,1vw,22px);color:#d0c3a3}
.full-plate{position:fixed;inset:0;z-index:3;background:#061211ee}
.full-plate .panorama{cursor:zoom-out}
.panorama.stall{background:transparent;align-self:center}
.mask-board{width:100%;max-width:105vh;height:100%;max-height:68vw;display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:5.4% 2.2%;
  padding:4%;border:3px double #bd985b;
  background:linear-gradient(90deg,#441f12a1,#c077392e,#441f12a1),
    repeating-linear-gradient(90deg,#291a12,#3a2116 3px,#663723 5px,#512b1f 14%);box-shadow:inset 0 0 70px #110b0bb3}
.mask-board>span{display:grid;position:relative;grid-template-rows:minmax(0,1fr) auto;gap:.38em;align-items:center;justify-items:center}
.mask-board>span svg{width:100%;height:100%;min-height:0;min-width:0;stroke:none;filter:drop-shadow(2px 5px 3px #250d0b84)}
.mask-board i{color:#351c13;letter-spacing:.14em;font:600 clamp(18px,1.53vw,31px)/1.2 var(--brush);
 background:linear-gradient(150deg,#f6daa5,#d49754);padding:.28em .9em;border:3px double #7a4d2c}
@media(max-width:1170px){
 .leaf{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 :host([data-view=replay]) .bar .lead div{gap:.3em}
}
`;

