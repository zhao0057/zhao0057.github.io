// The board stays in the game canvas. Use native-sized controls for touch
// and an inert highlight above the pointer for mouse and pen.
let host, board, layer, dock, mark, hint, state, pointer, rays, targets, keyGuide;
let quick,quickStamp;
export function battlePicker(){
    return playing&&!layer.hidden&&(state?.mode==='aim'||state?.mode==='line');
}
export function battleSquarePicker(){
    return battlePicker()&&!!state?.orthogonal;
}
let finePad,fineHold,fineOpen=false;
let playing=false, compact=false, invalid=true, phone=false, wide=false, turn, score;
let phoneView,phonePick,phoneDrag,pin,toward,caption,floats,floatKey='';
let lens,radar,paper,teams,subject,home,atlas,mapDrag,toggleMap,folded=false,peekCell,mapSeat;
const sheet=`
#battle-layer.phone .duel-panel[data-page] button.pb-axis{
  width:50px;flex:none;min-height:40px;font-size:15px;color:var(--brass);padding:3px}
#battle-layer.phone .duel-panel[data-page][data-tight][data-nudge=true]{
  justify-content:center;min-height:158px;padding:7px 158px 7px 8px}
#battle-layer.phone .duel-panel[data-nudge=true] .pb-head{
  flex-direction:column;align-items:start;gap:3px;font-size:16px;justify-content:center}
#battle-layer.phone .duel-panel[data-nudge=true] .pb-help{font-size:13px;max-width:100%}
#battle-layer.phone .duel-panel[data-nudge=true] .pb-foot{
  display:grid;gap:4px;grid-template-columns:repeat(2,minmax(0,1fr))}
#battle-layer.phone .duel-panel[data-nudge=true] .pb-foot button{min-height:42px;font-size:16px}
#battle-layer.phone .duel-panel[data-nudge=true] .pb-foot button:only-of-type,
#battle-layer.phone .duel-panel[data-nudge=true] .pb-foot button:first-child:nth-last-child(2),
#battle-layer.phone .duel-panel[data-nudge=true] .pb-foot button.pb-commit{grid-column:1/-1}
#battle-layer.phone .duel-panel[data-page][data-nudge=true] .pb-head button{display:none}
#battle-layer.phone .pb-fine{
  position:absolute;left:calc(var(--pb-left) + var(--pb-width) - 18px);
  bottom:calc(var(--pb-bottom) + max(10px,env(safe-area-inset-bottom,0px)) + 9px);
  transform:translateX(-100%);display:grid;grid-template-columns:repeat(3,44px);gap:4px;
  pointer-events:auto;touch-action:none;user-select:none}
#battle-layer.phone .pb-fine button{
  color:#ffdc95;touch-action:none;min-height:44px;font:500 24px/1 var(--ui);
  border:1px solid #a18458aa; border-radius:6px;padding:0;background:#244c40}
#battle-layer.phone .pb-fine button:nth-child(even){background:#396757;color:#fff9e3}
#battle-layer.phone .pb-fine button:nth-child(5){font:500 14px/1 var(--ui);color:#ffd693;background:#112b27}
#battle-layer.phone .pb-fine button:active{box-shadow:inset 0 0 0 2px #ffdb91;color:#fff4da}


#battle-layer.square .duel-mark.cell:before{clip-path:inset(1px)}
#battle-layer.square .duel-mark.cell:after{
  clip-path:polygon(0 0,100% 0,100% 100%,0 100%,0 0,2px 2px,2px calc(100% - 2px),
      calc(100% - 2px) calc(100% - 2px),calc(100% - 2px) 2px,2px 2px,0 0)}
#battle-layer.square.phone .pb-fine button:nth-child(odd):not(:nth-child(5)){display:none}
#battle-layer.square.phone .pb-fine button:nth-child(2){grid-column:2;grid-row:1}
#battle-layer.square.phone .pb-fine button:nth-child(4){grid-column:1;grid-row:2}
#battle-layer.square.phone .pb-fine button:nth-child(5){grid-column:2;grid-row:2}
#battle-layer.square.phone .pb-fine button:nth-child(6){grid-column:3;grid-row:2}
#battle-layer.square.phone .pb-fine button:nth-child(8){grid-column:2;grid-row:3}
#battle-layer .duel-key-guide{
  position:absolute;bottom:.65%;left:50%;transform:translateX(-50%);white-space:nowrap;
  background:#0c211ee6;border-radius:4px;border-bottom:1px solid #b99d67;
  padding:.16em .78em;font:500 clamp(11px,1.18cqw,22px)/1.3 var(--ui);color:#f7dfae;
  letter-spacing:.04em;text-shadow:0 1px 1px #0b191b;pointer-events:none;
}

#battle-layer{position:fixed;pointer-events:none;z-index:1;color:#fbefd5;container-type:inline-size;font:15px/1.25 var(--ui)}
#battle-layer .duel-panel{position:absolute;pointer-events:auto;display:grid;gap:6px;background:linear-gradient(105deg,#102120fb,#112426f2);
 border:1px solid #b89b69;box-shadow:inset 0 0 0 3px #122629,inset 0 0 0 4px #927e5266,0 4px 13px #08111170;
 padding:10px;max-height:var(--duel-h);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin}
#battle-layer .duel-travel{font:14px/1.35 system-ui,sans-serif;font-variant-numeric:tabular-nums;
 text-align:center;color:#b2e3c9;letter-spacing:.015em;text-wrap:balance}
#battle-layer.phone .duel-travel{font-size:var(--small);margin:-1px 0;line-height:1.24}
#battle-layer .duel-list{display:grid;gap:5px;grid-template-columns:repeat(2,minmax(0,1fr));touch-action:pan-y}
#battle-layer button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:var(--duel-row,43px);width:100%;
 padding:4px 7px;color:inherit;background:#24423f;border:1px solid #556856;border-radius:3px;line-height:1.2;font-size:clamp(15px,1.9cqw,20px);
 touch-action:pan-y;-webkit-tap-highlight-color:transparent}
#battle-layer button:focus-visible{outline:2px solid #efcd83}
#battle-layer button[data-on=true]{color:#ffdc96;background:linear-gradient(110deg,#704826,#573a23);border-color:#cd9859}
#battle-layer button[data-main=true]{background:#88392be8;border-color:#d99463;color:#ffebc4}
#battle-layer button:active{background:#935324;border-color:#ffe3a5;color:#fff9d2}
#battle-layer button:disabled{opacity:.66}
#battle-layer button[data-required=true]:disabled{opacity:1;background:#4a3723;color:#f6d98c}
#battle-layer .duel-vitals{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:0 3px 5px}
#battle-layer .duel-vitals .who{display:flex;align-items:center;gap:.7em;grid-column:1/-1;color:#f1cd8c;font:600 19px/1.3 var(--serif)}
#battle-layer .duel-vitals .who span{color:#a7ddce;font:14px/1.25 var(--ui)}
#battle-layer .duel-vitals .who .foe{color:#f09875}
#battle-layer .duel-vitals .who small{margin-left:auto;font-size:15px;color:#edc591}
#battle-layer .duel-meter{display:grid;grid-template-columns:auto auto;gap:4px;color:#d8d1b9;font-size:13px}
#battle-layer .duel-meter small{text-align:right;font-size:13px;color:#f8efdf}
#battle-layer .duel-meter i{grid-column:1/-1;display:block;background:#32433f;height:4px;overflow:hidden}
#battle-layer .duel-meter i:before{content:"";width:var(--bar);height:100%;display:block;background:var(--tone)}
#battle-layer .duel-report{text-align:center;font-size:17px;padding:3px;color:var(--gold)}
#battle-layer .duel-mark.finger span{font-size:14px;bottom:calc(100% + 46px);top:auto}
#battle-layer .duel-mark.finger.low span{bottom:auto;top:calc(100% + 34px)}
#battle-layer b{font-weight:500;letter-spacing:.05em}
#battle-layer small{color:#d1d9c6;font:12px/1.3 var(--ui);white-space:nowrap}
#battle-layer .duel-title{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px;color:#f6ce8a;
 font:600 clamp(16px,2.3cqw,22px)/1.22 var(--serif)}
#battle-layer [data-page=roster]{top:50%;left:50%;transform:translate(-50%,-50%);width:min(76%,580px);max-height:90%}
#battle-layer [data-page=roster] .duel-list{grid-template-columns:1fr}
#battle-layer [data-page=roster] button{justify-content:space-between;min-height:clamp(39px,6cqw,53px);padding-inline:12px}
#battle-layer [data-page=roster] button[data-main]{justify-content:center}
#battle-layer [data-page=roster]{grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden}
#battle-layer [data-page=roster] .duel-list{overflow:auto;overscroll-behavior:contain}
#battle-layer [data-page=roster] .duel-list[data-crowd=true]{grid-template-columns:repeat(2,minmax(0,1fr))}
#battle-layer [data-page=roster] .duel-list[data-crowd=true] button{display:grid;grid-template-columns:1fr auto;
 gap:3px;min-height:49px;padding-inline:8px;align-content:center;text-align:left}
#battle-layer [data-page=roster] .duel-list[data-crowd=true] button small{grid-row:2;grid-column:1/-1}
#battle-layer [data-page=roster] .duel-list[data-crowd=true] button strong{grid-row:1;grid-column:2;font-size:13px}
#battle-layer [data-page=roster] strong{font-size:14px;color:#a5c7b8;font-weight:500}
#battle-layer [data-page=roster] [data-on=true] strong{color:#ffd58c}
#battle-layer [data-page=orders],#battle-layer [data-page=skills]{left:2.2%;top:12%;width:clamp(165px,25%,310px);max-height:66%}
#battle-layer [data-page=orders] b{letter-spacing:.24em}
#battle-layer [data-page=skills]{width:clamp(215px,36%,445px);max-height:78%}
#battle-layer [data-page=skills] button{font-size:clamp(14px,1.75cqw,19px)}
#battle-layer [data-page=skills] .duel-list[data-short=true]{grid-template-columns:1fr}
#battle-layer [data-page=line]{left:2.2%;top:12%;width:clamp(186px,28%,344px);max-height:66%}
#battle-layer [data-page=line] button{display:grid;gap:1px}
#battle-layer [data-page=line] .duel-title{flex-wrap:wrap;font-size:clamp(16px,1.8cqw,22px)}
#battle-layer [data-page=line] button[data-glow=true]{border-color:#f9db91;background:#994322}
#battle-layer [data-page=aim]{bottom:3%;left:50%;transform:translateX(-50%);width:clamp(210px,36%,490px);max-height:31%}
#battle-layer [data-page=aim] .duel-title{font-size:clamp(14px,1.7cqw,21px);justify-content:center}
#battle-layer [data-page=aim] .duel-list{grid-template-columns:repeat(2,minmax(0,1fr))}
#battle-layer:not(.below) [data-page=aim].walk{width:clamp(107px,18%,186px);padding:6px;gap:3px}
#battle-layer:not(.below) [data-page=aim][data-placed]{left:var(--aim-x,2.2%);top:var(--aim-y,12%);bottom:auto;transform:none}
#battle-layer:not(.below) [data-page=aim][data-placed=narrow]{width:var(--rail,100px);padding:4px;gap:4px;max-height:63%;
 grid-template-rows:auto minmax(0,1fr);overflow:hidden}
#battle-layer:not(.below) [data-page=aim][data-placed=narrow] .duel-list{grid-template-columns:1fr;grid-auto-rows:max-content;align-content:start;overflow-y:auto;overscroll-behavior:contain}
#battle-layer:not(.below) [data-page=aim][data-placed=narrow] button{padding-inline:1px;font-size:clamp(14px,1.8cqw,18px)}
#battle-layer:not(.below) [data-page=aim][data-placed=narrow] button b{letter-spacing:.015em}
#battle-layer:not(.below) [data-page=aim][data-placed=narrow] button small{font-size:clamp(11px,1.62cqw,15px);white-space:nowrap}
#battle-layer:not(.below) [data-page=aim] button.duel-switch{order:-2;color:#f6d292;min-height:36px}
#battle-layer:not(.below) [data-page=aim][data-placed=narrow] button[data-main]{position:sticky;top:0;z-index:1;background:#843c2e}
#battle-layer:not(.below) [data-page=aim][data-placed=narrow] .duel-title{font-size:clamp(14px,1.84cqw,18px);text-align:center;padding-inline:0}
#battle-layer [data-page=aim] button:only-child{grid-column:1 / -1}
#battle-layer [data-page=aim] [data-action="4"]{display:grid;gap:1px;padding:4px}
#battle-layer [data-page=aim] [data-action="2"]{order:-1}
#battle-layer [data-page=auto],#battle-layer [data-page=result]{bottom:4%;right:3%;padding:6px}
#battle-layer [data-page=result]{left:50%;right:auto;transform:translateX(-50%);min-width:155px}
#battle-layer [data-page=auto] button,#battle-layer [data-page=result] button{min-height:43px;padding-inline:19px}
#battle-layer:not(.below) [data-page=orders] .duel-title,#battle-layer:not(.below) [data-page=skills] .duel-title,
#battle-layer:not(.below) [data-page=aim] .duel-title small{display:none}
#battle-layer.below .duel-panel{top:calc(100% + 13px);bottom:auto;left:50%;right:auto;transform:translateX(-50%);width:min(95%,540px);
 max-height:var(--duel-space);gap:9px;padding:12px;--duel-row:46px}
#battle-layer.below .duel-list{gap:7px}
#battle-layer.below [data-page=orders] .duel-list{grid-template-columns:repeat(3,minmax(0,1fr))}
#battle-layer.below [data-page=orders] .duel-list button:last-child:nth-child(3n+1){grid-column:1/-1}
#battle-layer.below .duel-title{justify-content:space-between;font:600 19px/1.3 var(--serif)}
#battle-layer.below .duel-panel button{font-size:17px}
#battle-layer .duel-mark{position:absolute;background:#f1ca7630;box-shadow:inset 0 0 0 1.6px #eaca8dbe;pointer-events:none}
#battle-layer .duel-mark.cell{box-shadow:none;background:none}
#battle-layer .duel-mark.cell:before{content:"";position:absolute;inset:0;background:#f1ce8055;
 clip-path:polygon(0 50%,50% 0,100% 50%,50% 100%);}
#battle-layer .duel-mark.cell:after{content:"";position:absolute;inset:0;background:#fff0b4;
 clip-path:polygon(0 50%,50% 0,100% 50%,50% 100%,0 50%,4% 50%,50% 96%,96% 50%,50% 4%,4% 50%,0 50%)}
#battle-layer .duel-mark.ray:before{background:#eeb25e36}
#battle-layer .duel-mark.ray:after{background:#edbc6e8c}
#battle-layer .duel-mark.ray.hit:before{background:#ef642755}
#battle-layer .duel-mark.ray.hit:after{background:#ff8656}
#battle-layer .duel-mark.ray.lit:after{background:#fffac6}
#battle-layer .duel-mark.ray.lit:before{background:#f7a02796}
#battle-layer .duel-mark.splash:after{background:#ffddb9}
#battle-layer .duel-mark.splash:before{background:#fd612366}
#battle-layer .duel-mark span{position:absolute;bottom:calc(100% + clamp(47px,9cqw,184px));left:50%;transform:translateX(-50%);
 background:#122523f5;color:#ffdf99;padding:.4em .65em;border:1px solid #b7935b;white-space:nowrap;font-size:clamp(13px,1.32cqw,24px);
 transform:translateX(clamp(calc(6px - var(--mark-center)), -50%, calc(100cqw - var(--mark-center) - 100% - 6px)))}
#battle-layer .duel-mark span:empty{display:none}
#battle-layer .duel-mark.low span{bottom:auto;top:105%}
/* Show travel cost on the title line. Keep the tile itself picked out
   under the cursor without covering any fighter in the row above. */
#battle-layer .duel-mark.stride:not(.finger) span{
  bottom:auto;top:calc(3.9cqw - var(--mark-y));left:calc(50% + var(--stride-x,50cqw) - var(--mark-center));
  transform:translate(-50%,-50%);border-radius:4px;letter-spacing:.035em
}
@media(prefers-reduced-motion:no-preference){#battle-layer button{transition:background-color .09s}}

/* On short touch landscapes the game board is usually letterboxed.
   Let the controls use part of each gutter, without moving the board. */
#battle-layer.wide{
  --dw-safe-l:env(safe-area-inset-left,0px);--dw-safe-r:env(safe-area-inset-right,0px);
  --dw-left:calc(max(10px,var(--dw-safe-l) + 6px) - var(--dw-gutter-l));
  --dw-right:calc(max(10px,var(--dw-safe-r) + 6px) - var(--dw-gutter-r));
  --dw-base:max(9px,env(safe-area-inset-bottom,0px) + 5px);
  --duel-row:clamp(42px,11.8dvh,52px)!important;
  --dw-width:clamp(210px,35cqw,275px);
  --dw-card:linear-gradient(120deg,#173934fc,#102626f7);
  --dw-ink:#f5eddb;--dw-gold:#ebc987;--dw-jade:#a5e2ce;
  font-variant-numeric:tabular-nums
}
#battle-layer.wide .duel-panel{padding:8px;color:var(--dw-ink);background:var(--dw-card)}
#battle-layer.wide button{font:600 clamp(16px,2.5cqw,19px)/1.25 var(--serif);padding:4px 6px}
#battle-layer.wide [data-page=orders],#battle-layer.wide [data-page=skills],#battle-layer.wide [data-page=line]{
  left:var(--dw-left);top:auto;bottom:var(--dw-base);
  width:clamp(164px,27cqw,224px);max-height:calc(100% - 38px - var(--dw-base));gap:5px
}
#battle-layer.wide [data-page=orders]{
  left:calc(var(--dw-left) + var(--dw-width) + 7px);right:var(--dw-right);width:auto;
  height:calc(2 * var(--duel-row) + 23px)
}
#battle-layer.wide [data-page=orders] b{letter-spacing:.06em}
#battle-layer.wide [data-page=orders] .duel-list{gap:5px;grid-template-columns:repeat(var(--dw-cols),minmax(0,1fr))}
#battle-layer.wide [data-page=orders] .duel-list[data-odd=true] button:last-child{grid-column:span 2}
#battle-layer.wide [data-page=orders] button{white-space:nowrap;padding-inline:3px}
#battle-layer.wide [data-page=orders] button svg{
  width:clamp(18px,3.2cqw,24px);fill:none;stroke:var(--dw-gold);stroke-width:1.8;
  stroke-linecap:round;stroke-linejoin:round
}
@container (max-width:640px){#battle-layer.wide [data-page=orders] button svg{display:none}}
#battle-layer.wide [data-page=skills]{
  width:clamp(224px,34cqw,300px);grid-template-rows:minmax(0,1fr) auto;overflow:hidden
}
#battle-layer.wide [data-page=skills] .duel-list{overflow-y:auto;overscroll-behavior:contain}
#battle-layer.wide [data-page=skills] button{font-size:16px}
#battle-layer.wide [data-page=line]{width:clamp(188px,31cqw,270px)}
#battle-layer.wide [data-page=line] .duel-title small{display:none}
#battle-layer.wide [data-page=line] button small{font-size:14px}
#battle-layer.wide [data-page=auto]{left:var(--dw-left);right:auto;bottom:var(--dw-base)}
#battle-layer.wide [data-page=aim][data-placed=narrow] [data-action="4"]{grid-template-columns:minmax(0,1fr)}
#battle-layer.wide [data-page=aim][data-placed=narrow] button small{
  font-size:14px;white-space:normal;word-break:keep-all;overflow-wrap:anywhere
}
#battle-layer.wide [data-page=aim] button.duel-switch{min-height:42px}
/* Leave both edges of a tightly framed spell grid available. */
#battle-layer.wide [data-page=aim][data-placed=strip]{
  --back:max(var(--dw-caption),11.7cqw);left:max(3px,var(--dw-safe-l));top:env(safe-area-inset-top,0px);
  display:block;padding:0 0 0 calc(var(--back) + 4px);overflow:hidden;touch-action:pan-x;
  width:calc(40.6% - var(--dw-safe-l));height:40px;border:none;background:none;box-shadow:none
}
#battle-layer.wide [data-placed=strip]:has(button:only-child){width:var(--back);padding:0}
#battle-layer.wide [data-placed=strip] .duel-title{
  position:absolute;z-index:1;left:0;top:2px;width:var(--back);padding:0;pointer-events:none;
  white-space:nowrap;overflow:hidden;font:500 14px/17px var(--serif)
}
#battle-layer.wide [data-placed=strip] .duel-list{
  display:flex;overflow:auto hidden;scrollbar-width:none;gap:3px;touch-action:pan-x;
  overscroll-behavior:contain;scroll-snap-type:x mandatory
}
#battle-layer.wide [data-placed=strip] .duel-list:after{
  content:"";position:absolute;pointer-events:none;left:calc(var(--back) + 4px);bottom:0;
  background:#efc576;width:var(--dw-thumb,0px);height:2px;transform:translateX(var(--dw-shift,0px))
}
#battle-layer.wide [data-placed=strip] button{
  flex:0 0 calc(50% - 1.5px);min-width:max-content;width:auto;min-height:40px;gap:0;line-height:17px;
  touch-action:pan-x;padding:1px 2px;scroll-snap-align:start
}
#battle-layer.wide [data-placed=strip] button[data-main]{
  position:absolute;left:0;top:0;width:var(--back);padding-top:17px
}
#battle-layer.wide [data-placed=strip] button small{font-size:14px;line-height:16px}
#battle-layer.wide [data-page=roster]{
  width:min(calc(100% - 104px),690px);max-height:min(96%,calc(100% - env(safe-area-inset-bottom,0px) * 2));
  padding:clamp(9px,1.8cqw,15px);gap:clamp(5px,1.8dvh,9px)
}
#battle-layer.wide [data-page=roster][data-solo=true]{width:min(76%,460px)}
#battle-layer.wide [data-page=roster] .duel-title{font:600 clamp(19px,3.3cqw,24px)/1.2 var(--serif)}
#battle-layer.wide [data-page=roster] .duel-title small{font-size:14px;color:var(--dw-jade)}
#battle-layer.wide [data-page=roster] .duel-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#battle-layer.wide [data-page=roster] .duel-list button{
  --size:clamp(47px,14.8dvh,75px);
  display:grid;grid-template-columns:var(--size) minmax(0,1fr) auto;grid-template-rows:auto auto;
  column-gap:clamp(6px,1.55cqw,13px);row-gap:3px;align-content:center;min-height:calc(var(--size) + 12px);
  text-align:left;padding:5px clamp(7px,1.6cqw,14px) 5px 6px;
  background:#1d3937;border:1px solid #82967e6e
}
#battle-layer.wide [data-page=roster] .duel-list button[data-on=true]{
  background:linear-gradient(102deg,#664326,#503724);border-color:#caa062;color:#ffdaa0
}
#battle-layer.wide [data-page=roster] .duel-list button:only-child{
  --size:clamp(82px,25dvh,123px);grid-column:1/-1;padding-inline:14px 22px;column-gap:20px
}
#battle-layer.wide .pb-avatar{
  display:block;grid-column:1;grid-row:1/3;width:var(--size);height:var(--size);flex:none;
  border:1px solid #e3c47c59;background:radial-gradient(ellipse at 53% 65%,#b99a69,#4d3729);border-radius:3px
}
#battle-layer.wide [data-page=roster] .duel-list button b{
  grid-column:2;grid-row:1;align-self:end;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font:600 clamp(17px,2.7cqw,21px)/1.18 var(--serif)
}
#battle-layer.wide [data-page=roster] .duel-list button small{
  grid-column:2;grid-row:2;align-self:start;color:#ede6d5;font-size:clamp(14px,2.15cqw,17px)
}
#battle-layer.wide [data-page=roster] .duel-list button strong{
  grid-column:3;grid-row:1/3;align-self:center;font:500 clamp(14px,2.15cqw,17px)/1.25 var(--ui)
}
#battle-layer.wide [data-page=roster] .duel-list button:only-child b{font-size:24px}
#battle-layer.wide [data-page=roster] .duel-list button:only-child small{font-size:17px}
#battle-layer.wide [data-page=roster] button[data-main]{font:600 18px/1.24 var(--serif);min-height:44px}
#battle-layer.wide .dw-score{
  position:absolute;right:var(--dw-inset);top:3.4%;display:flex;gap:11px;align-items:center;
  background:#0c211feb;padding:5px 11px;border-inline-end:2px solid #bc9c62;
  color:var(--dw-jade);font:500 clamp(14px,2.14cqw,17px)/1.24 var(--ui)
}
#battle-layer.wide .dw-score[data-cast=true]{
  top:auto;bottom:var(--dw-base);right:calc(var(--dw-right) + var(--dw-width) + 6px)
}
#battle-layer.wide .dw-score span+span{padding-left:11px;border-left:1px solid #c4a4707d;color:#ffaf86}
#battle-layer.wide .dw-card{
  position:absolute;bottom:var(--dw-base);right:var(--dw-right);display:grid;
  width:var(--dw-width);grid-template-columns:var(--size) minmax(0,1fr);
  align-items:center;gap:2px 8px;padding:7px 9px;
  --size:clamp(58px,9.8cqw,76px);background:var(--dw-card);border:1px solid #ad945e;
  box-shadow:inset 0 0 0 3px #122629,inset 0 0 0 4px #927e5266,0 4px 13px #08111150
}
#battle-layer.wide .dw-card[data-orders=true]{
  left:var(--dw-left);right:auto;height:calc(2 * var(--duel-row) + 23px)
}
#battle-layer.wide .dw-head{grid-column:2;display:flex;align-items:center;justify-content:space-between;gap:6px}
#battle-layer.wide .dw-head b{
  color:var(--dw-gold);font:600 clamp(17px,2.8cqw,21px)/1.18 var(--serif);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap
}
#battle-layer.wide .dw-head span{color:var(--dw-jade);font:500 15px/1.25 var(--ui)}
#battle-layer.wide .dw-head span.foe{color:#ffac87}
#battle-layer.wide .dw-card .pb-avatar{grid-row:1/3}
#battle-layer.wide .dw-bars{display:grid;gap:1px;align-content:center}
#battle-layer.wide .dw-meter{
  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:4px;color:var(--dw-ink);
  font:500 clamp(14px,2.05cqw,16px)/1.12 var(--ui)
}
#battle-layer.wide .dw-meter span+span{grid-column:3;text-align:right}
#battle-layer.wide .dw-meter i{grid-row:1;grid-column:2;height:3px;background:#061917}
#battle-layer.wide .dw-meter i:before{display:block;content:'';width:var(--bar);height:100%;background:var(--tone)}
#battle-layer.wide .dw-card .duel-travel{
  grid-column:1/-1;border-top:1px solid #d0b37346;padding-top:2px;font-size:14px;line-height:1.1
}

/* Phone battles keep the full-height view, with a small folding command
   sheet anchored to the visible stage rather than the cropped game canvas. */
#battle-layer.phone{clip-path:inset(var(--pb-crop));--brass:#eccc8d;--page:#f5eddb}
#battle-layer.phone .duel-mark>span{display:none}
#battle-layer.phone .duel-panel[data-page]{
  --gap:7px;--face:50px;--row:54px;--font:17px;--small:13px;
  --edge:#d0b37354;--trim:#aa895e;--leaf:#b0dfcd;
  container-type:inline-size;position:absolute;display:flex;flex-direction:column;gap:var(--gap);
  left:calc(var(--pb-left) + 10px);bottom:calc(var(--pb-bottom) + max(10px,env(safe-area-inset-bottom,0px)));
  top:auto;right:auto;transform:none;width:calc(var(--pb-width) - 20px);min-width:0;
  max-height:min(54dvh,calc(var(--pb-height) * .54));height:auto;margin:0;padding:8px 10px;
  overflow:hidden;touch-action:pan-y;pointer-events:auto;
  border:1px solid #c8a76bb0;border-radius:10px;
  box-shadow:inset 0 1px 0 #fff1c22e,0 3px 12px #09171375;
  color:var(--page);font:var(--font)/1.24 var(--serif);
  background:linear-gradient(119deg,#193c34f5,#102c29f5 56%,#102422f5)}
#battle-layer.phone .duel-panel[data-page][data-tight=true]{
  --gap:5px;--face:42px;--row:49px;--font:16px;--small:12px;padding:6px 7px}
#battle-layer.phone .duel-panel[data-page][data-page=roster]{max-height:min(68dvh,calc(var(--pb-height) * .68))}
#battle-layer.phone .duel-panel[data-page] b{font-weight:500;letter-spacing:.04em;white-space:nowrap}
#battle-layer.phone .duel-panel[data-page] small{
  font:var(--small)/1.2 var(--ui);color:#ddcfaf;white-space:nowrap;font-variant-numeric:tabular-nums}
#battle-layer.phone .duel-panel[data-page] button{
  flex:1;display:flex;min-width:0;min-height:44px;align-items:center;justify-content:center;
  background:#2a4b42cc;border:1px solid #9fb99a30;border-radius:6px;gap:5px;padding:4px;
  font:var(--font)/1.2 var(--serif);color:var(--page);cursor:pointer;-webkit-tap-highlight-color:transparent}
#battle-layer.phone .duel-panel[data-page] button svg{
  flex:none;width:22px;height:auto;aspect-ratio:1;fill:none;stroke:currentColor;stroke-linejoin:round;
  stroke-width:1.7;stroke-linecap:round;color:var(--brass)}
#battle-layer.phone .pb-profile{display:flex;align-items:center;gap:8px;flex:1;min-width:0}
#battle-layer.phone .pb-avatar{
  display:block;width:var(--face);aspect-ratio:1;flex:none;
  background:radial-gradient(ellipse at 50% 78%,#ae7d43b0,#42624c66 70%);
  border-bottom:1px solid var(--brass);border-radius:50% 50% 5px 5px}
#battle-layer.phone .pb-status{display:grid;flex:1;gap:5px;min-width:0}
#battle-layer.phone .pb-name{
  display:flex;align-items:center;gap:7px;min-width:0;color:var(--brass)}
#battle-layer.phone .pb-name b{
  font:500 19px/1.14 var(--serif);max-width:8em;overflow:hidden;text-overflow:ellipsis}
#battle-layer.phone .pb-name span{
  color:var(--leaf);white-space:nowrap;font:var(--small)/1.1 var(--ui)}
#battle-layer.phone .pb-name span.foe{color:#ffac87}
#battle-layer.phone .pb-name small:last-child{margin-left:auto}
#battle-layer.phone .pb-bars{display:flex;align-items:center;gap:9px}
#battle-layer.phone .pb-stat{display:grid;flex:auto;min-width:0;gap:3px}
#battle-layer.phone .pb-stat>i{height:3px;overflow:hidden;background:#081d1b;border-radius:2px}
#battle-layer.phone .pb-stat>i:before{display:block;content:'';height:100%;width:var(--amount);background:var(--tone)}
#battle-layer.phone .duel-panel[data-page] .pb-stat small{font-size:clamp(11.5px,3.5cqw,14px);color:#f6efdb}
#battle-layer.phone .pb-scroll{
  flex:0 1 auto;display:grid;align-content:start;grid-template-columns:repeat(2,minmax(0,1fr));
  min-height:0;max-height:calc(var(--row) * 3 + var(--gap) * 2);
  grid-auto-rows:var(--row);gap:var(--gap);overflow-y:auto;overscroll-behavior:contain;
  touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#a08d5b transparent}
#battle-layer.phone .pb-scroll.roster{
  --row:clamp(61px,9dvh,86px)}
#battle-layer.phone .pb-scroll.roster.single{--row:clamp(91px,16dvh,144px)}
#battle-layer.phone .pb-scroll.single,#battle-layer.phone .pb-scroll button:last-child:nth-child(odd){grid-column:1/-1}
#battle-layer.phone .duel-panel[data-page] .pb-scroll button{
  min-height:var(--row);position:relative;gap:7px;justify-content:flex-start;padding:4px 7px}
#battle-layer.phone .duel-panel[data-page] .pb-scroll button:last-child:nth-child(odd),
#battle-layer.phone .duel-panel[data-page] .pb-scroll.skills button,
#battle-layer.phone .duel-panel[data-page] .pb-scroll.rays button{justify-content:center}
#battle-layer.phone .duel-panel[data-page] .pb-scroll.skills button>div,
#battle-layer.phone .duel-panel[data-page] .pb-scroll.rays button>div{text-align:center}
#battle-layer.phone .duel-panel[data-page] .pb-scroll button[data-on=true]{
  background:linear-gradient(114deg,#694620ed,#513822cd);color:#ffdf9f;border-color:#d0a35e}
#battle-layer.phone .pb-scroll .pb-avatar{width:clamp(32px,10cqw,46px)}
#battle-layer.phone .pb-scroll.roster .pb-avatar{width:clamp(38px,12cqw,57px)}
#battle-layer.phone .pb-scroll.roster.single .pb-avatar{width:calc(var(--row) * .8)}
#battle-layer.phone .pb-scroll button>div{display:grid;align-content:center;text-align:left;gap:3px;min-width:0}
#battle-layer.phone .pb-scroll button>div b{
  max-width:100%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;font-size:clamp(15px,4.35cqw,19px)}
#battle-layer.phone .duel-panel[data-page] .pb-scroll button small{font-size:clamp(11.5px,3.5cqw,14px)}
#battle-layer.phone .duel-panel[data-page] .pb-scroll button strong{
  position:absolute;top:0;left:0;padding:2px 3px;color:#ffe1af;background:#943a28;
  font:11px/1.15 var(--ui);border-radius:5px 1px;letter-spacing:.05em}
#battle-layer.phone .pb-scroll.roster.single button>div b{font-size:23px}
#battle-layer.phone .duel-panel[data-page] .pb-scroll.roster.single button strong{
  padding:4px 7px;font-size:13px}
#battle-layer.phone .pb-head,#battle-layer.phone .pb-row,#battle-layer.phone .pb-foot,
#battle-layer.phone .pb-primary{display:flex;align-items:center;flex:none;gap:var(--gap)}
#battle-layer.phone .pb-head{
  color:var(--brass);font:500 18px/1.25 var(--serif);min-height:36px;gap:9px}
#battle-layer.phone .pb-head>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#battle-layer.phone .pb-head>span:before{
  display:inline-block;content:'';width:6px;height:6px;background:#c95535;box-shadow:0 0 0 1px #f2905c;
  transform:rotate(45deg);margin:0 10px 3px 4px;flex:none}
#battle-layer.phone .pb-head>i{height:1px;flex:1;background:linear-gradient(90deg,#d0b37370,var(--edge))}
#battle-layer.phone .duel-panel[data-page] .pb-head small span:first-child{color:var(--leaf)}
#battle-layer.phone .duel-panel[data-page] .pb-head small span+span{color:#f6a176;margin-left:8px}
#battle-layer.phone .duel-panel[data-page] button.pb-main{
  flex:1.5;box-shadow:inset 0 0 0 2px #671e1633;
  background:linear-gradient(120deg,#b04730,#963623);border-color:#df985cc9;color:#ffefcc}
#battle-layer.phone .duel-panel[data-page] .pb-primary button:first-child{
  background:linear-gradient(120deg,#386353,#1a443e);border-color:#cfa87480}
#battle-layer.phone .duel-panel[data-page] .pb-primary button.pb-main{
  background:linear-gradient(120deg,#b04730,#963623);border-color:#df985cc9}
#battle-layer.phone .duel-panel[data-page] .pb-primary button{
  flex:1.4;padding-inline:3px;min-height:clamp(45px,6dvh,56px)}
#battle-layer.phone .duel-panel[data-page] .pb-primary button:nth-last-child(-n+2){flex:1}
#battle-layer.phone .duel-panel[data-page] button.pb-alt{color:var(--brass)}
#battle-layer.phone .pb-more{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--gap)}
#battle-layer.phone .duel-panel[data-page] button.pb-fold{
  flex:none;width:44px;background:transparent;color:var(--brass);border:0;padding:0}
#battle-layer.phone .duel-panel[data-page] button.pb-fold svg{width:24px}
#battle-layer.phone .duel-panel[data-page][data-fold=true]{
  width:fit-content;min-width:84px;bottom:calc(var(--pb-bottom) + max(10px,env(safe-area-inset-bottom,0px)));
  left:calc(var(--pb-left) + var(--pb-width) - 10px);transform:translateX(-100%);padding:0 9px}
#battle-layer.phone .duel-panel[data-page][data-fold=true]>*:not(.pb-unfold){display:none}
#battle-layer.phone .duel-panel[data-page] .pb-unfold{background:none;border:0;color:var(--brass);min-width:65px}
#battle-layer.phone .pb-help{color:#e0d4b3;font:var(--small)/1.34 var(--ui);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#battle-layer.phone .pb-head .pb-help{margin-right:auto}
#battle-layer.phone .pb-floats{
  position:absolute;left:var(--pb-left);top:var(--pb-top);
  width:var(--pb-width);height:var(--pb-height);pointer-events:none}
#battle-layer.phone .pb-floats>span{
  position:absolute;display:block;white-space:nowrap;transform:translate(-50%,-50%);
  font:700 1em/1.12 var(--ui);font-variant-numeric:tabular-nums;
  -webkit-text-stroke:.135em #231513;paint-order:stroke fill;text-shadow:0 .06em .08em #131a14d1}
#battle-layer.phone .pb-caption{
  position:absolute;top:calc(var(--pb-top) + env(safe-area-inset-top,0px) + 13px);left:calc(var(--pb-left) + 11px);
  max-width:calc(var(--pb-width) - 126px);pointer-events:none;overflow:hidden;white-space:nowrap;
  text-overflow:ellipsis;line-height:1.28;
  border-left:2px solid var(--brass);padding:5px 17px 5px 10px;
  background:linear-gradient(90deg,#0b231fee,#142d29cf 79%,#19363280);color:#fff0d0;
  font:clamp(16px,2.2dvh,22px)/1.3 var(--serif);letter-spacing:.08em;text-shadow:0 1px 2px #081715}
#battle-layer.phone .pb-caption.cast,#battle-layer.phone .pb-caption.result{
  left:calc(var(--pb-left) + var(--pb-width) * .5);transform:translateX(-50%);
  border:0;text-align:center;max-width:calc(var(--pb-width) - 126px);width:max-content;
  background:linear-gradient(90deg,#0d211f00,#10261fe9 18%,#10261fe9 82%,#0d211f00);
  padding:7px 16px;color:#ffda93;letter-spacing:.10em;
  font-size:clamp(15px,min(3.5dvh,calc((var(--pb-width) - 164px) / var(--letters))),27px)}
#battle-layer.phone .pb-caption.cast{left:calc(var(--pb-left) + var(--pb-width) * .5 - 28px);max-width:calc(var(--pb-width) - 174px)}
#battle-layer.phone .pb-caption.result{
  width:var(--pb-width);max-width:none;top:calc(var(--pb-top) + var(--pb-height) * .285);transform:translate(-50%,-50%);
  background:linear-gradient(90deg,#0d211f9c,#10261ff0 20%,#10261ff0 80%,#0d211f9c);
  padding:18px 11px;white-space:normal;overflow-wrap:anywhere;text-wrap:balance;
  font-size:clamp(17px,min(5.3dvh,calc((var(--pb-width) - 32px) / var(--letters))),33px)}
#battle-layer.phone .duel-panel[data-page] .pb-row button.pb-main{flex:none;width:5.3em}
#battle-layer.phone .pb-row .pb-name b{font-size:17px}
#battle-layer.phone .pb-row .pb-name small{overflow:hidden;text-overflow:ellipsis}
#battle-layer.phone .duel-panel[data-page] button:disabled{opacity:.56}
#battle-layer.phone .duel-panel[data-page] button:disabled[data-required=true]{opacity:1}
#battle-layer.phone .duel-panel[data-page] button:is(:active,:focus-visible):not(:disabled),
#battle-layer.phone .duel-panel[data-page] button[data-glow=true]{
  background:#8a3a25;color:#fff5d8;box-shadow:inset 0 0 0 1.5px #ffcd84}
#battle-layer.phone .duel-panel[data-page][data-tight=true] .pb-scroll button{padding:4px;gap:5px}
#battle-layer.phone .duel-panel[data-page][data-tight=true] .pb-scroll button small{font-size:11.5px}
#battle-layer.phone .duel-panel[data-page][data-tight=true] button svg{width:19px}
#battle-layer.phone .duel-panel[data-page][data-tight=true] .pb-more button svg{display:none}
#battle-layer.phone .duel-panel[data-page][data-tight=true] .pb-primary button{gap:3px}
#battle-layer.phone .duel-panel[data-page][data-tight=true] .pb-name b{font-size:17px}
#battle-layer.phone .duel-panel[data-page][data-tight=true] .pb-bars{gap:6px}
#battle-layer.phone .duel-panel[data-page][data-tight=true] .pb-stat small{font-size:11.5px}
/* A portrait-locked phone can be turned sideways mid-turn. Back belongs
   beside the title here so both rows of the direction pad stay usable. */
#battle-layer.phone .duel-panel:is([data-page=line],[data-page=skills])[data-short=true][data-fold=false]{
  display:grid;grid-template-columns:minmax(0,1fr) 66px;grid-template-rows:44px auto;
  --row:clamp(44px,calc(var(--pb-height) * .15),49px);max-height:none}
#battle-layer.phone .duel-panel:is([data-page=line],[data-page=skills])[data-short=true] .pb-head{min-width:0}
#battle-layer.phone .duel-panel:is([data-page=line],[data-page=skills])[data-short=true] .pb-head small{display:none}
#battle-layer.phone .duel-panel:is([data-page=line],[data-page=skills])[data-short=true] .pb-foot{grid-area:1/2}
#battle-layer.phone .duel-panel[data-short=true] .pb-scroll:is(.rays,.skills){
  grid-area:2/1/3/-1;max-height:max(calc(var(--row) * 2 + var(--gap)),calc(var(--pb-height) * .54 - 63px))}
#battle-layer.phone .duel-panel[data-page=orders][data-short=true]{max-height:none}
#battle-layer.phone .duel-panel[data-page=orders][data-tight=true] .pb-more:has(button:last-child:nth-child(4)){
  grid-template-columns:repeat(4,minmax(0,1fr))}
#battle-layer.phone .duel-panel[data-page=orders][data-tight=true] .pb-more button:last-child:nth-child(4){grid-column:auto}
#battle-layer.phone .pb-toward{
  position:absolute;display:flex;align-items:center;justify-content:center;gap:5px;
  pointer-events:none;font:15px/1.3 var(--ui);color:#f8ddb2;padding:5px 10px;white-space:nowrap;
  background:linear-gradient(90deg,#0e231ebf,#0e231ee6 40%,#0e231ecc);border-radius:20px}
#battle-layer.phone .pb-toward svg{
  width:17px;height:17px;stroke:#ffa36f;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;fill:none}
@media(hover:hover){
 #battle-layer.phone .duel-panel[data-page] button:hover:not(:disabled){
    box-shadow:inset 0 0 0 1px #edc882;background-color:#704024}
}
#battle-layer.phone .duel-panel[data-page] .pb-row .pb-bars{width:100%}
#battle-layer.phone .pb-caption.chart{
  top:calc(var(--pb-top) + env(safe-area-inset-top,0px) + 10px);min-height:40px;display:flex;align-items:center;
  padding:5px 28px 5px 10px}
#battle-layer.phone .pb-caption.chart button{
  position:absolute;inset:0;display:flex;pointer-events:auto;justify-content:flex-end;cursor:pointer;
  min-height:100%;height:100%;padding:0 6px;background:transparent;border:0;touch-action:manipulation}
#battle-layer.phone .pb-caption.chart button:active{background:#ffd77c26}
#battle-layer.phone .pb-caption.chart svg{
  stroke:#efce88;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;fill:none;width:16px;height:16px}
#battle-layer.phone .pb-radar,#battle-layer.phone .pb-home{
  position:absolute;pointer-events:auto;touch-action:none;top:calc(var(--pb-top) + env(safe-area-inset-top,0px) + clamp(53px,7dvh,68px));
  left:calc(var(--pb-left) + 11px);padding:0;border-radius:5px;
  color:#ffe8b7;background:linear-gradient(140deg,#0e231fed,#142824dc);
  border:1px solid #bba57c;box-shadow:0 2px 7px #07110d55,inset 0 0 0 2px #203e385c}
#battle-layer.phone .pb-radar{
  margin-left:var(--map-shift,0px);margin-top:var(--map-drop,0px);
  width:var(--map-w);height:var(--map-h);cursor:crosshair;overflow:hidden;user-select:none}
#battle-layer.phone .pb-radar canvas{display:block;width:100%;height:100%;pointer-events:none}
#battle-layer.phone .pb-radar:active{border-color:#ffda91;cursor:grabbing}
#battle-layer.phone .pb-home{
  left:calc(var(--pb-left) + 18px + var(--map-w));width:auto;min-height:42px;
  padding:6px 10px;font:15px/1 var(--ui);cursor:pointer}
#battle-layer.phone .pb-home[data-left]{
  left:calc(var(--pb-left) + 11px)}
#battle-layer.phone .pb-home svg{
  width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#battle-layer.phone button.pb-toward{
  pointer-events:auto;touch-action:manipulation;cursor:pointer;min-height:40px;width:auto;
  padding:6px 11px;gap:4px;font-size:14px;border:1px solid #c69c64a6;
  box-shadow:0 2px 6px #08191635}
#battle-layer.phone button.pb-toward:active{background:#633b26;border-color:#ffbd72}
#battle-layer.phone .pb-toward span{overflow:hidden;text-overflow:ellipsis;max-width:calc(var(--pb-width)*.30)}
#battle-layer.phone .pb-row .pb-stat small{font-size:13px}
#battle-layer.phone .duel-panel[data-page=orders] .pb-name small span+span{margin-left:8px}
#battle-layer.phone .pb-more button:last-child:nth-child(3n+1){grid-column:1/-1}
/* In a locked phone layout the extra landscape width can hold the
   overview and commands. Keep the playable area and the touch inverse
   together. A normal phone in landscape uses the existing wide layout. */
#battle-layer .pb-teams,#battle-layer .pb-actor{display:none}
@media (orientation:landscape) and (min-width:530px) and (min-height:240px) and (max-height:540px){
  body.phone-mode.duel{
    --field-span:min(calc(125dvh + 336px),calc(100vw - max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px)) * 2));
    --wing:clamp(258px,max(var(--field-span) * .42,var(--field-span) - 125dvh),336px);
    --pw:calc(var(--field-span) - var(--wing))}
  body.phone-mode.duel #stage{left:calc(var(--wing) * -.5)}
  #battle-layer.phone{
    --wing-left:calc(var(--pb-left) + var(--pb-width));
    --wing-cap:calc(var(--pb-top) + 9px);
    --wing-floor:max(10px,env(safe-area-inset-bottom,0px));clip-path:none}
  #battle-layer.phone:before{
    content:"";position:absolute;left:var(--wing-left);top:var(--pb-top);width:var(--wing);height:var(--pb-height);
    box-shadow:inset 1px 0 #d4ae6866,inset 9px 0 24px #07171394;
    background:linear-gradient(128deg,#193c34,#0b2422 64%,#0b1818)}
  #battle-layer.phone :is(.duel-rays,.duel-targets,.pb-pins){
    position:absolute;inset:0;clip-path:inset(var(--pb-crop))}
  #battle-layer.phone .duel-panel[data-page][data-fold=false]{
    left:calc(var(--wing-left) + 8px);width:calc(var(--wing) - 16px);
    max-height:calc(var(--pb-height) - var(--wing-floor) - var(--map-h) - 16px)}
  #battle-layer.phone .duel-panel:is([data-page=roster],[data-page=result])[data-fold=false]{
    max-height:calc(var(--pb-height) - var(--wing-floor) - 10px)}
  #battle-layer.phone .duel-panel[data-page][data-fold=true]{
    left:calc(var(--wing-left) + var(--wing) - 8px)}
  #battle-layer.phone .pb-fine{left:calc(var(--wing-left) + var(--wing) - 16px)}
  #battle-layer.phone .duel-panel[data-page] .pb-scroll:not(.rays){max-height:none}
  #battle-layer.phone .duel-panel[data-page=roster] .pb-scroll.single{--row:94px}
  #battle-layer.phone .pb-radar{left:calc(var(--wing-left) + 8px);top:var(--wing-cap);margin:0}
  #battle-layer.phone .pb-home,#battle-layer.phone .pb-home[data-left],#battle-layer.phone .pb-teams{
    position:absolute;left:calc(var(--wing-left) + var(--map-w) + 14px);
    width:calc(var(--wing) - var(--map-w) - 22px);top:var(--wing-cap);height:var(--map-h)}
  #battle-layer.phone .pb-teams{
    display:grid;align-content:center;justify-content:center;gap:6px;
    font:500 15px/1.2 var(--ui);color:#d4f1e5}
  #battle-layer.phone .pb-teams span{display:flex;align-items:center;gap:9px;white-space:pre}
  #battle-layer.phone .pb-teams span:before{content:"";width:8px;height:8px;border-radius:50%;background:#6ff6d6}
  #battle-layer.phone .pb-teams span+span{color:#ffd1b7}
  #battle-layer.phone .pb-teams span+span:before{border-radius:0;transform:rotate(45deg);background:#ff7557}
  #battle-layer.phone .pb-radar:not([hidden])~.duel-panel .pb-name small,
  #battle-layer.phone .pb-radar:not([hidden])~.duel-panel .pb-head>small:has(span){display:none}
  #battle-layer.phone .pb-actor{
    position:absolute;top:calc(var(--wing-cap) + var(--map-h) + 4px);
    bottom:calc(var(--pb-bottom) + var(--wing-floor) + 164px);container:actor/size;
    left:calc(var(--wing-left) + 14px);width:calc(var(--wing) - 28px);
    display:grid;align-items:center;overflow:hidden;--face:clamp(38px,12dvh,56px);--small:11px}
  #battle-layer.phone .pb-actor .pb-name{font:500 17px/1.18 var(--serif)}
  #battle-layer.phone .pb-actor .pb-name small{display:none}
  #battle-layer.phone .pb-actor .pb-stat{min-width:max-content}
  #battle-layer.phone .pb-actor .pb-stat small{white-space:nowrap;font:clamp(11px,calc(var(--wing) * .042),13px)/1.25 var(--ui)}
  #battle-layer.phone .pb-actor .pb-bars{gap:5px}
  #battle-layer.phone .pb-actor .pb-profile{gap:6px}
  #battle-layer.phone .duel-panel[data-page=orders] .pb-more{gap:5px}
  /* Keep six selectable party members above the join action. On the
     shortest viewports put its hint on the same line as that action. */
  #battle-layer.phone .pb-scroll.roster:not(.single){
    --row:clamp(44px,calc((var(--pb-height) - var(--wing-floor) - 125px) / 3),61px)}
  #battle-layer.phone .duel-panel[data-page=roster] .pb-scroll:not(.single) button{
    --token:clamp(26px,calc(var(--row) - 19px),38px)}
  #battle-layer.phone .duel-panel[data-page=roster] .pb-scroll:not(.single) .pb-avatar{width:var(--token)}
  #battle-layer.phone .duel-panel[data-page=roster] .pb-scroll:not(.single) button:has(strong) .pb-avatar{align-self:flex-start}
  #battle-layer.phone .duel-panel[data-page=roster] .pb-scroll:not(.single) button strong{
    top:auto;bottom:0;min-width:calc(var(--token) + 6px);padding:1px 2px;border-radius:0 5px 0 4px}
  @media(max-height:278px){
    #battle-layer.phone .duel-panel[data-page=roster]{
      display:grid;grid-template-columns:minmax(0,1fr) minmax(132px,51%);grid-template-rows:minmax(0,auto) 44px}
    #battle-layer.phone .duel-panel[data-page=roster] .pb-scroll{
      grid-area:1/1/2/-1;--row:clamp(44px,calc((var(--pb-height) - var(--wing-floor) - 84px) / 3),60px)}
    #battle-layer.phone .duel-panel[data-page=roster] .pb-head{
      grid-area:2/1;display:grid;align-content:center;gap:3px;font-size:14px}
    #battle-layer.phone .duel-panel[data-page=roster] .pb-head i,
    #battle-layer.phone .duel-panel[data-page=roster] .pb-head>span:before{display:none}
    #battle-layer.phone .duel-panel[data-page=roster] .pb-foot{grid-area:2/2}
  }
  @media(max-height:310px){
    #battle-layer.phone .duel-panel[data-page=aim][data-fold=false]:has(.pb-scroll.targets){
      display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:44px minmax(0,auto)}
    #battle-layer.phone .duel-panel[data-page=aim]:has(.pb-scroll.targets) .pb-head{gap:3px;min-width:0}
    #battle-layer.phone .duel-panel[data-page=aim]:has(.pb-scroll.targets) .pb-head :is(small,i),
    #battle-layer.phone .duel-panel[data-page=aim]:has(.pb-scroll.targets) .pb-head>span:before{display:none}
    #battle-layer.phone .duel-panel[data-page=aim]:has(.pb-scroll.targets) .pb-foot{grid-area:1/2}
    #battle-layer.phone .duel-panel[data-page=aim]:has(.pb-scroll.targets) .pb-foot button{min-width:48px;flex:1}
    #battle-layer.phone .duel-panel[data-page=aim] .pb-scroll.targets{
      grid-area:2/1/3/-1;--row:clamp(44px,calc(var(--pb-height) * .16),49px)}
    #battle-layer.phone .duel-panel[data-page=aim] .pb-scroll.targets .pb-avatar{width:31px}
  }
  /* In browser landscape the location bar can leave ~250px. Keep every
     command tappable when a healer has two more rows. The title and
     status return as soon as the player closes the secondary actions. */
  @media(max-height:310px){
    #battle-layer.phone [data-page=orders]:has(.pb-more:not([hidden]) button:nth-child(5)) > .duel-travel{display:none}
  }
  @media(max-height:298px){
    #battle-layer.phone [data-page=orders]:has(.pb-more:not([hidden]) button:nth-child(5)) > .pb-profile{display:none}
  }
  @media(max-height:264px){
    #battle-layer.phone [data-page=orders]:has(.pb-more:not([hidden])) > .duel-travel{display:none}
  }
  @container actor (max-height:44px){
    #battle-layer.phone .pb-actor :is(.pb-avatar,.pb-stat:not(:first-child),.pb-stat i){display:none}
    #battle-layer.phone .pb-actor .pb-status{display:flex;align-items:center;justify-content:space-between}
  }
  @container actor (max-height:21px){
    #battle-layer.phone .pb-actor .pb-profile{display:none}
  }
  body.duel #reader.phone:is([data-mode=bag],[data-mode=notice]){
    --safe-top:10px;left:calc(var(--read-left) + var(--read-width));width:var(--wing)}
  body.duel #reader.phone .leaf.bag{padding-inline:5px}
  body.duel #reader.phone .bag .rows{column-gap:2px}
  body.phone-mode.duel:has(#reader:not([hidden]):is([data-mode=bag],[data-mode=notice])) #stage{
    box-shadow:var(--wing) 0 #112c27}
  @container (max-width:270px){
    #battle-layer.phone .duel-panel[data-page] .pb-primary button svg,
    #battle-layer.phone .duel-panel[data-page] .pb-profile>.pb-avatar{display:none}
    #battle-layer.phone .duel-panel[data-page] .pb-name{gap:3px}
    #battle-layer.phone .duel-panel[data-page] .pb-head{gap:3px}
    #battle-layer.phone .duel-panel[data-page=aim] .pb-help{
      font-size:12px;white-space:normal;text-wrap:balance}
    #battle-layer.phone .duel-panel[data-page] .pb-head>small{overflow:hidden;text-overflow:ellipsis}
    #battle-layer.phone .duel-panel[data-page] .pb-stat small{font-size:11px}
    #battle-layer.phone .duel-panel[data-page] .pb-scroll button{padding-inline:1px}
    #battle-layer.phone .duel-panel[data-page] .pb-scroll button .pb-avatar{width:30px}
    #battle-layer.phone .duel-panel[data-page] .pb-scroll.roster button>strong{padding:3px}
    #battle-layer.phone .duel-panel[data-page] .pb-scroll button small{overflow:hidden;text-overflow:ellipsis}
    #battle-layer.phone .duel-panel[data-page] .pb-scroll.roster button .pb-avatar{width:26px}
    #battle-layer.phone .duel-panel[data-page] .pb-scroll.roster button{gap:2px}
    #battle-layer.phone .duel-panel[data-page] .pb-scroll.roster button small{font-size:11px}
    #battle-layer.phone .duel-panel[data-page][data-nudge=true] .pb-foot{grid-template-columns:1fr}
    #battle-layer.phone .duel-panel[data-page][data-nudge=true] .pb-foot button{font-size:14px;min-height:44px}
    #battle-layer.phone .duel-panel[data-page][data-nudge=true] .pb-head{font-size:14px}
    #battle-layer.phone .duel-panel[data-page][data-nudge=true] .pb-help{
      font-size:12px;white-space:normal;text-wrap:balance;word-break:keep-all}
  }
}
#battle-layer.phone .pb-row .pb-name b{max-width:70%}
#battle-layer.phone .pb-row .pb-name span{overflow:hidden;text-overflow:ellipsis}
#battle-layer.phone .pb-primary button[aria-expanded=true] svg{transform:rotate(180deg)}

/* Keep the off-screen bearing readable and touchable even on a short
   landscape phone. The dialog leaves the actual stage unobscured. */
#battle-sight,#battle-inspection button{
    position:fixed;z-index:4;transform:translate(-50%,-50%);display:flex;align-items:center;gap:.5em;
    min-height:clamp(41px,6.1vh,50px);max-width:58vw;padding:0 .95em;
    font:600 clamp(14px,2.2vh,19px)/1.2 var(--ui);white-space:nowrap;
    border-radius:2em;border:1px solid #d5ac64;background:#0d2423f2;color:#fff2d9;
    box-shadow:inset 0 0 0 3px #182b27,0 2px 7px #101b1970;touch-action:manipulation;
}
#battle-sight span,#battle-inspection span{min-width:0;overflow:hidden;text-overflow:ellipsis}
#battle-sight small,#battle-inspection small{font-size:.9em;color:#f3cd91;border-left:1px solid #b7955f85;padding-left:.55em}
#battle-sight i{color:#ffa17e;font:700 1.45em/1 sans-serif;display:grid;place-items:center;width:1em;height:1em}
#battle-sight:is(:hover,:active),#battle-inspection button:is(:hover,:active){background:#704229}
#battle-inspection{position:fixed;inset:0;margin:0;padding:0;width:100%;height:100%;max-width:none;
    max-height:none;background:transparent;overflow:hidden;border:0;touch-action:none}
#battle-inspection::backdrop{background:transparent}
body.inspecting-foe :is(#battle-layer,#battle-sight,#tools,#pad){visibility:hidden!important}

/* Keep quick orders beside the actor's portrait. Target selection gets
   the entire board back. Ten learned techniques fit in two rows. */
#battle-layer .duel-quick{
  --q-gap:clamp(4px,.42cqw,9px);--q-pad:clamp(6px,.56cqw,12px);
  --q-tile:clamp(157px,14cqw,275px);--q-rest:clamp(80px,7.4cqw,146px);
  position:absolute;left:32.5%;bottom:3.75%;display:flex;gap:var(--q-gap);
  width:min(64.75%,calc(var(--cols)*var(--q-tile) + var(--q-rest) + 2 * var(--q-pad)));
  padding:var(--q-pad);background:linear-gradient(112deg,#142d2bfa,#0d1f20f7);
  border:1px solid #b69a64;box-shadow:inset 0 0 0 3px #112526,inset 0 0 0 4px #927e5266,0 4px 10px #08111165;
  pointer-events:auto;user-select:none
}
#battle-layer .quick-arts{
  min-width:0;flex:1;display:grid;gap:var(--q-gap);grid-template-columns:repeat(var(--cols),minmax(0,1fr))
}
#battle-layer .duel-quick button{
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  min-width:0;min-height:clamp(48px,4.42cqw,88px);padding:.22em .15em;gap:.18em;
  font:600 clamp(14px,1.36cqw,27px)/1.22 var(--serif);color:#fff0d1;
  border:1px solid #64816d;background:linear-gradient(125deg,#2d5248,#203e3b);
  border-radius:2px;cursor:pointer;white-space:nowrap;touch-action:manipulation
}
#battle-layer .duel-quick b{display:flex;align-items:center;gap:.34em;max-width:100%;font-weight:inherit}
#battle-layer .duel-quick b span{min-width:0;overflow:hidden;text-overflow:ellipsis}
#battle-layer .duel-quick kbd{
  flex:none;background:#0f2526;color:#f5cd89;border:1px solid #c2a36799;border-radius:3px;
  font:600 .72em/1.27 var(--ui);min-width:1.4em;padding:0 .18em
}
#battle-layer .duel-quick small{
  font:500 clamp(11px,1cqw,20px)/1.25 var(--ui);max-width:100%;overflow:hidden;text-overflow:ellipsis;
  font-variant-numeric:tabular-nums;color:#b4e3d3
}
#battle-layer .duel-quick [data-instant=true] small{color:#ffd49b}
#battle-layer .duel-quick .quick-rest{
  width:var(--q-rest);flex:none;color:#f4d79e;border-color:#a58b57;background:linear-gradient(120deg,#453f2d,#312f26)
}
#battle-layer .duel-quick .quick-rest kbd{padding:0 .58em;background:#25281f;color:#ffdf9f}
#battle-layer .duel-quick button:disabled{cursor:default}
#battle-layer .duel-quick [data-unavailable=true]{background:#24302f;color:#d7d1be;border-color:#54625c;opacity:.85}
#battle-layer .duel-quick [data-unavailable=true] small{color:#fdc09d}
#battle-layer .duel-quick button:enabled:is(:hover,:focus-visible,:active){
  color:#ffe5a3;border-color:#ecc37b;background:linear-gradient(125deg,#80512d,#5b3b24);
  box-shadow:inset 0 0 0 2px #382617,inset 0 0 0 3px #d5a96777
}
#battle-layer .duel-quick button:enabled:is(:hover,:focus-visible,:active) small{color:#ffefd0}
#battle-layer .duel-quick[data-touch=true] kbd{display:none}
#battle-layer .duel-quick[data-touch=true]{--q-rest:0px}
#battle-layer.wide .duel-quick{
  left:var(--dw-left);bottom:calc(var(--dw-base) + 2 * var(--duel-row) + 28px);
  width:clamp(130px,21cqw,180px);max-height:calc(100% - var(--dw-base) - 2 * var(--duel-row) - 78px)
}
#battle-layer.wide .duel-quick[data-full=true]{width:clamp(214px,33cqw,275px)}
#battle-layer.wide .duel-quick .quick-arts{
  grid-template-columns:minmax(0,1fr);overflow-y:auto;overscroll-behavior-y:contain;
  touch-action:pan-y;scrollbar-width:thin;scroll-snap-type:y proximity
}
#battle-layer.wide .duel-quick[data-full=true] .quick-arts{grid-template-columns:repeat(2,minmax(0,1fr))}
#battle-layer.wide .duel-quick .quick-arts button{
  font-size:15px;min-height:45px;touch-action:pan-y;scroll-snap-align:start
}
#battle-layer.phone .duel-panel[data-page=orders] .duel-quick{
  position:static;flex:none;min-width:0;width:100%;padding:0;box-shadow:none;background:none;border:0
}
#battle-layer.phone .duel-panel[data-page=orders]:has(.pb-more:not([hidden])) .duel-quick{display:none}
#battle-layer.phone .duel-quick .quick-arts{
  display:flex;overflow:hidden;touch-action:pan-y
}
#battle-layer.phone .duel-panel[data-page=orders] .duel-quick .quick-arts button{
  flex:1 1 0;min-width:0;padding:2px 1px;min-height:44px;
  font-size:15px;gap:2px;touch-action:pan-y
}
#battle-layer.phone .duel-panel[data-page=orders] .duel-quick .quick-arts button.quick-cycle{
  flex:0 0 44px;color:var(--brass);font:14px/1.1 var(--ui)
}
#battle-layer.phone .duel-panel[data-page=orders] .duel-quick small{font-size:12px;color:#acdfce}
#battle-layer.phone .pb-name .pb-distance{display:none}
@media(orientation:portrait){
  #battle-layer.phone .duel-panel[data-page=orders][data-fold=false]:has(.duel-quick:not([hidden])):not(:has(.pb-more:not([hidden]))){
    --gap:clamp(2px,2dvh - 10px,6px);--face:clamp(39px,8dvh - 7px,48px);padding-block:var(--gap)
  }
  @media(max-height:819px){
    #battle-layer.phone .duel-panel[data-page=orders]:has(.pb-distance)>.duel-travel,
    #battle-layer.phone .pb-name:has(.pb-distance) .pb-counts{display:none}
    #battle-layer.phone .pb-name .pb-distance{display:block;color:var(--leaf)}
  }
  @media(max-height:689px){
    #battle-layer.phone .duel-panel[data-page=orders][data-tight=true] .pb-status{gap:1px}
    #battle-layer.phone .duel-panel[data-page=orders][data-tight=true] .pb-name b{font-size:16px}
    #battle-layer.phone .duel-panel[data-page=orders] button.pb-fold{min-height:39px}
    #battle-layer.phone .duel-panel[data-page=orders] .pb-primary button{min-height:clamp(40px,7dvh,45px)}
  }
}
@container (max-width:935px){
  #battle-layer:not(.phone,.wide) .duel-quick{--q-rest:66px}
  #battle-layer:not(.phone,.wide) .duel-quick[data-full=true] .quick-arts button{font-size:13px}
  #battle-layer:not(.phone,.wide) .duel-quick[data-full=true] .quick-arts kbd{display:none}
}

`;
function element(tag,cls,text){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text)node.textContent=text;
    return node;
}
function geometry(){
    const r=board.getBoundingClientRect(),available=innerHeight-r.bottom-28;
    Object.assign(layer.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    layer.style.setProperty('--duel-space',Math.max(0,available)+'px');
    layer.style.setProperty('--duel-h',r.height*.92+'px');
    layer.style.setProperty('--duel-row',Math.max(36,Math.min(54,(r.height*.66-43)/5))+'px');
    const below=phone||available>200;
    wide=!below&&compact&&navigator.maxTouchPoints>0&&innerWidth>innerHeight&&
        innerHeight<=600&&!!host.api.BattleWideSync;
    layer.classList.toggle('wide',wide);
    if(!wide)turn.hidden=score.hidden=true;
    layer.classList.toggle('phone',phone);
    if(phone)phoneMeasure(r);
    layer.classList.toggle('below',below);
    const tools=document.querySelector('#tools')?.getBoundingClientRect();
    if(wide){
        layer.style.setProperty('--dw-inset',Math.max(10,tools?.width?r.right-tools.left+9:0)+'px');
        layer.style.setProperty('--dw-gutter-l',Math.min(68,r.left)+'px');
        layer.style.setProperty('--dw-gutter-r',Math.min(68,innerWidth-r.right)+'px');
    }
    // Avoid drawing the enemy count underneath the web menu.
    const inset=!phone&&tools&&tools.width?Math.ceil((r.right-tools.left+6)*1920/r.width)-45:0;
    host.api?.BattleLayout?.(compact&&below,inset);
    fitDock();host.mark();
    invalid=false;
}
// Place a touch panel over empty space whenever its normal position
// would cover a legal target. Test the same projected centers used to tap.
function fitDock(){
    delete dock.dataset.placed;
    dock.querySelector('.duel-switch')?.remove();
    dock.style.removeProperty('--aim-x');dock.style.removeProperty('--aim-y');
    if(phone||!compact||state?.mode!=='aim'||!state.fields||layer.classList.contains('below')||dock.hidden)return;
    // Rotation can measure the previous portrait panel before present().
    const list=dock.querySelector('.duel-list');
    if(!list)return;
    const r=layer.getBoundingClientRect();
    if(!r.width||!r.height)return;
    // Keep the outermost diamonds free on letterboxed phones. Measure both
    // sides independently so a notch on one side need not rule out the other.
    const style=wide?getComputedStyle(layer):null;
    const gutter=side=>{
        if(!style)return 0;
        const inset=parseFloat(style.getPropertyValue('--dw-safe-'+side))||0;
        const gap=parseFloat(style.getPropertyValue('--dw-gutter-'+side))||0;
        return Math.max(0,gap-Math.max(10,inset+6));
    };
    const extraL=gutter('l'),extraR=gutter('r');
    const score=(x,y,w,h)=>{
        let count=0;
        // Keep some clearance around the center of the diamond for fingers.
        for(const f of state.fields){
            const a=f.x*r.width/1920,b=f.y*r.height/1080;
            if(a<=x-6||a>=x+w+6||b<=y-6||b>=y+h+6)continue;
            count+=a>=x&&a<=x+w&&b>=y&&b<=y+h?1000:1;
        }
        return count;
    };
    const measure=()=>{
        const box=dock.getBoundingClientRect();
        let x=box.left-r.left,y=box.top-r.top,w=box.width,h=box.height;
        let best={count:score(x,y,w,h)};
        const inset=r.width*(dock.dataset.placed==='narrow'?.007:.022);
        const left=extraL?-extraL:inset,right=r.width-w+(extraR||-inset);
        const top=r.height*.12,bottom=r.height-h-r.height*.03;
        for(const [px,py] of [[right,bottom],[left,top],[right,top],[left,(top+bottom)/2],[right,(top+bottom)/2]]){
            if(!best.count)break;
            const count=score(px,py,w,h);
            if(count<best.count)best={count,x:px,y:py};
        }
        return best;
    };
    let choice=measure();
    if((choice.count>=1000||state.options.length>1)&&!state.walking){
        // A long list of targets can still scroll in a single column.
        const border=state.fields.reduce((d,p)=>Math.min(d,p.x,1920-p.x),960);
        const extra=Math.max(extraL,extraR);
        const room=Math.floor(extra?border/1920*r.width+extra:(border/1920-.007)*r.width)-6;
        dock.style.setProperty('--rail',Math.max(76,Math.min(room,Math.max(94,r.width*.14),173))+'px');
        dock.dataset.placed='narrow';
        const other=measure();
        if(other.count<=choice.count||state.options.length>1&&other.count<1000)choice=other;
        else delete dock.dataset.placed;
    }
    if(wide&&choice.count>=1000){
        dock.style.setProperty('--dw-caption',Math.max(69,state.title.length*14+6)+'px');
        dock.dataset.placed='strip';
        const box=dock.getBoundingClientRect();
        if(score(box.left-r.left,box.top-r.top,box.width,box.height)<1000){
            const ratio=list.clientWidth/Math.max(1,list.scrollWidth);
            list.style.setProperty('--dw-thumb',(ratio<1?list.clientWidth*ratio:0)+'px');
            list.onscroll=()=>list.style.setProperty('--dw-shift',list.scrollLeft*ratio+'px');
            list.onscroll();
            return;
        }
    }
    if(choice.count>=1000){
        // At very close zoom the reachable grid can fill both margins.
        // The two side positions never overlap one another.
        dock.dataset.placed='narrow';
        const x=extraL?-extraL:r.width*.007;
        choice={x,y:r.height*.12};
        const toggle=element('button','duel-switch','⇆ '+state.swap);
        toggle.type='button';
        toggle.ariaLabel=state.swap;
        toggle.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation();});
        toggle.disabled=state.busy;
        toggle.addEventListener('click',e=>{
            e.preventDefault();e.stopPropagation();
            const rect=dock.getBoundingClientRect(),onLeft=rect.left-r.left<r.width*.5;
            const right=r.width-rect.width+(extraR||-r.width*.007);
            dock.style.setProperty('--aim-x',(onLeft?right:x)+'px');
            dismiss();
        });
        list.append(toggle);
    }
    if(choice.x!==undefined){
        dock.dataset.placed=dock.dataset.placed||'yes';
        dock.style.setProperty('--aim-x',choice.x+'px');
        dock.style.setProperty('--aim-y',choice.y+'px');
    }
}
function setPoint(el,d){
    el.style.left=d.x/19.2+'%';el.style.top=d.y/10.8+'%';
    el.style.width=d.w/19.2+'%';el.style.height=d.h/10.8+'%';
}
function spots(node,points,kind,index=-1){
    for(const d of points){
        const el=element('i','duel-mark cell '+kind+(d.enemy?' hit':''));
        if(index>=0)el.dataset.axis=index;
        setPoint(el,d);node.append(el);
    }
}
function lightRay(index=-1){
    if(state?.mode==='line'&&state.rayKey>=0)index=state.rayKey;
    for(const tile of rays.children)tile.classList.toggle('lit',Number(tile.dataset.axis)===index);
    if(rays.childElementCount)for(const button of dock.querySelectorAll('button'))
        button.dataset.glow=button.dataset.action==='5'&&Number(button.dataset.index)===index;
}
function dismiss(){
    peekCell=undefined;
    if(mark){mark.hidden=true;hint.textContent='';targets.replaceChildren();lightRay();}
}
// A target and its cancel button stay editable while the old program is
// only moving its selection. A real action blocks all subsequent controls.
function locked(s,code){
    return s.busy&&!(s.editable&&(code===2||code===4));
}
function quickButton(parent,code,id,art,data){
    const b=element('button',art?'quick-art':'quick-rest');
    b.type='button';b.dataset.action=code;b.dataset.index=id;
    const label=element('b'),key=art?String((id+1)%10):data.space;
    if(art){
        label.append(element('kbd','',key),element('span','',art.label));
        b.append(label,element('small','',art.available?art.shape+' · '+art.info:art.info));
        b.dataset.instant=String(art.shape.startsWith('十字'));
        b.dataset.unavailable=String(!art.available);
        b.title=[art.label,art.level,art.shape,art.info].join(' · ');
    }else{
        label.textContent=data.rest;
        b.append(label,element('kbd','',data.space));
        b.title=data.rest;
    }
    b.setAttribute('aria-keyshortcuts',art?key:'Space');
    b.setAttribute('aria-label',b.title+' '+key);
    b.addEventListener('click',e=>{
        e.preventDefault();e.stopPropagation();
        if(!b.isConnected||b.disabled||quick.hidden||!state)return;
        board.focus({preventScroll:true});
        invoke(state.serial,code,id);
    });
    b.addEventListener('keydown',e=>{
        if(e.key===' '||e.key==='Enter'){if(e.repeat)e.preventDefault();e.stopPropagation();}
    });
    parent.append(b);
}
// Page entire buttons on narrow screens. Swiping between two techniques
// must never activate one of them, especially a one-tap cross attack.
function quickPages(grid){
    const buttons=Array.from(grid.children);
    if(buttons.length<=2)return;
    const pages=Math.ceil(buttons.length/2),next=element('button','quick-cycle');
    next.type='button';
    let page=0,start,tap,dragged;
    function turn(delta){
        page=(page+delta+pages)%pages;
        buttons.forEach((b,i)=>b.hidden=Math.floor(i/2)!==page);
        next.textContent=(page+1)+'/'+pages+' ›';
        next.setAttribute('aria-label','下一页招式 '+(page+1)+'/'+pages);
    }
    next.addEventListener('click',e=>{
        e.preventDefault();e.stopPropagation();
        if(!next.disabled)turn(1);
    });
    grid.addEventListener('touchstart',e=>{
        start=e.touches.length===1?e.touches[0]:null;
        tap=null;dragged=false;
    },{passive:true});
    grid.addEventListener('touchmove',e=>{
        if(!start)return;
        const t=e.touches[0];
        if(Math.hypot(t.clientX-start.clientX,t.clientY-start.clientY)>=12)dragged=true;
    },{passive:true});
    // guardSecondTap captures a rejected release before it reaches the grid.
    // On accepted taps use touchend because the browser may swallow the
    // first compatibility click right after a swipe.
    grid.addEventListener('pointerup',e=>{
        if(e.pointerType==='touch'&&e.isPrimary)tap=e.target.closest('button');
    });
    grid.addEventListener('touchcancel',()=>{start=null;});
    grid.addEventListener('touchend',e=>{
        if(!start)return;
        const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;
        start=null;
        // Chromium can mark touchend non-cancelable after it has already
        // suppressed the compatibility click for a horizontal drag.
        if(e.cancelable)e.preventDefault();
        if(!dragged&&Math.hypot(dx,dy)<12){
            if(e.cancelable&&tap&&tap===e.target.closest('button')&&tap.contains(document.elementFromPoint(t.clientX,t.clientY)))
                tap.click();
        }else if(!next.disabled&&Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy)){
            turn(dx<0?1:-1);
        }
    },{passive:false});
    grid.append(next);turn(0);
}
function showQuick(){
    const data=playing&&state?.mode==='orders'&&state.shortcuts;
    const rest=data?.rest&&!compact;
    if(!data||!rest&&!data.arts.length){
        if(quick.hidden)return;
        quick.hidden=true;quickStamp=null;quick.replaceChildren();return;
    }
    // The engine redraws the menu while a pointer is down. Keep the same
    // controls until the acting unit, prices or techniques actually change.
    const stamp=JSON.stringify([data,compact,wide,phone]);
    if(stamp!==quickStamp){
        quickStamp=stamp;quick.replaceChildren();
        quick.dataset.touch=String(compact);
        quick.dataset.full=String(data.arts.length>=5);
        const cols=Math.min(5,data.arts.length);
        quick.style.setProperty('--cols',cols);
        if(data.arts.length){
            const grid=element('div','quick-arts');
            for(const art of data.arts)quickButton(grid,6,art.id,art,data);
            if(phone)quickPages(grid);
            quick.append(grid);
        }
        if(rest)quickButton(quick,7,0,null,data);
    }
    if(phone){
        const primary=dock.querySelector('.pb-primary');
        if(!primary){quick.hidden=true;return;}
        if(quick.parentNode!==dock)primary.before(quick);
    }else if(quick.parentNode!==layer)layer.append(quick);
    quick.hidden=false;
    for(const b of quick.querySelectorAll('button'))b.disabled=state.busy||b.dataset.unavailable==='true';
}
function quickKey(e){
    if(!playing||!host.active||state?.mode!=='orders'||!state.shortcuts||inspection.open||
       e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
       e.target?.closest?.('input,textarea,select,button,[contenteditable=true]')||
       document.querySelector('dialog[open]'))return false;
    const rest=e.code==='Space',digit=/^(?:Digit|Numpad)([0-9])$/.exec(e.code);
    if(!rest&&!digit)return false;
    const index=rest?0:(Number(digit[1])+9)%10;
    // Even a repeat or an unaffordable slot must never fall through to
    // the old "confirm whatever row happens to be selected" shortcut.
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat&&!state.busy&&(rest?state.shortcuts.rest:state.shortcuts.arts[index]?.available))
        invoke(state.serial,rest?7:6,index);
    return true;
}
function invoke(serial,code,id){
    if(!playing||!host.active||!host.api||!state||serial!==state.serial||
       !compact&&state.mode!=='line'&&code!==6&&code!==7)return;
    if(host.api.BattleTap(serial,code,id)){
        for(const b of quick.querySelectorAll('button'))b.disabled=true;
        for(const b of dock.querySelectorAll('button')){
            const action=Number(b.dataset.action);
            b.disabled=code!==4||!(action===2||action===4);
        }
        dismiss();host.mark();
    }
}
function vitals(card){
    const rows=element('div','duel-vitals');
    const who=element('div','who');
    who.append(element('b','',card.name),element('span',card.enemy?'foe':'',card.side),
               element('small','',card.action));
    rows.append(who);
    const colors=['#e47f60','#70bdcc','#dbb46e'];
    for(const [i,value] of card.bars.entries()){
        const meter=element('div','duel-meter'),fill=element('i');
        fill.style.setProperty('--tone',colors[i]);
        fill.style.setProperty('--bar',Math.max(0,Math.min(100,value.now/Math.max(1,value.max)*100))+'%');
        const amount=value.now+(i<2?'/'+value.max:'');
        meter.append(element('span','',value.label),element('small','',amount),fill);
        rows.append(meter);
    }
    return rows;
}
function wideStatus(s){
    const teams=s.teams;
    score.hidden=!teams||['roster','shared','result'].includes(s.mode);
    turn.hidden=!teams||!s.card;
    if(!score.hidden){
        score.dataset.cast=!!s.card?.action;
        score.replaceChildren(element('span','',teams.ours+' '+teams.allies),
                              element('span','',teams.theirs+' '+teams.enemies));
    }
    if(turn.hidden){turn.replaceChildren();return;}
    turn.dataset.orders=s.mode==='orders';
    const c=s.card,head=element('div','dw-head'),bars=element('div','dw-bars');
    head.append(element('b','',c.name),element('span',c.enemy?'foe':'',c.side));
    const tones=['#ed795d','#79cebf','#edbd6c'];
    for(const [i,b] of c.bars.entries()){
        const row=element('div','dw-meter'),fill=element('i');
        fill.style.setProperty('--bar',Math.max(0,Math.min(100,b.now/Math.max(1,b.max)*100))+'%');
        fill.style.setProperty('--tone',tones[i]);
        row.append(element('span','',b.label),element('span','',b.now+'/'+b.max),fill);
        bars.append(row);
    }
    turn.replaceChildren(head,phoneFace(c.face),bars);
    if(s.travel)turn.append(element('div','duel-travel',s.travel));
}
function present(s){
    const rosterTop=phone&&s.mode==='roster'?dock.querySelector('.pb-scroll.roster')?.scrollTop:0;
    dock.replaceChildren();rays.replaceChildren();
    keyGuide.hidden=compact||s.mode!=='aim'||!s.direction;
    if(!keyGuide.hidden)keyGuide.textContent=s.direction.active&&s.direction.note?s.direction.note:s.direction.keys;
    dock.dataset.page=s.mode;
    dock.classList.toggle('walk',!!s.walking);
    delete dock.dataset.placed;
    if(phone&&s.detail){
        phonePanel(s);showFinePad();
        if(rosterTop)dock.querySelector('.pb-scroll.roster').scrollTop=rosterTop;
        return;
    }
    showFinePad(false);
    if(wide)wideStatus(s);
    dock.hidden=(!compact&&s.mode!=='line')||s.mode==='quiet'&&(!s.card||wide)||s.mode==='shared';
    if(dock.hidden)return;
    if(s.card&&!wide)dock.append(vitals(s.card));
    if(s.mode==='quiet')return;
    if(s.mode==='result'&&s.sub)dock.append(element('div','duel-report',s.sub));
    const list=element('div','duel-list');
    function button(parent,code,id,label,main=false){
        const b=element('button');
        b.type='button';b.dataset.action=code;b.dataset.index=id;
        if(main)b.dataset.main=true;
        b.disabled=locked(s,code);b.append(element('b','',label));
        b.addEventListener('click',e=>{
            e.preventDefault();e.stopPropagation();
            if(b.isConnected&&!b.disabled)invoke(state.serial,code,id);
        });
        b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation();});
        parent.append(b);return b;
    }
    if(s.mode==='auto'||s.mode==='result'){button(dock,3,0,s.title,true);return;}
    const caption=element('div','duel-title');
    caption.append(element('span','',s.title),element('small','',s.mode==='roster'?s.rosterHint:s.sub));
    if(!s.card||s.mode==='aim'||s.mode==='line')dock.append(caption);
    if(s.travel&&!wide)dock.append(element('div','duel-travel',s.travel));
    dock.append(list);
    if(s.rays)s.rays.forEach((ray,i)=>spots(rays,ray,'ray',i));
    list.dataset.short=s.options.length<=4;
    list.dataset.crowd=s.mode==='roster'&&s.options.length>=4;
    if(wide&&s.mode==='orders'){
        list.style.setProperty('--dw-cols',Math.max(2,Math.ceil(s.options.length/2)));
        list.dataset.odd=s.options.length%2===1;
    }
    if(wide&&s.mode==='roster')dock.dataset.solo=s.options.length===1;
    else delete dock.dataset.solo;
    for(const o of s.options){
        const b=button(list,s.mode==='aim'?4:s.mode==='line'?5:1,o.id,o.label);
        if(wide&&s.mode==='orders')b.prepend(commandMark(o.label));
        if(s.mode==='aim'){
            const pt=s.fields.find(f=>f.cell===o.id);
            const preview=()=>{
                if(!pt||b.disabled||!b.isConnected)return;
                hoverBattle(host.api,pt.x,pt.y);
            };
            b.addEventListener('pointerdown',preview);
            b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview();});
            b.addEventListener('focus',preview);
            for(const e of ['pointerleave','pointercancel','blur'])b.addEventListener(e,dismiss);
        }
        if(s.mode==='line'){
            b.addEventListener('pointerenter',()=>lightRay(o.id));
            b.addEventListener('focus',()=>lightRay(o.id));
            for(const e of ['pointerleave','blur','pointercancel'])b.addEventListener(e,()=>lightRay());
        }
        b.dataset.on=o.selected;
        if(o.info)b.append(element('small','',o.info));
        if(s.mode==='roster'){
            if(wide&&o.face)b.prepend(phoneFace(o.face));
            b.append(element('strong','',o.required?s.required:o.selected?s.chosen:s.rosterFull?'—':s.idle));
            b.setAttribute('aria-pressed',String(o.selected));b.dataset.required=o.required;
            b.disabled=s.busy||o.required||s.rosterFull&&!o.selected;
        }
    }
    if(s.mode==='roster')button(dock,1,s.options.length,s.sub,true);
    if(s.mode==='skills'||s.mode==='line')button(dock,2,0,s.cancel,s.mode==='skills');
    if(s.mode==='aim'){button(list,2,0,s.cancel,true);fitDock();}
}
// Only suppress the second half of a physical double tap if a different
// battle prompt has just appeared at the exact spot. Same-page retargeting
// (including a changed square), keyboard input and slow presses still work.
function guardSecondTap(){
    let down,last,reject;
    const start=e=>{
        if(!playing||layer.hidden||!state||!e.isPrimary)return;
        if(e.currentTarget===layer&&!e.target.closest('.duel-panel,.duel-quick'))return;
        if(e.button===2){last=null;return;}
        if(e.button!==0)return;
        const button=e.target.closest('button');
        reject=null;down=null;
        // A map gesture separates picking a cell from confirming it on the phone.
        if(phone&&e.target===board)last=null;
        if((!button&&(e.target!==board||phone))||button?.disabled)return;
        // Two allies can receive consecutive orders at the same spot.
        // Expanding More can also put Auto directly under the first tap.
        const mode=button?.matches('.pb-alt,.pb-fold,.pb-unfold,.pb-axis')?button.className:
            state.mode==='orders'?'orders:'+state.serial:state.mode;
        down={id:e.pointerId,x:e.clientX,y:e.clientY,type:e.pointerType,mode,button};
    };
    const end=e=>{
        if(down?.id!==e.pointerId)return;
        const {x,y,type,mode,button}=down;
        down=null;
        // A captured touch can release over Cancel or the next skill.
        // Only the original control under the release may accept a click.
        if(button&&!button.contains(document.elementFromPoint(e.clientX,e.clientY))){
            reject=button;e.preventDefault();e.stopImmediatePropagation();return;
        }
        if(Math.hypot(e.clientX-x,e.clientY-y)>=(type==='mouse'?7:12))return;
        // Compare releases so a deliberate hold still previews and commits.
        // The canvas gesture uses lostpointercapture to discard a blocked tap.
        const time=performance.now();
        if(last&&last.mode!==mode&&last.type===type&&time-last.time<270&&
            Math.hypot(x-last.x,y-last.y)<(type==='mouse'?5:14)){
            reject=button;e.preventDefault();e.stopImmediatePropagation();return;
        }
        last={x,y,type,mode,time};
    };
    for(const node of [board,layer]){
        node.addEventListener('pointerdown',start,true);
        node.addEventListener('pointerup',end,true);
        node.addEventListener('pointercancel',()=>{down=null;reject=null;},true);
    }
    layer.addEventListener('click',e=>{
        if(!reject||!e.detail||!reject.contains(e.target))return;
        reject=null;e.preventDefault();e.stopImmediatePropagation();
    },true);
    // Cancelling via a different device separates two deliberate choices,
    // even if both combat menus use the same on-screen button position.
    return ()=>{last=null;};
}
// A peek is render-only. Do not set the engine cursor to the enemy,
// synthesize arrow keys, or change the camera used for ordinary input.
let bearing,inspection,returnButton,viewing,returnTap;
function endInspection(e){
    if(!inspection.open)return;
    if(e?.detail&&e.button===0) returnTap={x:e.clientX,y:e.clientY,until:performance.now()+300};
    host.api?.InspectFoe?.(0,-1);
    viewing=null;inspection.close();document.body.classList.remove('inspecting-foe');
    if(!document.hidden&&!document.getElementById('panel')?.open)board.focus({preventScroll:true});
    host.mark();
}
function installSight(){
    bearing=element('button');bearing.type='button';bearing.id='battle-sight';bearing.hidden=true;
    bearing.setAttribute('aria-haspopup','dialog');
    inspection=element('dialog');inspection.id='battle-inspection';
    returnButton=element('button');returnButton.type='button';inspection.append(returnButton);
    document.body.append(bearing,inspection);
    bearing.addEventListener('click',e=>{
        e.preventDefault();e.stopPropagation();
        const s=state?.sight,f=s?.foes[0];
        if(!playing||!host.active||bearing.hidden||!f||state.busy||inspection.open||
           !host.api.InspectFoe(state.serial,f.id))return;
        window.dispatchEvent(new Event('jy:inspect'));
        viewing={mode:state.mode,owner:s.owner,foe:f.id};pointer=null;dismiss();
        returnButton.style.left=bearing.style.left;returnButton.style.top=bearing.style.top;
        returnButton.replaceChildren(element('span','',f.name),element('small','','↩ '+s.home));
        inspection.setAttribute('aria-label',s.look+f.name);
        document.body.classList.add('inspecting-foe');
        inspection.showModal();host.mark();
    });
    for(const name of ['click','contextmenu','cancel'])inspection.addEventListener(name,e=>{
        e.preventDefault();e.stopPropagation();endInspection(e);
    });
    // Returning by tapping the scenery twice must not spend a move on
    // the previously obscured square. Other positions work immediately.
    let swallowed,swallowClick;
    window.addEventListener('pointerdown',e=>{
        swallowClick=false;
        if(!returnTap||!e.isPrimary)return;
        const t=returnTap;returnTap=null;
        if(!playing||performance.now()>t.until||e.button!==0||
           Math.hypot(e.clientX-t.x,e.clientY-t.y)>(e.pointerType==='mouse'?6:17))return;
        swallowed=e.pointerId;e.preventDefault();e.stopImmediatePropagation();
    },true);
    for(const k of ['pointerup','pointercancel'])window.addEventListener(k,e=>{
        if(e.pointerId!==swallowed)return;
        swallowed=undefined;swallowClick=k==='pointerup';e.preventDefault();e.stopImmediatePropagation();
    },true);
    window.addEventListener('click',e=>{
        if(!swallowClick||!e.detail)return;
        swallowClick=false;e.preventDefault();e.stopImmediatePropagation();
    },true);
    let held;
    window.addEventListener('keyup',e=>{if(e.code===held)held=null;},true);
    window.addEventListener('keydown',e=>{
        if(held===e.code&&e.repeat){e.preventDefault();e.stopImmediatePropagation();return;}
        if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
        const act=['Enter','NumpadEnter','Space'].includes(e.code);
        if(inspection.open){
            if(e.code==='Tab')return;
            e.preventDefault();e.stopImmediatePropagation();
            if(!e.repeat&&(act||e.code==='Escape')){held=e.code;endInspection();}
        }else if(e.target===bearing&&act){
            e.preventDefault();e.stopImmediatePropagation();
            if(!e.repeat)bearing.click();
        }
    },true);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)endInspection();});
}
function updateSight(){
    const s=state?.sight;
    layer.style.removeProperty('--stride-x');
    if(viewing){
        if(s?.owner===viewing.owner&&state.mode===viewing.mode&&!state.busy&&
           s.foes.some(f=>f.id===viewing.foe))return;
        endInspection();
    }
    bearing.hidden=true;
    if(!playing||!s||!s.foes.length||phone||!host.api.InspectFoe)return;
    const r=board.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const sx=r.width/1920,sy=r.height/1080;
    const blocks=[dock,quick,turn,score,keyGuide,document.getElementById('tools')]
        .filter(n=>n&&!n.hidden).map(n=>n.getBoundingClientRect()).filter(b=>b.width&&b.height);
    const covered=(x,y,w,h)=>blocks.some(b=>b.right>x&&b.left<x+w&&b.bottom>y&&b.top<y+h);
    if(s.foes.some(f=>!f.hidden&&!covered(r.left+f.x*sx-4,r.top+f.y*sy-4,8,8)))return;
    const f=s.foes[0],arrow=element('i','','→');
    arrow.setAttribute('aria-hidden','true');
    arrow.style.transform='rotate('+Math.atan2(f.y-540,f.x-960)+'rad)';
    bearing.replaceChildren(arrow,element('span','',f.name),element('small','',s.look));
    bearing.setAttribute('aria-label',s.look+f.name);bearing.disabled=state.busy;
    bearing.hidden=false;
    const w=bearing.offsetWidth,h=bearing.offsetHeight;
    // Leave the title, counters, tight aim toolbar and all legal cells
    // available. If even the margins are full, prefer the game controls.
    const aim=state.mode==='aim';
    for(const [u,v] of [[.5,.07],[.36,.07],[.60,.07],[.5,.19],[.72,.19],[.28,.19],[.87,.23],[.13,.23],[.5,.8]]){
        const cx=r.left+u*r.width,cy=r.top+Math.max(h/2+4,r.height*v);
        const x=cx-w/2-4,y=cy-h/2-4,X=(x-r.left)/sx,Y=(y-r.top)/sy,W=(w+8)/sx,H=(h+8)/sy;
        if(X<0||X+W>1920||Y+H>1080||covered(x,y,w+8,h+8))continue;
        if(Y<134&&(s.notice||X<555||X+W>1450||aim&&!compact&&X<1150&&X+W>585))continue;
        if(!host.api.ClearSightBox(X,Y,W,H))continue;
        // The movement readout and the off-screen enemy shortcut share
        // the top strip. Keep both readable at small desktop resolutions.
        if(v===.07&&!compact&&!aim)layer.style.setProperty('--stride-x',u<.46?'59cqw':'35cqw');
        bearing.style.left=cx+'px';bearing.style.top=cy+'px';return;
    }
    bearing.hidden=true;
}
export function installBattle(ctx){
    host=ctx;board=document.getElementById('game');
    if(layer)return;
    const style=element('style','',sheet);document.head.append(style);
    layer=element('div');layer.id='battle-layer';layer.hidden=true;
    dock=element('div','duel-panel');dock.hidden=true;
    quick=element('div','duel-quick');quick.hidden=true;
    mark=element('div','duel-mark');hint=element('span');
    rays=element('div','duel-rays');targets=element('div','duel-targets');
    pin=element('div','pb-pins');toward=element('button','pb-toward');toward.type='button';toward.hidden=true;
    caption=element('div','pb-caption');caption.hidden=true;floats=element('div','pb-floats');
    turn=element('div','dw-card');score=element('div','dw-score');turn.hidden=score.hidden=true;
    mapInput();
    createFinePad();
    keyGuide=element('div','duel-key-guide');keyGuide.hidden=true;
    mark.hidden=true;mark.append(hint);layer.append(rays,targets,pin,turn,score,mark,toward,floats,caption,radar,teams,home,subject,dock,keyGuide,finePad);document.body.append(layer);
    installSight();
    let finger,peekFrame;
    const change=()=>{
        endInspection();mapDrag=null;
        if(playing&&(phoneDrag||finger)){
            // Portrait taps are handled here, before the shared canvas handler.
            phoneDrag=finger=null;
            dismiss();mark.classList.remove('finger');
        }
        invalid=true;host.mark();
    };
    const separateTaps=guardSecondTap();
    phoneGestures();
    window.addEventListener('jy:edition',change);
    window.addEventListener('resize',change);
    window.visualViewport?.addEventListener('resize',change);
    if(typeof ResizeObserver==='function'){
        const watcher=new ResizeObserver(change);
        watcher.observe(board);watcher.observe(document.getElementById('stage'));
    }
    board.addEventListener('pointerleave',()=>{pointer=null;dismiss();});
    // Preview the cell under a finger while held. The game's regular
    // pointer-up handler alone decides whether this was a tap or a swipe.
    const peek=e=>{
        if(!compact||!playing||e.pointerType==='mouse'||!e.isPrimary||!['orders','aim','line'].includes(state?.mode))return;
        const id=e.pointerId;
        if(e.type==='pointerdown')finger={id,x:e.clientX,y:e.clientY};
        if(!finger||finger.id!==id)return;
        if(Math.hypot(e.clientX-finger.x,e.clientY-finger.y)>12){
            finger=null;pointer=null;dismiss();return;
        }
        const r=board.getBoundingClientRect(),x=1920*(e.clientX-r.left)/r.width,y=1080*(e.clientY-r.top)/r.height;
        // The common gesture handler clears the preceding mouse hover on
        // pointerdown. Paint the new finger preview after pointer capture.
        cancelAnimationFrame(peekFrame);
        peekFrame=requestAnimationFrame(()=>{
            if(!playing||finger?.id!==id||!board.hasPointerCapture(id))return;
            hoverBattle(host.api,x,y);mark.classList.add('finger');
        });
    };
    dock.addEventListener('contextmenu',e=>{
        if(state?.mode!=='line'||!playing||!host.active)return;
        e.preventDefault();e.stopPropagation();
        if(!state.busy)invoke(state.serial,2,0);
    });
    board.addEventListener('pointerdown',peek);
    board.addEventListener('pointermove',peek);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,e=>{
        if(e.pointerType!=='mouse'){
            cancelAnimationFrame(peekFrame);finger=pointer=null;dismiss();mark.classList.remove('finger');
        }
    });
    board.addEventListener('pointerdown',e=>{
        if(playing&&e.button===2)host.api?.BattleInterrupt?.();
    },true);
    window.addEventListener('keydown',e=>{
        if(quickKey(e))return;
        if(!playing||!host.active||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||
            document.getElementById('panel')?.open)return;
        if(state?.mode==='aim'&&['Enter','NumpadEnter','Space'].includes(e.code)){
            // A pointer has already requested this action. Don't let a
            // simultaneous Enter confirm the old cursor on its way there.
            if(!e.target?.closest?.('button')&&host.api.BattleNavigating?.()){
                e.preventDefault();e.stopImmediatePropagation();return;
            }
            if(phonePick?.hit&&e.target===board){
                e.preventDefault();e.stopImmediatePropagation();
                commitPhonePick();return;
            }
        }
        if(/^Arrow|^Escape$|^Key[WSAD]$/.test(e.code)){
            if(e.code==='Escape')separateTaps();
            host.api?.BattleInterrupt?.();
            if(e.code!=='Escape'&&phonePick?.hit)host.api.BattlePadOrigin?.(phonePick.hit.cell);
            pointer=null;clearPhonePick();dismiss();
        }
    },true);
}
export function syncBattle(active,touchPadOn){
    if(!layer)return;
    const prev=state,resize=invalid;
    syncBoard(active,touchPadOn);
    if(prev!==state||resize){showQuick();updateSight();}
}
function syncBoard(active,touchPadOn){
    if(!active||!host.api?.BattleSync){
        if(playing){
            host.api?.BattleReset?.();layer.hidden=true;playing=false;state=pointer=null;
            if(phone)phoneExit();phone=false;
            dock.replaceChildren();rays.replaceChildren();
            keyGuide.hidden=true;dock.hidden=true;dismiss();host.mark();
        }
        return;
    }
    const nextPhone=document.body.classList.contains('phone-mode')&&!!host.api.BattlePhoneSync;
    if(nextPhone!==phone){
        if(phone)phoneExit();
        phone=nextPhone;invalid=true;pointer=null;
    }
    const touch=phone||!!touchPadOn;
    if(!playing||touch!==compact){invalid=true;playing=true;compact=touch;host.mark();}
    const resize=invalid;
    if(invalid)geometry();
    const raw=phone?host.api.BattlePhoneSync():wide?host.api.BattleWideSync():host.api.BattleSync(touch);
    const camera=phone&&host.api.BattleLensSync();
    if(camera){
        lens=JSON.parse(camera);
        for(const unit of lens.units)Object.assign(unit,tileXY(unit.cell));
    }
    if(!raw){if(phone&&(camera||resize))updateLens(state);return;}
    const next=JSON.parse(raw);
    if(next.mode==='orders'&&state?.mode!=='orders')pointer=null;
    if(!!state?.orthogonal!==!!next.orthogonal){
        atlas=mapDrag=pointer=phoneDrag=null;
        showFinePad(false);
    }
    layer.classList.toggle('square',!!next.orthogonal);
    // During automatic combat the acting character can change while a
    // finger is pressing stop. Keep this exact button under that finger.
    if(wide&&state?.teams&&state.mode==='auto'&&next.mode==='auto'){
        const stop=dock.querySelector('[data-action="3"]');
        if(stop){
            state=next;wideStatus(next);
            stop.disabled=next.busy;stop.querySelector('b').textContent=next.title;
            return;
        }
    }
    if(phone&&state?.mode===next.mode&&(next.mode==='auto'||next.mode==='quiet'&&next.card)&&
        dock.querySelector('.pb-row')){
        if(JSON.stringify(state.card)!==JSON.stringify(next.card))
            dock.querySelector('.pb-row .pb-profile').replaceWith(phoneNow(next));
        state=next;phoneCaption(next);updateLens(next);
        const stop=dock.querySelector('[data-action="3"]');
        if(stop){
            stop.disabled=next.busy;
            stop.querySelector('b').textContent=next.busy?next.title:next.detail.stop;
        }
        return;
    }
    // Preserve the actual button under a finger across the engine's two
    // identical command-menu frames. Changed options still replace the node.
    if(compact&&state&&next.mode===state.mode&&next.mode!=='result'&&
        JSON.stringify({...next,serial:0,busy:false,editable:false})===JSON.stringify({...state,serial:0,busy:false,editable:false})){
        state=next;
        for(const b of dock.querySelectorAll('button'))
            b.disabled=locked(state,Number(b.dataset.action))||b.dataset.required==='true'||
                (b.classList.contains('pb-commit')&&!phonePick?.hit);
        if(phone)updateLens(state);
        return;
    }
    state=next;
    layer.hidden=state.mode==='shared';
    dismiss();present(state);
    if(state.mode==='line'&&state.rayKey>=0)lightRay(state.rayKey);
    if(phone)updateLens(state);
    if(pointer&&!compact&&!layer.hidden)hoverBattle(host.api,...pointer);
}

