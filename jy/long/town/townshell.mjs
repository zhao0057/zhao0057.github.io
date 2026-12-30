// Local building coordinates. One cell advances 64 along either axis.
// The door faces +x, stone steps end just inside the third cell.
import {fade} from './finish.mjs';
import {shade} from '../art/cast.mjs';
import {tileCourse} from './trimwork.mjs';

const ink='#282023',teak='#5c3225',sun='#e2b169';
export function shell(a){
    const {c,P,box,bar,poly,line,oval,r,polish,roof,q,snow}=a;
    const gray=['#20262a','#383f43','#536063','#788586','#acb4a6'];
    const green=['#1f302f','#2d4745','#425f59','#718675','#c1c5a1'];
    const brown=['#362929','#523930','#845b42','#a57751','#cca16d'];
    const blue=['#1e2734','#283946','#435669','#748792','#adc4c8'];
    const gold=['#502a1d','#814122','#ac622a','#d58c3c','#f4c971'];
    const frost=['#2d3840','#465968','#81939e','#bfcdca','#edf2e9'];
    const lime=['#d5cdb6','#ebdfc0','#aba998'],wattle=['#bc915d','#d6b679','#957050'];
    const red=['#a65539','#ae422b','#743128'],stone=['#9f9989','#787568','#565858'];
    const timber=['#b47b4e','#965536','#653425'],slate=['#899299','#666b6d','#484b4e'];
    function at(x,y,z,fn,turn=false){
        c.save();c.translate(...P(x,y,z));if(turn)c.scale(-1,1);fn();c.restore();
    }
    function ground(x=-88,y=-91,w=172,d=182,h=6){
        shade(c,18,11,198,79,.5,.07);
        box(x,y,0,w,d,h,'#b0a48c','#887e6b','#605c52',ink,2.1);
        for(let i=0;i<w;i+=17){
            bar([x+i,y,h],[x+i,y+d,h],'#544b493c',1.1);
            for(let j=i%2?6:17;j<d;j+=25)bar([x+i,y+j,h],[x+Math.min(i+17,w),y+j,h],'#3c333d41',1.2);
        }
    }
    function steps(x,height=13,span=62,n=4,y=0){
        const k=Math.min(11,(99-x)/n);
        for(let j=0;j<n;j++)box(x+k*j,y-span/2,0,k+.3,span,height*(n-j)/n,'#c9bca1','#938973','#746654',ink,1.1);
    }
    function body(x,y,z,w,d,h,material=lime){
        box(x,y,z,w,d,h,...material,ink,2.2);
        polish.cornice(x,y,z,w,d,h,material===red,material===lime);
    }
    // Project a vertical surface. u travels along the façade, v upward.
    function face(x,y,z,side=false){
        return (u,v)=>side?P(x+u,y,z+v):P(x,y+u,z+v);
    }
    function masonry(x,y,z,w,d,h,material=slate,size=10){
        box(x,y,z,w,d,h,...material,ink,1.88);
        for(const side of [false,true]){
            const span=side?w:d,pt=face(side?x:x+w,side?y+d:y,z,side);
            for(let j=0;j<h;j+=size){
                const hi=Math.min(h,j+size);
                line(pt(.5,j),pt(span-.5,j),'#211f23a6',1.25);
                let k=0;
                while(k<span){
                    const next=Math.min(span,k+size*((j/size)%2&&!k?.9:1.7+r()*.8));
                    if(next-k>3){
                        poly([pt(k+.4,j+.4),pt(next-.4,j+.4),pt(next-.4,hi-.4),pt(k+.4,hi-.4)],r()>.48?'#edd2a618':'#17212d19',null);
                        line(pt(k+.9,hi-.9),pt(next-1,hi-.9),'#e2dbc74f',1);
                        if(k)line(pt(k,j),pt(k,hi),'#271e258e',1.12);
                    }
                    k=next;
                }
            }
        }
    }
    function post(x,y,z,h,rad=3,redwood=false){
        const wood=redwood?['#bc7540','#9b3928','#632522']:['#b0784b','#744127','#442720'];
        box(x-rad,y-rad,z,rad*2,rad*2,h,...wood,ink,1.28);
        box(x-rad-1,y-rad-1,z,rad*2+2,rad*2+2,6,'#b7ab93','#827967','#5e594d',ink,1.32);
        for(let i=0;i<2;i++){
            const a=rad+1.2+i*1.8;
            box(x-a,y-a,z+h-10+i*4.5,a*2,2*a,4,...wood,ink,1);
        }
        bar([x+rad,y-rad*.3,z+8],[x+rad,y-rad*.3,z+h-12],'#edc37c75',1.28);
    }
    // A recessed timber entrance, with either visible inner darkness,
    // lacquered door leaves, or a heavy batten-and-iron shutter.
    function door(x,y,z,w,h,style='open'){
        const pt=face(x,y,z),k=w/2,iron=style==='iron',open=style==='open',paint=style==='red';
        const wood=paint?'#8d2f22':iron?'#473631':'#653820';
        poly([pt(-k,0),pt(k,0),pt(k,h),pt(-k,h)],fade(c,...pt(0,h),...pt(0,0),'#14121a','#261d23','#48332c'),ink,3.1);
        if(open){
            poly([pt(-k,0),pt(k,0),pt(k-5,15),pt(7-k,15)],fade(c,...pt(0,15),...pt(0,0),'#35201c','#95704d'),null);
            for(let i=0;i<4;i++)line(pt(-k+9*i+6,2),pt(-k+7*i+10,13),'#1e151e77',1.1);
            for(const s of [-1,1]){
                const a=(k-1)*s,b=(k-(s>0?6:11))*s;
                poly([pt(a,0),pt(a,h-1),pt(b,h-6),pt(b,6)],s>0?'#412721':'#704031',ink,1.25);
                line(pt(b,9),pt(b,h-8),s>0?'#794f39':'#b3774e',1.43);
                for(let n=0;n<3;n++){
                    const f=18+29*n;
                    line(pt(a,f),pt(b,f+2),ink,2.7);
                    oval(...pt((a+b)/2,f+1),1.12,1.22,'#dbab64');
                }
            }
            line(pt(-k+10,h-10),pt(k-4,h-10),'#5e3b2a',3.7);
        }else for(const s of [-1,1]){
            const a=1.1*s,b=(k-1)*s;
            poly([pt(a,1),pt(b,1),pt(b,h-2),pt(a,h-2)],fade(c,...pt(0,h),...pt(0,0),'#301f22',wood,paint?'#b5462a':iron?'#684539':'#8d5131',wood),ink,1.7);
            for(let j=1;j<5;j++){
                const u=s*k*j/5;
                line(pt(u,4),pt(u,h-4),'#24172280',.94);
                line(pt(u+1,4),pt(u+1,h-4),'#f6c78333',.72);
            }
            if(!paint)for(const v of [.14,.46,.82]){
                line(pt(a,h*v),pt(b,h*v),ink,iron?7:5);
                line(pt(a,h*v+1.8),pt(b,h*v+1.8),iron?'#868688':'#b28152',1.4);
            }
            if(paint||iron)for(const v of paint?[.15,.28,.41,.63,.76,.89]:[.14,.46,.82])for(const u of [.22,.5,.78]){
                oval(...pt(u*b,h*v),1.65,1.76,paint?'#e7b15c':'#a29578',ink,.62);
            }
            const [u,v]=pt(8*s,h*.53);
            oval(u,v,4.6,5.6,paint?'#c18b43':'#515052',ink,1.2);
            oval(u,v+3.2,3.3,4.6,'#221820',paint?'#ffd886':'#d6b081',1.25);
        }
        for(const s of [-1,1]){
            line(pt(k*s,0),pt(k*s,h+3),ink,6.2);
            line(pt(k*s,1),pt(k*s,h+3),paint?'#ac3e27':'#865039',3.9);
            line(pt(k*s-1,2),pt(k*s-1,h-1),'#e6bb758c',1.05);
        }
        for(const t of [0,h]){
            line(pt(-k-3,t),pt(k+3,t),ink,5.1);
            line(pt(-k-3,t+1),pt(k+3,t+1),'#b6854d',1.8);
        }
    }
    function roundel(x,y,z,radius=17,side=false,iron=false){
        const pt=face(x,y,z,side),rim=[];
        for(let i=0;i<32;i++)rim.push(pt(radius*Math.cos(i*Math.PI/16),radius*Math.sin(i*Math.PI/16)));
        poly(rim,fade(c,...pt(0,radius),...pt(0,-radius),'#201f25',iron?'#272633':'#6f7760','#b6a16f'),ink,5);
        c.save();c.clip();
        for(let k=-21;k<24;k+=6){
            line(pt(k,-radius),pt(k,radius),iron?ink:teak,iron?3:1.75);
            if(!iron)line(pt(-radius,k),pt(radius,k),teak,1.65);
        }
        c.restore();poly([...rim,rim[0]],null,iron?'#898985':'#bb8c5a',1.82);
    }
    function grille(x,y,z,w,h,side=false){
        const pt=face(x,y,z,side);
        poly([pt(0,0),pt(w,0),pt(w,h),pt(0,h)],'#1e1e25','#302827',4.2);
        line(pt(0,0),pt(w,0),'#a59881',2.4);
        for(let u=4;u<w;u+=6.6){
            line(pt(u,2),pt(u,h-1),'#545358',3);
            line(pt(u-1,2),pt(u-1,h-1),'#878580',.78);
        }
        line(pt(0,h*.53),pt(w,h*.53),'#352f2d',2.85);
    }
    function rails(x,y,z,span,h=24,side=false,marble=false){
        const pt=face(x,y,z,side),b=marble?'#766f62':teak,f=marble?'#dfd9bb':'#bb7c46';
        const n=Math.ceil(span/23);
        for(let j=0;j<n;j++){
            const u=j*span/n,v=(j+1)*span/n;
            poly([pt(u,2),pt(v,2),pt(v,h*.34),pt(u,h*.34)],b,ink,1);
            line(pt(u,h*.2),pt(v,h*.2),f,1.4);
            for(const [a,b]of [[u,v],[v,u]])line(pt(a,h*.36),pt(b,h*.82),f,1.64);
        }
        for(const t of [h*.34,h*.83]){
            line(pt(0,t),pt(span,t),ink,4.95);
            line(pt(0,t+.5),pt(span,t+.5),f,2.7);
        }
        for(let i=0;i<=n;i++){
            const u=i*span/n;
            line(pt(u,0),pt(u,h),ink,4.95);
            line(pt(u,0),pt(u,h),f,2.5);
            oval(...pt(u,h),2.43,2.8,f,ink,.95);
        }
    }
    function cap(x,y,z,length,side=false,k=1,palette=gray){
        const pt=face(x,y,z,side);
        const a=pt(-2,0),b=pt(length+2,0);
        line(a,b,palette[0],10*k);line(pt(-2,2*k),pt(length+2,2*k),palette[2],4.6*k);
        line(pt(-2,3.3*k),pt(length+2,3.3*k),snow?'#edf0e3':palette[4],1.6*k);
        for(let j=0;j<length;j+=5.7){
            line(pt(j,1.9*k),pt(j,-2.5*k),palette[1],1.7*k);
            oval(...pt(j,-2.5*k),1.4*k,1.3*k,palette[3],palette[0],.62*k);
        }
    }
    // Gable ends are cut to the actual ridge. A stepped fire wall reads
    // distinctly from a northern flush gable or a hip with swept corners.
    function gable(cx,cy,z,w,d,h,style='end',palette=gray){
        const tall=style==='horse',timber=style==='beam';
        const g=face(cx,cy+d,z,true),corner=palette[0];
        const eaves=[g(-w,-1),g(-w,6),g(0,h),g(w,6),g(w,-1)];
        poly(eaves,timber?'#714330':tall?'#c4c1ad':'#948977',ink,2.2);
        if(!tall&&!timber){
            const pale=fade(c,...g(0,h),...g(0,0),'#625345','#9b9079','#b9aa90');
            poly(eaves,pale,ink,2);
            for(let i of [-1,1])line(g(i*w,1),g(0,h-8),'#615949',1.6);
            line(g(-w,1),g(w,1),ink,4.8);line(g(-w,2),g(w,2),'#98683d',2.2);
            roundel(cx,cy+d,z+h*.43,Math.min(10,w*.145),true,true);
        }else if(timber){
            for(let i=-w+5;i<w;i+=6)line(g(i,0),g(i,(h-3)*(1-Math.abs(i/w))),teak,1.4);
            for(const i of [-1,1])line(g(i*w,4),g(0,h),'#c28950',4.7);
            line(g(0,0),g(0,h),ink,5);
            line(g(-w,2),g(w,2),ink,6);
            line(g(-w,3),g(w,3),'#ba905d',2.2);
        }
        const n=Math.ceil(d*.36),edge=[],ridge=[],start=P(cx,cy+d,z+h),end=P(cx,cy-d,z+h);
        for(let i=0;i<=n;i++){
            const y=cy+d-2*d*i/n;
            edge.push(P(cx+w,y,z+5-5*Math.sin(i*Math.PI/n)));
            ridge.push(P(cx,y,z+h));
        }
        const tile=snow?frost:palette;
        const fill=fade(c,...P(cx,cy,z+h),...P(cx+w,cy,z),tile[0],tile[2],tile[3],tile[1]);
        poly([start,end,...edge.slice().reverse()],fill,corner,2.8);
        for(let i=0;i<=n;i++){
            const [x,y]=ridge[i],[u,v]=edge[i];
            const rib=[[x,y],[x+(u-x)*.43,y+(v-y)*.43+6],[x+(u-x)*.77,y+(v-y)*.77+4],[u,v]];
            poly(rib,null,tile[0],2.5);
            poly(rib.map(([x,y])=>[x+.9,y-1]),null,tile[i%4?3:4],1.27);
        }
        tileCourse(c,start,end,edge,1,tile,false,q.seed||0,snow);
        if(snow){
            for(let i=1;i<edge.length;i++){
                const pt=(k,t)=>[ridge[k][0]*(1-t)+edge[k][0]*t,ridge[k][1]*(1-t)+edge[k][1]*t+3];
                poly([ridge[i-1],ridge[i],pt(i,.68+r()*.26),pt(i-1,.82+r()*.17)],'#e0ebebcc',null);
            }
        }
        poly(edge,null,tile[0],5);poly(edge.map(([x,y])=>[x,y-1.9]),null,tile[3],1.82);
        for(const p of edge)oval(p[0],p[1]+1,1.92,1.8,tile[3],tile[0],.9);
        cap(cx,cy-d,z+h,2*d,false,.95,tile);
        if(tall){
            const pts=[g(-w,-4)],parts=[-w,-w*.63,-w*.26,w*.26,w*.63,w],heights=[h*.6,h*.92,h+12,h*.92,h*.6];
            for(let k=0;k<5;k++)pts.push(g(parts[k],heights[k]),g(parts[k+1],heights[k]));
            pts.push(g(w,-4));
            poly(pts,fade(c,...g(0,h),...g(0,0),'#969790','#d8d4c3','#b1af9e'),ink,1.83);
            for(let k=0;k<5;k++){
                const v=heights[k],l=parts[k],s=parts[k+1]-l;
                if(k)line(g(l,heights[k-1]),g(l,v),corner,2.12);
                cap(cx+l,cy+d,z+v,s,true,.98,palette);
                line(g(l,v-7),g(l+s,v-7),'#746d5f',1.7);
                line(g(l,v-8.9),g(l+s,v-8.9),'#e6dec0',1.8);
            }
            roundel(cx,cy+d,z+h*.56,Math.min(11,w*.17),true);
        }else{
            for(const s of [-1,1]){
                line(g(0,h),g(s*w,3),corner,6.6);
                line(g(0,h+1),g(s*w,4),snow?'#eaf3ea':tile[3],2.6);
            }
        }
    }
    function hip(x,y,z,w,d,h,ridge,scale=1,tile=gray){
        at(x,y,0,()=>roof(w,d,z,h,ridge,scale,snow?frost:tile));
    }
    function reed(x,y,z,h=77,flower=false){
        const [X,Y]=P(x,y,z);
        shade(c,X,Y,25,9,.5);
        oval(X,Y-3,17,6,'#605851',ink,1.44);
        for(let k=0;k<5;k++){
            const top=[X+(r()-.47)*45,Y-h*(.47+r()*.65)];
            const base=[X+(r()-.5)*12,Y-3];
            line(base,top,'#333f27',2.2);
            line([base[0]+1,base[1]],[top[0]+.7,top[1]],'#949c53',.85);
            for(let j=1;j<=5;j++){
                const f=.17*j+.1,ax=base[0]*(1-f)+top[0]*f,ay=base[1]*(1-f)+top[1]*f;
                const d=(j%2?-1:1)*(4+r()*9);
                line([ax,ay],[ax+d,ay-6],'#494827',1);
                for(let v=-1;v<=1;v++){
                    const x0=ax+d,y0=ay-6,t=v*7;
                    poly([[x0,y0],[x0+d*.48,y0+t*.5-5],[x0+d*1.2,y0+t-4],[x0+d*.6,y0+t*.5-1]],['#415136','#668347','#899752'][(j+v)%3],'#3a4529',.51);
                }
                if(flower&&j>2&&r()>.4)oval(ax+d,ay-6,3.2,2.6,'#ebae8e','#84332a',1.2);
            }
        }
    }
    return {...a,at,ground,steps,body,face,masonry,post,door,roundel,grille,rails,cap,gable,hip,reed,
        gray,green,brown,blue,gold,frost,lime,wattle,red,stone,timber,slate,ink,teak,sun};
}
