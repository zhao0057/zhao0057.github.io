// The live battle measures the command bar. A still has no DOM controls, so
// compute the same inset from the desktop style in orders.mjs instead.
export function battleArea(w,h,team,top){
    const compact=w<=760,edge=Math.min(w*.028,h*.05,65);
    const left=compact?111:edge+Math.max(120,Math.min(w*.113,h*.201,240))+10;
    const right=team>1&&!compact&&h>560?edge*.62+Math.max(39,Math.min(w*.043,h*.074,76))+9:12;
    if(top==null){
        const font=Math.max(13,Math.min(w*.0116,h*.0205,24));
        const bar=h<=560?Math.max(38,font*2.85):Math.max(42,compact?40:font*3.25);
        const px=n=>Math.floor(n*64)/64;
        top=px(Math.max(8,Math.min(h*.035,40)))+px(compact&&h<=560?40:bar)+4;
    }
    const bottom=Math.max(top+100,h-(h<=460?60:Math.max(89,Math.min(155,h*.135))));
    return {l:left,r:w-right,t:top,b:bottom};
}
