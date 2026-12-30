// Local coordinates of the walking cell in the drawing. The two eastern
// banks face left. The drawing and its hit area move together, while the
// bronze ground pointer and the walking target stay on the original cell.
const mountain='<path d="m2 18 7-13 4 7 3-5 6 11H2Zm4-7 3-1 2 2 1-1m2 1 2 1 2-2"/>';
const grove='<path d="m12 2 5 7h-2l5 6h-4l3 3H5l3-3H4l5-6H7zM12 16v6M9 22h6"/>';
const boat='<path d="M12 3v12M4 12l6-8v8zm10-7 5 7h-5M2 15h20l-4 4H6zM3 22q2-2 5 0h8q2-2 5 0"/>';
const bridge='<path d="M2 16Q12-4 22 16M2 20h4Q12 5 18 20h4M4 13v5m4-9v6m4-8v5m4-3v6m4-2v5"/>';
const badge=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
function layout(icon,width,u,v,top,hit,outline){
    return {icon:badge(icon),width,u,v,top,hit,origin:u<0?162:112,outline:'polygon('+outline+')'};
}
const peak='1% 80%,13% 43%,31% 26%,41% 2%,54% 0%,69% 37%,82% 41%,100% 79%,78% 97%,40% 100%,8% 92%';
const wood='0 45%,12% 15%,53% 0,82% 9%,99% 27%,95% 82%,70% 100%,21% 96%,4% 78%';
const camp='<path d="M12 2V6M9 4a3 1 0 1 0 6 0a3 1 0 1 0-6 0M2 12 12 6l10 6v7l-10 2-10-2Zm0 0 10 2 10-2M10 20v-6m4 0v6"/>';
const villa='<path d="M2 18h20M4 17V9m16 8V9M2 9h20L12 3 2 9Zm5 0v9m10-9v9m-7 0v-5h4v5M3 21h18"/>';
const compound='1% 49%,6% 28%,28% 9%,48% 2%,76% 14%,94% 38%,100% 69%,79% 86%,48% 100%,12% 78%,1% 65%';
const regions={
    juxian:layout(villa,2.65,136,57,-110,[-95,-108,190,145],compound),
    wen:layout(villa,2.55,136,57,-104,[-94,-100,192,140],compound),
    yubi:layout(mountain,2.66,136,57,-130,[-91,-127,181,164],peak),
    yanmen:layout(villa,2.78,136,57,-116,[-96,-116,183,151],peak),
    mobei:layout(camp,2.43,136,57,-88,[-87,-83,175,113],compound),
    tieyan:layout(camp,2.53,136,57,-81,[-90,-78,184,110],compound),
    willow:layout(villa,2.63,136,57,-109,[-93,-106,191,137],compound),
    dasheng:layout(villa,2.85,136,57,-109,[-102,-106,204,142],compound),
    shangbao:layout(villa,2.72,136,57,-103,[-99,-101,198,135],compound),
    yufeng:layout(mountain,2.6,136,47,-122,[-91,-122,183,151],peak),
    valley:layout(mountain,2.48,136,47,-111,[-91,-111,182,143],
        '0 72%,11% 32%,22% 0,34% 8%,52% 48%,70% 12%,84% 12%,100% 78%,79% 95%,28% 100%,8% 91%'),
    luding:layout(mountain,2.4,136,47,-113,[-91,-111,188,142],wood),
    apricot:layout(grove,2.37,136,47,-110,[-94,-107,186,143],wood),
    wubagang:layout(grove,2.26,129,45,-108,[-78,-105,163,136],wood),
    yijia:layout(boat,2.08,136,47,-115,[-97,-115,178,144],
        '0 62%,17% 58%,23% 49%,40% 36%,48% 9%,60% 0,76% 6%,82% 22%,99% 19%,92% 47%,66% 68%,94% 85%,81% 100%,48% 80%,21% 90%,9% 87%'),
    fengling:layout(boat,2.25,-127,52,-75,[-83,-76,180,109],
        '0 45%,12% 32%,26% 38%,20% 12%,26% 1%,28% 43%,76% 8%,100% 18%,95% 46%,65% 84%,40% 91%,14% 100%,2% 91%'),
    xiaojing:layout(bridge,2.15,-129,-52,-89,[-81,-88,169,129],wood)
};
export const vista=p=>!p.original&&Object.hasOwn(regions,p.id)?regions[p.id]:null;
export function placement(v,n){
    const w=n.tile*v.width,h=w*222/280,k=w/280;
    const X=n.x-v.u*k,Y=n.y-v.v*k;
    const [a,b,c,d]=v.hit;
    return {w,h,x:X-v.origin*k,y:Y-137*k,
        roof:{...n,x:X,y:Y+(v.top-9)*k+.79*n.tile},
        hit:{x:X+a*k,y:Y+b*k,w:c*k,h:d*k}};
}
