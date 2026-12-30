#version 330 core
layout(location=0) in vec3 xyz;          // lateral, half-depth, projected elevation
layout(location=1) in vec2 atlas;
layout(location=2) in vec4 material;
layout(location=3) in float data;
uniform float time;
uniform vec2 center;
uniform vec2 extent;
uniform vec2 origin;
uniform vec2 actorDelta;
uniform float perspective;
uniform int orthogonal;
uniform int pass;
uniform vec2 sun;
out vec2 st;
out vec3 pos;
out vec2 world;
out vec4 info;
out float extra;
void main(){
    vec3 p=xyz;
    int m=int(material.x+0.5);
    // The small combat team ring follows the moving fighter only.
    bool walkingRing=m==9&&data>10.&&material.z>.5;
    if(m==5||(m==16&&data>.5)||walkingRing) p.xy+=actorDelta;
    if(m==2||m==14) {
        float h=max(0.,p.z);
        float k=0.5+0.5*sin(material.y*37.+time*0.7);
        p.x+=h*(0.006*sin(time*1.2+material.y*18.0)+0.009*k*sin(time*0.7+material.y*6.));
    }
    if(m==17)p.x+=sin(time*.4+material.y*24.)*4.;
    // A covered hall has a much shorter penumbra than a sunlit courtyard.
    // The green-channel contact ellipse is already on the raised floor.
    if(pass==1&&(m==5||m==6)&&data==4.)p.z=4.+(p.z-4.)*.27;
    st=atlas;pos=p;world=p.xy+origin;info=material;extra=data;
    if(orthogonal==1){
        // Keep painted ground, masonry grain and arena inlays in their
        // original atlas coordinates as the square board pans underneath.
        vec2 g=(world-vec2(145.,108.5))/30.;
        world=vec2(145.,108.5)+vec2((g.x-g.y)*18.,(g.x+g.y)*9.);
    }
    if(pass==1){
        vec2 halfSize=orthogonal==1?vec2(510.,440.):vec2(340.,240.);
        vec2 q=(p.xy+sun*p.z-vec2(145.,100.))/halfSize;
        gl_Position=vec4(q.x,q.y,0.,1.);
    }else{
        // Oblique projection of upright planes onto a tilted isometric camera.
        vec2 q=(vec2(p.x,p.y-p.z)-center)/extent;
        float distanceToEye=1.0-perspective*((p.y-center.y)+p.z*.34);
        gl_Position=vec4(q.x,-q.y,0.,distanceToEye);
    }
}