export function hoverBattle(api,x,y){
    if(!playing||!state||layer.hidden||!api?.BattleHover||x<0||y<0){
        pointer=null;dismiss();return 'default';
    }
    pointer=[x,y];
    const data=api.BattleHover(x,y);
    if(!data||data==='ok'){dismiss();return data?'pointer':'default';}
    const d=JSON.parse(data);
    if(d.line!==undefined){lightRay(d.line);return 'pointer';}
    targets.replaceChildren();
    if(d.splash)spots(targets,d.splash,'splash');
    mark.classList.toggle('cell',d.cell!==undefined);
    mark.classList.toggle('low',d.y<(compact?395:260));
    mark.classList.toggle('stride',!compact&&d.cell!==undefined&&state.mode==='orders');
    mark.style.setProperty('--mark-center',(d.x+d.w*.5)/19.2+'cqw');
    mark.style.setProperty('--mark-y',d.y/19.2+'cqw');
    setPoint(mark,d);
    hint.textContent=d.hint||'';mark.hidden=false;
    return 'pointer';
}

// A compact set of original brush-line command marks. Text stays visible
// alongside each one and remains the accessible name of the button.
const symbols={
    折:'M6 11l10 10 10-10',展:'M6 21l10-10 10 10',向:'M3 16h26M20 7l9 9-9 9',
    移:'M16 3v26M3 16h26M11 8l5-5 5 5M11 24l5 5 5-5M8 11l-5 5 5 5M24 11l5 5-5 5',
    攻:'M6 24 21 9 27 5 25 11 10 27M6 18l8 8M9 23l-5 5M10 14l-5-5-1-5 5 1 5 5M18 22l7 7M17 26l8-9',
    用:'M12 5h8m-6 1v6C5 17 6 24 10 27h12c4-3 5-10-4-15V6M9 19q4-2 8 0t7 0M13 23h1m5-1h1',
    解:'M7 24C3 9 14 10 24 4c0 10-1 21-16 19M6 28l13-16M12 21l7-2M13 20v-5',
    医:'M5 10h22v16H5zM12 10V6h8v4M12 18h8m-4-4v8',
    物:'M13 9 9 4q7 2 14 0l-4 5M11 10h10M12 11C0 22 5 28 16 28s16-6 4-17M14 15q-7 8-2 10M18 16l4 4',
    等:'M7 5h18M7 27h18M10 5c0 7 2 8 6 11 4-3 6-4 6-11M10 27c0-7 2-8 6-11 4 3 6 4 6 11M11 24h10',
    状:'M8 6h15v20H8q-4-3 0-6h19V6h-4M8 6Q4 3 4 8v15M11 11h10M11 15h7M9 26h18M27 20q-4 3 0 6',
    休:'M5 14h18c0 8-3 11-9 11S5 22 5 14ZM23 16c7-3 7 6-2 6M5 27h19M12 11Q8 8 13 4M17 10q-3-2 1-6',
    自:'M6 14C9 3 22 2 26 11M23 6l3 6-7 1M26 19C23 30 10 31 6 22M9 27l-3-6 7-1'
};
function commandMark(text){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    const k=text[0]==='醫'?'医':text[0]==='狀'?'状':text[0];
    path.setAttribute('d',symbols[k]||'M7 16h18M16 7v18');
    svg.append(path);return svg;
}
function phoneFace(id){
    // Copy the current frame's portrait immediately. The managed portrait
    // cache can evict the source canvas on the next animation frame.
    const photo=element('canvas','pb-avatar'),image=globalThis.jyImages?.get(id);
    photo.setAttribute('aria-hidden','true');photo.width=240;photo.height=240;
    if(image){
        const c=photo.getContext('2d');
        c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
        c.drawImage(image,0,0,240,248);
    }
    return photo;
}
function phoneCard(s,compact=false){
    const card=s.card,d=s.detail,row=element('div','pb-profile');
    const v=element('div','pb-status'),name=element('div','pb-name');
    name.append(element('b','',card.name));
    if(compact)name.append(element('span',card.enemy?'foe':'',card.side));
    else{
        const counts=element('small','pb-counts');
        counts.append(element('span','',d.ours+' '+d.allies),element('span','foe',d.theirs+' '+d.enemies));
        name.append(counts);
        if(s.mode==='orders'&&s.travel&&s.shortcuts?.arts.length)
            name.append(element('small','pb-distance',s.travel));
    }
    const colors=['#f18966','#74d3bf','#e5ba68'],bars=element('div','pb-bars');
    for(const [i,b] of card.bars.entries()){
        if(compact&&i)break;
        const stat=element('div','pb-stat'),track=element('i');
        track.style.setProperty('--amount',Math.max(0,Math.min(100,b.now/Math.max(b.max,1)*100))+'%');
        track.style.setProperty('--tone',colors[i]);
        stat.append(element('small','',b.label+' '+b.now+(i===0?'/'+b.max:'')),track);
        stat.title=b.label+' '+b.now+'/'+b.max;bars.append(stat);
    }
    v.append(name,bars);row.append(phoneFace(card.face),v);return row;
}
function phoneHead(title,s,right=''){
    const head=element('div','pb-head'),d=s.detail;
    head.append(element('span','',title),element('i'));
    if(right)head.append(element('small','',right));
    else if(s.mode!=='roster'){
        const counts=element('small');
        counts.append(element('span','',d.ours+' '+d.allies),element('span','',d.theirs+' '+d.enemies));
        head.append(counts);
    }
    return head;
}
function phoneButton(parent,code,id,label,cls=''){
    const b=element('button',cls);b.type='button';
    if(typeof code==='number'){
        b.dataset.index=id;b.dataset.action=code;
    }
    b.disabled=locked(state,code);
    if(cls==='pb-main')b.dataset.main=true;
    if(label)b.append(element('b','',label));
    b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation();});
    b.addEventListener('click',e=>{
        e.stopPropagation();e.preventDefault();
        if(!b.isConnected||b.disabled||!playing||!host.active)return;
        if(typeof code==='function')code();else invoke(state.serial,code,id);
    });
    parent.append(b);return b;
}
function phoneFold(head,s){
    const d=s.detail;
    const toggle=()=>{
        const fold=dock.dataset.fold!=='true';
        dock.dataset.fold=fold;
        open.hidden=!fold;
        if(!fold)header.focus({preventScroll:true});
        else open.focus({preventScroll:true});
        if(fold)showFinePad(false);
        phoneBearing();
    };
    const header=phoneButton(head,toggle,0,'','pb-fold');
    header.setAttribute('aria-label',d.less);header.title=d.less;
    header.append(commandMark('折'));
    const open=phoneButton(dock,toggle,0,d.open,'pb-unfold');
    open.prepend(commandMark('展'));open.hidden=true;
}
function phoneOrders(s){
    const d=s.detail;
    const top=element('div','pb-primary'),rest=element('div','pb-more');
    const primary=s.options.filter(o=>/^[移攻休]/.test(o.label));
    const more=s.options.filter(o=>!primary.includes(o));
    const head=s.card?phoneCard(s):phoneHead(d.place||d.commands,s);
    phoneFold(head,s);
    dock.append(head);
    if(s.travel&&!wide)dock.append(element('div','duel-travel',s.travel));
    dock.append(top);
    for(const o of primary){
        const b=phoneButton(top,1,o.id,o.label,o.label.startsWith('攻')?'pb-main':'');
        if(!o.label.startsWith('休'))b.prepend(commandMark(o.label));
    }
    if(!more.length)return;
    const toggle=()=>{
        rest.hidden=!rest.hidden;moreButton.setAttribute('aria-expanded',String(!rest.hidden));
        moreButton.querySelector('b').textContent=rest.hidden?d.more:d.less;
        phoneBearing();
    };
    const moreButton=phoneButton(top,toggle,0,d.more,'pb-alt');
    moreButton.setAttribute('aria-expanded','false');
    for(const o of more)phoneButton(rest,1,o.id,o.label).prepend(commandMark(o.label));
    if(more.length>6)rest.style.gridTemplateColumns='repeat(4,minmax(0,1fr))';
    if(more.length===7)rest.lastElementChild.style.gridColumn='span 2';
    rest.hidden=true;dock.append(rest);
}
function phoneList(s,kind){
    const group=element('div','pb-scroll '+kind);
    if(s.options.length===1)group.classList.add('single');
    for(const o of s.options){
        const code=kind==='targets'?4:kind==='rays'?5:1;
        const b=phoneButton(group,code,o.id,'');
        if(o.face)b.append(phoneFace(o.face));
        const text=element('div');
        text.append(element('b','',o.label));
        if(o.info)text.append(element('small','',o.info));
        b.append(text);b.dataset.on=o.selected;
        if(kind==='roster'){
            if(o.selected||o.required)b.append(element('strong','',o.required?s.required:s.chosen));
            b.setAttribute('aria-pressed',String(o.selected));b.dataset.required=o.required;
            b.disabled=s.busy||o.required||s.rosterFull&&!o.selected;
        }
        if(code===4||code===5){
            const pos=s.fields?.find(x=>x.cell===o.id);
            const reveal=()=>{
                if(!b.isConnected||b.disabled)return;
                if(code===5){
                    const foe=s.rays[o.id].find(t=>t.enemy);
                    if(foe)revealCell(foe.cell);
                    lightRay(o.id);
                }else if(pos){
                    const at=revealCell(pos.cell);
                    if(at){hoverBattle(host.api,at.x,at.y);peekCell=pos.cell;}
                }
            };
            b.addEventListener('pointerdown',reveal);
            b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')reveal();});
            b.addEventListener('focus',reveal);
            for(const type of ['pointerleave','pointercancel','blur'])b.addEventListener(type,dismiss);
        }
    }
    return group;
}
function phonePanel(s,selectGrid=null){
    const d=s.detail;
    phonePick=phoneDrag=null;pin.replaceChildren();toward.hidden=true;
    dock.dataset.fold=false;
    dock.hidden=s.mode==='shared'||s.mode==='quiet'&&!s.card;
    phoneCaption(s);
    subject.hidden=true;
    if(dock.hidden)return;
    const foot=element('div','pb-foot');
    if(s.mode==='roster'){
        dock.append(phoneHead(s.title,s,s.rosterHint||d.roster),phoneList(s,'roster'),foot);
        phoneButton(foot,1,s.options.length,s.sub,'pb-main');
    }else if(s.mode==='orders'){
        phoneOrders(s);
    }else if(s.mode==='skills'){
        const head=phoneHead(d.arts,s);
        const list=phoneList(s,'skills');
        phoneFold(head,s);dock.append(head,list,foot);
        phoneButton(foot,2,0,s.cancel);
        // Cancel restores the original technique. Keep its row in the
        // list viewport without scrolling the game or changing focus.
        const selected=list.querySelector('[data-on=true]');
        if(selected){
            const dy=selected.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom;
            if(dy>0)list.scrollTop=Math.ceil(dy);
        }
    }else if(s.mode==='line'){
        s.rays.forEach((ray,i)=>spots(rays,ray,'ray',i));
        const head=phoneHead(s.title,s,d.line);
        phoneFold(head,s);dock.append(head,phoneList(s,'rays'),foot);
        phoneButton(foot,2,0,s.cancel);
    }else if(s.mode==='aim'){
        const grid=s.walking||!s.options.length||(selectGrid??s.direction?.active);
        const head=phoneHead(s.title,s);
        phoneFold(head,s);dock.append(head);
        phoneButton(foot,2,0,s.cancel);
        if(!s.walking&&s.options.length){
            const change=()=>{
                if(state.mode!=='aim'||state.busy)return;
                showFinePad(false);dismiss();dock.replaceChildren();phonePanel(state,!grid);phoneBearing();
            };
            phoneButton(foot,change,0,grid?d.targets:d.positions,'pb-alt');
        }
        if(grid)phoneGrid(s,head,foot);
        else dock.append(phoneList(s,'targets'));
        dock.append(foot);
    }else if(s.mode==='result'){
        dock.append(foot);phoneButton(foot,3,0,s.title,'pb-main');
    }else{
        const row=element('div','pb-row');
        row.append(phoneNow(s));dock.append(row);
        if(s.mode==='auto')phoneButton(row,3,0,s.busy?s.title:d.stop,'pb-main');
    }
    if(s.card&&(s.mode==='line'||phonePick)){
        subject.replaceChildren(phoneCard(s));subject.hidden=false;
    }
}
// Keep the original damage numbers over their screen-space targets. A
// single area skill can strike beyond both edges. Pull every label inside
// the viewport; only crowded labels are placed in a free neighbouring row.
function phoneDamage(s){
    const hits=s?.detail?.hits,v=phoneView;
    if(!v||!lens||!hits?.length){
        if(floats.childElementCount)floats.replaceChildren();
        floatKey='';return;
    }
    const c=v.stage;
    const top=Math.max(62,caption.getBoundingClientRect().bottom-c.top+8,
        radar.hidden||v.side?0:radar.getBoundingClientRect().bottom-c.top+6,
        (document.getElementById('tools')?.getBoundingClientRect().bottom||0)-c.top+8);
    const bottom=(dock.hidden||v.side?c.height:dock.getBoundingClientRect().top-c.top)-8;
    const drift=Math.min(44,c.height*.054);
    const key=JSON.stringify([hits,c.width,c.height,lens.x,lens.y,lens.zoom,top,bottom]);
    floats.style.transform='translateY(-'+Math.min(drift,s.detail.rise*v.height/1080)+'px)';
    if(key===floatKey)return;
    floatKey=key;
    const nodes=hits.map(h=>{
        const el=element('span','',h.text);
        el.style.color=h.tone;
        return el;
    });
    floats.replaceChildren(...nodes);
    const width=c.width-14,height=bottom-top-drift;
    let size=Math.round(Math.max(22,Math.min(c.height*.042,38)));
    let boxes,cols,rows;
    for(;;){
        floats.style.fontSize=size+'px';
        boxes=nodes.map(el=>el.getBoundingClientRect());
        cols=Math.max(1,Math.floor(width/(Math.max(...boxes.map(b=>b.width))+9)));
        rows=Math.max(1,Math.floor(height/(Math.max(...boxes.map(b=>b.height))+7)));
        if(cols*rows>=hits.length||size<=12)break;
        size-=2;
    }
    const points=hits.map((h,i)=>{
        const at=project(h.u,h.v);
        return {i,x:v.left+at.x*v.width/1920-c.left,y:v.top+(at.y-235*lens.zoom)*v.height/1080-c.top,
            w:boxes[i].width/2+4,h:boxes[i].height/2+3};
    });
    const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
    const areaTop=top+drift;
    const want=points.map(p=>({...p,x:clamp(p.x,7+p.w,c.width-7-p.w),y:clamp(p.y,areaTop+p.h,bottom-p.h)}));
    const overlaps=want.some((p,i)=>want.slice(0,i).some(q=>Math.abs(p.x-q.x)<p.w+q.w&&Math.abs(p.y-q.y)<p.h+q.h));
    if(overlaps){
        const slots=[],dx=width/cols,dy=height/rows;
        for(let x=0;x<cols;x++)for(let y=0;y<rows;y++)slots.push({x:7+x*dx,y:areaTop+y*dy});
        // Give the closest on-screen enemy first choice of its row.
        for(const p of want.sort((a,b)=>Math.abs(points[a.i].x-c.width/2)-Math.abs(points[b.i].x-c.width/2))){
            let best=Infinity,id=0;
            for(let i=0;i<slots.length;i++){
                const slot=slots[i],cost=2*(slot.x+dx/2-p.x)**2+(slot.y+dy/2-p.y)**2;
                if(cost<best){id=i;best=cost;}
            }
            const slot=slots.splice(id,1)[0];
            if(!slot)continue;
            p.x=clamp(p.x,slot.x+p.w,slot.x+dx-p.w);
            p.y=clamp(p.y,slot.y+p.h,slot.y+dy-p.h);
        }
    }
    for(const p of want){
        const el=nodes[p.i];
        el.style.left=p.x+'px';el.style.top=p.y+'px';
    }
}
function phoneCaption(s){
    const art=['quiet','auto'].includes(s.mode)&&s.card?.action;
    caption.hidden=['roster','shared'].includes(s.mode);
    if(caption.hidden)return;
    const result=s.mode==='result';
    const text=result?s.sub||s.detail.outcome:art||s.detail.place;
    caption.hidden=!text;
    caption.classList.toggle('cast',!!art);
    caption.classList.toggle('result',result);
    caption.style.setProperty('--letters',String(Math.max(1,text.length*1.13)));
    const chart=!art&&!result;
    caption.classList.toggle('chart',chart);
    if(caption.dataset.text!==text||caption.contains(toggleMap)!==chart){
        caption.dataset.text=text;
        caption.textContent=text;
        if(chart)caption.append(toggleMap);
    }
    if(chart)mapCaption(s);
}
function mapCaption(s){
    toggleMap.title=folded?s.detail.mapOpen:s.detail.mapClose;
    toggleMap.setAttribute('aria-label',toggleMap.title);
    toggleMap.setAttribute('aria-expanded',String(!folded));
    if(toggleMap.dataset.fold!==String(folded)){
        toggleMap.dataset.fold=String(folded);
        toggleMap.replaceChildren(commandMark(folded?'折':'展'));
    }
}
function phoneNow(s){
    return s.card?phoneCard(s,true):element('div','pb-profile',s.mode==='auto'?s.detail.auto:s.detail.busy);
}
// A separate node keeps pointer capture while the cursor refreshes the dock.
function showFinePad(open=fineOpen){
    fineOpen=!!(open&&phone&&phonePick&&state?.mode==='aim'&&dock.dataset.fold!=='true');
    if(!fineOpen)releaseFinePad();
    dock.dataset.nudge=String(fineOpen);finePad.hidden=!fineOpen;
    if(fineOpen)finePad.children[4].textContent=state.detail.less;
    if(phonePick&&!phonePick.hit)
        phonePick.text.textContent=fineOpen?state.detail.fine:phonePick.original;
}
function releaseFinePad(){
    if(!fineHold)return;
    for(const code of fineHold.codes)host.api?.ScreenBattleKey?.(code,false,false);
    fineHold=null;host.mark();
}
function createFinePad(){
    finePad=element('div','pb-fine');finePad.hidden=true;
    const rows=[[158,154],[158],[158,156],[154],[],[156],[152,154],[152],[152,156]];
    const labels=['左上','上','右上','左','','右','左下','下','右下'];
    rows.forEach((codes,i)=>{
        const b=element('button','','↖↑↗←·→↙↓↘'[i]);b.type='button';
        if(codes.length)b.setAttribute('aria-label',labels[i]);
        finePad.append(b);
        const send=pointerId=>{
            if(!fineOpen||fineHold||!playing||!host.active||state?.mode!=='aim'||!phonePick||!codes.length)return;
            if(phonePick.hit)host.api.BattlePadOrigin?.(phonePick.hit.cell);
            fineHold={pointerId,codes};
            for(const code of codes)host.api.ScreenBattleKey(code,true,false);
            host.mark();
        };
        b.addEventListener('pointerdown',e=>{
            if(!codes.length||!e.isPrimary||e.button!==0)return;
            e.preventDefault();b.setPointerCapture(e.pointerId);send(e.pointerId);
        });
        b.addEventListener('click',e=>{
            e.stopPropagation();e.preventDefault();
            if(!codes.length)showFinePad(false);
            else if(e.detail===0&&!fineHold){send(0);releaseFinePad();}
        });
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])finePad.addEventListener(type,e=>{
        if(fineHold?.pointerId===e.pointerId)releaseFinePad();
    });
    for(const type of ['click','pointerup','pointerdown'])finePad.addEventListener(type,e=>e.stopPropagation());
    window.addEventListener('blur',releaseFinePad);
}


