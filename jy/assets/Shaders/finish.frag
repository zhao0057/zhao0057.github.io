#version 330 core
in vec2 uv;
out vec4 color;
uniform sampler2D scene;
uniform sampler2D overlay;
uniform sampler2D halfFrame;
uniform float emphasis;
uniform float time;
uniform float fade;
uniform float depth;
uniform vec2 resolution;
uniform float focus;
uniform int region;
uniform int title;
uniform int hasOverlay;
// Ink on the floor points out the destination. Only the pointer build sets
// these uniforms. They stay zero for keyboard play and the desktop renderer.
uniform vec2 waypoint;
uniform vec2 indicator;
// A small open pair of brush strokes on the projected exit tile.
// Kinds 9..12 follow the same four grid directions as keyboard travel.
float exitStroke(vec2 p,vec2 a,vec2 b){
    vec2 v=b-a;
    float t=clamp(dot(p-a,v)/dot(v,v),0.,1.);
    return length(p-(a+t*v))-mix(2.7,1.5,t);
}
vec3 exitMark(vec3 c,vec2 p){
    vec2 d=vec2(indicator.x<10.5?1.:-1.,mod(indicator.x,2.)>.5?-.5:.5);
    d*=.89442719;
    vec2 q=vec2(dot(p,d),abs(dot(p,vec2(-d.y,d.x))));
    float front=exitStroke(q,vec2(16.,0.),vec2(1.,15.));
    float rear=exitStroke(q,vec2(1.,0.),vec2(-12.,13.));
    float shape=min(front,rear);
    float ink=1.-smoothstep(1.,3.,shape);
    float fill=1.-smoothstep(-.9,1.,shape);
    c=mix(c,vec3(.105,.14,.105),ink*.88);
    return mix(c,mix(vec3(.99,.79,.39),vec3(1.,.964,.775),smoothstep(-10.,10.,q.x)),fill*.96);
}
vec3 showRoute(vec3 c){
    if(indicator.x<=0.)return c;
    float age=indicator.y,alpha=age<0.?-age:1.;
    float grow=age<0.?0.:1.-smoothstep(0.,.30,age);
    vec2 p=(vec2(uv.x,1.-uv.y)-.5)*vec2(1080.*resolution.x/resolution.y,1080.)+vec2(960.,540.)-waypoint;
    if(abs(p.x)>94.||abs(p.y)>82.)return c;
    if(indicator.x>8.5)return exitMark(c,p);
    p.y*=1.94;
    bool blocked=abs(indicator.x-6.)<.25;
    vec3 gold=blocked?vec3(1.,.49,.32):indicator.x>1.5?vec3(1.,.84,.46):vec3(.92,1.,.87);
    float r=length(p),spoke=min(abs(p.x),abs(p.y));
    float radius=34.+15.*grow+1.7*sin(5.*time);
    float ring=abs(r-radius);
    float spot=blocked?max(abs(abs(p.x)-abs(p.y))-2.5,r-21.):r-5.;
    float stroke=min(spot,max(ring-2.7,5.-spoke));
    stroke=min(stroke,abs(spoke)+abs(max(abs(p.x),abs(p.y))-radius)-6.);
    float tint=alpha*(1.-smoothstep(-.2,2.25,stroke));
    float line=alpha*(1.-smoothstep(1.5,5.,stroke));
    c=mix(c,vec3(.04,.13,.12),line*.75);
    return mix(c,gold,tint);
}
float hash(vec2 p) {
    vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
}
vec3 grade(vec3 x){
    vec3 y=max(x-.50,0.);
    x=min(x,.50)+y/(1.+y*.91);
    x=(x-.32)*1.065+.32;
    return max(x,0.)+vec3(.004,.009,.013);
}
vec3 motes(vec2 coord,bool snow){
    vec3 c=vec3(0.);
    for(int i=0;i<3;i++){
        float k=float(i);
        vec2 grid=coord*vec2(9.*resolution.x/resolution.y,9.)*(1.12-k*.28);
        grid+=vec2(time*(.09+k*.036),time*(snow?.64+.12*k:.21+.063*k));
        grid.x+=sin(.83*grid.y+time*.85)*.31;
        vec2 id=floor(grid);
        float r=hash(id+112.53*k);
        vec2 q=fract(grid)-.14-.72*vec2(hash(id+2.6),hash(id+52.3));
        if(title==1)q.x+=sin(time*1.5+r*28.)*.029;
        float a=length(q);
        float alpha=smoothstep(title==1?.57:.79,1.,r);
        if(snow)alpha=smoothstep(.35,.8,r);
        float f=.5+.5*sin(time*(.7+r)+r*29.);
        float v=1.-smoothstep(.003,.013+k*.009,a);
        v+=.21*(1.-smoothstep(.008,.045,a));
        if(title==1){
            vec2 d=vec2(q.x+q.y*sin(time*1.3+r*5.),q.y);
            c+=vec3(1.,.47,.29)*alpha*(1.-smoothstep(.008,.019,length(d*vec2(1.32,.56))))*(.52+f*.48);
        }else c+=v*alpha*mix(vec3(1.,.82,.46),vec3(.7,.87,.99),snow?1.:0.)*(.14+f*.67);
    }
    return c;
}
void main(){
    vec2 side=uv-.5;
    vec3 c;
    c=texture(scene,uv).rgb;
    float defocus=smoothstep(.215,.615,abs(uv.y-focus)+.108*abs(side.x)) * depth;
    float radius=defocus*(title==1?11.:8.5);
    vec3 sum=vec3(0.);
    if(radius>.14) {
        vec2 q=vec2(0.58,0.);
        for(int j=0;j<12;j++){
            q=mat2(-.73737,.67549,-.67549,-.73737)*q;
            vec2 d=q*(.52+float(j)*.096)*radius/vec2(1920.,1080.);
            sum+=texture(halfFrame,uv+d).rgb;
        }
        c=mix(c,sum/12.,smoothstep(.2,3.2,radius)*.965);
    }
    vec3 glow=texture(halfFrame,uv).rgb;
    c+=max(glow-.63,0.)*.11;
    float air=smoothstep(.55,1.12,uv.y)*.14;
    vec3 fog=region==1?vec3(.22,.32,.36):vec3(.70,.775,.78);
    c=mix(c,fog,air);
    float vign=1.-.25*smoothstep(.075,.55,dot(side*vec2(.87,1.),side*vec2(.87,1.)));
    c=grade(c*vign);
    c+=motes(uv,region==2)*emphasis;
    if(title==1){
        float inner=smoothstep(.175,.603,uv.x);
        c=mix(vec3(.028,.065,.067)+c*.16,c,inner);
    }
    c=showRoute(c);
    c*=fade;
    if(hasOverlay==1){
        vec4 hud=texture(overlay,vec2(uv.x,1.-uv.y));
        c=mix(c,hud.rgb,hud.a);
    }
    color=vec4(c,1.);
}