// Three small, independent visits. The city owns progress, never the scene.
// Line ranges refer to the UTF-8 local editions, including their blank lines.
const deer='鹿鼎记（二）.md',sword='书剑恩仇录（下）.md';
export const activities=[
    {
        key:'bj-tea',at:'capital',district:'城中',landmark:'shop',room:'#room-0',inside:true,
        title:'高升茶馆',label:'一钱茶资',clue:'茶馆里的眼色',
        detail:'一张字条，沐剑屏读出一回书，韦小宝却听出有人要见他。',
        source:'《鹿鼎记》第十二至十三回',
        refs:[[deer,725,727,['沐剑屏','高升茶馆说英烈传','天地会']],
              [deer,741,747,['神武门','茶博士','高彦超','眼色','一钱银子','两顶轿子','四合院']],
              [deer,751,755,['泥金','钱老本','沐剑声']]],
        async play(root,ctx={}){return visit(0,root,ctx)}
    },
    {
        key:'bj-street',at:'capital',district:'城中',landmark:'stall',inside:false,
        title:'天桥',label:'草把里的红果',clue:'天桥小贩的遭际',
        detail:'天桥看把戏的人忽然让开了一条道。差役举着七八个草把，打人丛里穿过。',
        source:'《鹿鼎记》第十一、十二、十四回',
        refs:[[deer,287,291,['瑞栋','随即被杀']],
              [deer,435,441,['天桥','冰糖葫芦','稍加变化','徐天川']],
              [deer,1343,1353,['麦杆','铁链','五个','白发','徐天川','总舵主']],
              [deer,1601,1609,['太后','天桥','料来','改了行','传讯之人']]],
        async play(root,ctx={}){return visit(1,root,ctx)}
    },
    {
        key:'bj-sword',at:'capital',district:'城中',landmark:'court',inside:true,
        title:'双柳子胡同',label:'望乡回顾',clue:'两次拿腕的分别',
        detail:'金笛一响，陈家洛起身演掌。无尘提剑下场，背对着他，剑尖却先到了。',
        source:'《书剑恩仇录》第十九至二十回',
        refs:[[sword,1675,1675,['北京','双柳子胡同','石双英']],
              [sword,1983,1991,['雍和宫','无尘','金笛','李沅芷','余鱼同']],
              [sword,1993,1993,['肩头','腰眼','后心','望乡回顾','三步']],
              [sword,1995,2001,['悼歌','心砚','香香公主']],
              [sword,2003,2009,['收剑微迟','三根手指','有意相让','鲜血','心砚']]],
        async play(root,ctx={}){return visit(2,root,ctx)}
    }
];

const guides=[
    ['沐剑屏替韦小宝读了字条。按住纸边往左拉，看看写着什么。','到茶馆后，留心谁先动身，再照着桌上、街角的动静行事。银子可拖到杯边，也可点一下放下。'],
    ['按住画面左右拖动，看遍天桥长街。点你想细看的地方。','找出小贩的营生，看他们是怎样被带走的。再留心谁在咳嗽。没有时限，漏了哪一处就回身再看。'],
    ['这是群雄围观的一场切磋。青印记掌，朱印记剑，金圈是可以落脚或留心的位置。','看肩前、身后和腕边的变化，点图中一处试演。招路有误可立即重试。按住位置不放不会连走。']
];
const endings=[
    ['两顶轿子，一前一后','高彦超跟着头一顶走了一段，四下看看，没人跟来，这才坐上第二顶。','轿子停在小四合院门前。钱老本说，那张大红泥金帖子是沐剑声请客。字条上写的是听书，等他的却是天地会众人。'],
    ['真有这么个报信人吗？','来的是徐天川。他带来的口信是，总舵主到了。卖糖葫芦的却无辜受了牵连。瑞栋早死了，韦小宝为了保命，把师父教的暗号改了改，哄太后说，有个小贩每隔两个月会向瑞栋报他平安。','后来太后问起糖葫芦，韦小宝猜是她派人拿了小贩。他又编出改行卖凉糕、花生的说辞，好让她以为传信的人还没拿住。'],
    ['剑慢了一瞬','心砚捎回香香公主的死讯。陈家洛偏要再试，无尘怕他心神不定，收剑微迟，这回让他三根手指搭上了手腕。','一触即分。陈家洛笑说是道长相让，笑声未落便吐了血。心砚扶着他，慢慢走进内堂。']
];
const serif='"STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif';
const ink='#272324',cream='#f6e5b8',gold='#f3c977';
const pi=Math.PI,turn=pi*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>x*x*(3-2*x);
function random(seed){
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}


