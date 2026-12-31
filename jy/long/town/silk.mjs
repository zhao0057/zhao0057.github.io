export const silk=String.raw`
:host{display:block;position:absolute;inset:0;overflow:hidden;color:#fff1c9;font:500 16px/1.5 "Microsoft YaHei","PingFang SC",sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;isolation:isolate;background:#142420;--k:"STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif;--inset:max(15px,env(safe-area-inset-left));--top:max(13px,env(safe-area-inset-top));--bot:max(17px,env(safe-area-inset-bottom));--gold:#d4ae71;--paper:#ffeec0;--teal:#142e2c}
*{box-sizing:border-box}
[hidden]{display:none!important}
button{cursor:pointer;color:inherit;font:inherit;touch-action:manipulation;appearance:none;border:0;outline:0;position:relative;margin:0;padding:0;background:none;min-height:44px}
button:focus-visible{outline:2px solid #fff1a5;outline-offset:2px}
button:active{filter:brightness(1.29)}
button:disabled{cursor:default;opacity:.65}
main,.floor,.effects,.sheet,.mask,.pins,.sky{position:absolute;inset:0;outline:none;overflow:hidden}
.floor{display:block;width:100%;height:100%;touch-action:none}
.sky,.pins{pointer-events:none}
.sky{background:linear-gradient(#0a191e90,transparent min(24%,155px),transparent 84%,#0811195c)}
.here,.tools,.status,.stick,.act,.road,.note,.north{position:absolute}
.here{left:var(--inset);top:var(--top);pointer-events:none;display:flex;align-items:center;gap:10px;padding:8px 40px 8px 12px;
  background:linear-gradient(97deg,#102421f0,#102421db 62%,transparent);
  text-shadow:0 1px 2px #040909;max-width:calc(100% - 335px)}
.here span{color:#f9dfae;letter-spacing:.12em;font:600 14px/1.1 var(--k)}
.here h1{font:700 clamp(20px,2.15vw,32px)/1.15 var(--k);letter-spacing:.08em;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.here i{height:30px;width:4px;background:linear-gradient(#ebd38b,#914423);box-shadow:1px 0 #f4ce72}
.tools{right:max(var(--inset),env(safe-area-inset-right));top:var(--top);display:flex;gap:7px}
.tools button,.normal,.act,.road,.speed{background:linear-gradient(132deg,#173631f2,#0e2324f5);border:1px solid var(--gold);box-shadow:0 2px 5px #07151770,inset 0 0 0 2px #122826,inset 0 0 0 3px #f5cb8026;min-width:46px;border-radius:8px;display:flex;justify-content:center;align-items:center;gap:7px;padding:0 12px;font:700 17px/1 var(--k);text-shadow:0 1px #101b1a}
svg{width:21px;height:21px;stroke:#efca8e;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round;fill:none;flex:none}
.tools .speed{padding:0 8px;font:600 16px/1 Georgia,serif}
.tools .speed[aria-pressed=true]{color:#fff4c9;background:linear-gradient(135deg,#87401d,#6a301c)}
.pin{pointer-events:auto;position:absolute;display:flex;align-items:center;justify-content:center;left:0;top:0;isolation:isolate;padding:0 12px;gap:5px;
  font:700 clamp(16px,1.35vw,21px)/1.15 var(--k);letter-spacing:.03em;max-width:min(210px,56%);white-space:nowrap}
.pin::before,.pin::after{content:"";position:absolute;inset:6px 0;clip-path:polygon(0 6px,5px 0,calc(100% - 5px) 0,100% 6px,100% calc(100% - 6px),calc(100% - 5px) 100%,5px 100%,0 calc(100% - 6px));z-index:-1;background:#e6bc71}
.pin::after{inset:7px 1px;background:linear-gradient(120deg,#281b15,#543521 54%,#2b2019)}
.pin span{overflow:hidden;text-overflow:ellipsis}
.pin i{width:8px;height:8px;transform:rotate(45deg);flex:none;background:var(--gold);border:1px solid #7b3b19;box-shadow:0 0 0 1px #e9c684}
.pin[data-state=later]::after,.pin[data-state=sign]::after,.pin[data-state=hall]::after,.pin[data-state=done]::after{background:linear-gradient(#293b37,#192b29)}
.pin[data-state=exit]::after{background:#242629}
.pin[data-state=later] i{background:transparent;border-color:#c4b698;box-shadow:none}
.pin[data-state=done] i{background:#87c4a8;border-color:#869881;box-shadow:none}
.pin[data-state=side] i{background:#6ebab4}
.pin[data-hover]::after,.pin[data-state=active]::after,.pin[data-near]::after{background:#762d1c}
.pin[data-hover]::before{background:#fff1b7}.pin[data-hover]{filter:drop-shadow(0 0 4px #ffcb65)}
.pin[data-state=exit] i,.pin[data-state=sign] i,.pin[data-state=hall] i{display:none}
.pin svg{width:16px;height:16px}
.pin .story-seal{width:22px;height:27px;pointer-events:none;filter:drop-shadow(0 1px 1px #27130680)}
.pin[data-symbol]{width:44px;height:44px;padding:0}
.pin[data-symbol] .story-seal{width:31px;height:37px}
.pin[data-symbol]::before,.pin[data-symbol]::after,.pin[data-symbol] span{display:none}
:host([data-natural]) .pin i{display:none}
@media (hover:hover) and (pointer:fine){
 :host([data-natural]) .pin[data-key] span::before{content:"E";display:inline-grid;place-items:center;
 width:1.13em;height:1.22em;margin-right:.43em;vertical-align:.07em;border:1px solid #eac684;
 border-bottom-width:2px;border-radius:.22em;font:600 .76em/1 system-ui,sans-serif;letter-spacing:0;color:#ffdda3;background:#15181270}
}
/* The fill varies only vertically. Reuse one column as the label moves,
   so its first appearance does not stall a full-width gradient raster. */
:host([data-natural]) .pin:not([data-near],[data-hover])::after{background:linear-gradient(#21372ff0,#152926f0);background-size:1px 100%;background-repeat:repeat-x}
:host([data-natural]) .pin::before{opacity:.85}
.road{border-radius:0;bottom:var(--bot);left:50%;transform:translateX(-50%);font-size:16px;max-width:44%;white-space:nowrap;display:flex}
.road span{overflow:hidden;text-overflow:ellipsis}
.act{right:max(var(--inset),env(safe-area-inset-right));bottom:var(--bot);min-width:108px;max-width:34%;padding:0 17px;height:52px;font-size:19px}
.act[data-live],.normal.primary{background:linear-gradient(127deg,#8b3e23,#68271b);border-color:#ecc98a;box-shadow:0 2px 6px #08130e77,inset 0 0 0 2px #5a251c,inset 0 0 0 3px #d8894a72}
kbd{font:600 13px/1.2 "Segoe UI",sans-serif;border-radius:4px;padding:1px 4px;border:1px solid #eac6889e;color:#f4dcab}
.status{left:var(--inset);bottom:var(--bot);pointer-events:none;font-size:14px;padding:8px 24px 8px 8px;text-shadow:0 1px 2px #001;background:linear-gradient(90deg,#0d201cbf,#091f1bad 78%,transparent)}
.stick{display:none;align-items:center;justify-content:center;width:clamp(112px,31vw,148px);aspect-ratio:1;left:calc(var(--inset) + 3px);bottom:calc(var(--bot) + 4px);
    touch-action:none;border-radius:50%;border:1px solid #f4da9d8a;background:radial-gradient(circle,#0c2426ad 16%,#0e27208c 55%,#1b261eaf);box-shadow:0 2px 6px #10211b66,inset 0 0 0 3px #1d292664,inset 0 0 0 4px #ebdcad52}
.stick i{position:absolute;left:46%;top:9%;border-width:0 5px 10px;border-style:solid;border-color:transparent transparent #ffe6aeaa;transform-origin:50% 0}
.stick i:nth-child(2){left:46%;top:91%;transform:rotate(180deg)}
.stick i:nth-child(3){left:9%;top:50%;transform:rotate(-90deg)}
.stick i:nth-child(4){left:91%;top:50%;transform:rotate(90deg)}
.knob{width:35%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 32%,#d2b670 8%,#957449 10%,#415b4c 18%,#1b362f 71%);border:1px solid #efcf8ebf;box-shadow:0 2px 5px #1012128f,inset 0 0 0 4px #13251978}
.note{pointer-events:none;left:50%;top:calc(var(--top) + 63px);transform:translateX(-50%);width:max-content;max-width:88%;text-align:center;
    padding:7px 18px;background:linear-gradient(90deg,#122727a8,#112522eb 17%,#132323ec 82%,#1c2b23a6);border-block:1px solid #edc677c2;line-height:1.4}
.note[data-near]{top:calc(63% + 29px);max-width:min(80%,490px);font:700 clamp(16px,1.45vw,21px)/1.45 var(--k);text-shadow:0 1px 2px #180d06;overflow-wrap:anywhere}
@media(max-width:620px),(max-height:460px){.note[data-near]{top:23%;font-size:16px}}
.mask,.sheet{background:#06131675;display:grid;place-items:center;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
.mask{background:#10201e;text-align:center;gap:5px;color:#e0c68e;font:700 24px/1.5 var(--k)}
.card{position:relative;display:flex;flex-direction:column;max-width:100%;max-height:100%;min-height:0;width:min(540px,94vw);
 background:radial-gradient(ellipse at 87% 0,#354a3b,#142d2c 54%,#112624);border:1px solid #dfb774;outline:1px solid #d3ad606b;outline-offset:-5px;box-shadow:0 12px 45px #030807c4;color:#f8eac8;border-radius:7px}
.head{padding:19px 24px 14px;position:relative;border-bottom:1px solid #ba955e6c}
.head small{font:700 15px/1.45 var(--k);letter-spacing:.11em;color:#e4c48e}
.head h2{margin:4px 28px 0 0;font:700 clamp(23px,2.4vw,32px)/1.23 var(--k);letter-spacing:.06em;overflow-wrap:anywhere}
.body{padding:18px 24px 12px;line-height:1.77;font-size:clamp(17px,1.39vw,21px);white-space:pre-wrap;overflow-y:auto;touch-action:pan-y;min-height:0;overscroll-behavior:contain}
.body:empty{padding:0}
.body strong{color:#ffda96;font:700 19px/1.6 var(--k)}
.head .close{position:absolute;right:8px;top:8px;width:44px;display:grid;place-items:center}
.actions{display:flex;gap:11px;justify-content:flex-end;flex-wrap:wrap;padding:16px 24px 21px}
.actions .normal{padding-inline:18px}
.sheet[data-kind=notes] .card{width:min(830px,96vw);height:min(730px,95vh)}
.sheet[data-kind=notes] .head{display:flex;align-items:center;gap:12px;padding-block:13px}
.sheet[data-kind=notes] .head h2{font-size:22px;margin:0}
.sheet[data-kind=notes] .body{flex:auto;display:grid;grid-template-rows:minmax(0,1fr) auto;overflow:hidden;padding:0}
.plan{position:relative;min-height:0;display:block;overflow:hidden;background:#d6bf90}
.plan canvas{position:absolute;width:100%;height:100%;display:block;inset:0;touch-action:none}
:host([data-city]) .here span{display:none}
.here .district{padding-left:12px;border-left:1px solid #dda962bd;font:600 17px/1.23 var(--k);color:#f6d598;flex:none}
:host([data-city]) .sheet[data-kind=notes] .card{width:min(970px,96vw);height:min(855px,95vh)}
.chart-tools{position:absolute;top:8px;right:8px;display:flex;flex-direction:column;gap:4px}
.chart-tools button{box-shadow:0 2px 5px #46331a34;background:#173633f5;border:1px solid #fbdf9f;border-radius:5px;font:600 15px/1 var(--k);min-width:45px;min-height:43px}
.chart-tools button.more,.chart-tools button.less{font:600 22px/1.2 sans-serif}
.chart-tools button.seen{background:#7c4021}
@media(max-width:530px){.here .district{font-size:15px;padding-left:7px}.chart-tools{gap:3px}.chart-tools button{font-size:14px;min-width:38px;min-height:40px}}
@media(max-width:370px){.here:has(b:not([hidden])) h1{display:none}.here .district{font-size:18px;border:0;padding:0}}
@media(max-height:410px){.chart-tools{display:grid;grid-template-columns:auto auto}.chart-tools button{min-width:40px;min-height:38px}}
.place{padding:5px 14px 0;display:flex;align-items:center;gap:8px}
.place .caption{flex:1;display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 12px;min-width:0}
.place .change{width:44px;height:44px;flex:none;display:grid;place-items:center;border:1px solid #ba955e61;border-radius:50%}
.place .change svg{width:19px;height:19px}
:host([data-view]) .tools,:host([data-view]) .status,:host([data-view]) .stick,:host([data-view]) .act,:host([data-view]) .road,:host([data-view]) .pins{visibility:hidden}
.place b{font:700 19px/1.25 var(--k);color:#fff3d2}
.place em{font:normal 14px/1.25 "Microsoft YaHei",sans-serif;color:#e7c17f}
.sheet[data-kind=notes] .actions{padding-block:9px 15px}
@media(hover:hover){.normal:hover,.tools button:hover,.pin:hover,.act:hover,.road:hover{filter:brightness(1.17)}}
@media(pointer:coarse),(max-width:680px){
 .here{padding-left:7px;gap:6px;max-width:calc(100% - 205px);padding-right:14px}
 .here h1{font-size:21px}.here span,kbd,.tools button span,.status{display:none}
 .stick{display:flex}
 .tools button{min-width:43px;padding:0 8px}
 .tools{gap:5px}
 .act{height:75px;width:75px;min-width:0;right:calc(var(--inset) + 6px);bottom:calc(var(--bot) + 21px);border-radius:50%;padding:0 5px;font-size:19px}
 .road{bottom:calc(var(--bot) + 147px)}
 .actions{padding:14px 16px 17px;gap:7px}
 .actions .normal{padding-inline:12px;font-size:16px}
 .head,.body{padding-inline:18px}
 .sheet[data-kind=notes] .head{padding:16px 17px;gap:7px}
 .sheet[data-kind=notes] .head small{font-size:14px}
 .sheet[data-kind=notes] .head h2{font-size:20px}
 .place{padding:6px 11px 2px}
 .place b{font-size:18px}
}
@media(max-height:465px){
 :host{--top:7px;--bot:9px}
 .stick{width:102px}.act{height:58px;width:70px}
 .road{bottom:var(--bot);min-height:39px}
 .head,.body{padding-block:9px}
 .head h2{font-size:22px}
 .head small{font-size:13px}
 .sheet{padding:7px}
 .sheet[data-kind=notes] .card{display:grid;grid-template-rows:minmax(0,1fr) auto auto;grid-template-columns:minmax(0,1fr) minmax(155px,28%)}
 .sheet[data-kind=notes] .head{position:absolute;right:0;top:0;border:0;max-width:28%;padding:10px 45px 7px 7px;display:block}
 .sheet[data-kind=notes] .head small{display:none}
 .sheet[data-kind=notes] .head h2{font-size:18px}
 .sheet[data-kind=notes] .body{display:contents}
 .plan{grid-row:1/4;grid-column:1}
 .place{grid-row:2;grid-column:2;display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px 9px}
 .place .caption{grid-row:1;grid-column:1/-1;display:block}.place .change{width:100%;height:34px;min-height:34px;border-radius:5px}
 .place b,.place em{display:block}
 .sheet[data-kind=notes] .actions{grid-row:3;grid-column:2;display:grid;gap:4px;padding:5px 9px 10px;justify-content:stretch}
 .sheet[data-kind=notes] .actions button{min-height:37px}
}
`;
