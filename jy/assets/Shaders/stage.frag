#version 330 core
uniform sampler2D canvas;
uniform sampler2D lightMap;
uniform float time;
uniform vec2 sun;
uniform vec2 origin;
uniform float sunMix;
uniform vec2 focusActor;
uniform int region;
uniform int orthogonal;
uniform int title;
uniform int indoors;
uniform int dim;
uniform float shadowStrength;
in vec2 st;
in vec3 pos;
in vec2 world;
in vec4 info;
in float extra;
out vec4 result;
float hash(vec2 p) {
    vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
}
float fn(vec2 p) {
    vec2 a=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
vec4 pix(vec2 q){
    return texture(canvas,q/vec2(textureSize(canvas,0)));
}
vec2 treadUv(vec3 p){
    return (vec2(p.x,p.y-p.z)-vec2(145.,100.))/vec2(680.,480.)+.5;
}
vec2 shadow(vec3 p){
    vec2 span=orthogonal==1?vec2(1020.,880.):vec2(680.,480.);
    vec2 uv=(p.xy+sun*p.z-vec2(145.,100.))/span+.5;
    vec4 center=texture(lightMap,uv);
    // Under foliage a single leaf should not change the entire filter
    // radius. Keep the depth path for standing planes and raised floors.
    bool flatGround=info.x<.5&&p.z<.1;
    float h=p.z+2.25+((abs(info.x-3.)<.1||abs(info.x-15.)<.1)?18.0:0.);
    float blocker=(flatGround&&center.a==0.)?0.:center.r;
    float r=1.54+.043*clamp(blocker-h,0.,57.);
    vec2 d=vec2(r)/span;
    float shade=0.;
    const vec2 taps[8]=vec2[8](vec2(.23,.89),vec2(.46,-.36),vec2(-.73,.20),vec2(-.31,-.95),
        vec2(.96,.12),vec2(-.1,.47),vec2(-.91,-.5),vec2(.05,-.13));
    for(int j=0;j<8;j++){
        vec4 s=texture(lightMap,uv+d*taps[j]);
        shade+=(flatGround&&s.a==0.)?s.b:smoothstep(h,h+4.,s.r);
    }
    if(abs(info.x-3.)<.1||abs(info.x-15.)<.1)shade*=.45;
    // A walking pose includes the whole rise of a step in actorDelta.
    // Match its footprint in projected floor coordinates even between treads.
    float contact=center.g*(1.-smoothstep(0.,9.,p.z));
    if(p.z>8.5 && (info.x<.5 || abs(info.x-11.5)<1.))
        contact=texture(lightMap,treadUv(p)).g;
    return vec2(shade*.125,contact);
}
vec3 water(vec2 q,vec3 base,float shade){
    vec2 at=floor(q*vec2(2.,3.))/vec2(2.,3.);
    float a=fn(at*vec2(.014,.12)+vec2(time*.27,.012*time));
    float b=fn(at*vec2(.066,.415)-vec2(.13,.28)*time);
    float c=fn(q*vec2(.012,.022)+vec2(time*.022,.04*time));
    vec3 deep=vec3(.055,.235,.259), near=vec3(.145,.487,.48);
    if(region==2){deep=vec3(.095,.236,.346);near=vec3(.44,.643,.7);}
    float k=.15+c*.47+a*.26+.035*b;
    vec3 x=mix(deep,near,k);
    float ridges=smoothstep(.58,.66,.55*b+.45*a);
    x+=vec3(.105,.178,.147)*ridges*.74;
    float glint=smoothstep(.795,.86,b*.61+a*.39)*(.25+c*.75);
    x+=vec3(1.,.975,.783)*glint*.78;
    x+=clamp(base.g*.44,0.,.28);
    return x*(1.-.34*shade);
}
#include "ground.glsl"
#include "world.glsl"
// Stone platform facing and dressed stair noses. The grain is anchored
// to the map rather than to the moving camera. Internal sills are unchanged.
vec3 facingStone(){
    float cap=abs(info.z)-64.,z=max(0.,pos.z);
    float border=cap-z;
    vec2 plane=world-vec2(145.,108.5);
    float across=plane.y/18.+(info.z>0.?-1.:1.)*plane.x/36.+.5;
    bool tread=(info.z>0.&&extra>=479.&&extra<=491.)||
               (info.z<0.&&extra>=593.&&extra<=604.);
    float course=6.;
    float tier=floor(z/course);
    float distance=across*(tread?1.:.667)+.5*mod(tier,2.);
    vec2 id=vec2(floor(distance),tier);
    float tone=hash(id);
    vec2 p=vec2(across*18.,z);
    float grain=fn(p*vec2(.31,.62));
    float pattern=fn(p*vec2(.065,.157));
    vec3 tint=mix(vec3(.263,.294,.308),vec3(.478,.474,.419),.27+.45*tone+.18*pattern+.1*grain);
    tint+=(grain-.47)*.042+(hash(floor(p*2.7))-.5)*.028;
    vec2 f=fract(vec2(distance,z/course));
    vec2 joint=min(f,1.-f)*vec2(tread?18.:27.,course);
    float mortar=min(joint.x,joint.y)+.09*(grain-.5);
    tint*=.52+.48*smoothstep(.015,.268,mortar);
    tint+=vec3(.073,.066,.054)*(1.-smoothstep(.09,.49,joint.y))*step(.5,f.y);
    // A broad chamfer catches warm light above a narrow recessed seam.
    float lip=1.-smoothstep(.13,.47,border);
    float cut=1.-smoothstep(.08,.42,abs(border-.97));
    tint=mix(tint,tint*1.15+vec3(.018,.017,.012),1.-smoothstep(.51,1.03,border));
    tint+=lip*vec3(.14,.119,.084);
    tint*=1.-.35*cut;
    tint*=info.z>0.?.82:.96;
    if(!tread){
        tint*=.79+.21*smoothstep(.0,11.,z);
        tint*=1.-.22*(1.-smoothstep(.08,1.41,abs(border-1.56)));
        float moss=(1.-smoothstep(0.,5.7,z))*smoothstep(.44,.72,.7*pattern+.3*grain);
        tint=mix(tint,vec3(.159,.2,.158),moss*.55);
    }
    return tint;
}
void main(){
    int m=int(info.x+.5);
    if(m==18){
        vec2 q=abs(st);
        vec2 f=abs(fract(st*vec2(2.5,info.z>1.5?1.:2.))-.5);
        float inner=info.z>.5&&info.z<1.5?length(st):max(q.x,q.y);
        float a=1.-smoothstep(.89,1.13,inner);
        float v=1.-smoothstep(.29,.485,max(f.x,f.y));
        float bar=1.-smoothstep(.31,.48,f.x);
        if(info.z>1.5)v=bar;
        float flicker=fn(world*vec2(.043,.079)+vec2(time*.056,.04));
        float sheen=exp(-1.31*dot(st,st));
        float strength=.064*sheen+a*(.082+.178*v);
        float contact=shadow(pos).y;
        vec3 windowSun=region==2?vec3(.84,.911,.99):vec3(1.,.804,.49);
        result=vec4(windowSun,strength*(.82+.26*flicker)*(1.-contact));
        return;
    }
    if(m==21){
        vec3 stone=mix(vec3(.17,.17,.174),vec3(.35,.34,.31),.3*info.y+.6*info.w);
        stone+=smoothstep(.8,.98,info.w)*.08;
        if(abs(info.z)>64.)stone=facingStone();
        // info.w is the fraction of this riser's total height. Only a
        // high stair, never an interior sill, can receive a walking shadow.
        if(pos.z>8.5*info.w && pos.z>0.)
            stone*=1.-.42*texture(lightMap,treadUv(pos)).g;
        result=vec4(stone,1.);return;
    }
    vec4 c=(m==0||m==9||m==10||m==22||m==23)?vec4(1.):pix(st);
    if(c.a<.035)discard;
    vec3 raw=c.rgb/max(c.a,.001);
    if((m==4||m==5)&&info.z>3.9&&c.a<.995&&raw.g>raw.r*.959&&raw.b>raw.r*.84){
        // The wake belongs on the water even during the first step off shore.
        vec2 rel=vec2(pos.x-145.,pos.y-pos.z-108.5);
        vec2 cell=vec2(32.5)+vec2(rel.x,-rel.x)/36.+rel.y/18.;
        c.a*=smoothstep(.46,.64,texture(terrain,cell/64.).g);
    }
    vec2 uv=world;
    vec3 geo=pos;
    bool actor=m==5||m==6||m==19;
    bool plant=m==2||m==14;
    if(m==9||m==10){
        if(extra>10.){
            float r=length(st);
            float rim=smoothstep(.73,.81,r)*(1.-smoothstep(.925,.978,r));
            vec3 tint=extra>11.5?vec3(.92,.23,.13):vec3(.06,.74,.68);
            float active=info.y;
            float arc=.5+.5*cos(atan(st.y,st.x)*3.-time*3.);
            float edge=smoothstep(.53,.95,r)*(1.-smoothstep(.90,.999,r));
            vec3 col=mix(vec3(.05,.073,.075),tint,rim);
            col+=active*vec3(.65,.52,.27)*smoothstep(.65,1.,arc)*rim;
            result=vec4(col,.15*(1.-smoothstep(.63,.99,r))+.64*edge+.61*rim);return;
        }
        vec3 highlight=extra<1.5?vec3(.09,.67,.65):extra<2.5?vec3(.72,.41,.2):vec3(.95,.27,.16);
        float r=max(abs(st.x),abs(st.y));
        float ring=smoothstep(.406,.454,r)*(1.-smoothstep(.47,.498,r));
        if(m==10){
            float corner=smoothstep(.29,.42,min(abs(st.x),abs(st.y)));
            float ink=smoothstep(.366,.4,r);
            vec3 tint=mix(vec3(.12,.09,.038),vec3(1.29,1.02,.46),ring*(1.+corner));
            result=vec4(tint,ink*(.44+corner*.38)+ring*.36+.11+.05*sin(time*4.));return;
        }
        // Keep most of the wash on the ground. Where the canopy hides the
        // first pass, retain just a thin guide above it. Compose to the same
        // coverage on bare ground. The square view is a single pass.
        float fill=step(r,.48);
        float alpha=(.33+.15*ring)*fill+ring*.32;
        float base=.29*fill;
        if(info.y<-.5)alpha=base;
        if(info.y>.5)alpha=(alpha-base)/(1.-base);
        result=vec4(highlight,alpha);return;
    }
    if(m==17){result=vec4(vec3(.15,.23,.35),.11*c.a);return;}
    if(m==8){result=vec4(raw*1.38+vec3(.16,.09,.01),c.a);return;}
    if(m==19)raw=mix(raw,(extra>200.)?vec3(1.):(extra<60.?vec3(.99,.39,.2):vec3(.4,1.,.57)),.62);
    // Roof tiles on a square board are flat pieces centred on a cell.
    // A negative sprite height would turn an empty shadow texel into a stripe.
    vec2 sh=shadow(orthogonal==1&&m==7?vec3(geo.x,geo.y-geo.z,0.):geo);
    if(m==13&&info.z<-.32)sh.x*=.38;
    vec2 sceneUv=world*vec2(.008,.015);
    float dap=fn(sceneUv+vec2(time*.024,.4))*.69+fn(sceneUv*2.3-time*.025)*.31;
    float moving=fn(world*vec2(.02,.037)+vec2(-time*.042,time*.026));
    float sky=.7+.30*smoothstep(.22,.84,dap);
    float shaft=sin((uv.x*.48+uv.y)*.075+time*.11+1.3*moving);
    float light=clamp((1.-sh.x*shadowStrength)*sky,0.,1.);
    if(indoors>0)light*=.94;
    if(region==1)light*=.35;
    if(actor)light=.62+.28*light;
    if(m==0)raw=info.w>.5 ? worldLandscape(world,st,int(info.z+.5),int(extra+.5),sh.x) : landscape(world,st,int(info.z+.5),int(extra+.5),sh.x);
    if(m==0&&info.w< -20.5)raw=arenaStone(raw,world);
    if((m==13||m==4)&&info.z<-.9)raw=worldWaterLight(raw,st,info.z);
    if(m==22||m==23)raw=rockRelief(world,geo.z,info,extra);
    float luma=dot(raw,vec3(.24,.62,.14));
    vec3 col=mix(vec3(luma),raw,vec3(.86,.90,.82));
    if(m==1&&(raw.b>.32&&raw.b>raw.r*1.30&&raw.b>raw.g*1.20)){
        col=water(uv,raw,sh.x);
        result=vec4(col,c.a);return;
    }
    if(m==12 || m==11){
        if(raw.g>raw.r*.95&&raw.g>raw.b*1.15){
            col*=vec3(.91,1.1,1.17);
            float tuft=fn(uv*vec2(.15,.29));
            col*=.86+tuft*.2+.11*fn(sceneUv*4.);
        }else if(m!=11)col=col*vec3(1.07,1.09,1.16)+.012;
    }
    if(m==21)col=col*vec3(1.09,1.13,1.16);
    if(plant){
        if(raw.g>raw.b&&raw.g>raw.r*.81) {
            col=col*vec3(.9,1.04,1.03)+vec3(.015,.025,.016);
        } else if(raw.r>raw.g*1.35){
            col=col*vec3(.91,.95,.84)+vec3(.013,.019,.026);
        }
        light+=.14*(1.-info.w);
    }
    if(m==3||m==15)light*=info.z>.18?.91:.78;
    vec3 shadowColor=vec3(.48,.60,.71),sunColor=vec3(1.25,1.155,1.00);
    if(region==2){shadowColor=vec3(.55,.65,.82);sunColor=vec3(1.08,1.08,1.1);}
    if(region==1){shadowColor=vec3(.50,.61,.72);sunColor=vec3(1.64,1.35,.95);}
    float occ=1.-sh.y*.72;
    if(actor)occ=1.;
    vec3 skyAmbient=vec3(.018,.045,.064)*(1.-luma);
    col=(col*mix(shadowColor,sunColor,light)+skyAmbient)*occ;
    if(m==3||m==4||m==15||actor||plant||m==13){
        // Fine key-light along exposed sprite planes, derived from source alpha.
        float a1=texture(canvas,(st+vec2(-1.,-.5))/vec2(textureSize(canvas,0))).a;
        float a2=texture(canvas,(st+vec2(.0,-1.))/vec2(textureSize(canvas,0))).a;
        float edge=1.-((m==3||m==15)?a2:min(a1,a2));
        col+=vec3(.15,.12,.07)*edge*light*(1.-.6*info.w);
    }
    if(actor){
        col=col*1.055+vec3(.008,.006,.003);
    }else{
        col+=vec3(.043,.035,.012)*light*smoothstep(.05,.99,shaft)*(moving+.075)*sunMix;
    }
    if(indoors>0) {
        float f=length((pos.xy-vec2(130.,104.))*vec2(.010,.014));
        col*=.93+.13*exp(-f*f);
    }
    if(region==1){
        vec2 offset=(geo.xy-vec2(145.,105.))*vec2(.008,.014);
        col=col*(.58+.55*exp(-dot(offset,offset)))+vec3(.028,.019,.008);
    }
    float opacity=c.a;
    if(extra< -2.5){
        // Local battle cutaway. Static distances are interpolated across
        // overlapping scenery. The moving fighter follows its ground ring.
        bool walking=extra< -5.;
        float d=(walking?-6.:-3.)-extra;
        if(walking){
            vec2 p=focusActor-vec2(0.,7.5);
            vec2 w=(vec2(pos.x,pos.y-pos.z)-p+vec2(0.,10.))/vec2(26.,30.);
            d=min(d,dot(w,w)+clamp((p.y+7.-pos.y)/7.,0.,1.));
        }
        opacity*=mix(.18,1.,smoothstep(.19,1.15,sqrt(max(d,0.))));
    }else if(extra<-.5){
        vec2 offset=vec2(pos.x,pos.y-pos.z)-focusActor;
        if(extra< -1.5){
            vec2 d=(offset+vec2(0.,26.))/vec2(12.0,23.5);
            opacity*=mix(.19,1.,smoothstep(.74,1.25,length(d)));
        }else{
            vec2 d=(offset+vec2(0.,27.))/vec2(22.,34.);
            opacity*=mix(.135,1.,smoothstep(.69,1.38,length(d)));
        }
    }
    result=vec4(col,opacity);
}