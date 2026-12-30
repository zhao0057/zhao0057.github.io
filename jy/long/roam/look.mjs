export const style=String.raw`
:host{display:block;position:absolute;inset:0;z-index:1;isolation:isolate;overflow:hidden;
 --ink:#162d2a;--gold:#efca88;--white:#fff2d4;--shadow:#101a17;
 --hand:KaiTi,STKaiti,"Kaiti SC","Songti SC",SimSun,serif;
 --text:"Microsoft Yahei","PingFang SC","Noto Sans CJK SC",sans-serif;
 color:var(--white);font:16px/1.45 var(--text);background:var(--ink);text-align:left;
 --edge:max(14px,2.1vmin);--left:max(var(--edge),env(safe-area-inset-left));
 --right:max(var(--edge),env(safe-area-inset-right));--top:max(var(--edge),env(safe-area-inset-top));
 --bottom:max(var(--edge),env(safe-area-inset-bottom));user-select:none;-webkit-user-select:none;touch-action:none;
 -webkit-tap-highlight-color:transparent;container-type:size}
:host *{box-sizing:border-box}
[hidden]{display:none!important}
main,canvas,.mist,.pins,.curtain,.load{position:absolute;inset:0;width:100%;height:100%}
main{display:block;overflow:hidden;outline:none;touch-action:none}
canvas{display:block;cursor:crosshair;touch-action:none}
canvas:active{cursor:grabbing}
button{appearance:none;-webkit-appearance:none;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation;font:inherit;color:inherit;transition:color .13s,background-color .13s,border-color .13s}
button:focus-visible{outline:2px solid #ffecb4;outline-offset:4px}
button:active{filter:brightness(1.26)}
svg{display:block;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
p,h1,h2,h3,dl,dd{margin:0}
.mist{pointer-events:none;background:linear-gradient(#07141061,transparent 19%,transparent 77%,#0a191f54)}
.info,.tools,.status,.fallback,.commands,.notice,.stick,.resetpan{position:absolute}
.info{left:var(--left);top:var(--top);pointer-events:none;max-width:calc(100% - 205px - var(--left) - var(--right))}
.quest{padding:11px 20px 12px 16px;position:relative;color:#fff0cb;min-width:265px;max-width:min(47cqw,485px);width:fit-content;
 background:linear-gradient(110deg,#0c2120f5,#102825df 72%,#142922bd);border-top:1px solid #f3d59d86;border-bottom:1px solid #e9bf727d;
 clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))}
.quest:before{position:absolute;content:"";width:3px;background:linear-gradient(#edcb89,#cd8651);left:3px;top:3px;bottom:3px}
.place{display:flex;align-items:center;gap:10px}
.mode{display:flex;align-items:center;justify-content:center;color:#fff1c0;font:bold 16px/1 var(--hand);letter-spacing:.05em;
 border:1px solid #f2ab75;background:linear-gradient(120deg,#af432d,#892e1a);padding:4px 6px;white-space:nowrap;box-shadow:inset 0 0 0 1px #611e19}
h1{font:bold clamp(22px,3.15cqh,32px)/1.14 var(--hand);letter-spacing:.07em;flex:1;max-width:16em;text-shadow:0 2px 3px #08120c}
.count{display:flex;gap:3px;align-items:baseline;font:bold 20px/1.1 Georgia,serif;color:var(--gold);white-space:nowrap}
.count i{font:14px/1.1 Georgia,serif;color:#eddfb7}
.goal{font-size:clamp(16px,2.05cqh,21px);line-height:1.5;letter-spacing:.025em;margin-top:6px}
.status{position:relative;width:fit-content;margin:7px 0 0 0;max-width:min(52cqw,480px);
 padding:5px 12px;color:#ffe7ae;background:linear-gradient(90deg,#132521e8,#10271dd6);font-size:clamp(14px,1.88cqh,18px);letter-spacing:.04em;border-left:2px solid #c79653;text-shadow:0 1px #27251d;pointer-events:none}
.status[data-hot]{background:#601d19ed;color:#fff0c4;border-color:#ef9274}
.watch{height:3px;margin:4px 0 2px;background:#f7c69626}
.watch i{height:100%;display:block;background:#f4c071;transform-origin:left;transition:transform .08s linear}
.tools,.commands{right:var(--right);display:flex;gap:9px;align-items:center}
.tools{top:var(--top)}
.tool,.resetpan,.sub{border:1px solid #d5b576bc;box-shadow:inset 0 0 0 3px #0f221f8f,0 3px 8px #0614143b;background:linear-gradient(145deg,#1e3934f3,#10231fec);color:#f6ddb1}
.tool{display:grid;width:54px;height:56px;place-items:center;align-content:center;gap:3px;border-radius:5px;font:14px/1.1 var(--text)}
.tool svg{width:23px;height:23px}
.tool:hover,.sub:hover,.resetpan:hover,.sub[aria-pressed=true]{color:#ffe3a5;border-color:#ffe5a9;background:#325343}
.commands{bottom:var(--bottom);align-items:flex-end;gap:13px}
.action{position:relative;min-width:106px;height:62px;padding:0 25px;border:1px solid #ffe4ad;
 box-shadow:inset 0 0 0 3px #80562a,inset 0 0 0 4px #e8cd92,0 3px 18px #191b0e80;
 background:linear-gradient(170deg,#fff4c6,#e5bb75 65%,#d9a861);color:#422710;
 font:bold clamp(22px,3.1cqh,31px)/1 var(--hand);letter-spacing:.08em;text-indent:.08em;border-radius:5px}
.action[data-glow]{box-shadow:inset 0 0 0 3px #80562a,inset 0 0 0 4px #e8cd92,0 0 25px #ffe6a670,0 3px 15px #191b0e90}
.sub,.resetpan{font:19px/1 var(--hand);border-radius:4px;padding:15px 17px}
.resetpan{top:calc(var(--top) + 64px);right:var(--right);display:flex;align-items:center;gap:5px;padding:10px 15px;font-size:17px}
.resetpan svg{width:21px}
.fallback{left:var(--left);bottom:var(--bottom);padding:8px 16px;display:flex;align-items:center;gap:15px;
 pointer-events:none;font-size:14px;color:#efdfba;background:#0b1e1bd9;border-bottom:1px solid #dfbe7e96}
kbd{font:14px var(--text);padding:0 5px;border:1px solid #d3b77999;border-radius:3px;margin-right:4px}
.notice{left:50%;transform:translateX(-50%);bottom:max(16cqh,87px);max-width:min(590px,85cqw);width:max-content;pointer-events:none;line-height:1.55;font-size:clamp(15px,2cqh,20px);
 text-align:center;padding:9px 23px;background:linear-gradient(90deg,#0b1e1b9c,#0b1e1bf2 13% 87%,#0b1e1b9c);
 border-block:1px solid #dfbe7e96;color:#ffeac0;text-shadow:0 1px #0e1611}
.stick{left:var(--left);bottom:var(--bottom);width:139px;height:139px;border-radius:50%;touch-action:none;
 border:1px solid #ecd69bba;background:radial-gradient(ellipse,#14261deb 0 25%,#192c23af 55%,#19342ec2);
 box-shadow:inset 0 0 0 5px #19221c42,inset 0 0 0 6px #eed89838,0 4px 9px #03070638}
.stick svg{position:absolute;inset:0;width:100%;height:100%;color:#ebd39e}
.knob{position:absolute;inset:31%;border:1px solid #dfbe84;border-radius:50%;display:grid;place-items:center;pointer-events:none;
 background:radial-gradient(ellipse at 50% 28%,#426356,#192d28);box-shadow:inset 0 0 0 3px #193129,0 4px 12px #0003}
.knob:before{content:"";width:8px;height:8px;border-radius:50%;background:#e2c084}
.pins{pointer-events:none;overflow:hidden}
.pins[inert]{visibility:hidden}
.pin{position:absolute;inset:0 auto auto 0;pointer-events:auto;will-change:transform;touch-action:manipulation;
 height:34px;white-space:nowrap;display:flex;align-items:center;justify-content:center;
 font:bold 17px/1 var(--hand);letter-spacing:.02em;gap:7px;
 padding:0 11px;color:#fff0c4;background:linear-gradient(#26483f,#112f2b);border:1px solid #ffd893;
 border-radius:4px;text-shadow:0 1px 2px #193322;box-shadow:0 2px 7px #06140f88}
.pin svg{height:17px;width:17px;color:#f5cd80;stroke-width:1.8}
.pin:not([data-edge]):not([data-shift]):not([data-done]):after{content:"";position:absolute;bottom:-7px;left:calc(50% - 4px);width:9px;height:9px;border:1px solid #ffdc98;transform:rotate(45deg);background:#edc677;box-shadow:1px 1px 3px #1f1b12c9}
.pin[data-done]{width:29px;min-width:0;padding:0;height:29px;border-radius:50%;color:#dfead4;background:#294641ce;border-color:#c7d7b9}
.pin[data-done] span{display:none}
.pin[data-goal]{background:linear-gradient(#b64b31,#802e1e);color:#ffedcf}
.pin[data-edge]{height:39px;padding:0 12px;background:#142e29f7;border-radius:22px}
.pin[data-active]{border-color:#ffe7a6;box-shadow:0 0 9px #ffc6746b,0 3px 5px #07151696}
.pin[data-letter]:not([data-active]){background:#1a2a2aca;color:#f2dfbe;border-color:#bbaa82}
.pin[data-letter][data-active]{background:linear-gradient(#9f542d,#753C27)}
.pin svg{flex:none}
.pin span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.stick[data-fast]:after{content:"×2";position:absolute;inset:auto 12% 6% auto;line-height:1.3;color:#fff0ac;font-size:13px;font-weight:700}
.pin:hover{filter:brightness(1.23)}
.pin:before{content:"";position:absolute;inset:-5px -3px}
.curtain,.load{display:grid;place-items:center;background:rgba(7,18,18,.58);padding:var(--top) var(--right) var(--bottom) var(--left);overflow:hidden}
.load{background:linear-gradient(160deg,#1e3934,#0c1d1b);color:var(--gold);font:26px/1.5 var(--hand);letter-spacing:.2em}
.sheet{width:min(604px,100%);max-height:100%;min-height:0;display:flex;flex-direction:column;position:relative;
 background:radial-gradient(ellipse at 58% 0%,#faf0d2 12%,#ead6ad 94%);color:#352817;
 box-shadow:0 18px 54px #04130da6,inset 0 0 0 2px #5b4326,inset 0 0 0 6px #dcc28d,inset 0 0 0 7px #8d6b3a;
 padding:clamp(20px,4cqh,36px) clamp(22px,3cqw,40px)}
.sheet:before,.sheet:after{content:"";background:linear-gradient(90deg,#643d26 1%,#dea569 4%,#704428 5%,#8c5734 94%,#dca561 96%,#5d3926 99%);position:absolute;height:9px;left:-5px;right:-5px;border-radius:3px;box-shadow:0 2px 2px #20180e4d}
.sheet:before{top:-3px}.sheet:after{bottom:-3px}
.sheet-head{display:flex;align-items:center;gap:11px;padding-bottom:14px;border-bottom:1px solid #9d7b4e77}
.sheet-head i{border:2px solid #a43621;color:#9b3825;padding:4px 5px;font:bold 16px/1 var(--hand);font-style:normal;border-radius:4px;white-space:nowrap;transform:rotate(-3deg)}
.sheet h2{font:bold clamp(24px,3.8cqh,32px)/1.22 var(--hand);letter-spacing:.06em}
.sheet .body{padding:13px 1px;overflow:auto;flex:1 1 auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin}
.body p,.body dd{white-space:pre-line;line-height:1.92;font-size:clamp(17px,2.5cqh,21px);letter-spacing:.045em}
.body dt{font:bold 22px/1.6 var(--hand);color:#773e25}
.body dd{margin-bottom:15px;font-size:17px}
.body dd:not(:last-child){border-bottom:1px solid #b1925966;padding-bottom:13px}
.sheet .actions{display:flex;justify-content:flex-end;align-items:center;gap:13px;flex-wrap:wrap;padding:10px 0 0}
.sheet button{font:bold 20px/1.1 var(--hand);min-width:100px;padding:11px 20px;border:1px solid #6a532f;border-radius:3px}
.sheet button[data-main]{background:#173b34;color:#fff0c8;border-color:#395343;box-shadow:inset 0 0 0 2px #23493c,inset 0 0 0 3px #947646}
.sheet button.danger{background:#88391e;color:#fff3ce;border-color:#682612}
.sheet button:focus-visible{outline-color:#a36c33}
.sheet button:hover{filter:brightness(1.15)}
.sheet .note{color:#715532;font-size:16px;margin-top:9px}
@container (max-width:740px){
 .info{max-width:calc(100% - 158px - var(--left) - var(--right))}
 .tools{gap:6px}.tool{width:45px;height:47px;font-size:12px}.tool svg{width:20px;height:20px}
 .quest{padding:9px 13px;min-width:0;max-width:100%}.place{gap:6px}.mode{font-size:14px;padding:4px}
 h1{font-size:21px}.goal{font-size:15px}.fallback{display:none}
}
@container (max-aspect-ratio: 1/1){
 .tools{gap:7px;align-items:center}
 .tool{width:44px;height:47px;gap:3px;font-size:12px}.tool svg{width:20px;height:20px}
 .info{right:var(--right);max-width:none}
 .quest{max-width:none;width:100%;min-width:0;min-height:81px;padding:10px 11px 9px 14px}
 .place{min-height:31px;margin-right:144px;gap:6px;flex-wrap:wrap}
 .tools{right:calc(var(--right) + 7px);top:calc(var(--top) + 4px);gap:3px}
 .tool{background:transparent;border:none;box-shadow:none;width:43px;height:43px}
 .tool:hover{background:#38605355;border-color:transparent}
 .count{font-size:18px}
 h1{font-size:clamp(18px,5.25cqw,25px);max-width:none;letter-spacing:.03em}
 .mode{font-size:14px}
 .goal{font-size:16px;line-height:1.5;margin-top:7px;letter-spacing:0}
 .status{max-width:100%;font-size:15px;line-height:1.43;letter-spacing:0;margin-top:6px}
 .fallback{display:none}
 .resetpan{top:calc(var(--top) + 142px)}
 .notice{bottom:calc(var(--bottom) + 152px);padding:7px 11px;max-width:93cqw;font-size:16px}
 .commands{flex-direction:column-reverse;gap:9px;align-items:center}
 .action{min-width:0;width:85px;height:85px;padding:0;border-radius:50%;font-size:24px}
 .sub{height:44px;width:83px;padding:0;border-radius:25px;font-size:18px}
 .pin{font-size:16px;height:35px;max-width:70cqw}
}
@container (max-width:376px){
 .mode{padding:2px 4px;font-size:13px}.count{font-size:16px}.place{gap:4px;margin-right:133px}
 .quest{padding-left:12px}.goal{font-size:15px}.status{font-size:14px}
 .tool{width:40px}.info{left:10px;right:10px}
 h1{font-size:18px}
 .sheet .actions{gap:6px}.sheet button{min-width:72px;font-size:18px;padding:9px 12px}
 .stick{width:116px;height:116px}
}
@container (max-height:520px) and (min-aspect-ratio:1/1){
 .info{max-width:calc(100% - 165px - var(--left) - var(--right))}
 .quest{padding:6px 12px;max-width:100%;min-width:0}.place{gap:7px}.goal{font-size:15px;margin-top:3px}
 h1{font-size:20px}.mode{font-size:14px}.status{font-size:14px;padding:3px 9px;margin-top:4px;max-width:100%}
 .count{font-size:17px}.tools{gap:5px}.tool{width:44px;height:46px;font-size:12px}.tool svg{width:20px}
 .stick{width:104px;height:104px}.commands{gap:6px}.action{min-width:74px;font-size:20px;padding:0 10px;height:52px}
 .sub{font-size:17px;padding:9px 10px}.fallback{display:none}.pin{font-size:15px;height:31px}
 .notice{bottom:calc(var(--bottom) + 49px);max-width:52cqw;font-size:15px;padding:6px 11px}
 .sheet{padding:18px 24px}.sheet-head{padding-bottom:7px}.sheet h2{font-size:22px}
 .sheet .body{padding:6px 0}.body p,.body dd{font-size:16px}.sheet button{padding:8px 15px;font-size:18px}
 .sheet .actions{padding-top:5px}
}
.curtain[data-read]{background:linear-gradient(180deg,#0d1a100a 30%,#070c0a6e 98%);align-items:end}
.curtain[data-read] .sheet{
 width:min(640px,100%);padding:17px clamp(15px,3cqw,26px) 13px;
 color:#fff4dc;border:1px solid #e2bc78;border-radius:6px;
 background:linear-gradient(145deg,#112b29fa,#152724f7);
 box-shadow:0 6px 28px #0712167a,inset 0 0 0 3px #152824,inset 0 0 0 4px #d8b67769}
.curtain[data-read] .sheet:before,.curtain[data-read] .sheet:after{display:none}
.curtain[data-read] .sheet-head{padding:0 0 7px 0;border-color:#c5ac7470}
.curtain[data-read] .sheet-head i{font-size:14px;color:#ffdcaf;background:#8e3827;border:1px solid #de9f72}
.curtain[data-read] h2{font-size:clamp(20px,3.7cqh,26px);letter-spacing:.03em;color:#ffdb9c}
.curtain[data-read] .body{padding:7px 0 0;max-height:32cqh}
.curtain[data-read] p{font-size:clamp(16px,2.57cqh,20px);line-height:1.64;color:#fff5df}
.curtain[data-read] .actions{padding-top:8px}
.curtain[data-read] button{font-size:18px;color:#ffe5b5;border:1px solid #937950;min-height:43px}
.curtain[data-read] button[data-main]{color:#322a1a;background:#edcc8b;box-shadow:inset 0 0 0 2px #edcc8b,inset 0 0 0 3px #846038}
.curtain[data-read] button:focus-visible{outline-color:#ffe7b4}
.curtain[data-read] .ask{padding-top:7px;color:#e8c886;font:16px/1.4 var(--text)}
.curtain[data-read] .actions:has(> :nth-child(3)){gap:7px;justify-content:space-between}
.curtain[data-read] .actions:has(> :nth-child(3)) button{min-width:64px;flex:1 1 auto;white-space:normal;padding:8px 10px;line-height:1.3}
.curtain[data-read] .actions:has(> :nth-child(3)) [data-press=close]{flex:0 0 62px}
.curtain[data-deduce] button[data-press=proceed]{color:#322a1a;background:#edcc8b;box-shadow:inset 0 0 0 2px #edcc8b,inset 0 0 0 3px #846038}
.field-note{margin-top:7px;padding-top:6px;border-top:1px solid #d8b26d82;line-height:1.58;
 color:#fff8e5;font-size:clamp(16px,2.2cqh,20px);padding-right:65px;letter-spacing:.018em;position:relative}
.field-note b{color:#ffd68d;font:bold 1.18em/1.25 var(--hand);margin-right:.62em}
.field-note p{display:inline}
.field-note button{position:absolute;pointer-events:auto;right:0;top:calc(50% - 20px);min-height:44px;padding:5px 9px;
 color:#ffdc9d;font:bold 17px var(--hand);border:1px solid #cea471;border-radius:4px;background:#162923}
.info[data-note] .quest{background:linear-gradient(118deg,#0a2423fa,#19322eea)}
.info[data-note] .status{border-color:#eac27f;color:#fbe7b6}
main[data-mode=search] .mode{background:linear-gradient(135deg,#446d55,#254333);box-shadow:none}
main[data-mode=escort] .mode{background:linear-gradient(135deg,#45726c,#1f4442);box-shadow:none}
main[data-mode=stealth] .mode{background:linear-gradient(135deg,#645467,#342b3b);box-shadow:none}
@container (min-width: 741px) {
 .pin{max-width:min(300px,44cqw)}
}
@container (max-aspect-ratio:1/1) {
 .place{flex-wrap:nowrap;margin-right:0}
 .place .count{margin-right:139px}
 h1{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1}
 .info[data-long] .place{flex-wrap:wrap;padding-top:5px}
 .info[data-long] .mode{order:0}
 .info[data-long] .count{order:1;margin-right:0}
 .quest h1[data-long]{order:2;flex-basis:100%;padding-top:6px;white-space:normal}
 .info[data-long] .goal{margin-top:3px}
 .commands{max-width:90px}
}
@container (max-height:520px) and (min-aspect-ratio:1/1){
 .curtain[data-read]{justify-items:end}
 .curtain[data-read] .sheet{width:min(420px,61cqw);padding:12px 16px}
 .curtain[data-read] .sheet-head{padding:0 0 4px}
 .curtain[data-read] .body{padding-top:4px}
 .curtain[data-read] .actions{padding-top:5px}
 .curtain[data-read] button{padding:7px 15px}
 .field-note{font-size:15px;line-height:1.45;margin-top:5px;padding-top:4px}
}
@container (max-width:360px){
 .field-note{line-height:1.46;padding-right:56px}
 .field-note button{font-size:16px;padding:6px 7px}
 .curtain[data-read] .actions:has(> :nth-child(3)) button{padding:7px;font-size:16px}
}
/* A field note should not move the hero behind the heading on a short phone.
   Put its action in the place-name row and give the full width to the text. */
@container (max-height:695px) and (max-aspect-ratio:1/1){
 .info[data-note] h1{display:none}
 .info[data-note] .place{padding:4px 0 5px}
 .info[data-note] .count{margin-right:0}
 .field-note{padding:6px 0 0;position:static;line-height:1.43;letter-spacing:0}
 .field-note b{font-size:1.1em;margin-right:.35em}
 .field-note button{top:5px;left:106px;right:auto;min-height:34px;border:0;padding:5px 8px;font-size:16px;color:#ffdfa6}
}
@container (max-height:540px) and (min-aspect-ratio:1/1){
 .info[data-note]{max-width:min(42cqw,354px)}
 .info[data-note] .place{gap:5px}
 .info[data-note] .quest h1{font-size:15px;letter-spacing:0}
 .info[data-note] .field-note{padding-right:0;letter-spacing:0}
 .info[data-note] .field-note button{position:static;font-size:15px;margin:0 0 0 6px;min-height:28px;padding:3px 7px}
}
@container (max-height:340px) and (min-aspect-ratio:1/1){
 .info[data-note] .status{display:none}
}
@media(prefers-reduced-motion:reduce){button{transition:none}}
`;
