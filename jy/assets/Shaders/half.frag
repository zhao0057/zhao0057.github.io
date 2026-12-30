#version 330 core
in vec2 uv;
out vec4 result;
uniform sampler2D scene;
void main() {
    vec2 d=1./vec2(textureSize(scene,0));
    vec3 c = texture(scene,uv).rgb*.25;
    c+=(texture(scene,uv+vec2(1,1)*d).rgb+texture(scene,uv+vec2(-1,1)*d).rgb
      + texture(scene,uv+vec2(1,-1)*d).rgb+texture(scene,uv-vec2(1,1)*d).rgb)*.1875;
    result=vec4(c,1.);
}