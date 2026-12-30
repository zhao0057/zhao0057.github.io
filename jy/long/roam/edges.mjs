import {plate as P,brush} from './ink.mjs';
import {drawProp} from '../art/dress.mjs';
import {shade} from '../art/cast.mjs';
import {cliffside,eaves,snowCorner} from './landforms.mjs';

// The near edges remain low and outside the clickable footprint. A bank is
// one continuous silhouette with an irregular intertidal line, not a picket
// of equal-size stones around a flat board.
const water=new Set(['barge','boat','drawbridge','willowhall','crossing','bluestone','lakeboat','baqiao','misttower']);
const city=new Set(['firelane','awning','southgate','parade','yamen','palacegate','doorway','ginkgo','firetower']);
const bare=new Set(['study','prison','shrine','mourning','tower']);
function bank(c,g,r,sign,span,limit){
    const k=g.venue.stage,snow=g.venue.pave==='snow',dark=g.venue.time==='moon'||g.venue.time==='night';
    const field=k==='steppe'||k==='highstand';
    const rock=k==='coffin'||k==='ridge'||g.venue.pave==='cave';
    const sand=g.kind==='desert';
    const wet=snow||k==='pond'||k==='cascade'||k==='remembrance'||k==='lion';
    const {line,poly,oval,grad,texture}=brush(c);
    c.save();c.scale(sign,1);
    const p=(a,d,z=0)=>P(limit+d,a,z);
    const rim=[],N=Math.round(span*8),noise=r()*7;
    for(let j=0;j<=N;j++){
        const a=(span-.5)*j/N+.5;
        const d=.24+.09*Math.sin(a*3.6)+.45*Math.sin(a*.76+noise)**2+r()*.19;
        rim.push([a,j===N?.56:d]);
    }
    for(const [z1,z2,col] of [[-8,-22,wet?'#202d36c7':'#18272080'],[0,-14,rock?'#695e4e':'#494337']]){
        const path=rim.map(([a,d])=>p(a,d,z1));
        poly([...path,...rim.slice().reverse().map(([a,d])=>p(a,d,z2))],col);
    }
    const side=rim.map(([a,d])=>p(a,d));
    poly([p(.5,-.13),...side,p(span+.56,.56),p(span+.56,-.16),p(span,-.13)],
        snow?texture('snow',.73):texture(rock?'rock':sand?'sand':field?'trail':'moss',.56));
    if(dark)poly([p(.5,-.12),...side,p(span+.56,.56),p(span+.56,-.12)],snow?'#15223979':'#14263881');
    for(let i=1;i<rim.length;i++){
        const [a,d]=rim[i],prev=rim[i-1];
        const [x,y]=p(a,d);
        line(p(...prev),[x,y],snow?'#a6b7c7':wet?'#778869':'#403e2f',2.3);
        if(snow){
            const m=r()*13+6;
            oval(x,y-4,m,m*.39,grad([x,y-11],[x,y+1],'#fffdf8','#e3ecf3','#b7c6d4'),null,0,r()-.5);
        }
        if(r()<.38&&!(g.venue.barren&&snow)){
            const [u,v]=p(a,d-.09-r()*.3);
            for(let j=-2;j<3;j++){
                line([u+j*2,v],[u+j*6,v-5-r()*(rock?8:17)],snow?'#937658':dark?'#6f7746':'#75683b',1+r());
            }
        }
        if(r()<.16){
            const [u,v]=p(a,d+.04,-3);
            poly([[u-12,v],[u-3,v-7],[u+6,v-3],[u+10,v+4],[u-5,v+8]],rock?'#6a625e':snow?'#556376':'#403f31','#302e28',1.2);
            poly([[u-12,v-1],[u-3,v-8],[u+6,v-4],[u,v+1]],snow?'#e9eff5':rock?'#b29f7e':'#8c865a');
        }
        if(wet&&i%2===0)line([x-9,y+22],[x+r()*13,y+22],snow?'#adc8d2aa':'#99d0c580',1.4);
    }
    c.restore();
}
function abutment(c,g,X,Y){
    const {line,poly,texture}=brush(c);
    const ext=X+8;
    const q=[P(X,-6),P(ext,-6),P(ext,Y+6),P(X,Y+6)];
    poly(q,texture('stone',.62),'#242525',4);
    poly(q,'#27303c66');
    for(let j=0;j<12;j++){
        const a=X+.7*j;
        line(P(a,-6),P(a,Y+6),'#1d1c1a75',2.3);
        for(let b=-6+j%2*.44;b<Y+6;b+=1.4)line(P(a,b),P(a+.7,b),'#29221e9f',1.8);
    }
    for(const y of [.5,Y]){
        const b=(x,z)=>P(x,y,z);
        const h=34;
        for(const x of [X,X+1.5]){
            poly([b(x,0),b(x+.27,0),b(x+.27,h),b(x,h)],'#565a58','#1a1d1d',2);
            line(b(x+.066,4),b(x+.066,h-4),'#86867c',4);
            line(b(x-.04,h),b(x+.33,h),'#484947',9);
            line(b(x-.04,h+1),b(x+.33,h+1),'#999889',4);
        }
        line(b(X+.23,h*.73),b(X+1.54,h*.73),'#333534',9);
        line(b(X+.23,h*.73+1),b(X+1.54,h*.73+1),'#81847d',4.6);
    }
}
function cliff(c,n,r){
    const {line,poly,grad,texture}=brush(c);
    const top=[],base=[];
    for(let a=.5;a<n+.4;a+=.46){
        top.push(P(-1.22+r()*.53,a,65+r()*73));
        base.push(P(.49+r()*.28,a,Math.max(0,r()*4)));
    }
    poly(top.concat([...base].reverse()),texture('rock',.49),'#1a1817',2.5);
    for(let i=1;i<top.length;i++){
        const l=top[i-1],u=top[i],b=base[i],m=base[i-1];
        const fold=[l[0]+r()*33-8,b[1]-r()*65-17];
        poly([l,u,b,m],grad(u,b,'#34313a9a','#74605065','#1f1c1ca9'));
        poly([l,fold,m],i%2?'#19171a74':'#a7968942');
        poly([u,fold,b],i%2?'#aca19730':'#100e0f5b');
        line(l,fold,'#352d2988',1.8);
        line(m,b,'#12141378',3.2);
        shade(c,b[0],b[1],58,18,.49,-.45);
    }
}
function hull(c,X,Y){
    const {line,poly,grad}=brush(c);
    for(const sign of [1,-1]){
        const x=sign>0?X:.5;
        const m=(Y+.5)*.5,lo=P(x,.5),hi=P(x,Y),tip=P(x+sign*2.2,m,24);
        const a=P(x+sign*1.36,.92,7),b=P(x+sign*1.36,Y-.42,7);
        const hull=[lo,a,tip,b,hi];
        const keel=([u,v])=>[u,v+26];
        poly([...hull,...hull.map(keel).reverse()],'#442e23','#211c19',2.4);
        poly(hull,grad(lo,hi,'#684430','#996233','#5e3826'),'#261f1a',4.8);
        for(let j=0;j<8;j++){
            const d=j/8;
            const mix=(a,b)=>[a[0]+(b[0]-a[0])*d,a[1]+(b[1]-a[1])*d];
            line(mix(lo,a),mix(hi,b),'#34211ca6',1.6);
            line(mix(a,tip),mix(b,tip),'#2a1713a1',1.6);
        }
        for(let i=1;i<hull.length;i++){
            const a=hull[i-1],b=hull[i];
            line(a,b,'#341c18',7);line([a[0],a[1]-1],[b[0],b[1]-1],'#bd8146',3.2);
            line(keel(a),keel(b),'#b6d6bc7c',1.7);
        }
        for(const y of [.5,Y]){
            line(P(x,y),P(x+sign*1.4,y+(.5===y?.42:-.42),12),'#533126',5);
        }
    }
}
function threshold(c,X,Y,k){
    const {line,poly,texture}=brush(c);
    // Low external stone steps break up the silhouette of temple rooms.
    const shrine=k==='mourning'||k==='shrine';
    const prison=k==='prison';
    for(const s of [1,-1]){
        const max=s===1?X:Y,span=s===1?Y:X;
        c.save();c.scale(s,1);
        const middle=span*.52,a=middle-1.42,b=middle+1.42;
        const width=prison?.33:.23;
        for(let i=2;i>=0;i--){
            const x=max+width*i,z=-i*7;
            const t=(x,y)=>P(x,y,z);
            poly([t(x,a),t(x,b),t(x+width,b),t(x+width,a)],texture(prison?'shale':'stone',.53),'#342e2a',1.8);
            poly([t(x+width,b),t(x+width,a),P(x+width,a,z-7),P(x+width,b,z-7)],'#4c4843','#211e1c',1.45);
            line(t(x+width,b),t(x+width,a),'#a9a28e',1.74);
        }
        if(shrine)for(const j of [a,b]){
            line(P(max,j),P(max,j,34),'#221d19',11);
            line(P(max,j),P(max,j,34),'#9a6040',6);
            line(P(max,j,36),P(max+.03,j,36),'#cca055',10);
        }
        c.restore();
    }
}
function bridge(c,g,r,X,Y){
    const {line,poly,oval,texture,box}=brush(c);
    const stone=g.venue.stage!=='crossing',ground=texture(stone?'moss':'sand',.66);
    for(const direction of [-1,1]){
        const end=direction===-1?.5:X;
        const p=(a,b,z=0)=>P(end+direction*a,b,z);
        const lip=[];
        for(let i=-3;i<=Y+3;i+=.28){
            const d=i<.5||i>Y?r()*.47:0;
            lip.push(p(d,i));
        }
        const fill=lip.concat([p(6,Y+3),p(6,-3)]);
        poly(fill,ground,'#25302e',2.72);
        poly(fill,stone?'#06183677':'#593b1440');
        for(let i=0;i<194;i++){
            const a=.1+r()*2.9,b=-2+r()*(Y+4);
            oval(...p(a,b),1+r()*5,.92,r()<.42?'#fff2b246':'#2a2a2590');
        }
        for(let a=.6;a<X;a+=stone?1.62:1.16){
            const b=direction===-1?.55:Y-.05;
            const pt=(x,h)=>P(x,b,h);
            if(stone){
                boxAt(a,b,34);
                function boxAt(x,y,h){
                    const [u,v]=P(x,y);
                    c.save();c.translate(u,v);
                    box(-6,-6,0,12,12,h,['#9bacb0','#59707b','#4c5961']);
                    box(-8,-8,h,16,16,4,['#aebdc3','#6e7f86','#4e626b']);c.restore();
                }
                if(a+.45<X){
                    line(pt(a,20),pt(Math.min(X,a+1.62),20),'#293e42',9);
                    line(pt(a,22),pt(Math.min(X,a+1.62),22),'#879790',5);
                }
            }else{
                line(pt(a,-13),pt(a,24),'#42241a',11);
                line(pt(a,2),pt(a,24),'#86603d',6);
                oval(...pt(a,24),5,2.3,'#dcad76');
                for(const h of [7,11,14])line(pt(a-.074,h),pt(a+.07,h-3),'#ccaa6f',2.2);
            }
            const [x,y]=pt(a,direction===1?-32:37);
            for(let j=0;j<12;j++)line([x+r()*43-21,y+direction*j*5],[x+r()*34-14,y+direction*j*5+1],'#eef8f84b',1.25);
        }
    }
}
export function edge(c,g,rng,X,Y){
    const v=g.venue,k=v.stage;
    if(k==='roof'){eaves(c,X,Y);return}
    if(v.summit)cliffside(c,g,rng,X,Y);
    else if(k==='drawbridge')abutment(c,g,X,Y);
    else if(k==='boat'||k==='lakeboat')hull(c,X,Y);
    else if(k==='crossing'||k==='bluestone'||k==='baqiao')bridge(c,g,rng,X,Y);
    else if(bare.has(k))threshold(c,X,Y,k);
    else if(v.area!=='room'&&!city.has(k)&&!water.has(k)){
        bank(c,g,rng,1,Y,X);bank(c,g,rng,-1,X,Y);
        if(v.pave==='snow')snowCorner(c,X,Y,v.time==='moon'||v.time==='night');
    }
    if(v.area==='room'||water.has(k))return;
    const winter=g.venue.pave==='snow',fire=k==='firelane',parade=k==='parade'||k==='southgate'||k==='highstand';
    const caverns=v.pave==='cave',dunes=g.kind==='desert'||v.barren;
    if(!v.wall){
        for(const sign of [-1,1]){
            c.save();c.scale(sign,1);
            const n=sign>0?Y:X;
            const wild=!city.has(k)&&!parade;
            if(caverns)cliff(c,n,rng);
            for(let i=.55;i<n;i+=1.14){
                const [u,j]=P(.24,i);
                if(winter){
                    const [x,y]=P(-.4,i);
                    shade(c,x,y,123,48,.26,-.5,'66,92,124');
                }
                if(v.summit||k==='icebeach')continue;
                if(caverns||dunes){
                    if(rng()<.65)continue;
                    drawProp(c,u,j,{kind:dunes?'stone':'rock',scale:dunes?1:.84+rng()*.54,seed:Math.floor(rng()*9e4),biome:g.kind},128);
                }else if(wild&&rng()<.7){
                    drawProp(c,u,j,{kind:rng()>.31?'pine':'bush',scale:1.02+rng()*.47,seed:Math.floor(rng()*9e4),biome:winter?'snow':'woods'},128);
                }else{
                    drawProp(c,u,j,{kind:parade?'flag':fire?'woodpile':'bush',seed:i|0,biome:winter?'snow':'grass'},101);
                }
            }
            c.restore();
        }
    }
    // Beyond the walking surface the low foliage and roadside stones always
    // sit below the horizon of actors in the outer row.
    if(!winter&&!dunes&&!v.summit)for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        const n=sign>0?Y:X,B=sign>0?X:Y;
        for(let i=.94;i<n;i+=.78+rng()){
            if(rng()<(city.has(k)?.54:.22))continue;
            const a=B+.48+rng()*.44;
            const [x,y]=P(a,i);
            const kind=caverns?'rock':fire?'stone':parade?'bush':k==='peonies'?'flowers':rng()>.38?'bush':'stone';
            drawProp(c,x,y,{kind,scale:.74+rng()*.43,seed:Math.floor(rng()*8e4),biome:g.kind},128);
        }
        c.restore();
    }
}