function commitPhonePick(){
    const hit=phonePick?.hit;
    if(!hit)return;
    if(!hit.cursor){invoke(state.serial,4,hit.cell);return;}
    // Only the native direction queue knows when the last nudge has landed.
    if(host.api.ScreenBattleKey(13,true,false)){
        host.api.ScreenBattleKey(13,false,false);
        clearPhonePick();host.mark();
    }
}
function phoneGrid(s,head,foot){
    const d=s.detail;
    head.querySelector('small')?.remove();
    if(s.walking)head.querySelector('span')?.remove();
    head.querySelector('i')?.remove();
    const text=element('div','pb-help',s.walking?d.drag:d.look);
    head.insertBefore(text,head.lastElementChild);
    if(host.api.ScreenBattleKey){
        const toggle=phoneButton(head,()=>showFinePad(!fineOpen),0,d.directions,'pb-axis');
        head.insertBefore(toggle,head.querySelector('.pb-fold'));
    }
    const button=phoneButton(foot,commitPhonePick,0,s.walking?d.move:d.release,'pb-main');
    button.classList.add('pb-commit');button.disabled=true;
    phonePick={button,text,hit:null,original:text.textContent};
    const k=s.direction;
    if(k?.active&&k.cell>=0){
        phonePick.hit={cell:k.cell,cursor:true};
        button.disabled=s.busy;text.textContent=k.note||s.sub;
    }
}


