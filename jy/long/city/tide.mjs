// 海宁夜潮 · the journal observes a fixed sequence. Scrubbing never writes to the game clock.
const book='书剑恩仇录（中）.md'
const marker={
    key:'hz-tide',at:'hang',district:'江岸',landmark:'dock',inside:false,
    title:'海宁南门海塘',label:'月夜观潮',
    detail:'从临安江岸出游，循候潮门外的路东行八十余里，去海宁看一回夜潮。',
    clue:'海宁潮势',source:'第八回 千军岳峙围千顷 万马潮汹动万乘',
    refs:[[book,79,85,['候潮门','八十多里','海宁城','安戍门','南门','海塘']],
          [book,173,179,['郁雷','陈家洛','乾隆','春熙门','月光']],
          [book,191,195,['潮声','白线','石级','折扇','白振']],
          [book,197,203,['长袍','柳树','褚圆','潮水']],
          [book,205,211,['击掌','海塘','官帑','翻翻滚滚']]]
}
const scenes=[
    {name:'一线来',caption:'远处有了白线，浪头还没逼近。',lo:.128,hi:.344,
     early:'海上还静，等远处连成一道白。',late:'潮头已近，把潮卷往左退一些。',
     note:'出春熙门时，耳边已有闷雷般的潮声，海面却还平静。月下出现一道白线，两人的话音渐渐听不清了。'},
    {name:'浪拍阶',caption:'浪花扑上石级，塘顶还没进水。',lo:.52,hi:.62,
     early:'浪还在塘外，等水花溅上石级。',late:'水已越塘，退回到第一阵浪花扑上石级时。',
     note:'乾隆失手，折扇落在石级上。白振拾扇往上攀，潮头已到。陈家洛撕开长袍，结成长索，把他拉上塘。'},
    {name:'潮过柳',caption:'水已漫上塘顶，淹住柳树根。',lo:.682,hi:.826,
     early:'塘上还有干处，等柳根没入水中。',late:'水已退下，往回找柳根被水没过的那一刻。',
     note:'白振才上塘，水就漫了上来。他把扇子掷给褚圆，腾出双手抱住柳树。转眼间浪头就没过了他。'},
    {name:'水还塘',caption:'塘上水尽，塘外还在翻涌。',lo:.921,hi:1,
     early:'再等片刻，直到塘上的水退尽。',
     note:'塘上很快又露出石面，白振这才松手后退。乾隆从褚圆手里接回了扇子，塘外的水却还在翻滚。'}
]
const signs=['扇落石级','接袍救人','攀柳避浪']
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
function ease(a,b,t){
    const n=clamp((t-a)/(b-a))
    return n*n*(3-2*n)
}
const {sin,cos,PI}=Math
function rand(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
function surface(w,h){
    const s=document.createElement('canvas')
    s.width=w;s.height=h
    return s
}
function path(g,pts,fill,stroke,width=1){
    g.beginPath()
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function band(g,x,y,u,v,colors){
    const grad=g.createLinearGradient(x,y,u,v)
    colors.forEach((s,i)=>grad.addColorStop(i/(colors.length-1),s))
    return grad
}
function orb(g,x,y,r,fill){
    g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=fill;g.fill()
}
function fan(g,x,y,size,angle){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size)
    g.strokeStyle='#d3a264';g.lineWidth=.04
    g.beginPath();g.moveTo(0,0);g.arc(0,0,1,-2.72,-.42);g.closePath()
    g.fillStyle=band(g,0,-1,0,0,['#fff4cb','#f0c584','#b7603b']);g.fill();g.stroke()
    for(let i=0;i<=9;i++){
        const a=-2.72+i*2.3/9
        path(g,[0,.06,cos(a),sin(a)],null,i%2?'#97562d':'#d6ab63',.035)
    }
    path(g,[0,0,-.015,.25,.05,.4],null,'#c24e32',.075)
    orb(g,0,0,.087,'#712e22')
    g.restore()
}
// Three separately painted icon studies for the order puzzle. No character portraits.
function icon(canvas,n){
    const g=canvas.getContext('2d')
    g.scale(canvas.width/100,canvas.height/76)
    g.lineCap='round'
    if(!n)fan(g,54,56,46,.23)
    if(n===1){
        for(const [x,y,a] of [[51,36,-.6],[49,36,2.54]]){
            g.save();g.translate(x,y);g.rotate(a)
            path(g,[0,-4,14,-9,26,-6,48,-12,42,0,49,6,24,9,9,3,0,6],
                band(g,0,-9,0,9,['#f8cf8f','#b6533c','#913936']),'#ffdd9f',1)
            path(g,[1,0,15,-3,25,1,43,-5],null,'#efab67',1.6)
            g.restore()
        }
        path(g,[39,32,49,25,60,41,48,46],'#b65d42','#fbd495',2)
        path(g,[39,39,57,26,62,34,42,46],'#d37950','#ffdf97',2)
    }
    if(n===2){
        path(g,[83,3,60,21,30,15,13,33,32,20,52,25,42,45,68,23,87,6],'#e6c285')
        for(let i=0;i<6;i++){
            const x=20+i*10,y=19+Math.abs(i-2)*2
            for(let j=0;j<4;j++){
                const a=x+sin(j*1.8+i)*5,b=y+j*9
                path(g,[x,y,a,b,a+3,b+11],null,'#afc79c',1)
                path(g,[a,b,a-6,b+7,a-8,b+16,a,b+5],i%2?'#8eac89':'#d0db9c')
            }
        }
    }
}
function paintSky(g,w,h,m){
    const r=rand(525),x=.335*w,y=h*.192,rad=Math.min(.095*h,.084*w)
    g.fillStyle=band(g,0,0,0,h*.34,['#0b1d32','#1b3954','#406077','#c19176'])
    g.fillRect(0,0,w,h*.35)
    const halo=g.createRadialGradient(x,y,rad*.6,x,y,rad*3.7)
    halo.addColorStop(0,'#fff5cb72');halo.addColorStop(.29,'#b7dcd82a');halo.addColorStop(1,'#75b4cc00')
    orb(g,x,y,rad*3.7,halo)
    for(let i=0;i<112;i++){
        const xx=r()*w,yy=h*r()*.235
        orb(g,xx,yy,.2+r()*.8*m,'#f9e7c86e')
    }
    orb(g,x,y,rad,band(g,x,y-rad,x,y+rad,['#fff8d9','#ffdda3']))
    for(let i=0;i<16;i++){
        const a=r()*6.28,d=rad*r()*.78
        orb(g,x+cos(a)*d,y+sin(a)*d,r()*rad*.18,'#dd966915')
    }
    for(let i=0;i<32;i++){
        const xx=r()*w,yy=(.05+r()*.273)*h,l=(r()*.2+.04)*w,sz=r()*.016*h
        if(Math.abs(xx-x)<rad*1.4&&Math.abs(yy-y)<rad*.66)continue
        path(g,[xx-l,yy,xx-l*.27,yy-sz,xx,yy-sz*.6,xx+l*.23,yy-sz*.8,xx+l,yy-sz*.25,xx,yy+sz*.2],
           i%3?'#e8d4b624':'#162f4936')
    }
    for(let k=0;k<3;k++){
        const pts=[0,h*.331]
        for(let i=0;i<=130;i++){
            const t=i/130,q=Math.max(0,Math.abs(t-.38)-.17)
            pts.push(t*w,h*(.327-q*(.22-.062*k)*(.72+.18*sin(47*t+k)+.1*sin(93*t)+.055*r())))
        }
        pts.push(w,h*.331)
        path(g,pts,['#6c7480','#445363','#253f52'][k])
    }
    const water=band(g,0,.324*h,0,h,['#668490','#2c6479','#164a5b','#0d374a','#09253b'])
    g.fillStyle=water;g.fillRect(0,h*.324,w,h*.676)
    for(let i=0;i<72;i++){
        const depth=i/72,alpha=.46*(1-depth)**2,y=h*(.325+depth*.625)
        const l=rad*(1.2+depth*1.32)*(.64+r()*.52)
        g.globalAlpha=alpha
        g.fillStyle=band(g,x-l,y,x+l,y,['#efbf6700','#ffdfa75e','#ffeabe','#fee59c57','#ffdf9a00'])
        g.fillRect(x-l,y,l*2,(.008+r()*.005)*h)
    }
    g.globalAlpha=1
    for(let i=0;i<3700;i++){
        const t=r()**1.6,xx=w*r(),yy=h*(.325+t*.678),l=(.001+(.009+t*.039)*r())*w
        const lit=Math.abs(xx-x)<rad*(.12+r()*(.8+t))
        g.fillStyle=lit?'#ffe7af66':i%3?'#091f362b':'#a5d8d925'
        g.fillRect(xx,yy,l,Math.max(.5,m*(.44+t*1.5)))
    }
    // Grain is generated once per resize, not as temporal noise.
    const tile=surface(137,137),grain=tile.getContext('2d')
    for(let j=0;j<950;j++){
        grain.fillStyle=j%2?'#ffdab30e':'#0828420f'
        grain.fillRect(r()*137,r()*137,1,1)
    }
    g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,w,h)
    tile.width=tile.height=1
}

