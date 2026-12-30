#version 330 core
out vec2 uv;
void main(){
    vec2 xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    uv=xy;
    gl_Position=vec4(xy*2.-1.,0.,1.);
}