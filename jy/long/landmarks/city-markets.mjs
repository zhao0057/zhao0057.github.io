// Smaller settlements occupy the same street anchors as the cities, but
// there are no fictitious defensive walls around an inn, bakery or ferry.
const ink='#2c231a',oak=['#bf8454','#7c4828','#523220'],brick=['#d5b887','#aa8059','#86664a'];
export function marketTown(c,g,id,X,Y){
    const {p,rand,seg,line,path,oval,grad,rect,prism,shadow,hall,lantern,tree}=g;
    const jetty=id==='chengji',bake=id==='houji',inn=id==='ganting';
    // An earthen apron with interrupted grass, not a framed tile.
    const shape=[];
    for(const s of [0,1,2,3]){
        for(let i=0;i<31;i++){
            const a=i/31*2-1,sig=s<2?1:-1;
            const f=.85+rand()*.07-.14*a*a;
            const x=s%2?-sig*X*a:sig*X*f;
            const y=s%2?sig*Y*f:sig*Y*a;
            shape.push(p(x,y));
        }
    }
    path(shape,jetty?'#696d42a6':'#85734192');
    for(let i=0;i<420;i++){
        const a=(rand()-.5)*X*1.95,b=(rand()-.5)*Y*1.95;
        const radius=Math.max(Math.abs(a/X),Math.abs(b/Y));
        if(radius<.55)continue;
        const [x,y]=p(a,b);
        oval(x,y,.6+rand()*2.3,.46+rand()*1.3,i%2?'#5d7d3079':'#c9ae5c8b',rand()*.7);
    }
    for(const axis of [true,false]){
        const n=axis?X:Y;
        const v=(u,d=0)=>axis?p(u,d):p(d,u);
        const trail=[];
        for(let a=-n-7;a<=n+7;a+=2.7){
            const off=1.77*Math.sin(a*.097)+.39*(rand()-.5);
            trail.push(v(a,off));
        }
        for(const [color,w] of [['#8a773978',17.6],['#b68d57d8',14],['#dfbb79c9',10.35]])
            path(trail,null,color,w,false);
        for(let i=0;i<340;i++){
            const u=(rand()-.5)*n*2.12,d=(rand()-.5)*14;
            oval(...v(u,d),.62+rand()*1.4,.42+rand()*.64,i%4?'#7b603448':'#ffecb88e',rand()-.5);
        }
        for(let i=0;i<6;i++)for(const side of [1,-1]){
            const a=side*(n-i*4.75),t=4+rand()*1.8;
            path([v(a,-t),v(a+2.8,-t+.25),v(a+2.8,t),v(a,t-.32)],'#ccaf7c','#725e44ab',.46);
        }
    }
    function yard(x,y,w,d){
        rect(x-w,y-d,w*2,d*2,0,'#b79763','#7b624457',1.15);
        for(let i=0;i<48;i++){
            const u=x+(rand()-.5)*w*2,v=y+(rand()-.5)*d*2;
            oval(...p(u,v),rand()*2.24,rand()*.9,i%2?'#7b573057':'#e5c27c83');
        }
    }
    function ground(x,y,turn,fn){
        c.save();c.translate(...p(x,y));if(turn)c.scale(-1,1);
        fn();c.restore();
    }
    function cottage(x,y,w,d,tint,shop=false,turn=false){
        shadow(x+2,y+5,(w+d)*1.53,(w+d)*.72,.54,turn?.18:-.23);
        ground(x,y,turn,()=>{
            prism(-w-1,-d-1,2*w+2,2*d+2,0,2.1,brick);
            hall(0,0,2.1,w,d,shop?13.7:12.8,tint,shop?-1:0);
        });
    }
    function fence(x,y,n,turn=false){
        ground(x,y,turn,()=>{
            for(const z of [2,5])seg([0,0,z],[0,n,z],'#5d422e',1.72);
            for(let k=0;k<=n;k+=4.24){
                const h=6+rand()*3;
                seg([0,k,0],[0,k,h],ink,1.58);seg([.3,k,.23],[.3,k,h],'#b88548',.78);
            }
        });
    }
    function booth(x,y,turn,tint,bread=false){
        shadow(x,y,19,9,.48);
        ground(x,y,turn,()=>{
            prism(-4,-11,8,22,0,4.2,oak);
            prism(-4.35,-11.3,8.7,22.6,4.2,.7,brick);
            for(const i of [-1,1]){
                seg([-5,i*11,0],[-5,i*11,15],ink,1.52);
                seg([0,i*11,0],[0,i*11,12],ink,1.28);
            }
            for(let i=0;i<7;i++){
                const a=-12+i*3.43,b=a+3.43;
                path([p(-6,a,16),p(2,a,11.8),p(2,b,11.8),p(-6,b,16)],i%2?tint:'#e4cf9f',ink,.52);
                line(p(2,a,11.7),p(2,b,11.7),i%2?tint:'#ddbb7a',2.03);
            }
            for(let i=0;i<5;i++){
                const [u,v]=p(3,-8+4*i,5);
                oval(u,v,2.36,1.46,bread?'#b96e27':i%2?'#bd4525':'#6a8f3a',0,ink,.52);
                oval(u,v-.83,2.13,1.19,bread?'#ffd27c':i%2?'#f98234':'#adc94f');
                if(bread)for(let j=-1;j<=1;j++)oval(u+j,v-.94,.25,.25,'#733b1d');
            }
        });
    }
    function oven(x,y){
        shadow(x,y,15,6,.5);
        const [a,b]=p(x,y);
        for(let i=0;i<4;i++)oval(a,b-i*2.2,8,3.68,i%2?'#9e6947':'#b98959',0,'#63402a',.68);
        oval(a,b-7.78,6.4,2.72,'#502f22',0,'#a1744a',1.1);
        for(let i=-2;i<=2;i++)oval(a+i*2.1,b-8.2+rand()*1.23,1.3,.76,i%2?'#f19938':'#fcdb71');
        const glare=c.createRadialGradient(a,b-8,0,a,b-8,10);
        glare.addColorStop(0,'#ffb1478c');glare.addColorStop(1,'#d0741d00');
        oval(a,b-8,10,7,glare);
    }
    function ferry(){
        const pool=[[19,30],[27,19],[52,16],[71,27],[75,57],[66,73],[25,71],[18,48]];
        const q=pool.map(([a,b])=>p(a,b));
        path(q,grad(p(30,24),p(68,55),'#336455','#327d78','#52aba3'),'#5b5336',1.62);
        c.save();c.clip();
        for(let i=0;i<98;i++){
            const [a,b]=p(16+rand()*60,16+rand()*60);
            line([a,b],[a+rand()*5,b-.31],i%3?'#d2f4cc7c':'#103f5d70',.62);
        }
        c.restore();
        for(let i=0;i<10;i++)prism(14+i*3.1,32,3.06,14,0,2.68,oak,ink,.48);
        for(let i=0;i<3;i++)for(const side of [-1,1])prism(16+i*13,38+side*6,1.6,1.6,0,6,oak);
        const boat=[[-1,-18],[4,-9],[5,9],[-1,18],[-5,9],[-5,-9]];
        path(boat.map(([x,y])=>p(51+x,40+y)), '#b57d43',ink,1.1);
        for(let i=-10;i<=10;i+=2.4)seg([47,40+i],[55,40+i],'#684a28',.76);
        for(let i=0;i<3;i++){
            const y=36+i*4;
            path([p(46,y,1),p(48,y,5),p(53,y,5),p(56,y,1)],null,i%2?'#946030':'#e5ac54',3.63,false);
        }
        seg([49,34,3],[65,42],'#6b4924',1.63);
        tree(31,61,29,1,true);tree(16,55,22,1,true);
    }
    for(const x of [-38,38])for(const y of [-37,37]){
        if(!(x>0&&y>0&&jetty))yard(x,y,22,23);
    }
    fence(-65,-48,28);fence(-56,-62,32,true);
    tree(-57,-45,26,2);tree(-39,-59,25,1,jetty);
    if(inn){
        shadow(-35,-31,48,21,.54);
        hall(-35,-31,0,14,22,16,'slate',2);
        hall(-35,-31,21,10,17,10,'blue',1);
        for(const d of [0,4,8])prism(-20+d,-36,4,11,0,2,brick);
    }else{
        cottage(-35,-34,14,20,bake?'ash':'slate',true);
        if(bake)oven(-17,-33);
        else tree(-24,-12,22,1,true);
    }
    tree(30,-56,25,inn?3:1);
    cottage(36,-32,10,17,inn?'plum':jetty?'jade':'slate',false,true);
    booth(36,-15,true,bake?'#9c3919':'#3f8072',bake);
    tree(-53,43,24,0,jetty);
    cottage(-34,35,11,16,jetty?'blue':'slate',bake);
    booth(-14,34,false,inn?'#aa3d1f':'#b36221',bake);
    if(jetty)ferry();
    else{
        if(inn)cottage(41,36,10,16,'moss',false,true);
        else booth(31,26,false,'#33655c');
        tree(54,13,20,inn?3:2);tree(23,57,20,1);
        fence(57,21,33);fence(24,60,31,true);
    }
    seg([-13,-12],[-13,-12,15],ink,1.78);
    seg([-13,-13,14],[-13,-6,14],ink,1.45);
    lantern(-13,-7,13.5,.76);
}
