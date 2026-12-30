// Xiao's Jinyang house. The entrance on the original step remains traversable
// after the flight through the east gate (鸳鸯刀, 寿宴到中条山).
export function xiaoHouse(t){
    const {q,ground,stoneBase,masonry,bar,box,woodBox,hip,gable,gray,body,red,
        post,door,plaque,steps,lantern,lattice,cap,polish,grille,roundel}=t;
    const ruin=q.stop?.status==='done';
    const brick=['#999286','#887966','#696154'];
    const tiles=['#1d2225','#35373b','#414848','#747872','#a49274'];
    ground(-93,-96,173,192);
    stoneBase(-88,-85,88,170,15);
    if(ruin)scorchedHall(t);
    else{
        // Deep-set windows, upper gallery and flanking brick wind walls.
        body(-86,-81,16,81,162,156,red);
        for(const v of [-78,-29,29,78])post(1,v,14,160,4,true);
        for(const y of [-74,-23,33]){
            lattice(-3,y,41,42,56);
            lattice(-3,y,113,42,43);
        }
        masonry(-85,80,15,83,5,157,brick,11);
        roundel(-43,86,127,16,true,true);
        for(const z of [40,97,165])bar([-85,86,z],[-2,86,z],'#554a3c',4);
        for(const y of [-79,-29,29,79])lantern(8,y,165,.81);
        woodBox(-3,-86,163,12,172,9);polish.beams(9,-82,164,164);
        gable(-44,0,175,56,90,58,'beam',tiles);
    }
    masonry(-3,81,6,73,10,76,brick,10);
    cap(-4,85,81,76,true,1.29,gray);
    grille(16,92,36,32,27,true);
    // Stone screen walls with brick pillars flanking a recessed gate.
    for(const side of [-1,1]){
        const y=side<0?-91:46;
        masonry(50,y,6,19,45,85,brick,10);
        cap(60,y,91,45,false,1.41,gray);
        grille(70,y+10,41,24,26);
        masonry(53,side*83-6,6,21,13,93,t.slate,10);
        box(51,side*83-8,98,25,17,6,...t.stone);
    }
    stoneBase(30,-51,42,102,14);
    steps(72,14,63,4);
    body(29,-49,14,20,98,117,red);
    door(50,0,15,69,95,'open');
    for(const s of [-1,1]){
        post(65,s*41,14,118,5,true);
        box(69,s*41-8,0,16,16,22,...t.stone);
        box(68,s*41-9,22,18,18,5,...t.slate);
        box(72,s*41-6,27,11,12,13,...t.stone);
    }
    woodBox(48,-57,121,24,114,13);
    polish.beams(73,-55,122,110);
    hip(48,0,139,45,71,40,47,.83,gray);
    plaque(78,0,114,'萧府',54,23);
    if(!ruin){
        birthdaySilk(t);
        for(const s of [-1,1])lantern(83,s*53,127,1.13);
    }else{
        // No torches or intact silk after the household has fled.
        for(const y of [-53,53])bar([83,y,127],[83,y,113],'#382a26',2.4);
    }
}

function birthdaySilk({face,line,poly,oval}){
    const pt=face(78,0,0);
    for(const side of [-1,1]){
        let curve=[];
        for(let i=0;i<=12;i++)curve.push(pt(side*(i*3.5),101-13*Math.sin(i*Math.PI/12)+i*1.5));
        for(const [width,color,dy] of [[11,'#551e1e',1],[9,'#9c1c1d',0],[4,'#da3524',-1],[1.4,'#f58545',-3]])
            for(let j=1;j<curve.length;j++){
                const [x,y]=curve[j-1],[u,v]=curve[j];
                line([x,y+dy],[u,v+dy],color,width);
            }
        poly([pt(side,101),pt(12*side,79),pt(8*side,69),pt(2*side,81)],'#b52d23','#632425',1.2);
    }
    for(const y of [-6,5,0])oval(...pt(y,98),5,5,'#cf2b21','#661a1b',1.2);
    oval(...pt(-1,100),3.7,3.7,'#ed6d31','#9c281b',1);
}

function scorchedHall(t){
    const {bar,box,poly,line,P,r,masonry,face}=t;
    const ash=['#635548','#433536','#30282a'];
    const coal=['#75695a','#5b5049','#474243'];
    function char(a,b,w=7){
        const [x,y]=P(...a),[u,v]=P(...b),len=Math.hypot(x-u,y-v)||1;
        const dx=(u-x)/len,dy=(v-y)/len,h=w/2;
        const point=(n,d)=>[x+dx*n-dy*d,y+dy*n+dx*d];
        poly([point(0,-h),point(len-3,-h),point(len+5,-h*.5),point(len-4,-h*.25),
            point(len,0),point(len-6,h*.3),point(len+1,h),point(0,h)],'#362927','#211b20',1.9);
        for(let i=0;i<15;i++){
            const t=r()*(len-8),d=(r()-.5)*w*.72;
            line(point(t,d),point(Math.min(len-5,t+4+r()*len*.33),d+(r()-.5)),i%4?'#16161b99':'#ffe3b649',.5+r());
        }
        line(point(0,-h+1),point(len-6,-h+1),'#886e60',1.22);
        line(point(len-16,-1),point(len+2,-h*.5),'#af8b62',.82);
    }
    masonry(-86,-80,16,9,160,87,coal,12);
    box(-77,-81,15,74,158,27,...ash);
    for(const y of [-77,-31,19,78]){
        const high=y===19?121:192-y*.4;
        char([-61,y,31],[-56,y,high],10);
        char([-81,y,147],[-58,y,high-17]);
        char([-58,y,high-17],[-9,y,y===-77?124:y===78?85:52],9);
    }
    char([-57,-77,218],[-56,-30,191],8);
    char([-65,-25,174],[-68,10,131],5);
    char([-31,-31,118],[-10,-21,69],4);
    char([-56,-27,191],[-45,12,150]);
    for(let i=0;i<48;i++){
        const x=-78+57*r(),y=-72+143*r();
        poly([P(x,y,43),P(x+11,y,47),P(x+7,y+9,53),P(x,y+7,44)],r()>.48?'#47454a':'#79695d','#1f1d23',1.46);
    }
    masonry(-81,77,17,81,8,92,coal,11);
    for(const [x,w,h]of[[-80,19,55],[-61,17,33],[-44,20,21],[-6,6,10]])
        masonry(x,77,109,w,8,h,coal,11);
    const pt=face(-80,86,109,true);
    for(let i=0;i<24;i++){
        const u=r()*72;
        line(pt(u,0),pt(u+1,-(8+r()*27)),'#241c2142',r()*7+3);
    }
    for(const [y,h]of[[-80,148],[-42,120],[14,81],[52,67],[80,74]]){
        box(-7,y-4,17,8,8,h,...ash);
        bar([-3,y,22],[-1,y,h+13],'#765e51',1.8);
    }
    char([-5,-79,151],[-6,-42,137]);
    char([-5,-40,134],[-17,14,79],8);
    char([-43,75,136],[-7,43,53],8);
    char([-5,7,51],[-3,77,72],6);
}

