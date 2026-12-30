// Use the same local font for measuring and drawing. No font downloads or
// layout changes after the first frame. Ink's coordinates are 1920 x 1080.
const sans = '"Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Noto Sans SC","Source Han Sans SC","Microsoft JhengHei","Heiti SC","SimHei",sans-serif';
const book = '"Noto Serif SC SemiBold","Noto Serif SC","Noto Serif CJK SC","Source Han Serif SC","Songti SC","STSong"';
const kai = '"KaiTi","Kaiti SC","STKaiti","BiauKai","DFKai-SB"';
const stacks = new Map([
    ['jy-serif',book+','+kai+',"SimSun","PMingLiU",'+sans],
    ['jy-brush',kai+','+book+',"SimSun","PMingLiU",'+sans],
    ['jy-sans',sans],
    ['Georgia','Georgia,"Times New Roman",'+book+',serif'],
    ['Arial','Arial,'+sans],
    ['Consolas','Consolas,"SFMono-Regular",monospace']
]);
function fontSpec(family,size,style) {
    return ((style&2)?'italic ':'')+((style&1)?'700 ':'400 ')+size+'px '+(stacks.get(family)??sans);
}
let ruler;
const advances = new Map();
const baselines = new Map();

function metricsContext() {
    if (ruler) return ruler;
    const canvas = typeof OffscreenCanvas==='function' ? new OffscreenCanvas(1,1) : document.createElement('canvas');
    ruler=canvas.getContext('2d');
    ruler.textBaseline='alphabetic';
    ruler.textAlign='left';
    ruler.direction='ltr';
    return ruler;
}
function advance(text,font) {
    const key=font+'\n'+text;
    let width=advances.get(key);
    if (width===undefined) {
        const c=metricsContext();
        if(c.font!==font)c.font=font;
        width=c.measureText(text).width;
        if(advances.size>=8192)advances.clear();
        advances.set(key,width);
    }
    return width;
}
// The same baseline for every line keeps punctuation, digits and spaces
// aligned with their surrounding Chinese, regardless of the line's contents.
function baseline(font,size) {
    let y=baselines.get(font);
    if(y!==undefined)return y;
    const c=metricsContext();
    c.font=font;
    const bounds=c.measureText('國永');
    const mid=.5*(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent);
    y=Number.isFinite(mid)&&mid>0?mid:size*.36;
    if(baselines.size>=1024)baselines.clear();
    baselines.set(font,y);
    return y;
}
// New-town dialogue and the native roster share the same clean, frozen
// canvas. The DOM owns it, so no stale bitmap survives an abort or a load.
export function rosterBackdrop(id) {
    const root=document.getElementById('journey-reader');
    const frame=root?.shadowRoot?.querySelector('.bg canvas.street-ground');
    const sheet=globalThis.jyImages.get(id);
    if(!frame?.width||!frame.height||!sheet)return;
    const ctx=sheet.getContext('2d');
    const scale=Math.max(sheet.width/frame.width,sheet.height/frame.height);
    const width=frame.width*scale,height=frame.height*scale;
    ctx.save();
    try{
        ctx.setTransform(1,0,0,1,0,0);
        ctx.globalAlpha=1;
        ctx.globalCompositeOperation='source-over';
        ctx.drawImage(frame,(sheet.width-width)*.5,(sheet.height-height)*.53,width,height);
    }finally{ctx.restore()}
}
export function grain(id,rgba) {
    const canvas=globalThis.jyImages.get(id);
    const ctx=canvas.getContext('2d');
    const pixels=ctx.createImageData(canvas.width,canvas.height);
    pixels.data.set(rgba);
    ctx.putImageData(pixels,0,0);
}
export function measure(text,family,size,style) {
    if(!text||size<=0)return 0;
    return advance(text,fontSpec(family,size,style));
}

export function draw(id,text,family,size,style,color,x,y,anchor,vertical,spacing,limit,shadow) {
    if(!text||size<=0)return;
    const image=globalThis.jyImages?.get(id);
    const ctx=image?.getContext('2d');
    if(!ctx)throw new Error('No drawing surface for HUD '+id);
    const runs=spacing===0?[text]:Array.from(text);
    let font=fontSpec(family,size,style);
    const widthOf=()=>{
        let w=spacing*(runs.length-1);
        for(const run of runs)w+=advance(run,font);
        return w;
    };
    let width=widthOf();
    if(limit>0&&width>limit) {
        const scale=limit/width;
        size=Math.min(size,Math.max(8,Math.floor(size*scale)));
        spacing*=scale;
        font=fontSpec(family,size,style);
        width=widthOf();
    }
    if(width<=0)return;
    // The fallback applies only if the 8 px minimum or font rounding would
    // otherwise push the final glyph past the original text box.
    const sx=limit>0&&width>limit?limit/width:1;
    ctx.save();
    try {
        ctx.font=font;
        ctx.textBaseline='alphabetic';
        ctx.textAlign='left';
        ctx.direction='ltr';
        ctx.translate(x-width*anchor*sx,y+size*(.5-vertical)+baseline(font,size));
        if(sx!==1)ctx.scale(sx,1);
        const paint=(fill,dx,dy)=>{
            ctx.fillStyle=fill;
            for(const run of runs){
                ctx.fillText(run,dx,dy);
                dx+=advance(run,font)+spacing;
            }
        };
        if(shadow)paint('rgba(4,14,13,.616)',1.5,3);
        paint(color,0,0);
    } finally {
        ctx.restore();
    }
}