// Shared ink and opaque colour. All coordinates below are local to the roll.
function at(c,x,y,fn,k=1,r=0){
    c.save();c.translate(x,y);if(k!==1)c.scale(k,k);if(r)c.rotate(r);fn();c.restore();
}
function shape(c,p,fill,edge=null,w=2){
    if(typeof p==='string')p=new Path2D(p);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
}
const line=(c,p,t,w=2)=>shape(c,p,null,t,w);
function oval(c,x,y,rx,ry,t,e,w=2){
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,turn);shape(c,p,t,e,w);
}
function rect(c,x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
function box(c,x,y,w,h,r,t,e,k=2){
    const p=new Path2D();p.roundRect(x,y,w,h,r);shape(c,p,t,e,k);
}
function blend(c,x,y,x2,y2,...colors){
    const g=c.createLinearGradient(x,y,x2,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
}
function glow(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    rect(c,x-r,y-r,r*2,r*2,g);
}
function words(c,s,x,y,size,col=ink,align='center'){
    c.font='bold '+size+'px '+serif;c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y);
}
function rings(c,x,y,r,col,w=2){
    oval(c,x,y,r,r,null,col,w);
}
function lantern(c,x,y,s,shade=false){
    at(c,x,y,()=>{
        line(c,'M0 -129 V-33 M0 39 V64','#492d24',3);
        for(let i=-3;i<=3;i++)line(c,'M0 48 Q'+i+' 53 '+(i-3)+' '+(79-Math.abs(i)),i%2?'#c46530':'#914126',1.3);
        box(c,-13,-41,26,13,3,'#673529',ink,2);
        box(c,-13,30,26,13,3,'#66342b',ink,2);
        shape(c,'M-13 -34 Q-34 -28 -33 -2 Q-32 27 -12 35 H12 Q32 27 33 -1 Q34 -27 13 -34Z',
            blend(c,-33,0,33,0,'#69212a','#bd3f2b','#ed7436','#c94729','#721e24'),'#602526',2);
        for(let i=-2;i<=2;i++)line(c,'M'+i*4+' -34 Q'+i*21+' 0 '+i*4+' 35','#8929229e',1.6);
        for(const yy of [-31,-26,26,31])line(c,'M-18 '+yy+' q18 4 36 0','#f7bc64b8',2);
        line(c,'M-10 41h20 M-12 -36h24','#dfa756',2);
        if(!shade)glow(c,0,0,61,'#ffa94966');
    },s);
}
function lattice(c,x,y,w,h,col='#773b2b'){
    at(c,x,y,()=>{
        box(c,0,0,w,h,1,null,col,8);
        for(let i=7;i<w;i+=16)rect(c,i,0,3,h,col);
        for(const j of [10,32,h-32,h-10]){
            rect(c,0,j,w,3,col);
            for(let i=13;i<w-6;i+=16)rect(c,i,j+(j===32||j===h-10?-20:0),2,20,col);
        }
    });
}
function roof(c,x,y,w,h,muted=false){
    at(c,x,y,()=>{
        const t=muted?'#616b68':'#29383b',rim=muted?'#8b9180':'#526060';
        rect(c,18,h-4,w-36,19,t);
        rect(c,13,h-7,w-26,7,rim);
        shape(c,'M-17 -15 Q'+w*.5+' 25 '+(w+16)+' -13 L'+(w+58)+' '+(h-21)+' Q'+w*.52+' '+(h+16)+' -54 '+(h-19)+'Z',
            blend(c,0,-10,0,h,rim,t),t,3);
        const n=Math.floor((w+66)/12);
        for(let i=0;i<=n;i++){
            const z=i/n,k=4*z*(1-z),ax=mix(-14,w+13,z),bx=mix(-51,w+55,z),ay=-12+18*k,by=h-20+k*18;
            const path='M'+ax+' '+ay+' Q'+((ax+bx)*.5)+' '+(by-12)+' '+bx+' '+by;
            line(c,path,t,6);line(c,path,rim,3.5);oval(c,bx,by,5.1,4.3,t,rim,1.3);
            oval(c,bx+.8,by-1,1.6,1.5,'#e0cc965c');
        }
        line(c,'M-22 -14 Q'+(w*.5)+' 24 '+(w+23)+' -14',t,10);
        line(c,'M-22 -17 Q'+(w*.5)+' 20 '+(w+23)+' -17',rim,4);
    });
}
function branch(c,x,y,size,flip=1,vivid=false){
    at(c,x,y,()=>{
        c.scale(flip,1);
        const r=random(231+Math.floor(x));
        // The stem enters from above the crop, not from the middle of a wall.
        shape(c,'M-189 -352 Q-178 -177 -128 -117 Q-93 -86 -79 -55 Q-65 -19 2 -6 L12 1 Q-82 -5 -99 -46 Q-110 -69 -153 -99 Q-215 -171 -222 -350Z',
              blend(c,-180,-200,-113,-186,'#2b2826','#534234','#2f2a24'));
        line(c,'M-195 -238Q-170 -137 -131 -108 Q-108 -94 -97 -70 M-86 -53Q-64 -15 -22 -12','#81634b',2.4);
        const stem=(x0,y0,l,ang,d)=>{
            let x1=x0+l*Math.cos(ang),y1=y0+l*Math.sin(ang);
            line(c,'M'+x0+' '+y0+' q'+((x1-x0)*.53)+' '+((y1-y0)*.15)+' '+(x1-x0)+' '+(y1-y0),
                d>1?'#352d27':'#4d4731',d*d*1.25+1);
            if(d>0){
                stem(x1,y1,l*.74,ang-.19-r()*.6,d-1);
                stem(x1,y1,l*.68,ang+.42+r()*.64,d-1);
            }else{
                for(let i=0;i<10;i++){
                    const left=x1+(r()-.5)*42,top=y1+(r()-.5)*30,fall=24+r()*88;
                    line(c,'M'+x1+' '+y1+'L'+left+' '+(top+8),'#46452e',1.1);
                    if(!vivid)line(c,'M'+left+' '+top+' q11 11 3 '+fall,'#5b663d69',1.3);
                    for(let k=0;k<6;k++){
                        const u=left+r()*11,v=top+r()*(vivid?31:fall),a=(r()-.5)*1.6;
                        const col=(vivid?['#b4502c','#d17e33','#985333','#a19649']:['#394e40','#58714a','#97a65e','#b2a45d'])[Math.floor(r()*4)];
                        at(c,u,v,()=>shape(c,vivid?'M0 0q-9 8 0 14q8-5 0-14':'M0 0q-6 10 1 24q5-8-1-24',col),.6+r()*.8,a);
                    }
                }
            }
        };
        stem(0,0,113,-.2,3);
    },size);
}
function paving(c,r,y){
    rect(c,-420,y,3240,880,blend(c,0,y,0,790,'#baa77c','#bd9d71','#8a6a51'));
    for(let j=0;j<12;j++){
        const yy=y+j*22+2.1*j*j,h=21+(j+.5)*4.2,w=h*2.46;
        for(let xx=-442+(j%2)*w*.5;xx<2560;xx+=w){
            box(c,xx,yy,w-1.3,h-1,3,['#ffe5ab24','#5f504813','#fdd99319','#78574229'][Math.floor(r()*4)]);
            line(c,'M'+xx+' '+(yy+h)+'h'+(w-3),'#533e332b',1.7);
            line(c,'M'+(xx+4)+' '+(yy+1)+'h'+(w-8),'#ffe1ad32',1.5);
        }
    }
}
function frontage(c,width=2200){
    const r=random(391),wall=['#b38755','#d8b474','#9b6e46','#cfa775'];
    rect(c,-420,-250,3200,1150,blend(c,0,-200,0,320,'#759095','#d5d2ae','#efd694'));
    for(let x=-400;x<width+180;x+=200){
        const top=30-r()*76;rect(c,x,top,198,230,'#939588');roof(c,x,top,201,44,true);
    }
    glow(c,680,-56,460,'#fff2b98a');
    paving(c,r,199);
    for(let i=-2;i<Math.ceil(width/324)+1;i++){
        const x=i*324,top=30+r()*37;
        rect(c,x,top,324,249-top,wall[(i+8)%4]);
        rect(c,x,top+86,324,141-top,blend(c,x,top,x,234,'#1f2523','#433933','#59452e'));
        for(const dx of [5,105,215,310]){rect(c,x+dx,top,11,246-top,'#603726');rect(c,x+dx,top,3,240-top,'#ac6840')}
        for(const dx of [14,219]){
            rect(c,x+dx+3,top+92,85,72,'#c5a567');lattice(c,x+dx+3,top+92,85,72,'#633d27');
        }
        rect(c,x+105,top+89,114,138-top,'#3b3025');
        rect(c,x,227,324,21,'#68584b');rect(c,x,227,324,5,'#baa27f');
        rect(c,x+94,232,127,16,'#786350');rect(c,x+94,232,127,4,'#b6996f');
        const cloth=['#894738','#374d51','#836543','#435243'][(i+7)%4];
        for(let n=0;n<8;n++){
            const a=x+23+n*34,b=top+60;
            shape(c,'M'+a+' '+b+' l36 0 0 32 q-16 9-36 0Z',cloth,'#473427',1);
            rect(c,a,b+24,36,1.5,'#e6c58c');
        }
        roof(c,x,top,324,73);
        if(i%2){lantern(c,x+70,top+120,.72);lantern(c,x+257,top+120,.65)}
        else{
            box(c,x+35,top+66,38,103,1,'#d8b873','#643f28',3);
            const tag=['杂货','布庄','茶行'][(i/2+3)%3];
            for(const [j,t]of [...tag].entries())words(c,t,x+54,top+98+37*j,29,'#563422');
        }
    }
}


// Figures in the crowd are small, rear-facing silhouettes. Nobody repeats
// the chapter's portrait or supplies an invented line of dialogue.
function passer(c,x,y,h,tone,kind='coat',flip=1){
    at(c,x,y,()=>{
        c.scale(flip,1);
        const poor=kind==='vendor',old=kind==='elder',guard=kind==='guard';
        const variant=Math.abs(Math.round(x+3*h))%7;
        const pace=(variant%3-1)*3.6;
        const trim=poor?'#847459':guard?'#942717':old?'#c2af83':'#694238';
        oval(c,12,0,41,7,'#331f1659');
        for(const [i,j]of [[-11-pace,-2],[14+pace,3]])at(c,i,j,()=>{
            box(c,-6,-26,13,23,5,'#4c4537',ink,1.45);
            line(c,'M-6 -9h12 M-6 -16h13','#c5b689',2);
            shape(c,'M-7 -5 Q-13 -4 -14 0 Q-7 3 6 1 L6 -6Z','#292629',ink,1.6);
        });
        if(old){c.translate(-8,-1);c.rotate(-.23)}
        else if(poor)c.rotate(-.018*(variant+1));
        else c.rotate(.011*(variant-3));
        shape(c,'M-24 -80 Q-14 -88 0 -85 Q17 -84 23 -76 Q36 -58 34 -42 L17 -37 24 -17 Q3 -11 -25 -17 L-21 -40 -32 -34 -38 -47Z',
          blend(c,-23,-85,16,-14,tone,tone,'#332c2bd8'),ink,2);
        shape(c,'M-21 -72 Q-17 -58 -20 -39 Q-17 -40 -13 -56 L-10 -24 -22 -18 -16 -46 -32 -38Z','#1b1b1d43');
        shape(c,'M1 -52 Q10 -23 8 -18 L19 -19 Q11 -38 11 -55 L30 -47 Q26 -64 17 -69 L20 -49Z','#19191e43');
        line(c,'M-24 -78 Q-17 -85 -8 -85 M-35 -46 L-30 -55 M-22 -20 Q-7 -16 7 -18','#fce4b85a',2);
        line(c,'M-20 -57Q-1 -52 20 -58',trim,6);
        if(poor){
            for(const [u,v,z]of [[-10,-42,.38],[12,-29,-.20],[5,-70,.12],[-21,-57,-.13]].slice(variant%3,variant%3+1+(variant%2))){
                at(c,u,v,()=>{box(c,-6,-6,11,14,1,'#85725b','#b29975',.8);line(c,'M-5 -2h8m-8 2h10m-7 2h6','#504031',.9)},1,z)
            }
            line(c,'M-13 -81L9 -76 M-22 -17l3 3 5-2 5 3 6-4','#483426',1.7);
        }
        shape(c,'M-34 -39 Q-31 -42 -29 -36 L-28 -32 Q-32 -28 -36 -31 L-37 -35Z','#b67b50',ink,1);
        const dy=old?6:poor?1+variant%3:0;
        at(c,old?-12:-3,dy,()=>{
            const skin=['#cc956e','#e0aa7a','#cf9060','#b67e55'][variant%4];
            shape(c,'M-11 -102 Q-14 -98 -13 -94 L-17 -89 -13 -88 Q-12 -79 -5 -81 L4 -82 L9 -94Z',skin,ink,1.3);
            shape(c,'M-14 -90 Q-11 -92 -8 -89 L-7 -85 L-12 -86Z','#91412641');
            line(c,'M-13 -96q2 -.7 4.5 .6','#39231e',1.35);
            line(c,'M-13 -93l3 .4 M-13 -86h3','#4f2d23',1);
            oval(c,-12,-93,.9,1.1,'#211c1a');
            if((poor||guard)&&variant>3){
                shape(c,'M-14 -87 Q-8 -87 -6 -84 L-11 -85Z M-12 -82 Q-8 -83 -5 -82 L-9 -77Z','#3a2c24');
            }
            const hair=old?'#dfd9bd':poor&&variant===2?'#695649':'#252324';
            shape(c,'M-13 -99Q-11 -115 6 -108Q19 -102 11 -87L5 -83L-4 -93L-6 -98Z',hair,'#433c34',1.4);
            oval(c,-3,-91,2.3,3,skin,'#75442f',.8);
            line(c,'M-4 -91l1 -1 .4 2','#965c41',.7);
            if(old){
                oval(c,6,-110,7,5,'#dacfaf','#514533',1.6);
                line(c,'M-12 -101Q0 -112 11 -97 M-8 -100Q-2 -106 8 -96','#fff6d9',2.4);
                shape(c,'M-14 -87 Q-11 -83 -6 -84 Q-10 -68 -13 -67Z','#e1d4b3');
            }else if(guard){
                shape(c,'M-22 -99Q-12 -105 -5 -113H4Q9 -105 20 -100Q3 -94 -22 -99Z','#a43624','#2a211f',1.7);
                line(c,'M-21 -99Q-5 -95 19 -99','#292420',3);
                oval(c,0,-114,3,3,'#e2ac67',ink,1);
                line(c,'M-6 -110l-6 8m10 -9l-2 10m4 -10l4 10m0 -9l7 8','#e48d52',1.05);
            }else if(!poor){
                shape(c,'M-16 -97Q-14 -112 1 -111Q16 -110 15 -96L5 -93Z','#4d4437',ink,1.5);
                line(c,'M-15 -97L13 -95','#ab8955',1.3);
            }
            if(!old){
                const p='M8 -91q'+(variant+1)+' 12 -1 21t'+(variant-3)+' 15';
                line(c,p,'#27201e',4);c.setLineDash([1,2]);line(c,p,'#584338',1.5);c.setLineDash([]);
            }
        });
        if(guard){
            shape(c,'M-11 -77H13L12 -60H-9Z','#c7a875','#291f1b',1.2);
            at(c,1,-68,()=>{c.scale(flip,1);words(c,'差',0,0,13,'#4f3322')});
        }
    },h/115);
}
function market(c){
    frontage(c);
    const r=random(96),cloth=['#887767','#75543e','#817951','#617268','#325262','#a2774c','#5b4035','#904938'];
    branch(c,117,20,1.33,-1,true);branch(c,1200,10,1.2,1,true);branch(c,2040,18,1,-1,true);
    for(let x=-5;x<2210;x+=36+r()*45)passer(c,x,254+r()*29,92+r()*28,cloth[Math.floor(8*r())],'coat',r()>.5?-1:1);
    rect(c,-10,-220,2240,600,'#efd8961f');
    for(let j=0;j<20;j++){
        const x=293+j*72+(j>9?46:0),y=302+13*Math.sin(j);
        passer(c,x,y,118+r()*32,j%4?'#3f5b62':'#384b59','guard',-1);
    }
    // The straw bundles are with the constables. The five vendors are in
    // a separate line, so counting the red sticks cannot identify them.
    for(let i=0;i<7;i++){
        const x=254+i*71,y=169+(i%3)*29;
        at(c,x,y,()=>{
            const shaft=(263-y)/.95;
            box(c,-4,-2,8,shaft+40,2,'#9f6639','#513b27',2);
            at(c,0,shaft,()=>{
                shape(c,'M5 -8L21 -18L31 -14L26 -2L6 9Z','#334448',ink,2);
                box(c,-5,-9,12,17,4,'#bc8660','#33231f',1.5);
                line(c,'M-4 -4h7M-4 1h7','#6d402e',1.2);
            });
            shape(c,'M-9 38L-19 -33Q-5 -43 22 -34L9 39Z','#d9a94f','#65441f',2);
            for(let f=0;f<13;f++){
                const u=1.3*f-8;
                line(c,'M'+u+' 36 L'+u*2+' '+(-43+r()*8),f%3?'#f0c869':'#825636',1.45);
            }
            for(const v of [23,29])line(c,'M-10 '+v+'q10 4 20 0','#75401d',4);
            for(let a=0;a<7;a++)at(c,0,10,()=>{
                line(c,'M0 -2V-89','#795337',2);
                for(let j=0;j<5;j++){
                    const h=-26-j*12;
                    oval(c,0,h,6.8,6.8,'#af210d','#7b2213',1.4);
                    oval(c,-1,h-1,5.5,5.4,j%2?'#db3613':'#f24717');
                    oval(c,-2,h-3,2.2,1.4,'#ffe299');
                }
                line(c,'M-5 -30Q-8 -43 -6 -51 M-6 -63l1 -10','#ffbb5166',1.3);
            },.89+r()*.24,(a-3)*.19);
        },.95,r()*.25-.16);
    }
    for(let i=0;i<5;i++)passer(c,822+i*112,414+i*7,[182,197,166,189,177][i],['#987b62','#716457','#a6916f','#978362','#606b68'][i],'vendor',-1);
    for(let j=0;j<2;j++)passer(c,1416+j*121,442+j*9,206,'#354757','guard',-1);
    for(let i=0;i<5;i++){
        for(let k=0;k<10;k++){
            const x=857+i*112+k*11.2,y=359+i*7+13*Math.sin(k*.314)+k*.7;
            oval(c,x,y,8,k%2?4:2.8,null,'#1d2020',3);
            line(c,'M'+(x-5)+' '+(y-1)+'l5 -1.4','#cebb8c',1);
        }
    }
    for(let i=0;i<4;i++)passer(c,2047+i*61,383+i*14,170+r()*38,cloth[Math.floor(r()*8)]);
    // Receding crowd and wares frame the handscroll at either end.
    box(c,56,356,515,58,7,'#624330','#362820',4);rect(c,53,353,522,15,'#ad7544');
    for(let k=0;k<4;k++){
        const left=99+130*k;
        oval(c,left,349,54,20,'#a97d4b','#614328',3);
        for(let j=0;j<20;j++)oval(c,left+r()*80-40,321+r()*25,8+r()*5,6+r()*5,
            ['#d29d32','#c4a65c','#945336','#b75d20'][k],'#593b26',1.2);
        shape(c,'M'+(left-53)+' 345 q53 25 106 0 l-10 24 q-39 13-86 0Z','#af7640','#61361c',2);
    }
    for(let i=0;i<11;i++){
        const x=[32,160,661,750,842,1491,1551,1640,1980,2080,2196][i];
        passer(c,x,631+r()*58,238+r()*56,cloth[Math.floor(r()*8)]);
    }
    for(let i=0;i<180;i++){
        const x=r()*2150,y=390+r()*270;
        line(c,'M'+x+' '+y+'l'+(r()*14-4)+' '+(r()*3),'#e6af7355',2);
    }
}
function chair(c,x,y,tone,curtain,k=1){
    at(c,x,y,()=>{
        oval(c,6,10,146,17,'#2b211e57');
        for(let i=-1;i<=1;i+=2)passer(c,138*i,-4,138,'#596357','coat',-1);
        line(c,'M-173 -94L184 -94','#453126',9);
        line(c,'M-173 -97L184 -97','#e5b76d',2);
        shape(c,'M-63 -148L59 -149L69 -12H-69Z',tone,ink,4);
        shape(c,'M-52 -129H50V-17H-52Z','#201e1c','#ba914d',2.6);
        shape(c,'M-47 -123H49V-21H-47Z',curtain?'#60503c':'#302d26');
        if(curtain)lattice(c,-45,-117,90,92,'#bc9858');
        shape(c,'M-55 -129H6Q-25 -96 -33 -67L-24 -22H-56ZM55 -129H-8Q26 -96 33 -67L20 -22H56Z',
            '#863d2c','#c2975e',2);
        line(c,'M-54 -65h24M30 -65h24','#ddb366',5);
        shape(c,'M-82 -137Q-12 -148 -4 -181H6Q13 -148 82 -137L72 -125H-74Z',tone,'#362720',4);
        line(c,'M-76 -133Q-5 -154 75 -133 M-70 -127H70 M-67 -19H66','#d6af69',2.2);
        oval(c,0,-183,6,7,'#d4a24f',ink,2);
        for(const j of [-1,1])line(c,'M'+70*j+' -126v36','#d18d3e',3);
    },k);
}


// The tea room, its street corner and its small objects have different focus
// planes. Keep the letter legible at the narrowest portrait crop.
function writingRoom(c){
    // A detail of the folded note precedes the visit to the teahouse.
    rect(c,-420,-210,1860,980,blend(c,0,0,0,450,'#3a2627','#734431','#270f14'));
    rect(c,-420,-210,1860,360,blend(c,0,-130,0,156,'#584131','#cf9156','#ffda91'));
    for(let i=-3;i<8;i++){
        const x=i*187;
        lattice(c,x,-165,183,294,'#492622');
        rect(c,x+18,88,138,3,'#d39856');
    }
    glow(c,511,128,520,'#ffe79c8f');
    rect(c,-420,125,1860,80,'#402621');
    rect(c,-420,124,1860,6,'#bf7442');
    rect(c,-420,144,1860,16,'#78452e');
    for(let f of [-1,1])at(c,530+f*435,2,()=>{
        c.scale(f,1);
        shape(c,'M550 -235H-252 Q-231 33 -112 131 Q-17 193 -80 370H551Z',
            blend(c,-217,-3,246,-74,'#582228','#953f2b','#661d20','#a43f2e','#4d2221','#702727'),ink,3);
        for(let q=0;q<4;q++){
            line(c,'M'+(-215+q*18)+' -195 Q-210 70 -51 152 Q-15 173 -68 304',q%2?'#512222b0':'#d89146a3',q%2?7:3);
        }
        line(c,'M-110 134Q-70 145 -25 126','#d9a458',9);
        line(c,'M-110 134Q-70 145 -25 126','#995f2d',3);
    });
    rect(c,-420,197,1860,580,blend(c,0,197,126,728,'#241815','#77492b','#44261e','#321d19'));
    rect(c,-420,201,1860,8,'#ac6b37');
    const silk='M263 193H783L983 759H36Z';
    shape(c,silk,blend(c,122,0,961,0,'#4a1714','#822b24','#913a22','#772a1c','#4c1c18'),'#441d12',6);
    c.save();c.clip(new Path2D(silk));
    for(let j=0;j<16;j++)for(let i=0;i<17;i++)at(c,143+i*51+(j%2)*25,205+j*39,()=>{
        for(let v=0;v<4;v++)at(c,0,0,()=>oval(c,0,8,4.5,8,null,'#d89a4242',1.2),1,v*pi/2);
        rings(c,0,0,3,'#deb3635c',.9);
    });
    c.restore();
    line(c,'M270 197L48 755 M775 197L969 755 M285 197L69 755 M763 197L950 755','#c39452',3);
    lantern(c,209,60,1.24);lantern(c,845,60,1.24);
    glow(c,539,278,419,'#ffd278ad');
}
function teaRoom(c){
    const r=random(175);
    frontage(c,1500);
    rect(c,-430,-200,2300,620,'#3627154d');
    glow(c,545,146,360,'#ffdb9187');
    for(const x of [64,207,799,956]){
        rect(c,x,-240,23,680,blend(c,x,1,x+23,1,'#281c1c','#a85a39','#57372a','#28191a'));
    }
    for(let i=0;i<2;i++){
        const left=i?817:-298,w=496;
        rect(c,left,-240,w,490,'#e0ba779e');
        for(let m=0;m<6;m++)lattice(c,left+88*m,-14,84,248,'#4c3027');
    }
    rect(c,-420,199,2110,30,'#432a20');rect(c,-420,198,2110,4,'#b87c49');
    rect(c,-420,228,2110,76,'#291c1b');
    for(let i=-2;i<12;i++)box(c,i*171,246,152,60,1,'#5e3825','#845136',5);
    lantern(c,249,58,1.1);lantern(c,759,56,1.1);
    box(c,331,-15,346,77,2,'#694029','#311e19',6);
    box(c,340,-8,328,61,2,'#2d3934','#c39454',2);
    for(const [i,t]of [...'馆茶升高'].entries())words(c,t,392+75*i,24,46,'#f4d291');
    // Table boards, rings and a narrow beam of afternoon light.
    rect(c,-460,260,2340,650,blend(c,-100,160,67,730,'#533224','#9b5e36','#6c3e2d','#40271f'));
    for(let iy=0;iy<7;iy++){
        const y=260+iy*94;
        rect(c,-430,y,2280,3,'#43281e');rect(c,-430,y+3,2280,1.8,'#ffbc6736');
        for(let i=0;i<64;i++){
            const x=-360+r()*1770,dy=y+6+r()*85;
            line(c,'M'+x+' '+dy+' q90 '+(r()*14-7)+' '+(63+r()*294)+' '+(r()*6-3),
                i%2?'#502f2370':'#e4a76e39',.5+1.7*r());
        }
        if(iy%2){
            for(let k=0;k<5;k++)oval(c,227+iy*87,y+47,33+k*17,5+k*2,null,'#4a231d42',1);
        }
    }
    shape(c,'M197 262H796L526 831H-365Z','#ffcf7217');
    for(let j=0;j<15;j++)shape(c,'M'+(131+j*48)+' 262h11l-321 648h-33Z','#fff1b112');
    for(let i=0;i<2;i++)at(c,i?880:82,399+i*126,()=>{
        oval(c,-4,24,100,38,'#271c1c62');
        oval(c,0,0,94,40,'#79522b','#44291d',4);
        oval(c,0,-5,84,30,'#906636','#d6a059',3);
        for(let n=0;n<39;n++){
            const a=r()*turn,d=r()*70;
            at(c,Math.sin(a)*d,Math.cos(a)*d*.35-7,()=>{
                oval(c,0,0,13,6,n%2?'#a67443':'#d09d5a','#6f4027',1.4);line(c,'M-6 0h12','#e1b36b',1.3)
            },1,r());
        }
    });
}
function tea(c,x,y,level){
    at(c,x,y,()=>{
        oval(c,6,39,112,41,'#2716136c');
        oval(c,0,23,112,44,'#596361','#241e1e',3);
        oval(c,0,18,114,42,blend(c,-113,5,103,7,'#c0b998','#ffefcb','#637976'),'#24383a',2.4);
        oval(c,0,18,105,36,null,'#375765',2);
        oval(c,0,19,79,28,'#79796b','#385462',2);
        shape(c,'M-55 19q55 34 110 0V30q-54 28-110 0Z','#d9cdac','#3c5053',2.4);
        const body='M-89 -52C-88 -3 -52 30 0 30S88 -2 89 -52Z';
        shape(c,body,blend(c,-87,0,89,0,'#9fa891','#f6edd1','#f3e7bf','#abb296','#576968'),'#362d28',2.7);
        line(c,'M-85 -33 Q-2 18 85 -33 M-78 -20Q-8 25 79 -20','#396375',2.1);
        for(let k=-2;k<=2;k++)at(c,k*26,11-(k*k*3.8),()=>{
            for(let j=0;j<5;j++)at(c,0,0,()=>oval(c,0,4,2.4,4.4,'#436475'),1,j*turn/5);
            oval(c,0,0,2.3,2.2,'#e0cb87');
        },1,-k*.17);
        oval(c,0,-53,90,35,'#f2dfb4','#323a35',2.7);
        oval(c,0,-53,84,30,'#d4cbac','#3d5761',3.2);
        oval(c,0,-48+level*6,81-level*5,24-level*4,
            blend(c,-57,-67,62,-26,'#7d431d','#b96d25','#e19f36','#865323'),'#995320',1.4);
        line(c,'M-59 -57q23 -12 67 -11 M30 -35q14 -1 25 -6','#ffeb9b99',2.5);
        for(let k=0;k<3;k++)at(c,-38+k*31,-51+k*3,()=>shape(c,'M0 0Q4 -8 15 1Q10 7 0 0','#665128'),1,k*.65-.5);
    });
}
function silver(c,x,y){
    at(c,x,y,()=>{
        oval(c,7,12,35,14,'#281a1b8f');
        shape(c,'M-29 -6L-19 -21L-3 -17L12 -22L25 -14L30 0L18 14L-2 19L-21 12Z',
            blend(c,0,-24,0,16,'#ffffff','#cdc8af','#7a8381','#505653'),'#39322c',2.7);
        shape(c,'M-26 -7L-18 -20L-4 -16L12 -19L24 -12L5 -5L-15 1Z','#f7eed7');
        shape(c,'M-16 0L4 -7L22 -9L15 9L4 13Z','#c4c6b7');
        line(c,'M-21 -8l8 2 18 -5 M7 8l11 -9','#fffdf4',3);
    });
}
function letter(c,x,y,u){
    at(c,x,y,()=>{
        const w=mix(118,343,u);
        box(c,-w/2+7,-45,w,147,4,'#26161578');
        box(c,-w/2,-56,w,148,2,blend(c,-w/2,0,w/2,0,'#d2ad72','#f0daa1','#f9e8bc','#d9b776'),'#956638',2);
        box(c,-w/2+9,-48,w-18,131,1,null,'#94643b9c',1.2);
        for(let i=0;i<6;i++)line(c,'M'+(-w/2+13)+' '+(-37+i*20)+'h'+(w-26),'#d8ad6d56',.8);
        if(u>.76){
            const msg=[...'高升茶馆说英烈传'];
            for(let i=0;i<8;i++)words(c,msg[i],(i%4-1.5)*53,-10+Math.floor(i/4)*53,42,'#443126');
            box(c,119,28,26,30,1,'#a74b2f');words(c,'茶',132,44,19,'#eedba4');
        }else{
            shape(c,'M-48 -47L0 47L49 -47Z','#dfc28b','#a7804e',1.5);
            box(c,-14,4,28,30,2,'#9c3423');words(c,'封',0,20,21,cream);
        }
    },1,.072);
}


function court(c){
    const r=random(4321);
    rect(c,-420,-219,2200,1180,blend(c,-50,-78,140,633,'#354346','#61716a','#2a4344'));
    for(let j=-5;j<15;j++){
        const y=j*60;
        for(let k=-4;k<17;k++){
            const x=k*130+j%2*65;
            box(c,x,y,127,57,4,['#a3a3821a','#c5b58522','#28404944','#70786873'][Math.floor(r()*4)]);
            line(c,'M'+x+' '+(y+56)+'h127v-55','#20343397',2);
            line(c,'M'+x+' '+(y+54)+'v-51h126','#a6b1986b',1.5);
            for(let i=0;i<12;i++)rect(c,x+r()*118,y+r()*56,2+r()*8,1,'#24333226');
        }
    }
    const a=blend(c,0,-9,0,91,'#252427','#443629','#463726');
    rect(c,-362,-200,1955,264,a);rect(c,-362,66,1955,9,'#221f1b');
    for(let j=-3;j<=12;j++){
        const x=149*j;
        rect(c,x,-111,141,154,'#d89b57');lattice(c,x,-140,141,179,'#45291f');
        rect(c,x+11,43,126,11,'#71412b');
    }
    rect(c,349,-213,296,283,'#2a2321');
    box(c,361,-213,271,265,2,'#394748','#7b4c2d',7);
    rect(c,344,63,306,21,'#77735b');rect(c,344,64,306,4,'#d6b674');
    rect(c,336,83,322,15,'#6c6958');rect(c,335,83,324,4,'#a9a389');
    branch(c,-55,92,.86,1);branch(c,1040,113,.94,-1);
    for(const x of [334,657]){lantern(c,x,49,.86);glow(c,x,53,160,'#ffb34941')}
    const sun=c.createRadialGradient(519,295,6,519,295,424);
    sun.addColorStop(0,'#eec78079');sun.addColorStop(.51,'#fff6b21d');sun.addColorStop(1,'#0d20278d');
    rect(c,-350,96,1820,842,sun);
    for(let j=0;j<91;j++){
        const x=r()*1360-172,y=98+r()*565;
        if(Math.hypot(x-500,y-305)<222)continue;
        at(c,x,y,()=>shape(c,'M-9 0q7 -6 18 -1q-6 7-18 1Z',j%3?'#c387448f':'#ddb25e9a'),r()*.64+.45,r()*2);
    }
    // The half-lit tracing circle is a diagram, not a second combat encounter.
    oval(c,500,309,253,212,'#142f321a','#dac48445',2);
    oval(c,500,309,246,205,'#10272540','#dac48477',1.5);
    for(let j=0;j<48;j++){
        const a=j*turn/48,rs=j%6?241:225;
        line(c,'M'+(500+245*Math.cos(a))+' '+(309+204*Math.sin(a))+'L'+(500+rs*Math.cos(a))+' '+(309+(rs-42)*Math.sin(a)),'#d4be79a6',1.65);
    }
    at(c,189,385,()=>{
        box(c,-81,-68,169,203,6,'#251c1abe');
        box(c,-84,-80,166,201,4,'#563021','#241f1e',4);
        box(c,-73,-68,144,191,3,'#78432a','#c28749',2);
        tea(c,0,1,1);
    },.56,-.23);
    at(c,743,405,()=>{
        line(c,'M0 0h195','#35282275',20);
        box(c,-8,-9,205,14,5,blend(c,0,-10,0,4,'#fff3ac','#c98929','#794721'),ink,2);
        for(const x of [8,139,170,179]){
            rect(c,x,-10,5,16,'#a3452f');
            rect(c,x+1,-10,1.7,14,'#ffd479');
        }
        for(let j=0;j<7;j++)oval(c,40+j*13,-4,3.6,3.2,'#402b21','#ffde78',.9);
        line(c,'M183 3q3 24 26 15','#de8b3e',3);
        shape(c,'M204 13l30 19-8 8-22-19Z','#9b3223');
    },.89,-1.09);
}
function blade(c,x,y,ang,length){
    at(c,x,y,()=>{
        const edge='M14 -7 L'+(length-18)+' -4 L'+length+' 0 L'+(length-18)+' 5 L14 7Z';
        shape(c,edge,blend(c,0,-7,0,7,'#fffcdb','#c7d4cd','#fefdeb','#818f92'),'#303633',2.3);
        shape(c,'M20 0H'+(length-9)+'L17 5Z','#9baaac');
        box(c,-29,-4,50,8,2,'#92392a','#30221c',1.6);
        for(let j=0;j<5;j++)line(c,'M'+(j*7-26)+' -4l4 8','#ebb26a',2);
        shape(c,'M17 -4Q24 -7 21 -19L15 -15Q7 0 15 15L21 19Q24 7 17 4Z','#e3b760','#423620',1.8);
        oval(c,-30,0,5,6,'#bca25c','#372824',1.2);
    },1,ang);
}
function seal(c,x,y,ch,colour){
    oval(c,x+3,y+6,37,35,'#23191373');
    oval(c,x,y,35,35,blend(c,x-33,y-35,x+30,y+35,colour,'#252d28'),'#d3ac69',2.5);
    rings(c,x,y,29,'#d7b778b3',1.4);words(c,ch,x,y,37,'#fff2cc');
}
function tip(c,x,y,name,screenUnit,lit=true){
    at(c,x,y,()=>{
        const w=22+name.length*16;
        box(c,-w/2,-42,w,29,4,lit?'#174038eb':'#322d27eb',lit?'#ecd290':'#ac946a',1.35);
        words(c,name,0,-27,15,lit?'#fff0cd':'#e5d5b8');
        shape(c,'M-5 -9L0 -2L5 -9L0 -6Z',gold);
    },1/screenUnit);
}
function aim(c,x,y,r=29,lit=true){
    at(c,x,y,()=>{
        glow(c,0,0,r*1.4,lit?'#ffda6a57':'#ffe6b51a');
        for(let j=0;j<4;j++){
            const a=j*pi/2;
            const path=new Path2D();path.arc(0,0,r,a+.17,a+1.39);
            line(c,path,'#36271e8f',5);line(c,path,lit?'#ffe9a0':'#dcc48d',2.8);
        }
        shape(c,'M-5 0L0 -6L5 0L0 6Z',lit?'#ffe7a0':'#c3b07d','#855c30',1);
    });
}
function grain(c,x,y,w,h){
    const r=random(91025);
    for(let n=0;n<13800;n++){
        rect(c,x+w*r(),y+h*r(),r()+.5,r()+.4,n%2?'#fff3b918':'#3d202516');
    }
}


const css=`
:host{display:block;overflow:hidden;position:absolute;inset:0;container:peking / size;isolation:isolate;z-index:1;color:#ffedc6;
 --title:"STKaiti","KaiTi","Kaiti SC","Songti SC","SimSun",serif;--body:"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif;
 --gold:#e6c68c;--dim:#c9c6ac;user-select:none;-webkit-user-select:none}
*{box-sizing:border-box}
[hidden]{display:none!important}
main{position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;
 background:#142827;overflow:hidden;outline:none;touch-action:none}
header,footer,aside,.cluster,.select{display:flex;align-items:center}
header,footer{padding:12px max(17px,env(safe-area-inset-right)) 12px max(17px,env(safe-area-inset-left));
 justify-content:space-between;gap:16px;background:linear-gradient(110deg,#162924,#1e3933 54%,#112522);z-index:1}
header{padding-top:max(11px,env(safe-area-inset-top));border-bottom:1px solid #c09c57;box-shadow:0 2px 9px #251b1266}
header h1{font:700 clamp(20px,2.4cqw,34px)/1.2 var(--title);margin:0;letter-spacing:.07em;white-space:nowrap}
header small{color:var(--gold);font:500 15px/1.3 var(--body);letter-spacing:.15em;white-space:nowrap}
.cluster{gap:16px}.stamp{border:1px solid #c68059;background:#893b28;color:#ffe9b5;font:700 19px/1.2 var(--title);
 padding:3px 5px;box-shadow:0 0 0 2px #662718 inset}
button{font:600 17px/1.25 var(--body);color:#f6e7c6;border:1px solid #c39d5a9c;border-radius:5px;
 background:#263c34;min-width:45px;height:46px;padding:0 16px;cursor:pointer;touch-action:manipulation;white-space:nowrap;
 outline-offset:3px;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:2px solid #ffdd94}
button:hover{color:white;background:#315044;border-color:var(--gold)}
button:active{background:#5f3020}
button.strong{background:linear-gradient(#a95032,#812e21);border-color:#e3b576;padding-inline:25px}
button.strong:hover{background:#a24b30}
button.minor{font-weight:400;font-size:15px;background:#142825a6;padding-inline:14px}
aside{position:absolute;left:0;right:0;top:0;bottom:0;z-index:3;background:#0d1a1ac9;justify-content:center;padding:18px}
article{position:relative;max-height:100%;max-width:605px;width:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;
 text-align:left;outline:1px solid #c3a466;outline-offset:-6px;border:2px solid #503625;
 color:#3e311f;background:linear-gradient(110deg,#ecdaa9,#ffedc9 41%,#f1ddb2);padding:30px 40px;
 box-shadow:0 9px 45px #0d120ff0;font:400 clamp(16px,1.5cqw,20px)/1.72 var(--body)}
article h2{font:700 clamp(23px,2.6cqw,33px)/1.35 var(--title);margin:8px 0 14px;color:#25473e}
article p{margin:.75em 0}article label{font:600 14px/1.5 var(--body);color:#865031}
article .row{display:flex;justify-content:flex-end;gap:12px;margin-top:18px}
article:after{content:"";display:block;position:absolute;left:40px;top:11px;width:38px;height:5px;background:#953820}
.art{position:relative;overflow:hidden}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:pointer;touch-action:none;outline:none}
.art[data-pan] canvas{cursor:grab}.art[data-pan] canvas:active{cursor:grabbing}
#pace{position:absolute;left:50%;bottom:11px;transform:translateX(-50%);display:flex;gap:9px;align-items:center;
 background:#221c18ad;padding:9px 17px;border-radius:20px;pointer-events:none}
#pace i{width:8px;height:8px;transform:rotate(45deg);border:1px solid #ffe4a2a6}
#pace i.past{background:#eac086}#pace i.now{background:#fff3bf;border-color:#fff3bf;box-shadow:0 0 5px #ffce75}
#tip{position:absolute;top:4%;left:50%;max-width:91%;transform:translateX(-50%);background:#2c261be8;
 color:#fff1cf;box-shadow:inset 0 0 0 1px #e8be72ab;margin:0;padding:9px 16px;
 font:500 clamp(14px,1.4cqw,18px)/1.5 var(--body);width:max-content;pointer-events:none;text-align:center}
footer{border-top:1px solid #c6aa6b;padding-top:17px;padding-bottom:max(18px,env(safe-area-inset-bottom));
 gap:22px;min-height:126px;box-shadow:0 -2px 8px #25191247}
.copy{flex:1;max-width:840px;padding-inline:clamp(0px,2cqw,31px);min-width:0}
h3{font:700 clamp(20px,2cqw,26px)/1.32 var(--title);margin:0 0 5px;color:#f5d798}
#story{font:400 clamp(16px,1.45cqw,20px)/1.55 var(--body);margin:0;color:#ecead5;letter-spacing:.018em}
.controls{display:grid;gap:9px;justify-items:center;padding-right:1cqw}.select{gap:7px}.select button{height:49px}
.select button:not(.strong){font:400 27px/1 var(--body);padding:0;width:46px}
#act{min-width:152px;max-width:218px;font:700 20px/1.2 var(--title);padding-inline:12px}
#keys{font:400 13px/1.2 var(--body);color:#d0c8af}
@container peking (max-width:700px){
 header{padding-inline:11px;gap:7px}header small,.stamp{display:none}
 header h1{font-size:21px;letter-spacing:.03em}
 button.minor{padding-inline:10px;font-size:14px}
 footer{flex-direction:column;gap:13px;padding-inline:15px;align-items:stretch;padding-top:15px}
 .copy{padding-inline:0}h3{font-size:21px;margin-bottom:4px}#story{font-size:16px}
 .controls{padding-right:0;gap:7px}.select{width:100%;gap:9px}#act{flex:1;max-width:none;min-width:105px}
 article{padding:20px 22px;font-size:16px}
}
@container peking (max-height:530px){
 header{padding:3px max(9px,env(safe-area-inset-right)) 3px max(9px,env(safe-area-inset-left))}
 header h1{font-size:19px}header small,.stamp{display:none}
 button.minor{height:40px;font-size:14px}
 footer{min-height:0;padding:7px max(8px,env(safe-area-inset-right)) max(7px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));gap:7px;
  flex-direction:row;align-items:center}
 .copy{padding-inline:4px}h3{font-size:17px;margin-bottom:1px}#story{font-size:14px;line-height:1.44}
 .controls{gap:0;padding:0}.select{gap:4px}.select button{height:44px}
 .select button:not(.strong){width:40px;min-width:40px}#act{font-size:17px;min-width:107px;padding:0 6px}
 #keys{display:none}#pace{bottom:5px;padding:6px 10px;gap:7px}#pace i{width:7px;height:7px}
 aside{padding:8px 16px}article{padding:14px 23px;font-size:15px;line-height:1.5}
 article h2{font-size:21px;margin:0}article p{margin:6px 0}article .row{margin-top:10px}
}
@container peking (max-width:455px) and (max-height:530px){
 footer{flex-direction:column;align-items:stretch}#story{font-size:13px}header{gap:4px}
 header h1{font-size:17px}.select button:not(.strong){height:40px}#act{height:40px}
}
`;


function spot(key,title,x,y,w,h){
    return {key,title,x,y,w,h};
}
const steps=[6,3,7];
function teaStep(s){
    const st=s.step;
    const teaSpot=spot('cup','青花茶碗',356,389,220,149);
    const note=spot('note',st?'收笺赴约':'展开字条',531,st===0?311:305,st===0?201:445,205);
    const money=spot('silver','一钱碎银',688,449,112,93);
    const atTable=[
        ['谁能读懂字条？','韦小宝认不得字，把它递给了沐剑屏。拉开纸边，听听她怎么念。',[note]],
        ['一张字条，两样心思','沐剑屏认得这部书。韦小宝却明白，天地会要见他了。收起字条，出神武门，往茶馆去。',[note]],
        ['眼色递过来了','茶博士刚把茶沏上，高彦超就向他使了个眼色，先出门去了。韦小宝点点头，还得喝上几口。',[teaSpot,money]],
        ['桌边还有一件事','茶喝过了，把一钱银子放在茶碗旁，便可慢慢走出茶馆。',[money,teaSpot]]
    ];
    if(st<4){
        const [heading,narrative,spots]=atTable[st];
        return {heading,narrative,spots,aim:st===0?530:st===1?520:492};
    }
    const front=spot('front','右边的轿子',640,337,214,221);
    const rear=spot('rear','左边的轿子',361,344,203,193);
    if(st===4)return {heading:'街角有两顶轿子',narrative:'高彦超在街角等着。由韦小宝先上轿，高彦超还有一件事要留心。',spots:[front,rear],aim:500};
    const seat=s.first==='front'?rear:front;
    return {heading:'隔了一段才动身',narrative:'高彦超先步行跟着，待看清四下没人尾随，才轮到他上轿。',spots:[seat],aim:seat.x};
}
function paintTea(c,s,t,u){
    const st=s.step;
    if(st>=4){
        const f=(x,y,id,cloth,k)=>{
            const moving=st===5&&s.first===id;
            if(!moving||t<1){
                const dx=moving?ease(t)*1280:0;
                chair(c,x+dx,y-(moving?Math.abs(Math.sin(t*pi*9))*5+(id==='rear'?38*Math.sin(t*pi):0):0),cloth,!moving,k);
            }
        };
        f(361,415,'rear','#445355',.86);f(640,449,'front','#315052',1.03);
        return;
    }
    if(st<2){
        const open=st===1?ease(t):s.pull||0;
        at(c,531,283,()=>letter(c,0,0,open),1.24);
        if(st===0)tip(c,531,201,'展笺',u);
        return;
    }
    const lifting=st===3?Math.max(0,Math.sin(t*pi)):0;
    tea(c,356,405-52*lifting,st===3?t:0);
    const x=s.coin?.x??688,y=s.coin?.y??449;
    if(st===3){
        oval(c,516,448,51,21,'#f8d36d24','#f9d789',2);
        oval(c,516,446,45,16,null,'#8b562b',1);
        line(c,'M654 451Q610 465 576 449l11 -4M576 449l7 11','#f2d391',2.6);
    }
    silver(c,x,y);
    if(st===2){
        for(let j=0;j<3;j++){
            const z=339+23*j;
            line(c,'M'+z+' 315 q-15 -18 2 -34t0 -35','#fff2d294',3);
        }
        tip(c,355,259,'茶',u);
    }else if(!s.coin)tip(c,688,410,'一钱',u);
}
function marketStep(s){
    const a=spot('sweets','草把',457,155,450,252),b=spot('chain','铁链',1087,342,586,216);
    const x=spot('elder','白发老者',1804,351,269,296);
    if(s.step===0)return {heading:'差役带走的是什么人？',narrative:'从人群里找两样看得见的东西，一样在差役手上，一样连着五名小贩。',spots:[a,b],aim:897};
    if(s.step===1)return s.found==='sweets'?
        {heading:'麦秆草把，满插红果',narrative:'差役手上举的竟是糖葫芦草把。再往人群里看，谁被一道带走了？',spots:[b],aim:1105}:
        {heading:'铁链上锁着五个人',narrative:'五名小贩都穿着破衣。再看差役举的东西，能认出他们原本卖什么吗？',spots:[a],aim:464};
    return {heading:'人丛里传来一声咳嗽',narrative:'老人还在叹息，卖糖葫芦怎么也犯了天条。谁满头白发，弓着腰挨过来，悄悄使了个眼色？',spots:[x],aim:1451};
}
function paintMarket(c,s,t,u){
    const progress=s.firstVisit||s.step>0;
    if(s.found==='sweets'||s.step===2)tip(c,463,142,'冰糖葫芦',u);
    if(s.found==='chain'||s.step===2)tip(c,1074,358,'五名小贩',u);
    if(s.step===2){
        const x=1804+120*(1-ease(t));
        passer(c,x,487,248,'#8f7751','elder');
        if(t>.6)tip(c,x-36,232,'咳……',u);
    }
    if(!progress){
        const y=464,x=s.camera;
        line(c,'M'+(x-73)+' '+y+'l-39 0 11 -6m-11 6 11 6 M'+(x+73)+' '+y+'l39 0-11-6m11 6-11 6','#ffe2a7',2.5);
        box(c,x-73,y-18,146,36,5,'#26332cd8','#bf9861',1.3);
        words(c,'左右移卷',x,y,23,cream);
    }
}
function swordStep(s){
    const left=spot('front','剑前',351,302,132,128),back=spot('back','剑后',674,322,129,126);
    const side=spot('side','身侧',571,453,134,118);
    const gate=spot('gate','胡同口',500,86,280,142);
    switch(s.step){
        case 0:return {heading:'一掌拍肩，剑走斜锋',narrative:'余鱼同吹起金笛。无尘不挡陈家洛的手掌，斜剑直取腰间。陈家洛绕向哪边，才好攻他后心？',spots:[left,back],aim:502};
        case 1:return {heading:'无尘没有回头',narrative:'这一剑叫“望乡回顾”。剑尖往身后递来，陈家洛该从哪边闪开？',spots:[side,back],aim:546};
        case 2:case 3:case 4:{
            const n=s.step-2;
            return {heading:['掌到腕边，剑却走了','一步，脚下不停','两步，接着看剑'][n],
                narrative:'陈家洛翻掌拿腕。无尘脚下一点，向前窜出三步。顺着地上的足迹，点出他的下一步。',
                spots:[0,1,2].slice(n).map(j=>spot('step'+j,'脚印 '+['一','二','三'][j],482-j*92,309,85,110)),aim:468};
        }
        case 5:return {heading:'笛声里夹着另一种声音',narrative:'剑光掌影正紧，外面的歌声越来越近。心砚听出是悼歌，快步出去打听。目光跟着他往哪儿去？',spots:[gate],aim:500};
        default:return {heading:'一场切磋，停了又起',narrative:'心砚报了香香公主的死讯，陈家洛却还要再试。无尘心有顾虑，收剑迟了一瞬。这回三指搭在哪里？',
            spots:[spot('blade','剑尖',361,309,116,143),spot('wrist','手腕',568,305,144,133)],aim:486};
    }
}
function paintSword(c,s,t,u){
    const j=s.step;
    const active=swordStep(s).spots;
    let ax=407,ay=217,bx=548,by=302,a=-2.62,reach=145;
    if(j===1){
        ax=427+241*ease(t);ay=221+92*ease(t)-82*Math.sin(t*pi);
        a=-2.62+2.71*ease(t);reach=129;
    }else if(j>=2&&j<=4){
        ax=612-(j===2?0:76*(j-2));ay=420;
        bx=574-92*(j-2);a=.36;reach=128;
        if(j>2)bx+=92*(1-ease(t));
    }else if(j===5){bx=302;by=325;a=.03;reach=150;ax=489;ay=365}
    else if(j===6){bx=581;by=305;a=pi;reach=216;ax=496;ay=410}
    if(j===0||j===1){
        const path='M409 216Q562 142 667 301';
        c.setLineDash([5,10]);line(c,path,'#efdc975c',2.8);c.setLineDash([]);
    }
    if(j>=2&&j<=4){
        for(let i=0;i<3;i++)at(c,482-i*92,309,()=>{
            const tone=(i<j-2)?'#ead79955':'#f2d592';
            oval(c,-6,4,13,7,tone);oval(c,10,3,4,5,tone);
            oval(c,-5,-16,13,7,tone);oval(c,11,-16,4,5,tone);
        });
    }
    blade(c,bx,by,a,reach);
    seal(c,bx-32*Math.cos(a),by-32*Math.sin(a),'剑','#be482d');
    if(j===6)oval(c,567,306,13,12,'#b67b53',ink,2);
    seal(c,ax,ay,'掌','#278475');
    for(const p of active){
        aim(c,p.x,p.y,34);
        if(j<2||j===6)tip(c,p.x-(j===0&&p.key==='front'&&u<.9?23:0),p.y-37,p.title,u);
    }
    if(j===5){
        for(let k=0;k<3;k++)line(c,'M'+(429-11*k)+' '+(99+k*11)+'q'+(71+11*k)+' 32 '+(142+22*k)+' 0','#fbde8699',2.5);
    }
}


const layout=`
<main tabindex="-1" role="region">
  <header>
    <button id="back" class="minor">返回</button>
    <div class="cluster"><span class="stamp">京</span><h1></h1><small></small></div>
    <button id="help" class="minor">玩法</button>
  </header>
  <div class="art">
    <canvas aria-hidden="true"></canvas><div id="pace"></div>
    <p id="tip" role="status" hidden></p>
  </div>
  <footer>
    <div class="copy" aria-live="polite"><h3></h3><p id="story"></p></div>
    <div class="controls">
      <div class="select">
        <button id="prev" aria-label="上一处">‹</button>
        <button id="act" class="strong"></button>
        <button id="next" aria-label="下一处">›</button>
      </div>
      <div id="keys"></div>
    </div>
  </footer>
  <aside role="dialog" aria-modal="true" aria-labelledby="headline" hidden>
    <article>
      <label></label><h2 id="headline"></h2><section></section>
      <div class="row"><button id="close" class="strong"></button></div>
    </article>
  </aside>
</main>`;
function visit(mode,root,ctx){
    if(ctx.signal?.aborted)return Promise.resolve({status:'back'});
    return new Promise(resolve=>{
        const def=activities[mode],street=mode===1,describe=[teaStep,marketStep,swordStep][mode];
        const draw=[paintTea,paintMarket,paintSword][mode];
        // The reader reuses its arena for town and encounters. Leave it shadow-free.
        const host=document.createElement('div');host.className='capital-visit';
        root.replaceChildren(host);
        const dom=host.attachShadow({mode:'open'});
        dom.innerHTML='<style>'+css+'</style>'+layout;
        const $=q=>dom.querySelector(q),main=$('main'),art=$('.art'),canvas=$('canvas');
        const c=canvas.getContext('2d',{alpha:false}),plate=document.createElement('canvas');
        const help=$('aside'),act=$('#act'),keys=$('#keys'),msg=$('#tip');
        const book=new AbortController(),signal=book.signal;
        const on=(el,name,fn,capture=false)=>el.addEventListener(name,fn,{capture,signal});
        const media=matchMedia('(prefers-reduced-motion:reduce)');
        const pace=ctx.speed===2?2:1;
        const s={step:0,first:'',found:'',coin:null,pull:0,firstVisit:false,camera:500};
        const startX=street?0:-399,span=street?2200:1798;
        let viewportW=0,viewportH=0,u=1,plateKey='',panel='',frame=0,timer=0;
        let scene,index=0,drag=null,hi=false,started=0,fromX=500,goalX=500,ms=0;
        const focus=el=>el.focus({preventScroll:true});
        const sound=ok=>{try{ctx.cue?.(2,ok?0:1)}catch{ /* UI audio is optional. */ }};
        if(street)art.setAttribute('data-pan','');
        main.setAttribute('aria-label',def.title+' · '+def.label);
        $('h1').textContent=def.label;
        $('small').textContent=def.title+(ctx.completed?' · 重游':'');
        $('#pace').innerHTML='<i></i>'.repeat(steps[mode]);
        const fit=x=>clamp(x,startX+.5*viewportW/u,startX+span-.5*viewportW/u);
        function finish(status){
            if(signal.aborted)return;
            book.abort();observer.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);
            ctx.signal?.removeEventListener('abort',stop);
            plate.width=canvas.width=1;host.remove();dom.replaceChildren();resolve({status});
        }
        const stop=()=>finish('back');
        function note(str=''){
            clearTimeout(timer);msg.hidden=!str;msg.textContent=str;
            if(str)timer=setTimeout(()=>{msg.hidden=true},2600);
        }
        function prepare(){
            // Rasterise the ink wash and small repeat details once. The movable
            // layer stays at display resolution and goes entirely idle at rest.
            const scale=Math.min(1.72,Math.max(.67,u*canvas.width/viewportW));
            const variant=mode===0&&s.step<2?'note':mode===0&&s.step>=4?'chairs':mode;
            const key=variant+'/'+scale.toFixed(3);
            if(plateKey===key)return;
            plateKey=key;
            plate.width=Math.ceil(span*scale);plate.height=Math.ceil(940*scale);
            const g=plate.getContext('2d',{alpha:false});
            g.setTransform(plate.width/span,0,0,plate.height/940,-startX*plate.width/span,190*plate.height/940);
            g.lineCap=g.lineJoin='round';
            rect(g,startX,-190,span,940,'#3c332c');
            if(variant==='note')writingRoom(g);
            else if(variant==='chairs'){
                frontage(g,1700);branch(g,181,67,1.62,-1,true);branch(g,1073,31,1.58,1,true);
            }else [teaRoom,market,court][mode](g);
            grain(g,startX,-190,span,940);
        }
        function render(now){
            frame=0;
            if(signal.aborted||!viewportW||!viewportH)return;
            prepare();
            const t=ms?clamp((now-started)/ms,0,1):1;
            s.camera=fit(mix(fromX,goalX,ease(t)));
            const k=canvas.width/viewportW*u,l=canvas.height/viewportH*u;
            c.setTransform(k,0,0,l,canvas.width/2-k*s.camera,canvas.height/2-l*267);
            c.lineCap=c.lineJoin='round';
            c.drawImage(plate,startX,-190,span,940);
            draw(c,s,t,u);
            if(hi){
                const p=scene.spots[index];
                if(mode!==2)aim(c,p.x,p.y,clamp(31/u,28,51));
                rings(c,p.x,p.y,mode===2?43:clamp(39/u,36,59),'#ffe2a7',2/u);
            }
            if(t<1)queue();
        }
        function queue(){
            if(!frame&&!signal.aborted)frame=requestAnimationFrame(render);
        }
        function resize(){
            const w=art.clientWidth,h=art.clientHeight;
            if(!w||!h||signal.aborted)return;
            const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(4400000/w/h));
            const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
            if(canvas.width===pw&&canvas.height===ph&&viewportW===w&&viewportH===h)return;
            viewportW=w;viewportH=h;
            u=Math.max(w/1770,h/878,Math.min(w/541,h/587));
            canvas.width=pw;canvas.height=ph;
            queue();
        }
        const observer=new ResizeObserver(resize);
        function pan(x){
            fromX=goalX=s.camera=fit(x);ms=0;queue();
        }
        function caption(){
            const p=scene.spots[index],many=scene.spots.length>1;
            act.textContent=p.title;act.dataset.key=p.key;
            $('#prev').hidden=$('#next').hidden=!many&&!street;
            keys.textContent=many?'← → 选取　空格 察看':street?'左右移卷　空格 察看':'点图中物件或按空格';
        }
        function advance(){
            if(s.step+1===steps[mode]){dialog('won');return}
            s.step++;openStep();
        }
        function openStep(){
            scene=describe(s);hi=false;index=0;note();
            main.dataset.step=String(s.step);
            $('h3').textContent=scene.heading;$('#story').textContent=scene.narrative;
            caption();
            [...$('#pace').children].forEach((i,j)=>i.className=j<s.step?'past':j===s.step?'now':'');
            $('#pace').setAttribute('aria-label','第'+(s.step+1)+'步，共'+steps[mode]+'步');
            resize();
            fromX=s.step?s.camera:scene.aim;goalX=street&&s.step===2&&viewportW/u<940?1714:scene.aim;
            started=performance.now();
            ms=!s.step||media.matches?0:(mode===0&&s.step===5)?850/pace:520/pace;
            if(!ms)s.camera=fit(goalX);
            queue();focus(main);
        }
        function dialog(type){
            drop();note();panel=type;
            const won=type==='won';
            if(won)sound(true);
            const [heading,...paras]=won?endings[mode]:[
                '怎样游览'+def.title, ...guides[mode],
                '点画里的一处，或用下方按钮。键盘可按方向键选取，空格或回车确认，Esc 返回。'
            ];
            $('label').textContent=won?def.source:def.title+' · '+def.label;
            $('#headline').textContent=heading;
            $('section').replaceChildren(...paras.map(x=>{
                const p=document.createElement('p');p.textContent=x;return p;
            }));
            $('#close').textContent=won?'完成':'继续';
            help.hidden=false;focus($('#close'));$('article').scrollTop=0;
        }
        function closeDialog(){
            if(panel==='won'){finish('won');return}
            panel='';help.hidden=true;focus(main);
        }

        function choose(dir){
            if(panel)return;
            drop();note();
            const n=scene.spots.length;
            index=(index+dir+n)%n;
            hi=true;caption();
            const p=scene.spots[index];
            if(street){
                s.firstVisit=true;
                if(n>1)pan(p.x);
                else {
                    const distance=dir*viewportW*.42/u;
                    const aim=s.camera+distance;
                    pan((s.camera-p.x)*(aim-p.x)<0?p.x:aim);
                }
            }
            sound(false);queue();focus(main);
        }
        function inspect(p,pointed=false){
            if(panel||signal.aborted)return;
            if(!p){
                note(street?'沿画卷找找草把、商贩和行人的动静。':
                     mode===0?(s.step<2?'请点字条，或按空格。':'试试图里的物件，或用下方按钮。'):'点金圈试演。');
                return;
            }
            if(street&&!pointed&&Math.abs(p.x-s.camera)>viewportW*.44/u){
                s.firstVisit=true;pan(p.x);hi=true;
                note('移到跟前了，再细看一眼。');return;
            }
            const key=p.key,j=s.step;
            if(mode===0){
                if(j===2&&key!=='cup'){note('眼色收到了，先不忙结账。');return}
                if(j===3&&key!=='silver'){note('茶已经喝过了，该留茶资了。');return}
                if(j===4)s.first=key;
            }
            if(street&&j===0)s.found=key;
            if(mode===2){
                const correct=['back','side','step0','step1','step2','gate','wrist'][j];
                if(key!==correct){
                    note(j===0?'剑锋迎面，绕过去才能攻他后心。':j===1?'剑尖已经递到了背后，试试侧身。':
                        j===6?'剑刃不可碰。陈家洛方才想拿的是哪里？':'从朱印最近的一步走起。');
                    return;
                }
            }
            if(j+1<steps[mode])sound(false);
            advance();
        }
        function hit(pos){
            // In the crowd, hit the objects rather than demanding a tap on
            // a tiny iron link. Adjacent sword positions keep separate areas.
            return scene.spots.find(p=>Math.abs(pos.x-p.x)<=p.w*.5&&Math.abs(pos.y-p.y)<=p.h*.5);
        }
        function position(e){
            const b=canvas.getBoundingClientRect();
            return {x:(e.clientX-b.x-b.width*.5)/b.width*viewportW/u+s.camera,
                    y:(e.clientY-b.y-b.height*.5)/b.height*viewportH/u+267};
        }
        function drop(){
            if(!drag)return;
            const id=drag.id;drag=null;s.coin=null;s.pull=0;
            if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
            queue();
        }
        on(canvas,'pointerdown',e=>{
            if(panel||drag||!e.isPrimary||e.button!==0)return;
            e.preventDefault();focus(main);note();hi=false;
            const p=hit(position(e));
            drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:s.camera,p,far:false};
            canvas.setPointerCapture(e.pointerId);queue();
        });
        on(canvas,'pointermove',e=>{
            if(!drag||drag.id!==e.pointerId)return;
            const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
            if(!drag.far&&Math.hypot(dx,dy)<6)return;
            drag.far=true;
            const d=dx/canvas.getBoundingClientRect().width*viewportW/u;
            if(street){s.firstVisit=true;pan(drag.start-d)}
            else if(mode===0){
                if(s.step===0&&drag.p?.key==='note')s.pull=clamp(-d/160,0,1);
                if(s.step===3&&drag.p?.key==='silver')s.coin=position(e);
                queue();
            }
        });
        on(canvas,'pointerup',e=>{
            if(!drag||drag.id!==e.pointerId)return;
            const {p,far}=drag,z=position(e),pull=s.pull,coin=s.coin;
            drop();
            if(!far){inspect(p||hit(z),true);return}
            if(street)return;
            if(coin){
                if(Math.hypot(z.x-516,z.y-448)<79)inspect(p,true);
                else note('把碎银放到杯旁的圆印上。');
            }else if(p?.key==='note'&&s.step===0){
                if(pull<.25){note('按住纸边往左拉，或轻点一下。');return}
                inspect(p,true);
                started-=ms*pull;
            }else if(p&&hit(z)===p)inspect(p,true);
        });
        for(const type of ['pointercancel','lostpointercapture'])on(canvas,type,e=>{
            if(e.pointerId===drag?.id)drop();
        });
        if(street)on(canvas,'wheel',e=>{
            if(panel||e.ctrlKey)return;
            e.preventDefault();hi=false;s.firstVisit=true;
            const z=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
            pan(s.camera+z*(e.deltaMode?21:1)/u);
        });
        on($('#prev'),'click',()=>choose(-1));
        on($('#next'),'click',()=>choose(1));
        on(act,'click',()=>inspect(scene.spots[index]));
        on($('#help'),'click',()=>dialog('help'));
        on($('#close'),'click',closeDialog);
        on($('#back'),'click',stop);
        on(window,'keydown',e=>{
            e.stopPropagation();
            if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
            const key=e.key;
            if(!['Tab','Escape','Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','?','F1'].includes(key))return;
            e.preventDefault();
            if(key==='Tab'){
                const list=panel?[$('#close')]:[...dom.querySelectorAll('header button,footer button')].filter(b=>!b.hidden);
                const i=list.indexOf(dom.activeElement);
                focus(list[(i<0&&e.shiftKey?list.length-1:i+(e.shiftKey?-1:1)+list.length)%list.length]);return;
            }
            if(e.repeat)return;
            if(key==='Escape'){
                if(panel==='help')closeDialog();else stop();
                return;
            }
            if(panel){if(key==='Enter'||key===' ')closeDialog();return}
            if(key==='?'||key==='F1'){dialog('help');return}
            if(key===' '||key==='Enter'){
                if(dom.activeElement?.tagName==='BUTTON')dom.activeElement.click();
                else inspect(scene.spots[index]);
                return;
            }
            choose(key==='ArrowLeft'||key==='ArrowUp'?-1:1);
        },true);
        for(const event of ['keyup','keypress'])on(window,event,e=>e.stopPropagation(),true);
        ctx.signal?.addEventListener('abort',stop,{once:true});
        observer.observe(art);
        on(window,'resize',resize);
        openStep();
    });
}