function willow(g,w,h,m){
    const r=rand(691)
    const point=(x,y)=>[x*w,y*h]
    const size=Math.min(w*.052,h*.051)
    function limb(ps){
        const curve=[]
        // Interpolate the radius as well as the centre line for knots, bark and tapered tips.
        for(let j=1;j<ps.length;j++){
            const a=ps[Math.max(0,j-2)],b=ps[j-1],c=ps[j],d=ps[Math.min(ps.length-1,j+1)]
            for(let k=0;k<17;k++){
                const t=k/17
                curve.push(b.map((v,i)=>v+.5*t*(c[i]-a[i]+t*(2*a[i]-5*v+4*c[i]-d[i]+t*(-a[i]+3*v-3*c[i]+d[i])))))
            }
        }
        const radii=curve.map(([x,y,z],i)=>{
            const p=curve[Math.max(0,i-1)],q=curve[Math.min(i+1,curve.length-1)]
            const X=(q[0]-p[0])*w,Y=(q[1]-p[1])*h,t=size*z/Math.hypot(X,Y)
            return [x*w,y*h,Y*t,-X*t]
        })
        const strip=(k,offset=0,seed=5)=>radii.flatMap(([x,y,u,v],i)=>{
            const d=k+offset*sin(.11*i+seed)+.021*sin(i*.5)
            return [x+u*d,y+v*d]
        })
        const a=strip(-1,.047),b=strip(1,.025)
        for(let j=b.length-2;j>=0;j-=2)a.push(b[j],b[j+1])
        path(g,a,'#13292b')
        for(let j=0;j<13;j++){
            const pts=strip(j/6-1,.066,r()*6),k=2*Math.round(r()*curve.length*.3)
            path(g,pts.slice(k,j===12?undefined:pts.length-2*Math.round(r()*curve.length*.53)),
                null,j>9?'#87917673':j%2?'#061c26a8':'#42534f89',m*(.63+.63*r()))
        }
        path(g,strip(.94,.03),null,'#d9bb8290',m*1.4)
    }
    for(let i=0;i<8;i++)limb([[.843,.624,.45],[.84+.08*(r()-.5),.685,.26],[.828+.19*(r()-.5),.695+r()*.033,0]])
    limb([[.839,.697,1.15],[.845,.603,.84],[.815,.443,.73],[.84,.35,.67],[.83,.248,.4],[.893,.082,.22],[1.036,.022,.02]])
    limb([[.831,.515,.022],[.836,.49,.53],[.771,.38,.43],[.748,.243,.3],[.676,.236,.23],[.592,.196,.18],[.568,.142,.078],[.486,.12,0]])
    limb([[.752,.373,.085],[.755,.349,.3],[.797,.262,.26],[.757,.149,.16],[.73,.1,.11],[.608,.061,0]])
    limb([[.828,.611,.11],[.836,.589,.45],[.927,.479,.26],[.939,.389,.18],[.997,.321,.092],[1.049,.19,0]])
    limb([[.89,.529,.05],[.917,.492,.19],[.895,.367,.116],[.921,.266,.06],[.904,.228,0]])
    limb([[.833,.313,.223],[.809,.252,.18],[.819,.139,.131],[.77,.072,.076],[.775,-.042,0]])
    limb([[.846,.617,.042],[.835,.666,.41],[.804,.697,.195],[.779,.699,.049],[.757,.718,.008]])
    limb([[.856,.646,.023],[.863,.687,.311],[.897,.696,.111],[.922,.711,.043],[.947,.7,.004]])
    const palette=['#183337','#173937','#284539','#3a553d','#5b744c','#84965c','#b1b879']
    for(const [x,y,p,len] of [[.963,.063,.164,.39],[.772,.034,.139,.19],[.666,.061,.123,.284],[.613,.174,.117,.254],[1.009,.324,.074,.237]]){
        for(let i=0;i<68;i++){
            const v=r()*2-1,a=x+v*p,b=y+(r()-.6)*.117+.05*v*v
            const span=len*(1-.58*v*v)*(r()*.62+.4),k=r()*6.28
            let prev=point(a,b)
            const n=8+Math.round(span*31),light=(i%4===1?1:0)+(i>55?1:0)
            for(let j=1;j<=n;j++){
                const t=j/n,xx=a+.011*sin(k+t*4.8)-t*(.042+r()*.004),yy=b+t*span,q=point(xx,yy)
                const tone=palette[clamp(Math.floor(r()*2.94)+light+(j>n*.73?1:0),0,6)]
                path(g,[...prev,...q],null,i%3?'#254038':'#5e674c',.58*m)
                const dx=(j%2?1:-1)*m*(2.3+4*r()),dy=(7+r()*16)*m
                g.beginPath();g.moveTo(...q)
                g.quadraticCurveTo(q[0]+dx*1.2,q[1]+dy*.37,q[0]+dx*.8-3*m,q[1]+dy)
                g.quadraticCurveTo(q[0]+dx*.39-2*m,q[1]+dy*.4,...q)
                g.fillStyle=tone;g.fill()
                prev=q
            }
        }
        for(let i=0;i<87;i++){
            const v=r()*2-1,a=x+v*p,b=y+(r()-.66)*.112+.06*v*v
            let xx=a*w,yy=b*h
            for(let j=0;j<5;j++){
                const l=m*(6+15*r()),dx=(r()-.5)*1.75*l
                g.beginPath();g.moveTo(xx,yy)
                g.quadraticCurveTo(xx+dx*.5-5*m,yy+6*m,xx+dx,yy+l)
                g.quadraticCurveTo(xx+dx*.57+4*m,yy+8*m,xx,yy)
                g.fillStyle=palette[Math.floor(r()*4.1)];g.fill()
                xx+=dx*.44;yy+=l*.43
            }
        }
    }
}
// Parallel courses converge at the end of the dyke. The steps are drawn in front of the wall.
function paintLand(g,w,h,m){
    const r=rand(179),P=(x,y)=>[x*w,y*h],edge=y=>.966-.766*(y-.36)
    const slab=(x,y,z,t,drop,col)=>{
        const p=P(x,y),q=P(z,t)
        path(g,[...p,...q,...P(z,t+drop),...P(x,y+drop)],col,'#142733',.7*m)
        path(g,[...p,...q],null,'#86897b',.68*m)
    }
    path(g,[...P(.967,.36),...P(.301,1.02),...P(1.03,1.02),...P(1.03,.36)],'#102638')
    for(let c=0;c<6;c++){
        let a=.362
        while(a<1.05){
            const v=.036+(a-.36)*.166,b=a+v*(.68+r()*.49)
            slab(edge(a)-c*(a-.33)*.062,a,edge(b)-c*(b-.33)*.062,b,.037+.11*(a-.36),
              ['#313f4c','#334754','#42515b','#293d4c'][Math.floor(r()*4)])
            a=b
        }
    }
    const stone=band(g,.88*w,.36*h,.82*w,h,['#99a099','#687478','#404d56','#283746'])
    path(g,[...P(.964,.356),...P(.438,1.04),...P(1.04,1.04),...P(1.04,.355)],stone)
    for(let j=0;j<8;j++){
        let d=.354
        while(d<1){
            const w0=(d-.305)*.163,b=d+(.015+(d-.33)*.128)*(.72+r()*.8),w1=(b-.305)*.163
            const a=edge(d)+j*w0,z=edge(b)+j*w1
            path(g,[...P(a,d),...P(z,b),...P(z+w1,b),...P(a+w0,d)],r()>.53?'#efe1a818':'#041c3166','#1c3541b0',m*.84)
            path(g,[...P(a,d),...P(a+w0,d)],null,'#d6c4ab9f',m*.73)
            for(let k=0;k<3;k++){
                const t=r(),e=d+(b-d)*t,xx=a+(z-a)*t+r()*w0
                path(g,[...P(xx,e),...P(xx+.01,e-.006)],null,'#132e414d',.8*m)
            }
            d=b
        }
    }
    for(let d=.35;d<1.02;){
        const b=d+.016+(d-.35)*.12
        slab(edge(d),d,edge(b),b,(b-.35)*.032,'#253947')
        path(g,[...P(edge(d),d),...P(edge(b),b)],null,'#dfd2ac',m*1.6)
        d=b
    }
    // All nine treads are viewed from below the road. The near and far corners
    // share the same rise, so the seaward faces remain visible in portrait mode.
    path(g,[...P(.814,.703),...P(.409,1),...P(.48,1.06),...P(.814,.765)],'#203542')
    for(let i=0;i<9;i++){
        const x=.698-i*.045,y=.635+i*.033
        const a=P(x,y),b=P(x+.116,y+.068),c=P(x+.071,y+.079),d=P(x-.045,y+.011)
        const drop=.022*h
        path(g,[...b,...c,c[0],b[1]+.095*h,b[0],b[1]+.062*h],i%2?'#233847':'#253949','#152f3f',.65*m)
        path(g,[...d,...c,c[0],c[1]+drop,d[0],d[1]+drop],i%2?'#30404d':'#384a57','#1c3144',.75*m)
        path(g,[...a,...b,...c,...d],i%2?'#748489':'#899599','#354853',.74*m)
        const x0=x-.045,y0=y+.011
        for(let k=0;k<11;k++){
            const f=.03+r()*.91
            path(g,[...P(x0+.116*f+.002,y0+.068*f-.004),...P(x0+.116*f+.019,y0+.068*f-.008)],
                null,'#213d4d55',.8*m)
            path(g,[...P(x0+.116*f,y0+.068*f+.009),...P(x0+.116*f+.003,y0+.068*f+.014)],null,'#0b263342',.9*m)
        }
        const f=i%2?.58:.38,xx=x0+f*.116,yy=y0+f*.068
        path(g,[...P(xx+.045,yy-.011),...P(xx,yy),...P(xx,yy+.022)],null,'#2135418c',.84*m)
        path(g,[...d,...c],null,'#eed5af',1.36*m)
    }
    for(let i=0;i<180;i++){
        const x=.67+.46*r(),y=.73+.302*r()
        if(x<edge(y)+.11)continue
        path(g,[...P(x,y),...P(x-.007,y-.003),...P(x-.016,y+.002)],i%2?'#a3956380':'#0e3b38')
    }
    const shade=band(g,.82*w,.68*h,.91*w,h,['#0b2038aa','#0e233655','#0c243500'])
    path(g,[...P(.795,.696),...P(.858,.691),...P(1.04,.81),...P(1.01,.924),...P(.94,.831),...P(.882,.848)],shade)
}
function painter(canvas){
    const g=canvas.getContext('2d',{alpha:false})
    const sky=surface(1,1),land=surface(1,1),tree=surface(1,1)
    let w=0,h=0,m=1
    function size(){
        const rect=canvas.getBoundingClientRect()
        const scale=Math.min(devicePixelRatio||1,2.5,Math.sqrt(2400000/Math.max(1,rect.width*rect.height)))
        const W=Math.max(1,Math.round(rect.width*scale)),H=Math.max(1,Math.round(rect.height*scale))
        if(W===w&&H===h)return false
        w=canvas.width=land.width=sky.width=W;h=canvas.height=land.height=sky.height=H
        m=Math.max(.7,Math.min(w/780,h/455))
        paintSky(sky.getContext('2d'),w,h,m)
        paintLand(land.getContext('2d'),w,h,m)
        tree.width=Math.ceil(.61*w);tree.height=Math.ceil(.77*h)
        const a=tree.getContext('2d')
        a.translate(tree.width-w,0)
        willow(a,w,h,m)
        return true
    }
    const r=rand(419)
    const flash=Array.from({length:234},()=>[r()-.5,r(),r()*6.283,r()*.017+.005])
    const flecks=Array.from({length:455},()=>[r(),r(),r(),r()])
    // t is journal progress, seconds is a separate bounded phase for the small wavelets.
    function draw(t,seconds){
        if(!w||!h)return
        g.drawImage(sky,0,0)
        for(const [x,y,a,l] of flash){
            const xx=.332+x*(.055+y*.31),yy=.324+y*y*.67
            const k=sin(a+seconds*(1.1+y*.89))
            g.globalAlpha=(.44+.38*k)*(1-.81*y)
            g.fillStyle='#fff0be'
            g.fillRect(w*xx,h*yy,w*l*(.64+k*.36),m*(.9+y*.64))
        }
        g.globalAlpha=1
        const tide=ease(.078,.149,t),depth=clamp((t-.084)/.422)
        const y0=.341+.58*(depth**2.45)
        const spill=(.204*ease(.48,.58,t)+.796*ease(.63,.721,t))*(1-ease(.773,.908,t))
        const churn=ease(.445,.56,t)*(.6+.4*(1-ease(.79,1,t)))
        function breaker(x){
            return y0+(.002+.024*depth*depth)*(sin(14*x+seconds*.6)+.36*sin(35*x-seconds)+.24*sin(84*x+seconds*.7)+.142*sin(219*x+seconds*2))
        }
        if(tide&&t<.56){
            g.save()
            g.globalAlpha=tide*(1-ease(.51,.56,t))
            const lift=.002+depth**3*.193
            const row=[]
            for(let i=0;i<=210;i++)row.push(i*w/210,h*breaker(i/210))
            path(g,[0,(y0-lift*1.48)*h,...row,w,(y0-lift*1.48)*h],
                band(g,0,(y0-lift*1.48)*h,0,y0*h,['#123e4c00','#0e3d4f','#477885','#d0f1ee']))
            for(let n=4;n>=0;n--){
                const pts=[]
                for(let i=0;i<=260;i++)pts.push(i*w/260,h*(breaker(i/260)-lift*(n*.23-.1*sin(i*.22+seconds*2))))
                path(g,pts,null,['#ffffed','#e5ffeecc','#9bc5bf9e','#b5e6d270','#e4ffff57'][n],m*(1.1+depth**3*6))
            }
            for(const [x,y,a,l] of flecks){
                const d=(a+seconds*.73)%1,b=breaker(x)-lift*(y*.41+4*d*(1-d)*l*.68)
                orb(g,x*w,b*h,m*(.3+l*4*depth**3),l>.36?'#dbf7ebbf':'#f8fff1')
            }
            g.restore()
        }

        if(churn){
            g.save()
            g.globalAlpha=churn
            for(const [x,y,a,l] of flecks){
                const v=y*y,b=h*(.388+v*.66),xx=w*(x-.08+.08*sin(1.6*seconds+a*5)),p=w*(.007+.053*v*l)
                const drift=(a+seconds*.5)%1
                const q=(1+cos(6.28*drift))*v*.006*h
                path(g,[xx-p,b,xx-.48*p,b-q,xx,b-q*.5,xx+p,b+.32*q],null,l>.4?'#87beb6a0':'#e2fff0cd',m*(.4+v*1.8))
            }
            g.restore()
        }
        g.drawImage(land,0,0)
        const outside=(x,y)=>[w*x,h*y]
        if(t>.374&&t<.49){
            const k=ease(.374,.462,t),x=.786-.4*k,y=.67+.269*k-.12*sin(k*PI)
            fan(g,w*x,h*y,Math.min(w*.043,h*.061),-.28+sin(k*6.28)*.56)
        }
        if(t>.51&&t<.682){
            const d=ease(.51,.567,t)*(1-ease(.598,.682,t))
            if(d>.002){
                const q=[...outside(.81,.627),...outside(.732,.663),...outside(.698,.71),...outside(.662,.745),...outside(.638,.747),...outside(.58,.825)]
                g.save();g.globalAlpha=d
                path(g,q,null,'#772937',8*m)
                path(g,q,null,'#df7e59',5*m)
                path(g,q,null,'#f6c58b',1.2*m)
                path(g,[...outside(.664,.727),...outside(.675,.745),...outside(.643,.765),...outside(.634,.743)],'#bb6045','#f8c98a',1.45*m)
                g.restore()
            }
        }
        // One wave climbs the stair faces, runs across the lip and ebbs around the willow.
        const force=ease(.468,.514,t)*(1-ease(.87,.935,t))
        if(force>0){
            const edge=y=>{
                const u=Math.max(0,y-.362)
                return .953-1.25*u-.13*(1-force)+spill*.905*(1-Math.exp(-3*u))+
                    force*(.007*sin(y*72-seconds*5)+.016*sin(y*21+seconds*2)+.004*sin(235*y+seconds*3))
            }
            const pts=[]
            for(let i=0;i<=172;i++){
                const y=.356+.673*i/172
                pts.push(edge(y)*w,y*h)
            }
            g.save()
            g.beginPath()
            g.moveTo(-w,.356*h)
            for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
            g.lineTo(-w,h*1.1);g.closePath();g.clip()
            g.globalAlpha=force
            g.fillStyle=band(g,0,.355*h,0,h,['#35758600','#477d88dc','#256170','#16495d','#0f3646'])
            g.fillRect(0,.355*h,w,h)
            const ridges=band(g,0,.355*h,0,h,['#e5f9df00','#d5e0c456','#c8ecdb','#d7eee9'])
            for(let j=0;j<26;j++){
                const a=(j*.818+seconds*1.12)%26/26,p=[],fx=a**1.7
                for(let i=0;i<=103;i++){
                    const y=.357+.677*i/103
                    p.push(w*(edge(y)-fx*1.36+sin(y*40+seconds*3+j)*.027+sin(y*48-seconds*3+j)*.018),y*h)
                }
                g.globalAlpha=force*(1-a)*.39
                path(g,p,null,ridges,m*(.82+4*(1-a)))
            }
            for(const [x,y,a,l] of flecks){
                const yy=.37+.63*y,xx=(x-.07+seconds*.026)%1
                const u=l*.06*y+.007,offset=(a+seconds*.37)%1
                const dx=.025*sin(yy*38+seconds*2+x*27)
                const q=h*yy,z=w*(xx+dx)
                g.globalAlpha=force*ease(.37,.59,yy)*(.6+.3*cos(6.28*offset))
                path(g,[z-w*u*.65,q+m*1.9,z-w*u*.18,q-m*a*3,z+w*u*.43,q-m*l*5,z+w*u,q],null,
                    l>.54?'#80b2b1':'#e0f5e3',m*(.43+.84*l))
            }
            g.restore()
            g.save()
            g.globalAlpha=force
            path(g,pts,null,'#91c9c5',m*11)
            path(g,pts,null,'#e9f9e5',m*5)
            // Short irregular lobes break above the advancing front. They are keyed to the
            // same tide progress as the hit windows so reverse scrubbing works without history.
            for(const [x,y,a,l] of flecks){
                const yy=.39+.647*y,phase=(a+seconds*(.84+y*.47))%1,d=4*phase*(1-phase)
                const xx=edge(yy)+(x-.53)*(.016+.092*d*l)
                const size=m*(.7+4.4*l)*(1-.64*d)
                orb(g,w*xx,h*(yy-.041*d*x),size,x>.5?'#f8fff5':'#d3f4e6de')
                if(l<.28){
                    const z=m*(1.8+5.5*x)
                    orb(g,w*(edge(yy)-.009),h*yy,z+1,'#89bec2')
                    orb(g,w*(edge(yy)-.009),h*yy,z*.77,'#e8fff4')
                }
            }
            g.restore()
        }
        const wet=ease(.33,.81,spill)
        const line=.735-.161*wet
        g.save()
        g.beginPath();g.rect(0,0,w,h*line);g.clip()
        g.drawImage(tree,w-tree.width,0)
        g.restore()
        if(wet>0){
            g.save()
            g.globalAlpha=wet
            for(let j=6;j>=0;j--){
                const p=[]
                for(let i=0;i<=36;i++){
                    const x=i/36-.5,y=sin(i*.58+seconds*2+j)*.004+.007*j
                    p.push(w*(.843+x*(.162+.033*j)),h*(line-.006+(.5-1.62*x*x)*y-.034*x*x))
                }
                path(g,p,null,j%2?'#78afae':'#eaffef',m*(j<3?2.36:1.13))
            }
            for(let i=0;i<58;i++){
                const [x,y,a,l]=flecks[i],u=(a+seconds)%1
                orb(g,(.85+(x-.5)*.133)*w,(line-.029*y*4*u*(1-u))*h,(.77+1.88*l)*m,'#f2fff4db')
            }
            g.restore()
        }
    }
    function release(){
        for(const c of [land,sky,tree,canvas])c.width=c.height=1
    }
    return {draw,size,release}
}

