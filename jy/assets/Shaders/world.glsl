// Outer-map ground painting. p is absolute projected world position. All
// surface variation stays anchored to it as the camera crosses tile boundaries.
float wBand(float x,float center,float radius,float soft){
    return 1.-smoothstep(radius,radius+soft,abs(x-center));
}
float wSegment(vec2 q,vec2 target){
    float projection=clamp(dot(q,target)/dot(target,target),0.,1.);
    return length(q-target*projection);
}
float wRoad(int mask,vec2 q){
    // These four bends are true arcs, tangent to the neighbouring trails.
    if(mask==5||mask==6||mask==9||mask==10){
        vec2 corner=vec2((mask&1)!=0?-.5:.5,(mask&4)!=0?-.5:.5);
        return abs(length(q-corner)-.5);
    }
    float d=1.;
    if((mask&1)!=0)d=min(d,wSegment(q,vec2(-.5,0.)));
    if((mask&2)!=0)d=min(d,wSegment(q,vec2( .5,0.)));
    if((mask&4)!=0)d=min(d,wSegment(q,vec2(0.,-.5)));
    if((mask&8)!=0)d=min(d,wSegment(q,vec2(0., .5)));
    return d;
}
int wRoadMask(ivec2 index){
    return int(texelFetch(terrain,index,0).a*255.+.5)&15;
}
float wLane(int mask,vec2 tile,vec2 a,float scatter){
    ivec2 home=ivec2(floor(tile));
    vec2 q=fract(tile)-.5;
    // Soften a run of alternating quarter turns into one continuous trail.
    // Adjacent bends always meet at the authored cell boundary.
    float d=wRoad(mask,q);
    if(mask==5||mask==6||mask==9||mask==10){
        float sx=(mask&1)!=0?-1.:1.,sy=(mask&4)!=0?-1.:1.;
        int xx=wRoadMask(home+ivec2(int(sx),0));
        int yy=wRoadMask(home+ivec2(0,int(sy)));
        int reverse=(mask^15);
        float diagonal=abs(q.x*sx+q.y*sy-.5)*.70710678;
        float smoothX=xx==reverse?1.:0.,smoothY=yy==reverse?1.:0.;
        float eased=mix(smoothX,smoothY,smoothstep(-.29,.29,q.y*sy-q.x*sx));
        d=mix(d,diagonal,.43*eased);
    }
    // A dead end is a rounded patch of trampled earth.
    if(q.x>.24&&(mask&2)!=0&&(wRoadMask(home+ivec2(1,0))&1)==0)
        d=max(d,length(q-vec2(.238,0.)));
    if(q.x<-.24&&(mask&1)!=0&&(wRoadMask(home-ivec2(1,0))&2)==0)
        d=max(d,length(q+vec2(.238,0.)));
    if(q.y>.24&&(mask&8)!=0&&(wRoadMask(home+ivec2(0,1))&4)==0)
        d=max(d,length(q-vec2(0.,.238)));
    if(q.y<-.24&&(mask&4)!=0&&(wRoadMask(home-ivec2(0,1))&8)==0)
        d=max(d,length(q+vec2(0.,.238)));
    float edge=fn(a*vec2(.42,.63)+scatter*.13);
    return d+.047*(edge-.5);
}
float wDamp(vec2 tile){
    vec2 p=tile-.5;
    ivec2 corner=ivec2(floor(p));
    vec2 weights=smoothstep(.03,.97,fract(p));
    vec2 total=vec2(0.);
    for(int i=0;i<2;i++)for(int j=0;j<2;j++){
        int id=int(texelFetch(terrain,corner+ivec2(i,j),0).a*255.+.5);
        float k=(i==0?1.-weights.x:weights.x)*(j==0?1.-weights.y:weights.y);
        if((id&32)!=0)total+=vec2((id&16)==0?0.:1.,1.)*k;
    }
    return total.x/max(total.y,.01);
}
vec3 wLagoon(vec2 xy,float edge,float frost,float variation){
    vec2 q=xy;
    q.y+=.82*sin(.038*q.x+.34*time)+.42*sin(.116*q.x-.52*time);
    float wave=fn(q*vec2(.013,.126)+vec2(time*.17,.074*time));
    float fleck=fn(q*vec2(.072,.52)-vec2(.143,.251)*time);
    float swell=fn(q*vec2(.010,.017)-vec2(.022,.025)*time);
    float deep=smoothstep(.50,.885,edge)*(.65+.29*swell);
    vec3 shallows=mix(vec3(.248,.618,.562),vec3(.538,.743,.793),frost);
    vec3 navy=mix(vec3(.035,.264,.339),vec3(.204,.393,.551),frost);
    vec3 sea=mix(shallows,navy,deep);
    sea+=vec3(.014,.063,.052)*(variation-.27);
    sea+=vec3(.057,.084,.070)*(smoothstep(.48,.72,.32*fleck+.68*wave)-.3);
    float line=wBand(.50*fleck+.40*wave+.10*swell,.68,.003,.018)*smoothstep(.32,.65,fleck);
    sea+=vec3(.080,.126,.113)*line*(.25+.60*fleck);
    sea+=vec3(.064,.093,.082)*smoothstep(.59,.85,variation+.082*wave);
    float peak=smoothstep(.75,.87,fleck*.71+wave*.29);
    sea+=vec3(.43,.48,.44)*peak*(.15+.29*swell);
    // Sparse long, broken moon-white brush marks.
    vec2 field=q*vec2(.061,.192)+vec2(.052*time,.03*time);
    vec2 id=floor(field);
    vec2 pq=fract(field)-.5;
    float row=hash(id);
    pq.y+=.58*(row-.5)+.033*sin(pq.x*9.+row*12.);
    float crest=1.-smoothstep(.68,1.,length(pq*vec2(2.7+row*3.,20.)));
    sea+=vec3(.36,.48,.41)*crest*smoothstep(.51,.85,hash(id+11.12))*(.68+.31*sin(time*1.37+row*37.));
    // Distinct ice in the far north, edged in blue and crazed with white.
    float cracks=1.-smoothstep(.005,.019,abs(fn(xy*vec2(.045,.071)+.25*variation)-.5));
    vec3 ice=vec3(.467,.652,.764)+.125*variation+.074*wave+cracks*.123;
    sea=mix(sea,ice,frost*.66);
    return sea;
}
vec3 wGrass(vec2 a,float blend,float broad,float tuft,float grain){
    vec3 base=mix(vec3(.152,.354,.241),vec3(.276,.478,.270),broad);
    vec3 light=mix(vec3(.397,.606,.295),vec3(.624,.675,.341),smoothstep(.22,.82,broad));
    vec3 grass=mix(base,light,smoothstep(.21,.86,blend));
    // Broken flecks on broad, gently stepped regions give the ground a
    // painted surface. All the strokes run across, rather than along, the grid.
    float textureBias=fn(a*vec2(.235,.412));
    vec2 stroke=a*vec2(.202,.541);
    stroke.x+=a.y*.046;
    stroke.y+=.83*tuft+.31*textureBias+.36*sin(a.x*.18+a.y*.27);
    float leaf=fn(stroke);
    float dab=smoothstep(.55,.69,leaf)-smoothstep(.80,.93,leaf);
    float edge=smoothstep(.48,.58,textureBias*.33+tuft*.67);
    grass+=.023*(grain-.5)+.033*(textureBias-.5);
    grass+=vec3(.037,.036,.015)*(edge-.46);
    grass+=vec3(.033,.037,.016)*(dab-.29)*(.6+tuft);
    grass+=vec3(.044,.047,.012)*(smoothstep(.35,.48,blend)-.57);
    // Little tufts use three bowed tapered strokes. Sparse, uneven scatter
    // avoids a fine repeated dot pattern when zoomed out.
    vec2 cell=a*vec2(.153,.231);
    vec2 z=floor(cell);
    float r=hash(z+7.1);
    vec2 loc=fract(cell)-.5+.56*(vec2(r,hash(z+4.64))-.5);
    loc.x+=.24*loc.y+(r-.5)*loc.y;
    float pic=0.;
    if(hash(z+1.)>.22){
        for(int i=0;i<3;i++){
            float dir=float(i)-1.;
            float part=.142+.071*hash(z+dir*4.);
            float y=clamp((.064-loc.y)/part,0.,1.);
            float d=abs(loc.x-dir*(.015+.056*y+.032*y*y));
            pic=max(pic,(1.-smoothstep(.010,.030,d*(.8+y)))*smoothstep(-.006,.02,y)*(1.-smoothstep(.87,1.,y)));
        }
    }
    grass+=vec3(.168,.177,.095)*pic*mix(-.69,1.,smoothstep(.26,.71,tuft+.37*(r-.5)));
    if(leaf>.32&&hash(z-45.71)>.946&&r>.17){
        vec2 bud=loc+vec2(.024,.135);
        float petal=1.-smoothstep(.023,.053,length(bud*vec2(1.35,1.)));
        grass+=vec3(.32,.245,.127)*petal;
    }
    return grass;
}
vec3 wDirt(vec2 a,float dust,float pebble,float grain,bool dark){
    vec3 shade=dark?vec3(.297,.188,.106):vec3(.553,.356,.218);
    vec3 bright=dark?vec3(.545,.365,.235):vec3(.909,.747,.462);
    vec3 sand=mix(shade,bright,.19+.72*dust);
    vec2 g=a*vec2(.30,.53)+.24*(pebble-.5);
    vec2 id=floor(g);
    float h=hash(id+3.1);
    vec2 local=fract(g)-.5+.41*(vec2(h,hash(id+1.43))-.5);
    local.x+=.43*local.y;
    if(hash(id+7.1)>.71){
        float d=length(local*vec2(.87,1.03));
        sand*=.81+.19*smoothstep(.096,.223,d);
        float l=length((local+vec2(.015,.061))*vec2(.97,1.24));
        sand+=vec3(.184,.194,.131)*(1.-smoothstep(.071,.20,l));
    }
    return sand+.035*(grain-.5);
}
vec3 worldLandscape(vec2 p,vec2 tile,int kind,int id,float shade){
    vec4 cell=texture(terrain,tile/64.);
    vec4 home=texelFetch(terrain,ivec2(floor(tile)),0);
    int plot=int(home.a*255.+.5);
    vec2 a=p;
    float coarse=fn(a*vec2(.011,.021));
    float area=fn(a*vec2(.035,.071));
    float tuft=fn(a*vec2(.134,.220)+vec2(.35,.74));
    float grain=hash(floor(a*vec2(3.1,5.5)));
    float green=.37*coarse+.36*area+.22*tuft+.05*grain;
    float frost=smoothstep(.38,.78,cell.b+.22*(area-.5)+.12*(tuft-.5));
    float land=cell.r+.136*(area-.5)+.049*(tuft-.5)+.014*(grain-.5);
    // Noise amplitude cannot move the coast across any tile centre.
    float coast=cell.g+(.122*(area-.5)+.055*(tuft-.5))*(1.-smoothstep(.63,.90,cell.g));
    if(id==0||id==478)coast=.0;
    vec3 color;
    if(coast>.345){
        color=wLagoon(a,coast,frost,coarse);
        float swash=.018*sin(time*.87+area*8.);
        float crest=wBand(coast,.557+swash,.003,.030);
        color+=vec3(.31,.321,.246)*crest*(.55+.6*tuft);
        color+=vec3(.30,.27,.18)*wBand(coast,.643+swash,.001,.02)*smoothstep(.50,.78,tuft);
        if(coast>.6)return color;
    }else color=vec3(0.);
    vec3 grass=wGrass(a,green,coarse,tuft,grain);
    vec3 sand=wDirt(a,.57*area+.28*tuft+.15*coarse,tuft,grain,false);
    // Fortified earth and western desert are deliberately different hues.
    vec3 dry=grass*vec3(1.18,.94,.79);
    dry=mix(dry,sand*vec3(1.,.997,.92),.27+.289*tuft);
    vec3 valley=mix(grass,dry,smoothstep(.16,.53,land));
    float dune=smoothstep(.57,.81,land);
    if(dune>0.){
        vec2 q=a;
        q.y+=4.8*sin(.05*q.x+.52*coarse)+1.21*tuft;
        float ridge=fn(q*vec2(.021,.122));
        vec3 desert=sand*vec3(.982,.943,.834)+.108;
        desert+=vec3(.069,.048,.027)*(smoothstep(.12,.75,ridge)-.27);
        if((plot&64)!=0)desert+=.029*sin(q.y*2.3+fn(q*.21)*3.5)*smoothstep(.15,.71,area);
        valley=mix(valley,desert,dune);
    }
    vec3 snow=mix(vec3(.65,.756,.825),vec3(.96,.978,.962),.21+.58*area+.15*tuft);
    snow+=vec3(.025,.026,.028)*(grain-.57);
    if((plot&128)!=0)snow*=.88+.11*tuft;
    valley=mix(valley,snow,frost);
    if((plot&32)!=0){
        float d=wLane(plot&15,tile,a,tuft);
        d+=.154*(tuft-.5)+.085*(area-.5)+.046*(grain-.5);
        float border=wBand(d,.237,.014,.068);
        valley*=1.-.131*border;
        vec3 trail=mix(sand,wDirt(a,area,tuft,grain,true),.82*wDamp(tile));
        trail+=.041*smoothstep(.05,.17,d);
        trail-=.042*wBand(d,.115,.022,.035);
        float fringe=1.-smoothstep(.198,.347,d);
        valley=mix(valley,trail,.31*fringe);
        valley=mix(valley,trail,1.-smoothstep(.173,.264,d));
    }
    if(coast>.31){
        float shape=coast+.017*(tuft-.5);
        vec3 bank=mix(sand*vec3(1.08,1.08,1.02),snow,frost);
        valley=mix(valley,bank,.92*smoothstep(.315,.429,shape));
        valley*=1.-.33*wBand(shape,.471,.013,.044);
        valley+=.119*wBand(shape,.411,.008,.019);
        color=mix(valley,color,smoothstep(.485,.529,shape));
        return color;
    }
    return valley;
}

// The lake and cascade are painted into their landmarks, then lit by the same
// clock as the sea. Local atlas coordinates keep glints attached while walking.
vec3 worldWaterLight(vec3 rgb,vec2 uv,float art){
    float mask=smoothstep(.056,.124,min(rgb.g,rgb.b)-rgb.r);
    if(mask<.001)return rgb;
    if(art<-1.5){
        float n=fn(uv*vec2(.042,.39)+vec2(.23,.18)*time);
        float sparkle=smoothstep(.62,.88,n);
        return rgb+vec3(.269,.341,.303)*mask*sparkle;
    }
    float n=fn(uv*vec2(.25,.083)-vec2(.17,3.3)*time);
    float streak=fn(uv*vec2(.061,.31)-vec2(.12,9.4)*time);
    return rgb+vec3(.32,.31,.26)*mask*(smoothstep(.47,.82,n)*.74+smoothstep(.63,.86,streak)*.38-.22);
}
