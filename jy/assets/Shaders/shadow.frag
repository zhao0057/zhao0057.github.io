#version 330 core
uniform sampler2D canvas;
in vec2 st;
in vec3 pos;
in vec4 info;
out vec4 shade;
void main(){
    if(info.x>22.5){ shade=vec4(max(0.,pos.z),0.,0.,1.); }
    else if(info.x>15.5&&info.x<16.5){
        float a=max(0.,1.-dot(st,st));
        shade=vec4(0.,a*a*info.z,0.,0.);
    }else{
        vec2 size=vec2(textureSize(canvas,0));
        vec4 c=texture(canvas,st/size);
        if(abs(info.x-2.)<.1){
            // A shallow sun compresses thin branches into a fraction of a
            // shadow texel. Integrate along its long axis, staying within
            // this sprite and its two-pixel horizontal atlas margin.
            float edge=min(info.w,1.-info.w);
            float radius=clamp(edge/max(abs(dFdy(info.w)),.00001),0.,1./3.);
            vec2 d=dFdy(st)*radius;
            d.x=clamp(d.x,-1.9,1.9);
            float coverage=(c.a+texture(canvas,(st+d)/size).a+texture(canvas,(st-d)/size).a)*.56;
            if(coverage==0.)discard;
            // Keep the original height test in R. B carries leaf coverage
            // for level ground. Solid casters still set A under MAX blending.
            float leaf=min(1.,coverage)*smoothstep(2.25,6.25,pos.z);
            shade=vec4(max(0.,pos.z)*step(.36,c.a),0.,leaf,0.);
            return;
        }
        if(c.a<.36)discard;
        shade=vec4(max(0.,pos.z),0.,0.,1.);
    }
}