const css=`
:host{display:block;width:100%;height:100%;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
main{--paper:#f7e7bb;--bronze:#d9b776;--fog:#bfd0c6;--line:#9e946357;--font:"STKaiti","Kaiti SC",KaiTi,"Songti SC","Noto Serif CJK SC",serif;
 position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;container:scroll / size;overflow:hidden;
 color:var(--paper);background:#0d2028;font:16px/1.5 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;
 -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;isolation:isolate;touch-action:manipulation}
main,button,input{font-synthesis:none}
button{appearance:none;color:var(--paper);font:inherit;background:transparent;border:1px solid #b5b89173;border-radius:4px;
 min-width:44px;min-height:44px;cursor:pointer;padding:0 16px;touch-action:manipulation;white-space:nowrap}
button:hover{border-color:var(--bronze);background-color:#dab3750d}
button:active{filter:brightness(1.28);transform:translateY(1px)}
button:focus-visible,input:focus-visible{outline:2px solid #fff2b2;outline-offset:2px}
nav{background:linear-gradient(110deg,#102432,#10212b);border-bottom:1px solid var(--line);
 display:grid;grid-template-columns:1fr auto 1fr;align-items:center;
 padding:calc(5px + env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) 5px max(12px,env(safe-area-inset-left,0px))}
nav button{border:none;font-size:15px;color:var(--fog);padding:0 10px}
#back{justify-self:start}#help{justify-self:end}
h1{margin:0;line-height:1.2;font-family:var(--font);font-size:clamp(18px,2cqw,24px);font-weight:600;letter-spacing:.14em;text-align:center}
h1 span{display:inline-block;color:var(--bronze);vertical-align:middle;line-height:1;font-size:.68em;margin:0 .69em}
#stage{position:relative;overflow:hidden;background:#102637;box-shadow:inset 0 1px 0 #dcc59288}
#sea{display:block;width:100%;height:100%;touch-action:none}
#seal{position:absolute;top:7%;left:5%;font:clamp(29px,min(5cqw,6cqh),66px)/1.23 var(--font);letter-spacing:.14em;color:#fff0cc;
 writing-mode:vertical-rl;text-shadow:0 2px 12px #091828aa,0 1px 3px #113444;pointer-events:none}
#seal em{display:inline-block;font:normal 39%/1 var(--font);letter-spacing:.06em;vertical-align:top;
 border-radius:2px;color:#ffebc1;outline:1px solid #dc7956;outline-offset:2px;
 background:#ac432c;padding:.21em .14em .14em;margin:.15em 0 0 .75em}
#dots{position:absolute;right:2.7%;top:4.5%;display:flex;align-items:center;gap:10px;
 padding:6px 14px;background:#081f30b5;border-radius:4px;backdrop-filter:blur(4px);pointer-events:none}
#dots b{font:18px/1.42 var(--font);min-width:25px;border:1px solid #dee7d644;color:#daead6a2;text-align:center;border-radius:2px}
#dots .done{background:#a93a27;color:#ffe7bd;border-color:#db966a}
#dots .current{background:#f1d292;color:#253443;border-color:#ffebbc}
#tip{position:absolute;bottom:6%;left:50%;max-width:91%;width:max-content;transform:translateX(-50%);background:#092433e8;
 border:1px solid #baa978a0;border-radius:4px;padding:7px 16px;font-size:clamp(14px,1.62cqw,18px);color:#ffecbd;pointer-events:none}
footer{border-top:1px solid #c5af7870;
 background:radial-gradient(ellipse at 36% 0,#32505457,transparent 69%),linear-gradient(120deg,#112836,#091e2a);
 padding:clamp(13px,2.3cqh,24px) max(5%,env(safe-area-inset-right,0px)) calc(clamp(13px,2.1cqh,24px) + env(safe-area-inset-bottom,0px)) max(5%,env(safe-area-inset-left,0px))}
section{max-width:1120px;margin:auto}
@container scroll (min-width:1000px) and (min-height:600px){#note{min-height:130px;display:grid;align-content:center}}
#panel{display:flex;gap:3%;align-items:center;justify-content:space-between}
#texts{flex:1;min-width:0}
#blurb{display:flex;align-items:center;gap:14px}
#name,h2{margin:0;font:bold clamp(21px,2.22cqw,29px)/1.35 var(--font);color:#f9daa0;letter-spacing:.09em}
#rank{font-size:14px;color:var(--fog);white-space:nowrap}
p{margin:.32em 0 0;line-height:1.65;color:#e9f2e4;font-size:clamp(16px,1.52cqw,20px);text-wrap:pretty}
.controls{display:flex;align-items:center;justify-content:flex-end;gap:10px}
.gold{font-weight:650;letter-spacing:.06em;min-width:110px;min-height:48px;color:#302719;
 border:1px solid #ffebb5;background:linear-gradient(#f4dca1,#dab471);box-shadow:inset 0 0 0 3px #e1b76e,0 4px 13px #09121d84}
.scroll{display:flex;align-items:center;gap:14px;margin-top:12px}
#track{position:relative;flex:1;min-width:0;height:44px;display:flex;align-items:center}
#track:before,#track:after,#hint{content:"";position:absolute;height:4px;left:11px;right:11px;background:#56716f;border-radius:4px;pointer-events:none}
#track:after{right:auto;width:calc((100% - 22px)*var(--t));background:var(--bronze)}
#hint{z-index:1;left:calc(11px + (100% - 22px)*var(--lo));right:calc(11px + (100% - 22px)*var(--hi));height:10px;background:#fff7bbce;border-radius:4px}
input{display:block;width:100%;height:44px;margin:0;z-index:2;position:relative;appearance:none;cursor:pointer;
 padding:0;background:transparent;accent-color:#ffdd95;touch-action:none}
input::-webkit-slider-thumb{appearance:none;width:22px;height:22px;border-radius:50%;background:#fff4cc;
 border:3px solid #ce955a;box-shadow:0 0 0 3px #e2b15638,0 0 8px #f7d16e5e}
input::-moz-range-thumb{width:17px;height:17px;border-radius:50%;background:#fff4cc;border:3px solid #ce955a}
#motion{min-width:84px}
input:disabled{opacity:.74}
#guide{position:absolute;inset:0;z-index:6;display:grid;place-items:center;
 background:#03111fc4;padding:8px;backdrop-filter:blur(7px)}
#guide article{max-height:100%;width:min(520px,100%);overflow:auto;overscroll-behavior:contain;padding:clamp(17px,4cqw,32px);
 background:linear-gradient(#1f414c,#122b38);border-radius:5px;border:1px solid var(--bronze);box-shadow:0 17px 50px #00132496}
#guide p{font-size:16px;margin:.8em 0}
#guide button{display:block;margin:16px auto 0}
#cards{display:flex;gap:clamp(8px,1.4cqw,19px)}
#cards button{position:relative;display:grid;align-items:center;justify-items:center;gap:3px;
 padding:7px clamp(8px,1.4cqw,19px);font-size:16px}
#cards canvas{width:auto;height:clamp(44px,8cqh,82px)}
#cards button:disabled{color:#d5bb85;border-color:#e2b166;cursor:default}
#cards button b{position:absolute;right:3px;top:3px;width:20px;line-height:20px;color:#fff2c6;background:#a93725;border-radius:3px}
@container scroll (max-width:690px){
  nav{padding-left:max(2px,env(safe-area-inset-left,0px));padding-right:max(2px,env(safe-area-inset-right,0px))}
  nav button{font-size:14px}
  #panel{flex-direction:column;gap:14px;align-items:stretch}
  .controls{justify-content:stretch}
  .controls button{flex:1}
  #cards{justify-content:stretch}
  #cards button{flex:1;padding:6px 1px;font-size:14px}
  p{line-height:1.53;font-size:16px}
  .scroll{gap:9px;margin-top:10px}
  #motion{min-width:64px;padding:0 10px}
  .scroll .gold{padding:0 10px;min-width:82px}
  #seal{font-size:clamp(27px,7.9cqw,43px);left:6%}
  #dots{padding:5px 8px;gap:5px}
  #dots b{font-size:16px;min-width:22px}
}
@container scroll (max-height:490px){
  nav{padding-top:env(safe-area-inset-top,0px);padding-bottom:0}
  footer{padding-top:6px;padding-left:max(2.5%,env(safe-area-inset-left,0px));padding-right:max(2.5%,env(safe-area-inset-right,0px));padding-bottom:max(6px,env(safe-area-inset-bottom,0px))}
  #panel{flex-direction:row;gap:1.7%;align-items:center}
  #name{font-size:19px;letter-spacing:.03em}
  #rank{font-size:13px}
  #blurb{gap:10px}
  p{font-size:14px;line-height:1.46;margin-top:.19em}
  #note[data-active=watch] #texts{display:flex;gap:14px;align-items:center}
  #note[data-active=watch] #name{white-space:nowrap}
  #note[data-active=watch] p{margin:0}
  .scroll{margin-top:4px;gap:10px}
  #seal{font-size:clamp(20px,6.75cqh,32px)}
  #dots{padding:4px 8px;gap:5px}
  #dots b{font-size:15px;min-width:20px}
  #cards button{padding:1px 7px;font-size:13px}
  #cards canvas{height:38px}
  button,.gold{padding:0 11px;min-width:44px;min-height:44px;font-size:15px}
}
@container scroll (max-width:370px){
  #name{font-size:18px}#rank{font-size:13px}
  nav button{padding:0 6px}
  p{font-size:15px}
  h1{letter-spacing:.02em}
  #motion{padding:0 6px;min-width:54px;font-size:14px}
  .scroll .gold{min-width:72px;font-size:15px}
}
`
const markup=`
<style>${css}</style>
<main aria-label="海宁月夜观潮">
  <nav><button id="back">‹ 返回</button><h1>海宁<span>◆</span>南门海塘</h1><button id="help">玩法</button></nav>
  <div id="stage">
    <canvas id="sea" role="img" aria-label="月下海塘、石级与塘边柳树"></canvas>
    <div id="seal">海塘月夜<em>观潮</em></div>
    <div id="dots" hidden aria-hidden="true"><b>一</b><b>二</b><b>三</b><b>四</b></div>
    <div id="tip" role="status" hidden></div>
  </div>
  <footer><section id="note">
    <div id="panel">
      <div id="texts" aria-live="polite">
        <div id="blurb"><div id="name"></div><div id="rank"></div></div><p id="line"></p>
      </div>
      <div class="controls" id="controls"><button id="again" hidden>再观一潮</button><button id="next" class="gold">观潮</button></div>
      <div id="cards" hidden></div>
    </div>
    <div class="scroll" id="bar" hidden>
      <button id="motion">暂停</button>
      <label id="track"><span id="hint" hidden></span><input type="range" id="time" aria-label="左右拖动潮卷，回看或快进" min="0" max="1000" step="1" value="0"></label>
      <button id="shoot" class="gold">记一景</button>
    </div>
  </section></footer>
  <aside id="guide" role="dialog" aria-modal="true" aria-labelledby="how" hidden>
    <article><h2 id="how">如何观潮</h2>
      <p>看远处白线、脚下石级和塘边柳树。水势合了题意，按「记一景」。四景看过，再依次点选三件往事。</p>
      <p>无需抢拍。点「暂停」慢慢看，左右拖动下方金珠或画面都能回看。错过两次，金线上会点亮可记的一段。</p>
      <p>键盘用左右键翻看，按 P 暂停或继续，空格记景或翻页。辨序时按 1、2、3 选择，Esc 返回。</p>
      <button class="gold" id="close">知道了</button>
    </article>
  </aside>
</main>`

