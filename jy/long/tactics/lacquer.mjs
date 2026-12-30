// Every rule is scoped. Removing the encounter also removes its palette and controls.
export const sheet=String.raw`
.jy-duel {
    --silk:#f8edce;--gold:#f3d491;--trim:#cba3638c;--dim:#dad4bc;--jade:#99e4c6;
    --ink:#102823;--ser:var(--serif,"STKaiti","KaiTi","SimSun",serif);
    --sans:var(--ui,"Microsoft YaHei","PingFang SC",sans-serif);
    --gap:clamp(8px,1.5vmin,18px);
    --top:max(env(safe-area-inset-top,0px),var(--gap));
    --left:max(env(safe-area-inset-left,0px),var(--gap));
    --right:max(env(safe-area-inset-right,0px),var(--gap));
    --bottom:max(env(safe-area-inset-bottom,0px),var(--gap));
    --ui-scale:clamp(15px,1.1vw,21px);
    position:absolute;inset:0;overflow:hidden;isolation:isolate;container:duel / size;
    font:var(--ui-scale)/1.45 var(--sans);color:var(--silk);text-align:left;
    background:#152b26;user-select:none;-webkit-user-select:none;touch-action:manipulation;
    -webkit-tap-highlight-color:transparent;outline:0;color-scheme:dark;
}
.jy-duel *{box-sizing:border-box}
.jy-duel [hidden]{display:none!important}
.jy-duel button {
    position:relative;display:flex;align-items:center;justify-content:center;gap:.36em;
    padding:0;border:0;outline-offset:-3px;border-radius:2px;color:inherit;line-height:1.32;
    font:inherit;background:none;touch-action:manipulation;cursor:pointer;
    white-space:nowrap;text-shadow:0 1px 1px #05130f;min-height:40px
}
.jy-duel button:focus-visible,.jy-duel button.jd-point{outline:2px solid var(--gold);background-color:#86663342}
.jy-duel button:active:not(:disabled){filter:brightness(1.24)}
.jy-duel button:disabled{opacity:.47;cursor:default}
.jy-duel svg{width:1.55em;height:1.55em;flex-shrink:0;pointer-events:none}
.jy-duel small{font:400 max(.8em,12px)/1.35 var(--sans)}
.jy-duel strong{font:600 1.22em/1.3 var(--ser);letter-spacing:.04em}
.jy-duel em{font:inherit;color:var(--gold)}
.jy-duel i{font:inherit;color:var(--jade)}
.jy-duel img{display:block;object-fit:contain;pointer-events:none}
.jy-duel .jd-foeseal{display:grid;place-items:center;color:#fee7bf;flex:none;min-width:2.7em;height:2.7em;
border:1px solid #d89a70;box-shadow:inset 0 0 0 2px #48221f,inset 0 0 0 3px #a25741;background:#653025;
border-radius:.28em;font:700 1em/1 var(--ser);pointer-events:none}
.jy-duel .jd-board{position:absolute;inset:0;width:100%;height:100%;touch-action:none;outline:none}
.jy-duel .jd-frame{
    background:linear-gradient(135deg,#203e36f7,#122d29f9 60%,#0c2422f7);
    border:1px solid var(--trim);box-shadow:0 5px 15px #050f0e52,inset 0 0 0 2px #112a2666,inset 0 0 0 3px #dab57124;
    border-radius:5px
}
.jy-duel .jd-top{
    position:absolute;inset:var(--top) var(--right) auto var(--left);
    display:flex;align-items:flex-start;justify-content:space-between;gap:1em;pointer-events:none;
}
.jy-duel .jd-top>*{pointer-events:auto}
.jy-duel .jd-goal{
    justify-content:flex-start;gap:.77em;min-width:0;padding:.5em .85em .5em .55em;
    text-align:left;line-height:1.3;max-width:min(60%,36em);
}
.jy-duel .jd-goal .jd-stamp{
    width:2.7em;height:2.7em;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;
    color:#fff1bc;background:linear-gradient(140deg,#ba5037,#842b21);
    border:1px solid #e3b76f;box-shadow:inset 0 0 0 2px #9f3a25,inset 0 0 0 3px #f6d99d65;border-radius:5px
}
.jy-duel .jd-stamp big{font:600 1.12em/1.12 var(--ser)}
.jy-duel .jd-stamp small{font-size:max(.67em,11px);line-height:1}
.jy-duel .jd-copy{display:flex;flex-direction:column;min-width:0;gap:.1em}
.jy-duel .jd-cut{display:block;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jy-duel .jd-goal strong{color:var(--gold)}
.jy-duel .jd-goal small{font-size:max(.88em,13px)}
.jy-duel .jd-goal svg{font-size:.72em;color:#c3ad7e;margin-left:.24em}
.jy-duel .jd-tools{display:flex;align-items:stretch;justify-content:center;padding:3px;flex:none}
.jy-duel .jd-tools button{min-width:3.6em;height:3.45em;flex-direction:column;gap:.11em;color:var(--gold)}
.jy-duel .jd-tools button small{font-size:max(.78em,12px);color:var(--silk)}
.jy-duel .jd-tools button+button:before,.jy-duel .jd-btns button+button:before{
    content:"";position:absolute;left:0;top:18%;bottom:18%;width:1px;background:#ccb67842
}
.jy-duel .jd-rail{
    pointer-events:none;position:absolute;left:var(--left);top:calc(var(--top) + 4.9em);
    display:flex;gap:6px;align-items:center;flex-direction:column
}
.jy-duel .jd-ally{
    pointer-events:auto;width:clamp(44px,7.7cqh,78px);height:clamp(44px,7.7cqh,78px);flex:none;overflow:hidden;
    border:1px solid #beab7a99;border-radius:50%;background:radial-gradient(circle at 45% 30%,#558077,#142a26);
    box-shadow:0 2px 6px #04151370
}
.jy-duel .jd-ally img{width:102%;height:102%;object-fit:cover;object-position:center 4%;border-radius:50%}
.jy-duel .jd-ally[aria-current="true"]{border:2px solid var(--gold);box-shadow:0 0 0 2px #4f3120,0 0 15px #ffe3ad9c}
.jy-duel .jd-ally small{position:absolute;bottom:0;left:0;right:0;color:#e4e6d3;background:#092a24ce;font-size:max(.7em,11px)}
.jy-duel .jd-ally span{position:absolute;left:14%;right:14%;height:4px;bottom:10%;background:#182c27;box-shadow:0 0 0 1px #102520}
.jy-duel .jd-ally span i{display:block;height:100%;background:#82e7b9}
.jy-duel .jd-ally:disabled{opacity:.69;filter:saturate(.42)}
.jy-duel .jd-low{
    position:absolute;bottom:var(--bottom);left:var(--left);right:var(--right);pointer-events:none;
    display:flex;flex-direction:column;align-items:center;gap:7px;
}
.jy-duel .jd-call{
    position:relative;display:flex;align-items:center;justify-content:center;
    gap:.6em;max-width:100%;min-height:2.1em;white-space:nowrap;
    padding:.29em 1.3em;background:linear-gradient(90deg,#071c1800,#0a221eeb 8%,#0a221eeb 92%,#071c1800);
    text-shadow:0 1px 2px #18241a,0 0 4px #16241a
}
.jy-duel .jd-call.jd-prompt{
    pointer-events:auto;background:#102c28f7;box-shadow:0 3px 10px #071a1944;
    border:1px solid var(--trim);border-radius:4px;min-height:48px;padding:4px 5px 4px .6em;
}
.jy-duel .jd-call img{width:2.8em;height:2.8em;background:#28483d;border-radius:50%}
.jy-duel .jd-call strong{font-size:1.1em}
.jy-duel .jd-call small{color:var(--dim);font-size:max(.83em,12px)}
.jy-duel .jd-call .jd-note{white-space:normal;text-align:center}
.jy-duel .jd-rack{
    pointer-events:auto;display:flex;align-items:center;justify-content:space-between;max-width:100%;
    padding:5px;gap:.38em;width:min(61em,100%)
}
.jy-duel .jd-actor{min-width:0;justify-content:flex-start;gap:.54em;text-align:left;padding:0 .5em 0 .2em;width:31%}
.jy-duel .jd-actor img{width:4.45em;height:4.45em;flex:none;align-self:flex-end;border-radius:2px;object-fit:cover;object-position:center 7%}
.jy-duel .jd-actor .jd-copy{flex:1;gap:.19em}
.jy-duel .jd-actor strong{display:block;color:var(--gold)}
.jy-duel .jd-meter{display:flex;align-items:center;gap:.4em;width:100%;line-height:1;color:#ffdfcb}
.jy-duel .jd-meter i{display:block;flex:1;height:.35em;min-width:1em;background:#011c18;border-radius:1px;overflow:hidden}
.jy-duel .jd-meter b{display:block;height:100%;background:linear-gradient(to right,#b34334,#f49b6f)}
.jy-duel .jd-meter.jd-mp{color:#aee6ed}
.jy-duel .jd-meter.jd-mp b{background:linear-gradient(to right,#3b8989,#8bdad0)}
.jy-duel .jd-meter small{font:500 max(.76em,12px)/1.1 var(--sans);min-width:5.15em;text-align:right;font-variant-numeric:tabular-nums}
.jy-duel .jd-btns{flex:1;min-width:0;display:flex;align-items:stretch;justify-content:space-between;gap:2px}
.jy-duel .jd-btns button{
    padding:.35em .4em;flex:1;height:4.39em;flex-direction:column;gap:.19em;color:var(--silk);
    border-radius:3px
}
.jy-duel .jd-btns button svg{color:var(--gold);width:1.83em;height:1.83em}
.jy-duel .jd-btns button[aria-pressed="true"]{
    color:#ffedb8;background:linear-gradient(150deg,#487163b8,#1d473f);
    box-shadow:inset 0 0 0 1px #e2b875ad,inset 0 0 0 3px #1c403a
}
.jy-duel .jd-btns button.jd-emphasis{background:linear-gradient(145deg,#af4d35,#8b3224);box-shadow:inset 0 0 0 1px #e4b272a6}
.jy-duel .jd-btns kbd{position:absolute;top:5px;right:7px;font:.74em var(--sans);color:#d4c897b0}
.jy-duel button.jd-primary,.jy-duel button.jd-neutral{
    padding:.47em 1em;border:1px solid #d5ac6d8e;border-radius:3px;
    font-weight:600;min-width:5.3em;letter-spacing:.04em;color:#fff0c9;flex:none
}
.jy-duel button.jd-primary{background:linear-gradient(160deg,#bc5438,#8c3124);border-color:#e1b876}
.jy-duel button.jd-neutral{background:#244941}
.jy-duel .jd-veil{
    position:absolute;inset:0;background:#041512a8;display:grid;place-items:center;
    padding:var(--top) var(--right) var(--bottom) var(--left);z-index:4
}
.jy-duel .jd-panel{
    width:min(100%,31em);max-height:calc(100cqh - var(--top) - var(--bottom) - 2px);overflow:hidden;
    display:flex;flex-direction:column;padding:.95em 1.1em 1em
}
.jy-duel .jd-panel h2{
    display:flex;justify-content:space-between;align-items:center;gap:1em;
    font:600 1.5em/1.3 var(--ser);letter-spacing:.08em;color:var(--gold);margin:0 0 .51em;
    padding:0 0 .4em;border-bottom:1px solid var(--trim)
}
.jy-duel .jd-panel h2 button{width:40px;height:40px;font-size:15px;color:var(--silk)}
.jy-duel .jd-scroll{min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin}
.jy-duel .jd-scroll p{margin:0 0 .84em;line-height:1.75}
.jy-duel .jd-scroll img{width:4em;height:4em;object-fit:cover;border-radius:3px}
.jy-duel .jd-line{display:flex;align-items:center;gap:.83em;margin:.27em 0 1em}
.jy-duel .jd-line .jd-copy{flex:1}
.jy-duel .jd-actions{display:flex;align-items:center;justify-content:flex-end;gap:.52em;margin-top:.78em;flex-wrap:wrap}
.jy-duel .jd-list{display:flex;flex-direction:column;gap:4px;min-height:1px}
.jy-duel .jd-list button{
    display:flex;justify-content:space-between;border:1px solid #cea96a40;background:#0a211d66;
    min-height:48px;padding:.4em .72em;gap:.78em;text-align:left;flex:none;touch-action:pan-y
}
.jy-duel .jd-list button img{width:2.85em;height:2.85em;flex:none}
.jy-duel .jd-list button svg{color:var(--gold)}
.jy-duel .jd-list button .jd-copy{flex:1;gap:.12em}
.jy-duel .jd-list strong{font-size:1.08em;letter-spacing:.025em}
.jy-duel .jd-list small{color:var(--dim)}
.jy-duel .jd-list em{font-size:.9em}
.jy-duel .jd-done{text-align:center;padding:.3em 0}
.jy-duel .jd-done strong{display:block;font-size:2.15em;color:var(--gold);letter-spacing:.17em}
.jy-duel .jd-done h3{margin:.18em 0 .67em;font:500 1.18em var(--ser)}
.jy-duel .jd-done p{margin:0}
.jy-duel .jd-done img{width:6.4em;height:6.4em;object-fit:cover;border-radius:50%;margin:0 auto .62em;background:#24453f}
.jy-duel .jd-wait{position:absolute;inset:0;display:grid;place-content:center;color:var(--gold);text-align:center;gap:10px}
.jy-duel .jd-wait strong{font-size:1.7em}
@media (hover:hover) {
    .jy-duel button:hover:not(:disabled){filter:brightness(1.14);color:#ffe9ac}
    .jy-duel .jd-list button:hover:not(:disabled),.jy-duel .jd-btns button:hover:not(:disabled){background-color:#a8b97a2c}
}
@media (pointer:coarse) {.jy-duel kbd{display:none}}

@container duel (max-width:900px){
    .jy-duel .jd-btns kbd{display:none}
    .jy-duel .jd-top{gap:7px}
    .jy-duel .jd-goal{max-width:none}
    .jy-duel .jd-tools button{min-width:44px}
    .jy-duel .jd-rack{gap:.12em}
    .jy-duel .jd-actor{gap:.38em}
    .jy-duel .jd-actor img{width:3.4em;height:3.4em}
    .jy-duel .jd-actor .jd-meter{gap:.28em}
    .jy-duel .jd-actor strong{font-size:1.05em}
    .jy-duel .jd-panel{font-size:15px}
    .jy-duel .jd-call{font-size:14px}
    .jy-duel .jd-rail{flex-direction:row;max-width:100%;flex-wrap:wrap}
}
@container duel (max-width:600px) and (min-height:461px){
    .jy-duel .jd-top{flex-direction:column;align-items:stretch;gap:6px}
    .jy-duel .jd-goal{width:100%;gap:9px;padding:5px 9px 5px 6px}
    .jy-duel .jd-goal strong{font-size:17px}
    .jy-duel .jd-goal small{font-size:13px}
    .jy-duel .jd-goal .jd-copy{flex:1}
    .jy-duel .jd-tools{align-self:flex-end;gap:0;padding:1px 2px}
    .jy-duel .jd-tools button{height:42px;min-width:43px;gap:0}
    .jy-duel .jd-tools button svg{width:20px;height:20px}
    .jy-duel .jd-tools button small{font-size:12px}
    .jy-duel .jd-rail{left:var(--left);right:var(--right);gap:5px;top:calc(var(--top) + 60px)}
    .jy-duel .jd-ally{width:43px;height:43px;min-height:43px}
    .jy-duel.jd-many .jd-rail{top:calc(var(--top) + 111px)}
    .jy-duel .jd-low{gap:5px}
    .jy-duel .jd-rack{width:100%;flex-direction:column;padding:3px;gap:3px}
    .jy-duel .jd-actor{gap:.48em;padding:0 7px 0 2px;height:44px;width:100%}
    .jy-duel .jd-actor img{width:42px;height:42px}
    .jy-duel .jd-actor .jd-copy{display:grid;grid-template-columns:minmax(4em,.7fr) minmax(8em,1fr);align-items:center;gap:2px}
    .jy-duel .jd-actor strong{grid-row:1/3;font-size:16px}
    .jy-duel .jd-actor .jd-meter{grid-column:2}
    .jy-duel .jd-btns{width:100%;flex:none;border-top:1px solid #ad8c5645;padding-top:3px}
    .jy-duel .jd-btns button{padding:3px 0;height:55px;gap:2px;font-size:14px}
    .jy-duel .jd-btns button svg{width:24px;height:24px}
    .jy-duel .jd-call{font-size:14px;padding:5px 11px}
    .jy-duel .jd-call.jd-prompt{gap:6px;padding:3px 4px 3px 7px;min-height:49px;width:100%;justify-content:space-between}
    .jy-duel .jd-call img{width:37px;height:37px}
    .jy-duel .jd-call .jd-copy{flex:1;gap:3px}
    .jy-duel .jd-call strong{font-size:15px}
    .jy-duel .jd-call button{padding:.4em .65em;min-width:4em}
    .jy-duel .jd-panel{padding:.74em .88em 1em}
    .jy-duel .jd-actions{gap:6px}
    .jy-duel .jd-actions button{min-height:44px;padding:7px .66em;min-width:4.4em}
}
@container duel (max-width:370px) and (min-height:461px){
    .jy-duel .jd-call img{display:none}
    .jy-duel .jd-call strong{font-size:14px}
    .jy-duel .jd-call{font-size:13px}
    .jy-duel .jd-rail{gap:4px}
    .jy-duel .jd-ally{width:40px;height:40px;min-height:40px}
    .jy-duel .jd-actor strong small{display:none}
    .jy-duel .jd-actor{height:40px}
    .jy-duel .jd-actor img{height:38px;width:38px}
    .jy-duel .jd-btns button{height:47px;font-size:13px}
    .jy-duel .jd-btns button svg{width:21px;height:21px}
    .jy-duel .jd-actions{font-size:14px}
    .jy-duel .jd-list button{font-size:14px;gap:6px}
}
@container duel (max-height:460px){
    .jy-duel .jd-goal{padding:3px 6px;gap:6px}
    .jy-duel .jd-goal svg{display:none}
    .jy-duel .jd-goal strong{font-size:15px}
    .jy-duel .jd-goal small{font-size:12px}
    .jy-duel .jd-goal .jd-stamp{width:36px;height:36px}
    .jy-duel .jd-tools{padding:1px 2px}
    .jy-duel .jd-tools button{height:42px;min-width:43px;gap:0}
    .jy-duel .jd-tools button svg{width:19px;height:19px}
    .jy-duel .jd-tools button small{font-size:12px}
    .jy-duel .jd-rail{display:none}
    .jy-duel .jd-rack{padding:2px;gap:2px}
    .jy-duel .jd-actor{width:31%;height:46px;padding:0 3px}
    .jy-duel .jd-actor img{width:41px;height:41px}
    .jy-duel .jd-actor .jd-copy{gap:1px}
    .jy-duel .jd-actor strong{font-size:14px;line-height:1.12}
    .jy-duel .jd-actor small{font-size:11px}
    .jy-duel .jd-btns button{height:46px;gap:2px;padding:2px 3px;font-size:13px}
    .jy-duel .jd-btns button svg{width:21px;height:21px}
    .jy-duel .jd-low{gap:3px}
    .jy-duel .jd-call{font-size:13px;padding:2px 10px;min-height:22px}
    .jy-duel .jd-call.jd-prompt{padding:2px 3px 2px 6px;min-height:42px}
    .jy-duel .jd-call img{width:32px;height:32px}
    .jy-duel .jd-call button{padding:3px 12px}
    .jy-duel .jd-panel{font-size:14px;padding:9px 12px}
    .jy-duel .jd-panel h2{font-size:18px;margin-bottom:.3em;padding-bottom:4px}
    .jy-duel .jd-done img{display:none}
    .jy-duel .jd-actions{margin-top:.4em}
}
`;
