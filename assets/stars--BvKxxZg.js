var e=[10/255,12/255,14/255],t=[[.54,.96,.98,1],[.24,.52,.78,.96],[.12,.5,.88,.74],[.1,1,.66,.42]],n=[[.6,.34,.86,.65],[.2,.86,1,.95],[.12,.4,.74,.9],[.08,1,.68,.44]];function r(e,t){return e.find(([e])=>(t-=e)<0)??e[0]}function i(e){return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var a=`
in vec4 a_state;             // desplazamiento (px) y velocidad (px/s)
uniform vec4 u_sweep;        // tramo que recorrió el puntero: desde, hasta
uniform float u_radius, u_force, u_delta;
out vec4 v_state;

vec2 sweep(vec2 home,float random,float weight){
  vec2 offset=a_state.xy,speed=a_state.zw;
  vec2 path=u_sweep.zw-u_sweep.xy;
  float moved=length(path);
  if(moved>.01){
    vec2 at=home+offset-u_sweep.xy;
    vec2 away=at-path*clamp(dot(at,path)/(moved*moved),0.,1.);
    float near=exp(-dot(away,away)/(u_radius*u_radius));
    // Empuja hacia delante, abre hacia los lados y hace remolino
    vec2 side=away/max(length(away),1.);
    vec2 curl=vec2(-path.y,path.x)*(random-.5);
    speed+=(path*(.35+random*.75)+side*moved*.6+curl*.9)*near*weight*u_force;
    // Tope: por mucho que se insista, solo se apartan unos 40 px
    speed*=min(1.,mix(170.,300.,random)/max(length(speed),1.));
  }
  float pull=mix(1.7,3.4,fract(random*7.3));
  speed-=(offset*pull*pull+speed*pull*1.5)*u_delta;
  offset+=speed*u_delta;
  v_state=vec4(offset,speed);
  return offset;
}`,o=`#version 300 es
precision highp float;
in vec3 v_color;
in float v_big;
in float v_glow;
out vec4 color;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=length(p);
  if(d>1.)discard;
  float edge=1.-smoothstep(.55,1.,d);
  if(v_glow>.5){color=vec4(v_color*pow(1.-d,2.2),1.);return;}
  float small=exp(-d*d*4.5);
  float core=exp(-d*d*150.)*1.25+exp(-d*d*30.)*.36+exp(-d*4.)*.24;
  // Destello en cruz, muy fino, solo en las más grandes
  float cross=(exp(-abs(p.x)*80.)*exp(-abs(p.y)*6.)+exp(-abs(p.y)*80.)*exp(-abs(p.x)*6.))*.16;
  float light=mix(small,core+cross,v_big)*edge;
  // El centro tira a blanco y el halo conserva el color
  vec3 white=vec3(dot(v_color,vec3(.333)));
  color=vec4(mix(v_color,white*1.1,smoothstep(.5,1.2,light))*light,1.);
}`;async function s(e,t,n){let r=e.createProgram();for(let[n,i]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,o]]){let t=e.createShader(n);e.shaderSource(t,i),e.compileShader(t),e.attachShader(r,t)}e.transformFeedbackVaryings(r,[`v_state`],e.SEPARATE_ATTRIBS),e.linkProgram(r);let i=e.getExtension(`KHR_parallel_shader_compile`);for(;i&&!e.getProgramParameter(r,i.COMPLETION_STATUS_KHR);)if(await new Promise(e=>setTimeout(e,16)),n())return null;if(e.getProgramParameter(r,e.LINK_STATUS))return r;if(!e.isContextLost()){let t=e.getAttachedShaders(r)??[];console.warn(`Estrellas:`,t.map(t=>e.getShaderInfoLog(t)).join(`
`))}return null}async function c(t,n,r,i,a){let o=t.getContext(`webgl2`,{alpha:!1,antialias:!1,depth:!1}),c=o&&await s(o,n,a);if(!o||!c)return null;let l=await r;if(a())return null;let u=i.reduce((e,[,t])=>e+t,0),d=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,d),o.bufferData(o.ARRAY_BUFFER,l,o.STATIC_DRAW);let f=[0,1].map(()=>{let e=o.createBuffer();return o.bindBuffer(o.ARRAY_BUFFER,e),o.bufferData(o.ARRAY_BUFFER,l.length/u*16,o.DYNAMIC_COPY),e}),p=f.map(e=>{let t=o.createVertexArray();o.bindVertexArray(t),o.bindBuffer(o.ARRAY_BUFFER,d);let n=0;for(let[e,t]of i){let r=o.getAttribLocation(c,e);o.enableVertexAttribArray(r),o.vertexAttribPointer(r,t,o.FLOAT,!1,u*4,n*4),n+=t}o.bindBuffer(o.ARRAY_BUFFER,e);let r=o.getAttribLocation(c,`a_state`);return o.enableVertexAttribArray(r),o.vertexAttribPointer(r,4,o.FLOAT,!1,0,0),t});o.bindBuffer(o.ARRAY_BUFFER,null),o.bindTransformFeedback(o.TRANSFORM_FEEDBACK,o.createTransformFeedback()),o.useProgram(c),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE),o.clearColor(...e,1);let m=e=>o.getUniformLocation(c,e),h={sweep:m(`u_sweep`),delta:m(`u_delta`)},g=0;return{gl:o,uniform:m,draw(e,t,n){o.uniform4f(h.sweep,n[0],n[1],n[2],n[3]),o.uniform1f(h.delta,t),o.clear(o.COLOR_BUFFER_BIT),o.bindVertexArray(p[g]),g=1-g,o.bindBufferBase(o.TRANSFORM_FEEDBACK_BUFFER,0,f[g]),o.beginTransformFeedback(o.POINTS),o.drawArrays(o.POINTS,0,e),o.endTransformFeedback(),o.bindBufferBase(o.TRANSFORM_FEEDBACK_BUFFER,0,null)}}}var l=[0,0,0,0];function u(e,t){let n=null,r=[0,0],i=!1,a=()=>{n=null,i=!1},o=e=>{e.pointerType!==`mouse`&&a()},s=e=>{if(t?.(e))return a();r=[e.clientX,e.clientY],n?i=!0:n=r};return window.addEventListener(`pointerdown`,o,{passive:!0}),window.addEventListener(`pointermove`,s,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,a),{take(){if(!i||!n)return l;let t=e.getBoundingClientRect(),a=[n[0]-t.left,n[1]-t.top,r[0]-t.left,r[1]-t.top];return n=r,i=!1,a},stop(){window.removeEventListener(`pointerdown`,o),window.removeEventListener(`pointermove`,s),document.documentElement.removeEventListener(`pointerleave`,a)}}}export{r as a,c as i,t as n,a as o,i as r,u as s,n as t};