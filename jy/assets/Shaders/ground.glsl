// Fine, irregular planes of slate. The two closest seeds split each vein
// into a bright side, a narrow ink seam and a broad weathered face.
vec3 seam(vec2 p){
    vec2 cell=floor(p),local=fract(p);
    float d0=7.,d1=7.,tone=.5;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 v=vec2(x,y);
        vec2 mark=cell+v;
        vec2 d=v+.12+.76*vec2(hash(mark),hash(mark+17.5))-local;
        float f=dot(d,d);
        if(f<d0){d1=d0;d0=f;tone=hash(mark-12.6);}
        else if(f<d1)d1=f;
    }
    return vec3(sqrt(d1)-sqrt(d0),tone,sqrt(d0));
}
vec3 rockRelief(vec2 w,float elevation,vec4 data,float side){
    int kind=int(data.x+.5), tint=int(data.w+.5);
    vec2 p=kind==22?w*vec2(1.,1.76):vec2(w.x,elevation+w.y*.17);
    float split=fn(p*.033);
    p+=vec2(4.4*split,fn(p*.089)*1.35);
    float coarse=fn(p*.19),fine=fn(p*.81),l=hash(floor(p*3.4));
    vec3 stone=vec3(.40,.305,.247);
    if(tint==1)stone=vec3(.34,.389,.416);
    if(tint==2)stone=vec3(.49,.349,.221);
    vec3 dark=vec3(.070,.078,.096);
    if(kind==22){
        vec3 s=seam(p*vec2(.071,.105));
        float edge=1.-smoothstep(.017,.056,s.x);
        float rim=smoothstep(.019,.047,s.x)*(1.-smoothstep(.047,.086,s.x));
        vec3 face=stone*(.47+s.y*.42+(coarse-.5)*.26);
        face+=.028*(fine-.5)+.035*(l-.5);
        face=mix(face,dark*.7,edge*.8)+rim*.102;
        return mix(dark*(.67+.38*split),face,data.z*(.62+.37*split));
    }
    // Vertical fracture lines and flatter intersecting shelves.
    vec2 band=vec2(p.x*.129+p.y*.022,p.y*.044);
    vec3 s=seam(band);
    float edge=1.-smoothstep(.016,.046,s.x);
    float rim=smoothstep(.018,.046,s.x)*(1.-smoothstep(.046,.092,s.x));
    float fold=fn(vec2(p.x*.14+p.y*.021,p.y*.052));
    float stepTone=floor(6.*fold)/6.;
    float lichens=smoothstep(.61,.76,split*.57+.33*coarse+.1*fine);
    float lit=data.z>1.6?1.06:data.z>.32?.87:.57;
    vec3 face=stone*(.54+s.y*.31+stepTone*.69);
    face+=vec3(.118,.094,.066)*(1.-smoothstep(.0,.47,s.z));
    face+=.076*(coarse-.5)+.035*(fine-.5);
    face=mix(face,vec3(.23,.37,.27),lichens*.55);
    face=mix(face,dark,edge*.77)+rim*vec3(.13,.101,.08);
    face*=smoothstep(0.,.22,side)*.35+.65;
    face=mix(face,dark,.50*smoothstep(.73,1.,side));
    if(side>.985)face=mix(face,dark,.76);
    return face*lit+.028*(l-.5);
}
vec3 cavernFloor(vec2 p,bool gray){
    float t=fn(p*vec2(.037,.077));
    float n=fn(p*vec2(.27,.54));
    float f=fn(p*vec2(.98,2.3));
    p+=vec2(n,t)*1.3;
    vec3 s=seam(p*vec2(.145,.295));
    float crack=(1.-smoothstep(.016,.053,s.x))*smoothstep(.43,.77,t);
    float grit=.084*(n-.5)+.058*(f-.5)+.105*(s.y-.5);
    vec3 c=mix(vec3(.244,.20,.186),vec3(.51,.389,.281),t);
    if(gray)c=mix(vec3(.198,.239,.25),vec3(.45,.47,.48),t*.75+n*.25);
    c+=grit-.095*crack;
    float stones=smoothstep(.858,.902,s.y);
    c+=stones*(1.-smoothstep(.08,.35,s.z))*.155;
    return c;
}
// Terrain is painted in world coordinates; no repeated bitmap floor cells.
uniform sampler2D terrain;
vec3 meadow(vec2 p,float warm,float snow){
    float m=fn(p*vec2(.030,.056));
    float tufts=fn(p*vec2(.138,.291));
    float hills=fn(p*.008);
    vec3 low=mix(vec3(.155,.328,.244),vec3(.245,.398,.277),hills);
    vec3 high=mix(vec3(.485,.625,.341),vec3(.668,.685,.348),hills);
    float moss=.24*tufts+.67*m+.13*fn(p*vec2(.5,1.));
    vec3 grass=mix(low,high,smoothstep(.07,.96,moss));
    vec2 field=p*vec2(.405,.713);
    field.x+=sin(p.y*.36)*.32;
    vec2 id=floor(field);
    float h=hash(id);
    vec2 loc=fract(field)-.5+.46*(vec2(h,hash(id+8.))-vec2(.5));
    float roll=hash(id+2.66);
    loc.x+=loc.y*(roll-.59)*1.21;
    float blades=1.-smoothstep(.045,.175,length(loc*vec2(1.72,.49)));
    float patchiness=smoothstep(.21,.81,fn(p*vec2(.074,.12)+vec2(.12,-.43)));
    grass+=(h-.5)*(.012+.185*blades)*(.31+.69*patchiness);
    float cluster=fn(p*vec2(.17,.36));
    grass+=vec3(.145,.128,.048)*smoothstep(.64,.8,cluster)*(.14+blades*.75);
    grass+=vec3(.018,.018,.027)*fn(p*vec2(.61,.93));
    vec2 tu=p*vec2(.071,.115);
    vec2 a=floor(tu);
    vec2 pos=fract(tu)-.5+.45*(vec2(hash(a),hash(a+18.5))-.5);
    if(hash(a+3.)>.59){
        vec2 cl=pos*vec2(.67,.87);
        float sign=hash(a+1.)-.5;
        float sprig=0.;
        for(int j=0;j<4;j++){
            float k=float(j)-1.5;
            float u=length(vec2((cl.x+.032*k+(sign+k*.32)*cl.y)*3.5,cl.y*.66));
            sprig+=1.-smoothstep(.019,.078,u);
        }
        grass+=sprig*vec3(.06,.075,.035)*(.25+.78*patchiness);
    }
    float dust=fn(p*vec2(.066,.133))*.72+fn(p*vec2(.46,.79))*.24;
    vec3 road=mix(vec3(.565,.381,.242),vec3(.895,.764,.48),dust);
    vec2 g=p*vec2(.4,.75);
    vec2 pebble=fract(g)-.5+.33*(vec2(hash(floor(g)+1.2),hash(floor(g)+8.2))-.5);
    float d=length(pebble*vec2(.8,1.2));
    float weight=smoothstep(.84,.96,hash(floor(g)));
    road+=weight*(.10*(1.-smoothstep(.1,.33,d))-.08*(1.-smoothstep(.1,.43,length(pebble-vec2(.06,.14)))));
    // A smooth mask keeps the shoulders of the road continuous. Tile IDs
    // are never used for colour changes at a cell boundary.
    float grit=fn(p*vec2(.78,1.49)+vec2(.24,.8));
    float soil=smoothstep(.235,.515,warm+.24*(tufts-.5)+.21*(m-.54)+.052*(grit-.5));
    float verge=4.*soil*(1.-soil);
    road+=vec3(.062,.055,.038)*((grit-.48)*.64+(tufts-.5)*.46);
    road*=1.-verge*(.037+.09*blades);
    grass+=vec3(.116,.104,.038)*verge*blades;
    vec3 col=mix(grass,road,soil);
    if(snow>.01){
        vec3 white=mix(vec3(.63,.765,.83),vec3(.99,.975,.95),m*.8+.22*tufts);
        white+=(h-.5)*.034;
        col=mix(col,white,smoothstep(.28,.58,snow+.38*(m-.5)+.18*(tufts-.5)));
    }
    return col;
}
vec3 stonework(vec2 xy,int kind,vec2 p){
    vec2 tile=xy;
    if(kind==6)tile.y*=3.;
    if(kind==7)tile.x*=3.;
    tile+=.0022*vec2(fn(p*4.),fn(p*4.+.27));
    vec2 u=fract(tile);
    vec2 e=min(u,1.-u);
    float edge=min(e.x,e.y);
    float n=hash(floor(tile));
    float vary=fn(p*vec2(.19,.43));
    vec3 floorColor;
    if(kind==7) {
        float grain=fn(tile*vec2(12.,.42));
        floorColor=mix(vec3(.30,.147,.096),vec3(.658,.383,.215),grain*.4+.24*vary+.32*n);
    }else{
        vec3 a=kind==9?vec3(.43,.33,.259):vec3(.271,.28,.294);
        vec3 b=kind==9?vec3(.729,.61,.46):vec3(.548,.563,.525);
        floorColor=mix(a,b,n*.51+.16*vary+.38*fn(p*vec2(.035,.079)));
    }
    float w=(kind==6||kind==7)?.027:.013;
    floorColor*=.60+.4*smoothstep(.0,w+.008,edge);
    float rim=(1.-smoothstep(w*.5,w*2.15,edge))*smoothstep(w*.15,w,edge);
    floorColor+=rim*(min(u.x,u.y)<.1?.081:-.042);
    floorColor+=(hash(floor(p*vec2(3.1,5.3)))-.5)*.034;
    if(kind==6||kind==8){
        float wear=fn(p*vec2(.096,.28));
        float grain=fn(p*vec2(.38,.78));
        float corner=(1.-smoothstep(.002,.047,edge))*(1.-smoothstep(.023,.23,max(e.x,e.y)));
        floorColor*=1.-corner*.17-.09*pow(wear,2.);
        floorColor+=vec3(.033,.028,.023)*(grain-.4);
        // Chipped slate near the joint and scattered flecks of quartz.
        float chip=(1.-smoothstep(.003,.045,edge))*smoothstep(.43,.69,grain);
        floorColor+=vec3(.047,.034,.021)*chip;
        vec2 fnc=fract(p*vec2(.262,.48))-.5;
        float fl=smoothstep(.89,.98,hash(floor(p*vec2(.262,.48))));
        floorColor+=fl*.09*(1.-smoothstep(.04,.19,length(fnc*vec2(.74,1.56))));
    }
    if(kind==10)floorColor*=.58;
    return floorColor;
}
vec3 woven(vec2 q,int id){
    vec2 a=abs(fract(q)-.5);
    float weave=cos(q.x*6.283*4.)*cos(q.y*6.283*4.);
    float dots=smoothstep(.64,.88,weave);
    vec3 col=mix(vec3(.50,.10,.102),vec3(.73,.178,.123),fn(q*.62));
    col+=dots*vec3(.087,.044,.005);
    float border=.5-max(a.x,a.y);
    if(orthogonal==1){
        // The rectangular court uses one carpet. Thin brass stitching runs
        // around its perimeter and stops at contiguous pieces of fabric.
        vec2 c=floor(q)+.5;
        vec2 dir=sign(fract(q)-.5);
        bool nextX=abs(texture(terrain,(c+vec2(dir.x,0.))/64.).r-.333333)<.01;
        bool nextY=abs(texture(terrain,(c+vec2(0.,dir.y))/64.).r-.333333)<.01;
        border=min(nextX?1.:.5-a.x,nextY?1.:.5-a.y);
        if(nextX&&nextY&&abs(texture(terrain,(c+dir)/64.).r-.333333)>.01)
            border=length(.5-a);
    }else if(id==587||id==694||id==330)border=1.;
    if(border<.08){
        float stripe=(1.-smoothstep(.025,.034,border))+smoothstep(.049,.055,border);
        col=mix(vec3(.87,.588,.228),col,clamp(stripe,0.,1.));
    }
    return col;
}
// Two puzzles use the same kind of raised stone. A concealed swamp
// path (497) must look just like the mud until an event exposes it (495).
// The island's stepping stones (494) remain in place while the crocodile
// event restores the adjacent cell to water.
vec3 steppingStone(vec3 underneath,vec2 p,vec2 tile,bool swamp){
    vec2 uv=fract(tile)-.5;
    vec2 iso=vec2(p.x/36.+p.y/18.,-p.x/36.+p.y/18.);
    float seed=hash(floor(iso+.49));
    vec2 q=uv+vec2(.046)+(seed-.5)*vec2(.06,-.06);
    vec2 r=abs(q);
    float f=fn(p*vec2(.32,.53));
    float n=fn(p*vec2(.12,.25));
    float edge=max(max(r.x,r.y),(r.x+r.y)*.714);
    edge+=.027*(n-.5)+.031*(f-.5);
    vec2 s=abs(q-vec2(.089));
    float footprint=max(max(s.x,s.y),(s.x+s.y)*.714);
    float shadow=(1.-smoothstep(.31,.39,footprint));
    float top=1.-smoothstep(.297,.316,edge);
    float wall=1.-smoothstep(.293,.323,footprint);
    vec3 base=underneath*(1.-.37*shadow);
    vec3 side=mix(vec3(.122,.12,.129),vec3(.272,.226,.201),n*.47+f*.36);
    base=mix(base,side,wall);
    vec3 light=swamp?vec3(.846,.736,.544):vec3(.744,.785,.768);
    vec3 dark=swamp?vec3(.401,.324,.252):vec3(.352,.387,.399);
    vec3 cap=mix(dark,light,n*.38+.35*f+seed*.14+.15);
    cap+=smoothstep(.246,.303,edge)*(-.03-.42*(q.x+q.y));
    cap+=.14*smoothstep(.285,.296,edge);
    float crack=abs(q.x+.41*q.y+.055*f-.042);
    cap-=.132*(1.-smoothstep(.004,.02,crack))*smoothstep(.046,.224,q.y);
    cap=mix(cap,vec3(.349,.421,.236),smoothstep(.46,.78,n*.68+f*.46)*smoothstep(.222,.296,edge)*.52);
    return mix(base,cap,top);
}
// An exposed cellar stair. The leading lip catches light from the room,
// with progressively narrower and cooler treads as the passage descends.
vec3 cellar(vec2 p,vec2 tile){
    vec2 uv=clamp(fract(tile),vec2(0.),vec2(1.));
    vec2 edge=min(uv,1.-uv);
    float border=min(edge.x,edge.y);
    float mineral=.48*fn(p*vec2(.57,.74))+.34*fn(p*.23)+.18*hash(floor(p*2.7));
    float rough=border+(mineral-.5)*.018;
    vec3 col=vec3(.073,.066,.057);
    if(rough<.11){
        bool crossbar=edge.x<edge.y;
        float grain=fn((crossbar?p.xy:p.yx)*vec2(.18,.67));
        float light=(crossbar&&uv.x>.5)||(!crossbar&&uv.y<.5)?.92:.68;
        vec3 oak=mix(vec3(.30,.175,.096),vec3(.69,.475,.28),grain*.54+mineral*.43);
        col=oak*light;
        col*=.45+.55*smoothstep(.0,.021,rough);
        col+=vec3(.19,.152,.091)*(1.-smoothstep(.001,.012,abs(rough-.025)));
        col*=1.-.55*smoothstep(.082,.104,rough);
        if(max(edge.x,edge.y)<.103){
            float d=length(edge-.055);
            col=mix(col,vec3(.16,.109,.073),1.-smoothstep(.018,.027,d));
            col=mix(col,vec3(.85,.65,.358),1.-smoothstep(.009,.017,d));
        }
        return col;
    }
    float depth=(.90-uv.x)*1.25;
    float side=edge.y-.115;
    vec3 shade=mix(vec3(.047,.051,.059),vec3(.134,.119,.098),mineral);
    float projection=side+.014*uv.x-.135*depth;
    float bottom=smoothstep(.715,1.,depth);
    if(projection<0.){
        float joint=abs(fract(uv.x*6.+.15)-.5);
        col=shade*(uv.y<.5?1.2:.78);
        col+=vec3(.064,.054,.045)*smoothstep(.067,.3,joint);
    }else{
        float stepNo=5.*(depth*.80+.20*depth*depth);
        float v=fract(stepNo);
        vec3 rock=mix(vec3(.32,.317,.296),vec3(.63,.576,.471),mineral);
        rock*=1.-.09*hash(vec2(floor(stepNo),1.3));
        // A dark riser under each pale stone edge.
        float face=smoothstep(.52,.58,v)*(1.-smoothstep(.91,1.,v));
        col=rock*(1.-.7*face);
        col+=vec3(.18,.155,.111)*(1.-smoothstep(.015,.105,abs(v-.48)));
        col*=.63+.37*smoothstep(0.,.063,projection);
    }
    col=mix(shade*.30,col,1.-smoothstep(.03,1.02,depth));
    return col*(1.-.65*bottom);
}
// Dark oxbows between rafts of silt. All variation is anchored in the
// landscape and is independent of which bog cells can be crossed.
vec3 mire(vec2 p){
    float drift=fn(p*vec2(.024,.051));
    float grain=fn(p*vec2(.15,.30));
    float fleck=fn(p*vec2(.49,1.0));
    float current=fn(p*vec2(.091,.61)+vec2(.17*time,drift*.71+grain*.34));
    float flood=drift+.27*(grain-.5)+.084*(fleck-.5);
    vec3 silt=mix(vec3(.215,.183,.148),vec3(.440,.352,.227),.68*grain+.27*fleck);
    silt=mix(silt,vec3(.253,.300,.159),.51*smoothstep(.20,.41,flood));
    vec3 pool=mix(vec3(.097,.219,.211),vec3(.201,.343,.267),.62*current+.26*grain);
    pool+=vec3(.121,.149,.111)*smoothstep(.764,.896,current)*(.48+.52*fleck);
    float algae=smoothstep(.58,.78,.7*grain+.3*fleck)*(1.-smoothstep(.54,.74,flood));
    pool=mix(pool,vec3(.353,.405,.191),algae*.63);
    vec2 mat=p*vec2(.361,.69)+vec2(.45*grain,.53*drift);
    vec2 seed=floor(mat);
    float h=hash(seed);
    vec2 piece=fract(mat)-.5+.68*vec2(h-.5,hash(seed+4.7)-.5);
    float span=.058+.105*h;
    float flecks=smoothstep(.18,.32,h)*(1.-smoothstep(span*.52,span,length(piece*vec2(.87,1.17))));
    pool+=algae*flecks*vec3(.241,.206,.106);
    vec3 body=mix(silt,pool,smoothstep(.317,.422,flood));
    float lip=1.-smoothstep(.008,.052,abs(flood-.353));
    body+=lip*vec3(.118,.116,.066)*(grain-.55+fleck*.55);
    body+=vec3(.079,.065,.046)*(fleck-.5)*(1.-smoothstep(.332,.448,flood));
    return body;
}
vec3 landscape(vec2 p,vec2 tile,int kind,int id,float shade){
    vec4 cell=texture(terrain,tile/64.);
    if(kind==11)return mix(vec3(.089,.117,.137),vec3(.172,.199,.213),fn(p*.03));
    if(kind==5)return woven(tile,id);
    if(id==493)return cellar(p,tile);
    if(id==494)return steppingStone(water(p,vec3(0.),0.),p,tile,false);
    if((id>=675 && id<=678)||(id>=683&&id<=693))return cavernFloor(p,id>=683&&id<=689);
    vec2 iso=vec2(p.x/36.+p.y/18.,-p.x/36.+p.y/18.);
    if(kind>=6&&kind!=9)return stonework(iso+.46,kind,p);
    // Local maps keep lake coverage in green and bog coverage in alpha.
    // Both fields are filtered across cell boundaries before painting the bank.
    bool bog=cell.a>0.;
    float v=max(cell.g,cell.a);
    float t=0.,ripple=0.,grit=0.,coast=0.;
    vec3 resultColor=vec3(0.);
    if(v>0.){
        resultColor=bog?mire(p):water(p,vec3(0.),0.);
        t=fn(p*vec2(.052,.115))-.5;
        ripple=fn(p*vec2(.19,.31)+time*.13)-.5;
        grit=fn(p*vec2(.32,.59))-.5;
        coast=v+t*.26+grit*.114;
    }
    if(coast<.8){
        // Compact earth (188) and open path (255) share one continuous field.
        float packedSoil=smoothstep(.31,.69,cell.r)*(1.-smoothstep(.75,.985,cell.r));
        vec3 ground=meadow(p,cell.r,cell.b);
        ground*=mix(vec3(1.),vec3(.80,.755,.71),packedSoil);
        if(coast>.14){
            // A sunlit clay lip on one side, a darker undercut on the other.
            // Keep the land contour stationary while moving the glints over it.
            vec4 toward=texture(terrain,(tile+.075)/64.);
            float slope=clamp(((bog?toward.a:toward.g)-v)*11.,-1.,1.);
            float beach=smoothstep(.27,.72,.46+.66*t+.27*grit-.22*slope);
            vec3 shallows=bog?vec3(.237,.306,.194):vec3(.327,.553,.433);
            float glint=smoothstep(.19,.71,.49+ripple*.78+grit*.38+t*.23);
            float lip=1.-smoothstep(.008,.049,abs(coast-.511+.034*ripple));
            vec3 wash=mix(shallows+grit*.083,resultColor,smoothstep(.48,.8,coast));
            wash+=vec3(.243,.252,.164)*lip*glint*(bog?.48:1.);
            vec3 bank=mix(vec3(.267,.205,.166),vec3(.626,.534,.357),.47+grit*.64+t*.39);
            float wet=smoothstep(.264-.081*beach,.401,coast);
            ground=mix(ground,bank,wet*(.53+.42*beach));
            ground*=1.-(.21+.18*slope)*smoothstep(.34,.463,coast);
            float fringe=smoothstep(.32,.45,coast)*(1.-smoothstep(.45,.54,coast));
            ground=mix(ground,wash,smoothstep(.433,.477,coast));
            ground+=fringe*vec3(.147,.166,.091)*smoothstep(.55,.79,.49+grit*.85+t*.61);
        }
        resultColor=ground;
    }
    if(id==495)return steppingStone(resultColor,p,tile,true);
    return resultColor;
}

