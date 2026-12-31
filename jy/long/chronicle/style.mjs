/* Handwritten recollections on a quiet leaf. No route previews or progress meters. */
export const journalStyle=`
:host([data-view=journal]){--edge:max(12px,min(5vw,5.75vh));background:
 radial-gradient(ellipse at 23% 18%,#274b40,transparent 54%),
 repeating-linear-gradient(76deg,#142f2e 0px,#142e2e 1px,#13302f 2px,#102c2b 4px)}
:host([data-view=journal]) .surface{max-width:min(93vw,1540px);grid-template-rows:auto minmax(0,1fr);gap:1.7vh}
:host([data-view=journal]) .bg,:host([data-view=journal]) .shade{display:none}
:host([data-view=journal]) .bar{min-height:3.7em;padding:0 .25em .85em;border-color:#e0c48650}
:host([data-view=journal]) h1{letter-spacing:.2em}
:host([data-view=journal]) .lead small{font:normal 1.08em var(--brush);margin-left:1em;align-self:center;color:#edd4a1}
:host([data-view=journal]) .lead>div{display:flex;align-items:center}
.notebook{min-height:0;display:grid;grid-template-columns:clamp(176px,20%,275px) minmax(0,1fr);
 border:1px solid #be9d63;background:#132e29;border-radius:5px;box-shadow:0 .5em 2em #08191873,inset 0 0 0 4px #17352c,inset 0 0 0 5px #ab956459}
.spines{padding:1.15em .78em;scroll-padding-block:1em}
.spines button{width:100%;justify-content:start;gap:.72em;border:1px solid transparent;
 padding:.78em .95em .78em .85em;text-align:left;font:1.16em/1.25 var(--brush);letter-spacing:.055em;color:#dcd4b6}
.spines button+button{border-top-color:#bc9e6930}
.spines button:hover{background:#294639}
.spines button[aria-pressed=true]{background:linear-gradient(100deg,#745334ab,#6247306b);
 color:#ffdd97;border-color:#e2b66b8a}
.spines svg{width:.9em;height:.9em;stroke-width:1.4}
.spines [aria-pressed=true] svg{stroke:#fcce82}
.sheets{min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr);color:#382d20;
 background:linear-gradient(95deg,#21160832 0,transparent 1.5%,transparent 98%,#86582215),radial-gradient(ellipse at 60% 42%,#fff4d9,#f4e7c8 86%,#e3d4b4);
 margin:6px 6px 6px 0;border-radius:2px;padding:clamp(12px,2.3vh,32px) clamp(17px,2.8vw,50px) 1.2em}
.sheets h2{color:#453525;font-size:clamp(23px,1.9vw,34px);letter-spacing:.11em}
.sheets button:focus-visible{outline-color:#926538!important}
.sheets .scroll{margin:0 -.65em;padding:0 .65em;scrollbar-color:#8b73498a transparent;scroll-padding-block:.3em}
.journal-title{display:flex;justify-content:space-between;align-items:center;gap:1em;padding-bottom:1em;
 border-bottom:3px double #6e56388c}
.journal-title div{display:flex;gap:.55em}
.journal-title button{color:#63533a;font:1.08em var(--brush);letter-spacing:.1em;border:1px solid #9e7e4e66;padding:.45em .9em}
.journal-title button:hover{background:#ccb27a35}
.journal-title button[aria-pressed=true]{background:#754128;color:#fff0c7;border-color:#67331f}
.written{width:100%;justify-content:flex-start;text-align:left;gap:1.1em;padding:1.06em .46em;
 border-bottom:1px solid #af8d614f}
.written:hover,.written:focus-visible{background:linear-gradient(90deg,#b6965619,#aa894026,transparent)}
.written .entry-seal{font:1em/1.18 var(--brush);flex:none;width:1.7em;padding:.32em;text-align:center;
 color:#993e2c;border:1px solid #a04b36;border-radius:2px}
.written .entry-seal.side{color:#305849;border-color:#537664}
.written .memo-body{min-width:0;flex:1}
.written .topic{display:flex;align-items:baseline;gap:1.1em}
.written .topic strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.28em;color:#302b20;font-weight:bold;letter-spacing:.05em}
.written .topic em{font:.9em/1.4 var(--type);color:#735235;white-space:nowrap}
.written .extract{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
 margin-top:.36em;font:1.07em/1.65 var(--type);color:#54412d}
.written svg{width:1.05em;color:#927b51;flex:none}
.blank-leaf{margin-block:13vh;text-align:center;color:#827153;font:1.25em/2 var(--brush);letter-spacing:.15em}
.leaf-text{padding:.58em .3em 1.4em;font:clamp(19px,1.38vw,29px)/1.82 var(--type);letter-spacing:.03em;color:#382d20}
.leaf-text p{padding:.58em .28em;margin:0;color:inherit;overflow-wrap:anywhere;line-break:strict;border-bottom:1px dashed #a3865638;white-space:pre-line}
.leaf-text b{font:700 1.1em var(--brush);color:#843f23;margin-right:1em}
.leaf-text .narrate{text-indent:2em}
@media(max-width:850px){
  .notebook{grid-template-columns:160px minmax(0,1fr)}
  .spines button{padding:.66em .27em;gap:.45em;font-size:1.03em}
  .journal-title button{letter-spacing:0;padding:.44em .65em;font-size:1em}
  .written{gap:.72em}.written .topic em{font-size:.92em}.written .topic{gap:.5em;flex-wrap:wrap}
}
@media(max-width:600px){
 .notebook{grid-template-columns:100%;grid-template-rows:auto minmax(0,1fr)}
 .spines{display:flex;overflow-y:hidden;overflow-x:auto;padding:.4em;touch-action:pan-x}
 .spines button{width:auto;flex:none;padding-inline:.6em}
 .sheets{margin:0 5px 5px;padding:1em}
 .journal-title{flex-wrap:wrap}.journal-title h2{font-size:19px}
 :host([data-view=journal]) .lead small{display:none}
 .written .topic strong{font-size:1.15em}
}
`;