async function play(root,ctx={}){
    if(ctx.signal?.aborted)return {status:'back'}
    return await new Promise(resolve=>{
        const shadow=root.shadowRoot||root.attachShadow({mode:'open'})
        shadow.innerHTML=markup
        const $=id=>shadow.getElementById(id)
        const scene=painter($('sea')),stage=$('stage'),main=shadow.querySelector('main')
        const life=new AbortController()
        const on=(el,key,fn)=>el.addEventListener(key,fn,{signal:life.signal})
        const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
        let phase='intro',i=0,t=0,moving=false,elapsed=0,last=0,frame=0,resize=0,until=0
        let done=false,marks=0,wrong=0,order=[],found=0,savedFocus=null,duration=0,drag=null
        function leave(status){
            if(done)return
            done=true
            life.abort();watcher.disconnect()
            cancelAnimationFrame(frame);cancelAnimationFrame(resize)
            scene.release();shadow.replaceChildren()
            resolve({status})
        }
        function tickSound(){
            try{ctx.cue?.(2,0)}catch{}
        }
        function message(s,span=3100){
            $('tip').textContent=s;$('tip').hidden=!s;until=performance.now()+span
        }
        function draw(){scene.draw(t,elapsed)}
        function resizeNow(){
            cancelAnimationFrame(resize)
            resize=requestAnimationFrame(()=>{
                if(!done&&scene.size())draw()
            })
        }
        const watcher=new ResizeObserver(resizeNow)
        watcher.observe(stage)
        const active=()=>!done&&$('guide').hidden&&!document.hidden
        function run(set){
            moving=set
            $('motion').textContent=moving?'暂停':t>=1?'重看':'继续'
            $('motion').setAttribute('aria-label',moving?'暂停潮卷':t>=1?'从头重看潮卷':'继续看潮')
        }
        function seek(time,byHand=false){
            t=clamp(time)
            if(byHand||t>=1)run(false)
            $('time').value=String(Math.round(t*1000))
            $('track').style.setProperty('--t',t.toFixed(5))
            if(byHand&&!$('tip').hidden)message('')
        }
        function toggle(){
            if(phase!=='watch')return
            message('')
            if(t>=1)seek(0)
            run(!moving)
        }
        function animate(now){
            if(done)return
            frame=requestAnimationFrame(animate)
            if(!active()){last=0;return}
            if(until&&now>until&&!$('tip').hidden)message('')
            if(last&&now-last<(moving?31:47))return
            const dt=last?Math.min(.09,(now-last)/1000):0
            last=now
            if(!reduced)elapsed=(elapsed+dt)%3600
            if(moving&&phase==='watch'){
                seek(t+dt/duration)
                if(t>=1)message(i<3?'这一景已过。往左拖动金珠，或按「重看」。':'潮卷已尽。水势合了题意就能记下这一景。',5000)
                draw()
            }else if(!reduced&&phase==='intro')draw()
        }
        function focus(el){el?.focus({preventScroll:true})}
        function copy(name,rank,line,action){
            $('name').textContent=name;$('rank').textContent=rank;$('line').textContent=line
            $('next').textContent=action||''
        }
        function panel(p){
            phase=p;drag=null
            message('')
            const look=p==='watch'
            $('note').dataset.active=p
            $('seal').hidden=p!=='intro'
            $('dots').hidden=p==='intro'||p==='won'
            $('controls').hidden=look||p==='order'
            $('bar').hidden=!look
            $('again').hidden=p!=='won'
            $('cards').hidden=p!=='order'
            if(!look)run(false)
            ;[...$('dots').children].forEach((b,j)=>{
                b.className=j<i||(i===j&&!look)?'done':j===i?'current':''
            })
        }
        function watch(){
            const s=scenes[i]
            panel('watch')
            wrong=0
            $('hint').hidden=true
            $('track').style.setProperty('--lo',String(s.lo))
            $('track').style.setProperty('--hi',String(1-s.hi))
            copy(s.name,'第'+'一二三四'[i]+'景',s.caption)
            seek(t)
            run(!reduced)
            if(reduced)message('左右拖动金珠看潮，或按「继续」。')
            focus($('shoot'))
        }
        function shoot(){
            if(phase!=='watch')return
            const s=scenes[i]
            if(t<s.lo||t>s.hi){
                wrong++
                $('hint').hidden=wrong<2
                message(wrong>=2?'把金珠移到亮起的一段，再记这一景。':t<s.lo?s.early:s.late)
                return
            }
            const precise=Math.abs((t-s.lo)/(s.hi-s.lo)-.5)<=.18
            if(precise)marks++
            panel('held')
            copy(s.name,precise?'时机正好':'已记下',s.note,i===3?'辨先后':'续看')
            draw();tickSound();focus($('next'))
        }
        function pick(n){
            if(phase!=='order'||n<0||n>2||order[n]<found)return
            if(order[n]!==found){
                message(['先看看，白振为什么要下石级？','白振还没上塘，谁拉了他一把？'][found])
                return
            }
            const b=$('cards').children[n]
            const mark=document.createElement('b')
            mark.textContent='一二三'[found++]
            b.append(mark);b.disabled=true
            message('')
            tickSound()
            if(found<3){
                $('rank').textContent='已辨 '+found+' / 3'
                focus($('cards').querySelector('button:not(:disabled)'))
                return
            }
            panel('won')
            copy('潮退之后','四景齐全 · '+marks+' 景正好',
                 '陈家洛与乾隆击掌三次，相约彼此不加伤害。想到潮下的田庐和坟墓，乾隆答应拨款修筑海塘。','完成')
            focus($('next'))
        }
        function orderTest(){
            panel('order')
            seek(1);draw();found=0
            copy('潮声里的三件事','已辨 0 / 3','从先到后点选，重温塘上的一幕。')
            const tray=$('cards')
            tray.replaceChildren()
            const options=[[1,0,2],[2,0,1],[2,1,0],[0,2,1],[1,2,0]]
            order=options[Math.floor(Math.random()*options.length)]
            order.forEach((id,n)=>{
                const btn=document.createElement('button')
                const c=surface(200,152)
                c.setAttribute('aria-hidden','true');icon(c,id)
                btn.append(c,document.createTextNode(signs[id]))
                btn.dataset.pick=String(n)
                tray.append(btn)
            })
            focus(tray.children[0])
        }
        function start(){
            i=0;marks=0
            duration=(21.6+Math.random()*4.8)/(ctx.speed===2?2:1)
            seek(0);if(phase!=='intro')draw();watch()
        }
        function advance(){
            if(phase==='intro')start()
            else if(phase==='held'){
                if(i===3)orderTest()
                else{i++;watch()}
            }
            else if(phase==='won')leave('won')
            else if(phase==='watch')shoot()
        }
        function guide(show){
            if(show){
                savedFocus=shadow.activeElement
                $('guide').hidden=false
                focus($('close'))
            }else{
                $('guide').hidden=true
                focus(savedFocus||$('help'))
                savedFocus=null
            }
            drag=null;last=0
        }
        function keys(e){
            e.stopPropagation()
            if(e.type!=='keydown'||e.metaKey||e.ctrlKey||e.altKey)return
            const k=e.key
            if(k==='Tab'){
                const list=[...main.querySelectorAll('button:enabled,input')].filter(b=>b.getClientRects().length)
                if(!$('guide').hidden){e.preventDefault();focus($('close'));return}
                const j=list.indexOf(shadow.activeElement)
                if((e.shiftKey&&j<=0)||(!e.shiftKey&&(j===-1||j===list.length-1))){
                    e.preventDefault();focus(e.shiftKey?list.at(-1):list[0])
                }
                return
            }
            const arrow=k==='ArrowLeft'||k==='ArrowRight'
            e.preventDefault()
            if(e.repeat&&!arrow)return
            if(!$('guide').hidden){
                if(['Escape','Enter',' ','?'].includes(k))guide(false)
                return
            }
            if(k==='Escape'){leave('back');return}
            if(k==='?'||k==='F1'){guide(true);return}
            if(k==='Enter'||k===' '){
                const target=shadow.activeElement
                if(k==='Enter'&&target?.tagName==='BUTTON'&&target.getClientRects().length)target.click()
                else if(phase==='order'&&target?.dataset?.pick!=null)target.click()
                else advance()
            }
            else if(phase==='watch'){
                if(arrow){seek(t+(k==='ArrowLeft'?-.02:.02),true);draw()}
                else if(k.toLowerCase()==='p')toggle()
            }
            else if(phase==='order'&&['1','2','3'].includes(k))pick(Number(k)-1)
        }
        on($('back'),'click',()=>leave('back'))
        on($('help'),'click',()=>guide(true))
        on($('close'),'click',()=>guide(false))
        on($('next'),'click',advance)
        on($('shoot'),'click',shoot)
        on($('again'),'click',start)
        on($('motion'),'click',toggle)
        on($('time'),'input',e=>{seek(Number(e.target.value)/1000,true);draw()})
        on($('time'),'pointerdown',()=>run(false))
        on($('cards'),'click',e=>{
            const btn=e.target.closest('button')
            if(btn)pick(Number(btn.dataset.pick))
        })
        on($('sea'),'pointerdown',e=>{
            if(!e.isPrimary||phase!=='watch'||e.button!==0)return
            drag={from:e.clientX,t,moving,id:e.pointerId,moved:false}
            $('sea').setPointerCapture(e.pointerId)
            run(false)
        })
        on($('sea'),'pointermove',e=>{
            if(!drag||drag.id!==e.pointerId)return
            const dx=e.clientX-drag.from
            if(Math.abs(dx)<4&&!drag.moved)return
            drag.moved=true
            seek(drag.t+dx/Math.max(1,stage.clientWidth),true);draw()
        })
        on($('sea'),'pointerup',e=>{
            if(!drag||drag.id!==e.pointerId)return
            if(!drag.moved&&!drag.moving)toggle()
            drag=null
        })
        on($('sea'),'pointercancel',()=>{drag=null})
        for(const key of ['keydown','keyup','keypress']){on(shadow,key,keys);on(window,key,keys)}
        if(ctx.signal)on(ctx.signal,'abort',()=>leave('back'))
        panel('intro')
        copy('临安江岸出游',ctx.completed?'重游海宁':'候潮门外 · 东行八十余里',
            '陈家洛抵海宁西门，入夜与乾隆同出春熙门。听得潮声，水面却静。看准水势，按「记一景」。','开始观潮')
        scene.size();draw();focus($('next'))
        frame=requestAnimationFrame(animate)
    })
}
export const activities=[{...marker,play}]