// WMP021 only. The four cells of the bronze censer meet at (31.5,29.5).
// Measure in floor cells before perspective so the inlay never slides as
// the native camera moves between two actors.
float courtCarving(vec2 p){
    float radius=length(p),a=atan(p.y,p.x+.00001);
    // Each lotus petal has a rounded base, folded edge and pointed tip.
    float angle=(fract(a*1.273239545+.5)-.5)*.78539816;
    vec2 petal=vec2(cos(angle),abs(sin(angle)))*radius;
    float t=clamp((petal.x-1.05)/2.83,0.,1.);
    float width=sqrt(max(.0,t*(1.-t)))*1.58*(1.21-.66*t);
    float leaf=max(max(1.07-petal.x,petal.x-3.88),abs(petal.y-width)-.021);
    float fold=max(max(1.54-petal.x,petal.x-3.56),abs(petal.y-width*.69)-.012);
    float vein=max(max(2.45-petal.x,petal.x-3.84),petal.y-.015);
    float d=min(min(leaf,fold),vein);
    // A second narrow whorl fills the spaces between the main petals.
    float q=.39269908-abs(angle),x=cos(q)*radius,y=sin(q)*radius;
    float small=max(max(2.23-x,x-3.73),abs(y-.40*sin((x-2.23)*2.0944))-.018);
    d=min(d,small);
    d=min(d,abs(radius-1.19)-.034);
    d=min(d,abs(radius-1.31)-.016);
    d=min(d,abs(radius-3.98)-.019);
    d=min(d,abs(radius-4.08)-.037);
    d=min(d,abs(radius-4.63)-.031);
    d=min(d,abs(radius-4.74)-.012);
    // Recessed lozenges in the border. Keep the pattern below the grid.
    float repeatX=abs(fract(a*5.09295818+.5)-.5);
    float crosses=abs(repeatX+.5*abs(radius-4.355)*4.9-.43)-.033;
    d=min(d,max(crosses,abs(radius-4.355)-.182));
    d=min(d,length(vec2(repeatX*.82,radius-4.355))-.043);
    return d;
}
vec3 arenaStone(vec3 col,vec2 point){
    vec2 p=(point-vec2(181.,657.5))*vec2(1.,2.)/25.455844;
    float r=length(p);
    float wear=fn(p*1.23+57.);
    float fleck=fn(p*14.71);
    float buff=fn(p*vec2(3.51,6.23)+fleck*.27);
    float scuff=smoothstep(.47,.95,buff*.38+wear*.62);
    col=col*vec3(.92,.99,1.035)+vec3(.003,.006,.014);
    col+=.048*(buff-.5)+.024*(fleck-.5)+.040*(wear-.5);
    float gravel=seam(p*1.16+fleck*.028).x;
    float crack=(1.-smoothstep(.002,.019,gravel))*smoothstep(.46,.82,wear);
    col-=vec3(.089,.075,.069)*crack;
    if(r<4.86){
        // Low oblique light on the lower lip of the incised lines.
        vec2 q=p+(fleck-.5)*.015+(wear-.5)*.029;
        float v=courtCarving(q);
        float ink=1.-smoothstep(-.007,.012,v);
        float glint=1.-smoothstep(-.006,.014,courtCarving(q-vec2(.011,.028)));
        float carry=clamp(.93-.65*scuff+.28*(fleck-.5),.17,1.);
        float bronze=smoothstep(4.07,4.11,r)*(1.-smoothstep(4.60,4.64,r));
        col+=vec3(.049,.011,-.022)*bronze*carry;
        col+=vec3(.09,.087,.064)*max(0.,glint-ink*.83)*carry;
        col-=vec3(.147,.133,.125)*ink*carry;
        col-=vec3(.026,.018,.009)*(1.-smoothstep(3.96,4.08,r));
    }
    float border=smoothstep(6.38,10.23,r);
    float moss=smoothstep(.54,.84,wear*.67+buff*.33)*border;
    col=mix(col,vec3(.243,.285,.189),moss*.58);
    return col*(1.-.072*border);
}
