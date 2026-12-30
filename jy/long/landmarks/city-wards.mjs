// The more detailed quarters are kept behind broad streets. Bright stone,
// water, roof lines and groups of shade trees should still read when the
// entire city is only a few hundred screen pixels across.
const plans={
    // roof, landmark, main district, foliage
    jing:     ['slate','jade',   'garden',0],
    hang:     ['jade','celadon', 'lake',1],
    xiang:    ['blue','slate',   'arms',2],
    capital:  ['ochre','ochre',  'palace',0],
    jinling:  ['jade','ochre',   'spire',0],
    xian:     ['slate','plum',   'drums',3],
    luoyang:  ['plum','ochre',   'garden',3],
    yangzhou: ['slate','jade',   'canal',1],
    jiaxing:  ['blue','slate',   'lake',0],
    zhenjiang:['slate','blue',   'canal',2],
    foshan:   ['celadon','jade', 'market',0],
    cang:     ['ash','blue',     'drums',3],
    hengyang: ['slate','plum',   'market',1],
    jinyang:  ['ash','slate',    'arms',3],
    anxi:     ['ash','plum',     'sand',1],
    ganting:  ['ash','slate',    'market',1],
    chengji:  ['jade','blue',    'canal',0],
    houji:    ['slate','ash',    'market',0]
};
const ink='#2b251e',white=['#e4d5ab','#b49e77','#887552'];
const stone=['#b8b297','#867d65','#5f594d'];
const walls=['#c98b4b','#932f1b','#612819'];
export function district(c,g,id,X,Y,put){
    const {p,line,seg,oval,grad,path,rect,shadow,tree,prism,flag,hall,roof,lantern,rand}=g;
    const [roofTile,formal,kind,foliage]=plans[id]||plans.jing;
    const lake=kind==='lake'||kind==='canal';
    const military=kind==='arms',imperial=kind==='palace';
    const cityGold=imperial||kind==='spire';
    const sand=kind==='sand',market=kind==='market';
    const channel=X*.244;
    const big=imperial||military||cityGold;
    const center=-X*(big||id==='jing'?.44:.5);
    const leaves=(x,y,s,t=foliage,trail=false)=>put(x,y,()=>tree(x,y,s,t,trail));
    function foliageStrip(x,y,w,d,tone,flowers=false){
        rect(x,y,w,d,0,sand?'#ab954b':'#526036','#837047',.53);
        const n=Math.floor((w+d)*.5);
        for(let i=0;i<n;i++){
            const a=x+w*rand(),b=y+d*rand();
            const pt=p(a,b);
            oval(...pt,2.2+rand()*3.8,1+rand()*1.9,rand()>.5?'#8c9d46':'#637d3c',0,'#37522a',.43);
            if(flowers&&rand()>.24){
                const hue=tone===3?'#e37880':'#e8a23f';
                for(let r=0;r<3;r++)oval(pt[0]+rand()*5-2,pt[1]-rand()*1.9,.93,.73,hue,0,'#a5422b',.38);
            }
        }
    }
    function pond(x,y,w,d){
        const pts=[p(x,y),p(x+w,y),p(x+w,y+d),p(x,y+d)];
        path(pts,grad(pts[0],pts[2],'#175856','#307f78','#50a18b'),'#6b6548',2.2);
        c.save();c.clip();
        for(let j=0;j<(w+d)*2;j++){
            const [a,b]=p(x+rand()*w,y+rand()*d);
            line([a-2,b],[a+rand()*8,b-.35],j%4?'#185e634a':'#d6ecc58a',.72);
        }
        c.restore();
        for(let j=0;j<4;j++){
            const a=pts[j],b=pts[(j+1)%4];
            line(a,b,'#473b2f',2.8);
            line([a[0],a[1]-1],[b[0],b[1]-1],'#c6b993',1.93);
        }
    }
    function bridge(x,y,size){
        // The arch is projected in the same plane as the street. The two
        // parapets follow the actual camber of the deck.
        const high=t=>7.9-7.6*t*t;
        const a=(t,b,z=0)=>p(x+16*t,y+b,high(t)+z);
        const edge=(y,z=0)=>Array.from({length:17},(_,i)=>a(i/8-1,y,z));
        const u=edge(size);
        path([...u,...u.slice().reverse().map(([x,y],j)=>[x,y+3.8+Math.pow(j/8-1,2)*4.25])],'#8e7755',ink,.78);
        path([...u,...edge(-size).reverse()],'#ded2a8',ink,.82);
        for(let j=-8;j<=8;j++){
            const t=j/8;
            line(a(t,size),a(t,-size),'#7c746088',.64);
        }
        for(const side of [-size,size]){
            path(edge(side,3.3),null,ink,1.95,false);
            path(edge(side,3.7),null,'#f1e1b3',1.08,false);
            for(let i=-4;i<=4;i++){
                const pt=a(i/4,side,5);
                line(pt,a(i/4,side),'#69593f',2.1);
                line(pt,a(i/4,side),'#f8ebbc',1.18);
                oval(...pt,1,1,'#fce9af',0,'#6c563d',.47);
            }
        }
    }
    function barge(x,y,s=1){
        const hull=[[-2,-11],[2,-8],[3,7],[0,11],[-3,7],[-3,-8]];
        const point=(a,b,z=0)=>p(x+a*s,y+b*s,z*s);
        path(hull.map(([a,b])=>point(a,b)),'#ae7344','#3f2619',.93);
        for(let t=-8;t<8;t+=3)line(point(-2.5,t),point(2.5,t),'#503923',.51);
        path([point(-3,-4),point(3,-4),point(3,3),point(-3,3)],'#684b2a',ink,.4);
        for(let t=-4;t<=2;t+=3){
            const a=point(-3,t,2),b=point(3,t,2);
            path([a,point(0,t,5),b],null,'#e5bb73',2.6,false);
        }
    }
    function base(){
        const gardens=kind==='garden';
        // A second lane runs behind the court, with a clear opening on
        // both sides, so the entrance is not visually blocked by a hall.
        rect(-X+11,-Y+11,2*X-22,2*Y-22,0,sand?'#c8a365':lake?'#948e67':gardens?'#909054':'#978260');
        for(const a of [-1,1])for(const b of [-1,1]){
            const x=a<0?-X+20:15,y=b<0?-Y+21:20;
            const w=X-35,d=Y-41;
            rect(x,y,w,d,.01,gardens?'#a59a65':lake?'#b2a77f':sand?'#d8b576':'#ad986e','#605035ae',.75);
            rect(x+1.6,y+1.6,w-3.2,d-3.2,.04,rand()<.5?'#eed29e33':'#b2ab713e','#edd99c8e',1.04);
            for(let j=0;j<64;j++){
                const [u,v]=p(x+rand()*w,y+rand()*d);
                oval(u,v,1+rand()*4.8,1+rand()*.8,j%3?'#4e312020':'#f8e0a32b');
            }
            const lane=(x1,y1,x2,y2)=>{
                seg([x1,y1],[x2,y2],'#6f5c3a70',8.3);seg([x1,y1],[x2,y2],'#c3ae7d',7.1);
                seg([x1,y1],[x2,y2],'#ead5a8',.53);
            };
            lane(a*(X-15),0,a*(X-15),b*(Y-15));
            lane(0,b*(Y-15),a*(X-15),b*(Y-15));
            lane(a*14,b*Y*.4,a*(X-15),b*Y*.4);
            if(a<0)lane(-9,b*38,-X+16,b*38);
            if(!sand){
                foliageStrip(x+3,y+1,w*.78,5,foliage,gardens);
                foliageStrip(x+3,y+d-7,w*.82,5,foliage,gardens);
            }
        }
        // One side of the city is set aside for the walled administrative court.
        rect(center-X*.236,-35,X*.47,70,0,imperial?'#bfb490':'#b9a078','#6e5737',1.28);
        for(let x=center-X*.222;x<center+X*.23;x+=5.52)
            seg([x,-34],[x,34],'#80654b6c',.69);
        for(let y=-34;y<34;y+=5.25)seg([center-X*.23,y],[center+X*.228,y],'#70563775',.6);
        if(!military&&!sand)for(let side of [-1,1]){
            foliageStrip(center-11,side<0?-34:28,25,6,foliage,gardens);
        }
        for(let i=0;i<130;i++){
            const a=(i%2?-1:1)*(10+rand()*Y*.78),b=(i%3?-1:1)*(18+rand()*X*.8);
            const [u,v]=p(b,a);
            oval(u,v,1+rand()*3,.83,'#66402826',rand()*.5);
        }
    }
    function river(){
        if(!lake)return;
        const a=channel,w=kind==='canal'?8.8:10.85;
        if(kind==='lake'){
            // Leave a strip of land from the back gate to the town lane,
            // and let water run continuously under both stone bridges.
            const l=13,r=X*.59,u=-Y+30,v=-Y*.37;
            const q=[[a+w,Y-12],[a-w,Y-12],[a-w,v+6],[l,v-3],[l-1,u+15],[l+8,u],
                [r-23,u-1],[r-8,u+4],[r,u+27],[r-12,u+38],[r-6,v-23],[r-14,v-7],[a+w,v+6]];
            const pts=q.map(([x,y])=>p(x,y));
            path(pts,grad(pts[4],pts[0],'#135e64','#3a9280','#267677'),'#493e30',3.82);
            path(pts,null,'#d6c59c',2.12);
            c.save();c.clip();
            for(let j=0;j<1200;j++){
                const [x,y]=p(l+rand()*(r-l),u+rand()*(2*Y-44));
                line([x,y],[x+2+rand()*7,y-.26],j%4?'#0b5a6829':'#c6ead479',.72);
            }
            c.restore();
            barge(a+7,-Y*.57,1.26);barge(a-4,-Y*.72,.81);
            for(let j=0;j<7;j++)leaves(r+4+rand()*6,u+5+j*(v-u-14)/6,19+rand()*6,j%2?0:1,true);
            for(let j=0;j<4;j++)leaves(l-2,u+12+j*(v-u-19)/4,19,j%2?0:1,true);
            for(const s of [-1,1])for(let j=0;j<4;j++){
                const [x,y]=p(r*.52+j*4,-Y*.78+s*2);
                oval(x,y,2+rand(),1.25,'#708239',-.26,'#284936',.31);
                if(j%2)oval(x,y-.89,.83,.73,'#e5c180');
            }
        }else{
            pond(a-w,-Y+12,w*2,2*Y-24);
            barge(a,-Y*.66,1.31);
        }
        barge(a,Y*.61,1.15);
        bridge(a,0,10.36);
        bridge(a,Y*.78,4.9);
        for(const y of [-Y*.27,Y*.29,Y*.56]){
            leaves(a-14,y,19,1,true);
            if(y>0)leaves(a+14,y,16,1,true);
        }
        if(Y>=160){
            // The long western bank carries its own row of white shops.
            for(const s of [-1,1]){
                const y=Y*.303*s;
                for(let j=0;j<3;j++){
                    const x=-X*(.256+j*.231);
                    put(x,y,()=>{
                        c.save();c.translate(...p(x,y));c.scale(-1,1);
                        hall(0,0,0,7.25,10.35+j%2*2.35,9.55,j%2?'slate':'blue',j===0?-1:0);
                        c.restore();
                    });
                    shadow(x,y+2,26,12,.42);
                }
                leaves(-X*.156,y+12,20,2,true);
                leaves(-X*.615,y-11,24,1,true);
                foliageStrip(-X*.79,y+12,X*.61,4,0,false);
            }
        }
    }
    function court(){
        for(const s of [-1,1]){
            const x=center-X*.232,k=s*32;
            if(s<0||imperial)put(center,k,()=>{
                prism(x,k,2*X*.236,1.65,0,6.2,imperial?walls:white,ink,.58);
                prism(x-.34,k-.4,2*X*.236+.68,2.4,6.2,.73,stone,ink,.4);
            });
            if(!imperial)leaves(center+X*.23,s*23,21,s===1?0:1,!military);
        }
        if(!military&&!imperial&&kind!=='drums'&&id!=='jing')return;
        const x=-X*.157,l=imperial?15:11;
        put(x,0,()=>{
            for(const sign of [-1,1]){
                const b=l*sign;
                prism(x-1.65,b-1.65,3.3,3.3,0,3.6,white);
                prism(x-.97,b-.95,2,2,3.55,11,walls);
                if(military)flag(x,b,11.7,.72,sign<0?'#7a241a':'#2a4055');
            }
            if(!military){
                prism(x-2,-l-1,4,2*l+2,12,4,walls);
                roof(x,0,16,5,l+2,4.84,formal,true);
                for(const s of [-1,1])lantern(x+2,l*.77*s,13,.58);
            }
        });
    }
    function tower(x,y,n,tint='jade'){
        shadow(x+4,y+3,29,17,.53);
        put(x,y,()=>{
            prism(x-12,y-12,24,24,.3,4,white);
            let base=4.33;
            for(let i=0;i<n;i++){
                const w=9.4-i*.76,h=i===0?10:6.5;
                prism(x-w,y-w,2*w,2*w,base,h,cityGold?white:walls);
                for(const s of [-.57,0,.57]){
                    seg([x+w,y+w*s,base+1],[x+w,y+w*s,base+h-1.3],'#38261a',1.53);
                    seg([x+w*s,y+w,base+1],[x+w*s,y+w,base+h-1.3],'#2c201a',1.53);
                }
                roof(x,y,base+h,w+3.7,w+3.7,i===n-1?7.25:4.25,tint,true);
                base+=h+3.9;
            }
            const [u,v]=p(x,y,base);
            line([u,v],[u,v-14],ink,1.45);
            for(let k=0;k<4;k++)oval(u,v-6.7-k*1.8,2.61-k*.4,.9,'#e6bb53',0,ink,.42);
            oval(u,v-14.2,.95,1.8,'#ebb954',0,ink,.49);
        });
    }
    function yard(x,y,army){
        shadow(x,y,28,14,.27);
        rect(x-13,y-15,26,30,.28,army?'#c4a471':'#c39461','#765833',.7);
        if(army){
            for(const side of [-1,1])put(x-10,y+side*11,()=>flag(x-10,y+side*11,0,.87,side>0?'#a7261a':'#284a68'));
            put(x,y,()=>{
                for(let i=-6;i<=6;i+=3)for(const s of [-1,1]){
                    const a=x+i,b=y+s*9;
                    seg([a,b,0],[a,b,11+i*.15],'#3a2419',.91);
                    seg([a,b,10+i*.15],[a,b,13+i*.15],'#d5cfab',1.13);
                }
                for(const s of [-1,1]){
                    seg([x-9,y+s*9,4],[x+9,y+s*9,4],'#773f23',2.53);
                    const [u,v]=p(x-7,y+s*2.8,6);
                    oval(u,v,4.5,4.5,'#c84524',0,ink,.68);
                    oval(u+1.7,v-.4,3,3.88,'#edc989',.39,'#642a1c',.7);
                }
            });
        }else{
            const colors=['#982f1d','#cc8937','#396e69'];
            for(let j=-1;j<=1;j++)put(x,y+j*9,()=>{
                const a=x+j*2,b=y+j*9;
                prism(a-3,b-3,6,6,0,3,stone);
                for(const s of [-1,1])seg([a,b+s*4,0],[a,b+s*4,8.5],ink,.93);
                path([p(a-4,b-4,11),p(a+5,b-4,8),p(a+5,b+4,8),p(a-4,b+4,11)],colors[1+j],ink,.76);
                seg([a+5,b-4,8],[a+5,b+4,8],'#f0d78b',.91);
            });
        }
    }
    function accent(){
        const m=X*.54;
        if(id==='hang')tower(-m,-Y*.66,6,'jade');
        else if(id==='jinling')tower(X*.48,-Y*.64,5,'ochre');
        else if(id==='zhenjiang')tower(-m,-Y*.67,4,'slate');
        else if(id==='jing')tower(-m,-Y*.69,3,'slate');
        if(military){
            yard(m,Y*.52,true);yard(m,-Y*.51,true);
        }else if(imperial){
            for(const s of [-1,1]){
                pond(m-17,s*Y*.52-13,34,26);
                put(m,s*Y*.52,()=>{
                    prism(m-6,s*Y*.52-6,12,12,1,2,white);
                    hall(m,s*Y*.52,3,6,6,6.5,'ochre',1);
                });
            }
        }else if(!lake){
            yard(X*.45,Y*.51,false);
            if(market)yard(-m,-Y*.53,false);
        }
        if(kind==='drums')for(const s of [-1,1]){
            put(-m,s*Y*.67,()=>{
                prism(-m-11,s*Y*.67-15,22,30,0,6,stone);
                hall(-m,s*Y*.67,6,9.7,13,12,formal,1);
                hall(-m,s*Y*.67,21,6.55,10,7,roofTile,1);
            });
        }
    }
    function open(x,y,w,d){
        if(lake&&Math.abs(x-channel)<w+12)return false;
        if(kind==='lake'&&x+w>9&&x-w<X*.57&&y-d<-Y*.32)return false;
        if((imperial||military)&&Math.abs(x-X*.54)<w+14&&Math.abs(Math.abs(y)-Y*.52)<d+14)return false;
        if(!lake&&!imperial&&!military&&Math.abs(x-X*.45)<w+9&&Math.abs(y-Y*.51)<d+10)return false;
        if(market&&Math.abs(x+X*.54)<w+11&&Math.abs(y+Y*.53)<d+12)return false;
        if((['jing','hang','zhenjiang'].includes(id)||kind==='drums')&&Math.abs(x+X*.54)<w+10&&Math.abs((kind==='drums'?Math.abs(y):-y)-Y*.67)<d+10)return false;
        if(id==='jinling'&&Math.abs(x-X*.48)<w+10&&Math.abs(y+Y*.64)<d+10)return false;
        return !(Math.abs(y)<d+34&&Math.abs(x-center)<w+X*.247);
    }
    return {base,river,open,court,accent,roofTile,formal,kind,lake,military,imperial,big,foliage,center};
}