// Tactical overview. The displayed rectangle, reticles, damage labels
// and the touch inverse all use the rendering lens, never a CSS pan.
function phoneExit(){
    showFinePad(false);
    phoneView=phonePick=phoneDrag=lens=atlas=mapDrag=mapSeat=null;
    folded=false;
    radar.hidden=home.hidden=teams.hidden=subject.hidden=true;
    pin?.replaceChildren();if(toward)toward.hidden=true;if(caption)caption.hidden=true;
    phoneDamage(null);
}
function phoneMeasure(r){
    const c=document.getElementById('stage').getBoundingClientRect();
    const side=!!getComputedStyle(layer).getPropertyValue('--wing');
    phoneView={stage:c,left:r.left,top:r.top,width:r.width,height:r.height,side};
    dock.dataset.tight=c.height<690||c.width<350;
    dock.dataset.short=Math.min(c.height,innerHeight)<440;
    const style=layer.style,left=c.left-r.left,bottom=r.bottom-c.bottom;
    style.setProperty('--pb-left',left+'px');
    style.setProperty('--pb-top',(c.top-r.top)+'px');
    style.setProperty('--pb-bottom',bottom+'px');
    style.setProperty('--pb-width',c.width+'px');
    style.setProperty('--pb-height',c.height+'px');
    style.setProperty('--pb-crop',[c.top-r.top,r.right-c.right,bottom,left].map(n=>Math.max(0,n)+'px').join(' '));
    if(side)home.style.removeProperty('margin-left');
    const w=side?Math.round(Math.max(c.height<265?72:81,Math.min(149,c.width*.34,(c.height-256)*1.52))):
        Math.round(Math.max(99,Math.min(164,c.width*.327,c.height*.172)));
    style.setProperty('--map-w',w+'px');
    style.setProperty('--map-h',Math.round(w*.63)+'px');
    mapDrag=null;atlas=null;
}
function tileXY(cell){
    const col=cell%64,row=Math.floor(cell/64);
    if(lens?.orthogonal)return {
        u:col*lens.cellWidth+lens.baseX,v:row*lens.cellHeight+lens.baseY
    };
    return {u:(col-row)*18,v:(col+row)*9+7.5};
}
function project(u,v){
    const z=v-lens.y,k=lens.zoom/(1-(lens.perspective??(lens.orthogonal?0:.00023))*z);
    return {x:960+(u-lens.x)*k*960/180,y:540+z*k*960/180,k};
}
function phoneSpot(spot){
    const {u,v}=tileXY(spot.cell),{x,y,k}=project(u,v);
    if(lens.orthogonal){
        const w=lens.cellWidth*k*960/180,h=lens.cellHeight*k*960/180;
        return {...spot,x:x-w/2,y:y-h/2,w,h};
    }
    return {...spot,x:x-96*k,y:y-48*k,w:192*k,h:96*k};
}
function look(mode,x=0,y=0){
    if(!phone||!lens||!playing||!host.active)return;
    // A tap may pause manual inspection, but must never stop an automatic
    // return between the two fighters. In that state there is no Home button.
    if(mode===2&&!lens.manual)return;
    if(mode===3)lens.manual=false;
    host.api.BattleLook(mode,x,y);host.mark();
}
function revealCell(cell){
    if(!lens)return;
    const {u,v}=tileXY(cell);
    look(4,u,v);
    const at=project(u,v);
    return at;
}
function mapInput(){
    radar=element('button','pb-radar');radar.type='button';radar.id='battle-overview';
    subject=element('div','pb-actor');
    teams=element('div','pb-teams');teams.append(element('span'),element('span'));
    toggleMap=element('button','pb-toggle-map');toggleMap.type='button';
    toggleMap.setAttribute('aria-controls',radar.id);
    paper=element('canvas');paper.setAttribute('aria-hidden','true');radar.append(paper);
    home=element('button','pb-home');home.type='button';home.append(commandMark('移'),element('span'));
    radar.hidden=home.hidden=true;
    const consume=e=>{e.preventDefault();e.stopPropagation();};
    for(const b of [radar,home,toward,toggleMap]){
        b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation();});
    }
    const back=()=>{clearPhonePick();dismiss();mapDrag=null;look(3);};
    toggleMap.addEventListener('click',e=>{
        consume(e);
        if(!phone||!playing||!state?.detail)return;
        folded=!folded;mapCaption(state);updateLens(state);
    });
    home.addEventListener('click',e=>{consume(e);back();});
    let pending=-1;
    toward.addEventListener('pointerdown',e=>{
        if(e.isPrimary)pending=Number(toward.dataset.id);
    });
    toward.addEventListener('click',e=>{
        consume(e);
        const id=Number(toward.dataset.id);
        if(e.detail&&id!==pending)return;
        const foe=lens?.units.find(u=>u.id===id&&u.enemy);
        if(!foe||toward.hidden)return;
        clearPhonePick();dismiss();look(0,foe.u,foe.v);
    });
    radar.addEventListener('click',e=>{consume(e);if(!e.detail)back();});
    radar.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||!atlas||!lens||!host.active||phoneDrag)return;
        consume(e);
        radar.setPointerCapture(e.pointerId);
        const r=paper.getBoundingClientRect();
        mapDrag={x:e.clientX,y:e.clientY,id:e.pointerId,r,plane:atlas};
        look(2);
    });
    const aim=(e,drag)=>{
        const p=mapDrag;if(!p||e.pointerId!==p.id||!lens||!p.plane)return;
        consume(e);
        const {r,plane}=p;
        if(drag&&!p.moved&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<5)return;
        const x=e.clientX-r.left,y=e.clientY-r.top;
        const u=plane.u+(x-r.width/2)/plane.k,v=plane.v+(y-r.height/2)/plane.k;
        clearPhonePick();dismiss();
        if(!drag&&!p.moved){
            // Snap a tap to the nearest symbol. Dragging is continuous.
            let best=13,which;
            for(const mark of plane.marks||[]){
                const delta=Math.hypot(mark.x-x,mark.y-y);
                if(delta<best){which=lens.units.find(t=>t.id===mark.unit.id);best=delta;}
            }
            if(which&&which.id===lens.owner)back();
            else look(0,which?.u??u,which?.v??v);
        }else{
            p.moved=true;look(1,u,v);
        }
        if(!drag)mapDrag=null;
    };
    radar.addEventListener('pointermove',e=>aim(e,true));
    radar.addEventListener('pointerup',e=>aim(e,false));
    for(const type of ['lostpointercapture','pointercancel'])radar.addEventListener(type,e=>{
        if(mapDrag?.id===e.pointerId)mapDrag=null;
    });
}
// Choose an empty patch in the upper margins at the opening of a fight.
// Never chase a moving unit with a button. Panning, taking turns, and
// folding the map leave its tap target in the same place.
function placeMap(){
    const v=phoneView,c=v.stage;
    const key=[lens.battle,Math.round(c.width),Math.round(c.height)].join('/');
    if(mapSeat===key||mapDrag)return;
    const r=radar.getBoundingClientRect();
    if(!r.width||!r.height)return;
    mapSeat=key;
    const top=r.top-c.top-(parseFloat(radar.style.getPropertyValue('--map-drop'))||0);
    const span=Math.max(0,c.width-r.width-22);
    const bodies=lens.units.map(u=>{
        const at=project(u.u,u.v),k=at.k*v.height/1080;
        const x=at.x*v.width/1920+v.left-c.left,y=at.y*v.height/1080+v.top-c.top;
        const arm=55*k+4;
        return {x1:x-arm,x2:x+arm,y1:y-205*k-4,y2:y+17*k+4,weight:u.id===lens.owner?4:1};
    });
    let best=Infinity,shift=0,drop=0;
    function trySlot(dx,dy){
        const x=11+dx,y=top+dy;
        let cost=0;
        for(const u of bodies){
            const a=Math.min(x+r.width,u.x2)-Math.max(x,u.x1);
            const b=Math.min(y+r.height,u.y2)-Math.max(y,u.y1);
            if(a>0&&b>0)cost+=u.weight*(100+a*b);
        }
        if(cost<best){best=cost;shift=dx;drop=dy;}
    }
    for(const part of [0,1,.125,.875,.25,.75,.375,.625,.5]){
        trySlot(Math.round(span*part),0);
        if(!best)break;
    }
    if(best){
        // A fully occupied back row may leave only the side lanes free.
        const ends=bodies.map(u=>Math.ceil(u.y2-top)).filter(d=>d>0&&d+top+r.height<c.height*.395);
        for(const dy of ends.sort((a,b)=>a-b)){
            trySlot(0,dy);trySlot(span,dy);
            if(!best)break;
        }
    }
    radar.style.setProperty('--map-shift',shift+'px');
    radar.style.setProperty('--map-drop',drop+'px');
    home.toggleAttribute('data-left',shift>=span/2);
    if(!home.hasAttribute('data-left'))home.style.marginLeft=shift+'px';
    else home.style.removeProperty('margin-left');
}
function paintMap(s){
    const hide=!s?.detail||!lens?.units.length||!phoneView||['result','roster','shared'].includes(s.mode);
    home.hidden=hide||!lens?.manual;radar.hidden=hide||folded;
    if(!home.hidden)home.lastChild.textContent=s.detail.home;
    teams.hidden=radar.hidden||!home.hidden||!phoneView?.side;
    if(!teams.hidden){
        const d=s.detail;
        const a=d.ours+'   '+d.allies,b=d.theirs+'   '+d.enemies;
        if(teams.firstChild.textContent!==a)teams.firstChild.textContent=a;
        if(teams.lastChild.textContent!==b)teams.lastChild.textContent=b;
    }
    if(radar.hidden){mapDrag=null;return;}
    const d=s.detail,w=paper.clientWidth,h=paper.clientHeight;
    if(!w||!h)return;
    if(!phoneView.side)placeMap();
    radar.setAttribute('aria-label',d.radar+' · '+d.ours+' '+d.allies+' · '+d.theirs+' '+d.enemies);
    radar.title=d.radar;
    const dpi=Math.max(2,Math.min(3,window.devicePixelRatio||1));
    if(paper.width!==Math.round(w*dpi)||paper.height!==Math.round(h*dpi)){
        paper.width=Math.round(w*dpi);paper.height=Math.round(h*dpi);
    }
    const g=paper.getContext('2d');
    g.setTransform(paper.width/w,0,0,paper.height/h,0,0);
    g.clearRect(0,0,w,h);
    // Keep the overview fixed as units approach. Expand only when a
    // fighter actually crosses an edge, never when the player pans.
    const us=lens.units.map(t=>t.u),vs=lens.units.map(t=>t.v);
    const minX=Math.min(...us),maxX=Math.max(...us),minY=Math.min(...vs),maxY=Math.max(...vs);
    const settled=!lens.manual&&!mapDrag&&s.mode==='orders';
    const half=lens.width*.516;
    if(!atlas||atlas.battle!==lens.battle||settled&&
        atlas.r-atlas.l>1.62*Math.max(lens.width,maxX-minX)&&
        minX>lens.x-half&&maxX<lens.x+half){
        atlas={battle:lens.battle,l:Math.min(lens.x-half,minX),r:Math.max(lens.x+half,maxX),t:minY,b:maxY};
    }
    if(!mapDrag){
        atlas.l=Math.min(atlas.l,minX);atlas.r=Math.max(atlas.r,maxX);
        atlas.t=Math.min(atlas.t,minY);atlas.b=Math.max(atlas.b,maxY);
        atlas.u=(atlas.l+atlas.r)/2;atlas.v=(atlas.t+atlas.b)/2;
        atlas.k=Math.min(.57,(w-21)/(atlas.r-atlas.l),(h-22)/Math.max(1,atlas.b-atlas.t));
    }
    const {k}=atlas;
    const col=u=>w/2+(u-atlas.u)*k,row=v=>h/2+(v-atlas.v)*k;
    g.beginPath();
    if(lens.orthogonal){
        const dx=Math.max(8,k*lens.cellWidth),dy=Math.max(8,k*lens.cellHeight);
        const sx=col(lens.baseX-lens.cellWidth/2),sy=row(lens.baseY-lens.cellHeight/2);
        for(let x=sx%dx;x<w;x+=dx){g.moveTo(x,0);g.lineTo(x,h);}
        for(let y=sy%dy;y<h;y+=dy){g.moveTo(0,y);g.lineTo(w,y);}
    }else{
        const step=Math.max(k*36,17);
        for(let i=-9;i<10;i++){
            const x=w/2+i*step;
            g.moveTo(x-h,0);g.lineTo(x+h,h);g.moveTo(x+h,0);g.lineTo(x-h,h);
        }
    }
    g.strokeStyle='#9ac4a927';g.lineWidth=.8;g.stroke();
    const left=col(lens.x-lens.width/2),right=col(lens.x+lens.width/2);
    const top=row(lens.y-lens.height/2),bottom=row(lens.y+lens.height/2);
    g.fillStyle='#ffe2a116';g.fillRect(left,top,right-left,bottom-top);
    g.strokeStyle='#ffe7ac94';g.lineWidth=1;
    g.strokeRect(left,top,right-left,bottom-top);
    g.strokeStyle='#ffe2a1';g.lineWidth=1.65;g.beginPath();
    for(const [x,j] of [[left,1],[right,-1]])for(const [y,i] of [[Math.max(4,top),1],[Math.min(h-4,bottom),-1]]){
        g.moveTo(x+5*j,y);g.lineTo(x,y);g.lineTo(x,y+5*i);
    }
    g.stroke();
    const size=Math.max(lens.units.length<6?4.2:3.25,Math.min(4.35,k*9.1));
    const marks=lens.units.map(unit=>({unit,x:col(unit.u),y:row(unit.v)}));
    // A long battle can put neighbours only a few pixels apart. Share
    // the gap between them; use the adjusted symbols as the tap targets.
    const gap=size*2+.85;
    for(let n=0;n<4;n++)for(let i=1;i<marks.length;i++)for(let j=0;j<i;j++){
        const a=marks[i],b=marks[j],dx=a.x-b.x,dy=a.y-b.y,r=Math.hypot(dx,dy);
        if(r>=gap||r<.01)continue;
        const shift=(gap-r)*.5/r;
        a.x+=dx*shift;b.x-=dx*shift;a.y+=dy*shift;b.y-=dy*shift;
    }
    const bound=(v,extent)=>Math.max(7,Math.min(extent-7,v));
    for(const mark of marks){
        mark.x=bound(mark.x,w);mark.y=bound(mark.y,h);
    }
    if(!mapDrag)atlas.marks=marks;
    const sorted=marks.sort((a,b)=>(a.unit.id===lens.actor)-(b.unit.id===lens.actor));
    for(const {unit,x,y} of sorted){
        if(unit.id===lens.actor){
            g.beginPath();g.arc(x,y,size+2.45,0,Math.PI*2);
            g.strokeStyle='#ffe5a9';g.lineWidth=1.45;g.stroke();
        }
        g.beginPath();g.lineWidth=1.25;g.strokeStyle='#0c1a15';
        if(unit.enemy){
            const r=size*1.19;
            g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
            g.fillStyle='#ff7557';
        }else{
            g.arc(x,y,size,0,Math.PI*2);g.fillStyle='#6ff6d6';
        }
        g.fill();g.stroke();
    }
}
function phoneBearing(){
    const v=phoneView;
    toward.hidden=true;
    if(!v||!lens||lens.manual||!['orders','aim','line','skills','auto','quiet'].includes(state?.mode))return;
    const c=v.stage,left=c.left-v.left;
    const map=radar.getBoundingClientRect();
    const floor=dock.hidden||v.side?c.height-16:dock.getBoundingClientRect().top-c.top-9;
    const owner=lens.units.find(u=>u.id===lens.owner);
    const ux=owner?.u??lens.x,uy=owner?.v??lens.y;
    let foe,dist=Infinity;
    const watch=state.mode==='quiet'||state.mode==='auto';
    if(watch&&state.card?.action)return;
    for(const unit of lens.units){
        if(!unit.enemy||watch&&unit.id!==lens.actor)continue;
        const pt=project(unit.u,unit.v);
        const x=pt.x*v.width/1920-left,y=(pt.y-96*pt.k)*v.height/1080+v.top-c.top;
        const head=101*pt.k*v.height/1080;
        const masked=!radar.hidden&&x>map.left-c.left-14&&x<map.right-c.left+14&&
          y+head>map.top-c.top-4&&y-head<map.bottom-c.top+4;
        if(!masked&&x>20&&x<c.width-20&&y>58&&y<floor)continue;
        const dyScale=lens.orthogonal?lens.cellWidth/lens.cellHeight:2;
        const d=Math.hypot(unit.u-ux,(unit.v-uy)*dyScale);
        if(d<dist){dist=d;foe={x,y,name:unit.name,id:unit.id};}
    }
    if(!foe)return;
    const dx=foe.x-c.width/2,dy=foe.y-c.height/2;
    toward.dataset.id=foe.id;
    if(toward.dataset.name!==foe.name){
        toward.dataset.name=foe.name;
        toward.replaceChildren(commandMark('向'),element('span','',foe.name));
    }
    toward.firstElementChild.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
    toward.hidden=false;
    // Keep the tap target in the header. It must not cover a combatant
    // or swallow a destination near the edge of the movement grid.
    const label=caption.getBoundingClientRect();
    const tools=document.getElementById('open-tools')?.getBoundingClientRect();
    const edge=tools?.width?tools.left-9:c.right-10;
    const w=toward.offsetWidth,first=edge-w>=label.right+5;
    const x=first?edge-w:!radar.hidden&&map.right>c.right-w-14?c.left+11:c.right-w-11;
    const y=first?label.top:label.bottom+6;
    toward.style.left=(x-v.left)+'px';toward.style.top=(y-v.top)+'px';
}
function updateLens(s){
    if(!phoneView)return;
    paintMap(s);
    phoneBearing();
    if(!lens||!s?.detail)return;
    if(s.mode==='line'&&s.rays){
        let i=0;
        for(const ray of s.rays)for(const pt of ray){
            const tile=rays.children[i++];
            if(tile)setPoint(tile,phoneSpot(pt));
        }
    }
    if(s.mode==='aim'&&peekCell!==undefined){
        const {u,v}=tileXY(peekCell),at=project(u,v);
        hoverBattle(host.api,at.x,at.y);
    }
    if(s.mode==='aim'&&phonePick?.hit){
        const hit=phonePick.hit;
        if(hit.splash)hit.splash.forEach((d,i)=>setPoint(pin.children[i],phoneSpot(d)));
        if(pin.lastChild)setPoint(pin.lastChild,phoneSpot(hit));
    }
    phoneDamage(s);
}
function clearPhonePick(){
    if(!phonePick?.hit)return;
    phonePick.hit=null;phonePick.button.disabled=true;
    phonePick.text.textContent=fineOpen?state.detail.fine:phonePick.original;
    pin.replaceChildren();
}
function phonePreview(e){
    const p=phonePick;
    if(!p||!host.active||locked(state,4))return;
    const rect=board.getBoundingClientRect();
    const x=(e.clientX-rect.left)*1920/rect.width,y=(e.clientY-rect.top)*1080/rect.height;
    const raw=host.api.BattleHover(x,y);
    const hit=raw&&raw!=='ok'?JSON.parse(raw):null;
    pin.replaceChildren();dismiss();
    if(hit?.cell!==undefined&&state.fields.some(f=>f.cell===hit.cell)){
        p.hit=hit;p.button.disabled=false;p.text.textContent=hit.hint||state.sub;
        if(hit.splash)spots(pin,hit.splash,'splash');
        spots(pin,[hit],'selected');
        if(dock.dataset.fold==='true'){
            dock.dataset.fold=false;dock.querySelector('.pb-unfold').hidden=true;
        }
    }else{
        p.hit=null;p.button.disabled=true;p.text.textContent=fineOpen?state.detail.fine:p.original;
    }
}
function phoneGestures(){
    // The main gesture handler remains responsible for normal taps and all
    // desktop controls. We capture only phone battles while choosing a move.
    const canPan=()=>phone&&lens&&playing&&host.active&&phoneView&&!layer.hidden&&!mapDrag&&
        ['orders','skills','aim','line'].includes(state?.mode);
    const consume=e=>{e.stopImmediatePropagation();e.preventDefault();};
    // A Chromium fling swallows the first click on the next control even
    // with touch-action:none. Claim only the board drags managed here.
    board.addEventListener('touchstart',e=>{
        if(canPan()&&e.cancelable)e.preventDefault();
    },{capture:true,passive:false});
    board.addEventListener('pointerdown',e=>{
        if(!canPan()||e.button!==0)return;
        consume(e);
        if(!e.isPrimary||locked(state,4)){phoneDrag=null;return;}
        // A fresh touch can arrive before the first post-click redraw.
        // Cancel only the pending synthetic cursor, then preview this cell.
        if(state.mode==='aim'){host.api.BattleInterrupt();host.mark();}
        board.setPointerCapture(e.pointerId);board.focus({preventScroll:true});
        look(2);
        phoneDrag={id:e.pointerId,x:e.clientX,y:e.clientY,u:lens.x,v:lens.y};
        dismiss();
    },true);
    board.addEventListener('pointermove',e=>{
        const p=phoneDrag;
        if(!p||p.id!==e.pointerId||!canPan())return;
        consume(e);
        const dx=e.clientX-p.x,dy=e.clientY-p.y;
        if(!p.moved&&Math.hypot(dx,dy)<8)return;
        if(!p.moved)clearPhonePick();
        p.moved=true;
        const scale=lens.height/phoneView.height;
        look(1,p.u-dx*scale,p.v-dy*scale);
    },true);
    board.addEventListener('pointerup',e=>{
        const p=phoneDrag;
        if(!p||p.id!==e.pointerId)return;
        consume(e);phoneDrag=null;
        if(!canPan()||locked(state,4)||p.moved||Math.hypot(e.clientX-p.x,e.clientY-p.y)>=8)return;
        // Reject a tap if the camera carried its original cell out from under
        // the finger. A deliberate drag above still takes control immediately.
        if(Math.hypot(lens.x-p.u,lens.y-p.v)*phoneView.height/lens.height>=8)return;
        if(state.mode==='aim'){
            if(!phonePick){
                dock.replaceChildren();phonePanel(state,true);showFinePad();phoneBearing();
            }
            phonePreview(e);return;
        }
        if(state.mode!=='line'&&state.mode!=='orders')return;
        const r=board.getBoundingClientRect();
        const x=(e.clientX-r.left)*1920/r.width,y=(e.clientY-r.top)*1080/r.height;
        const raw=host.api.BattleHover(x,y);
        const hit=raw&&raw!=='ok'?JSON.parse(raw):null;
        if(state.mode==='orders'&&hit?.cell!==undefined)invoke(state.serial,4,hit.cell);
        else if(hit?.line!==undefined)invoke(state.serial,5,hit.line);
    },true);
    for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,e=>{
        if(phoneDrag?.id===e.pointerId)phoneDrag=null;
    },true);
}
