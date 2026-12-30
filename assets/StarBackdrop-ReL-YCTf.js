import{l as e,o as t,u as n}from"./index-Cx2aIzUB.js";import{a as r,i,n as a,o,r as s,t as c}from"./stars--BvKxxZg.js";var l=n(e(),1),u=t(),d=`#version 300 es
precision highp float;
in vec4 a_place;    // lugar en la pantalla (0..1), profundidad (0..1) y fase
in vec3 a_color;
in float a_size;
uniform vec2 u_size;
uniform float u_dpr;
out vec3 v_color;
out float v_big;
out float v_glow;
${o}

void main(){
  float depth=a_place.z,phase=a_place.w;
  vec2 px=a_place.xy*u_size;
  px+=sweep(px,phase,0.);
  gl_Position=vec4(px.x/u_size.x*2.-1.,1.-px.y/u_size.y*2.,0.,1.);

  v_big=smoothstep(2.,3.6,a_size);
  v_glow=0.;
  gl_PointSize=max(a_size*mix(2.6,9.5,v_big),2.4)*u_dpr;
  v_color=a_color*mix(.35,.8,depth);
}`,f=[[`a_place`,4],[`a_color`,3],[`a_size`,1]],p=560;function m(){let e=s(11),t=[];for(let n=0;n<p;n++){let n=e()<.08,i=n?2.2+e()**2*2.2:.6+e()**2*.9,o=n?.8:.42+e()*.5,s=r(e()<.7?a:c,e());t.push(e(),e(),n?.6+e()*.4:e(),e()),t.push(s[1]*o,s[2]*o,s[3]*o,i)}return new Float32Array(t)}function h(){let e=(0,l.useRef)(null);return(0,l.useEffect)(()=>{let t=e.current;if(!t)return;let n=!1,r=()=>{};return(async()=>{let e=await i(t,d,m(),f,()=>n);if(n||!e)return;let{gl:a,uniform:o}=e,s={size:o(`u_size`),dpr:o(`u_dpr`)},c=new ResizeObserver(()=>{let{clientWidth:n,clientHeight:r}=t,i=Math.min(window.devicePixelRatio||1,1.5);t.width=Math.round(n*i),t.height=Math.round(r*i),a.viewport(0,0,t.width,t.height),a.uniform2f(s.size,n,r),a.uniform1f(s.dpr,i);let o=n<768?3e3:3700;e.draw(Math.min(p,Math.round(n*r/o)),0,[0,0,0,0])});c.observe(t);let l=()=>{t.hidden=!0};t.addEventListener(`webglcontextlost`,l),r=()=>{t.removeEventListener(`webglcontextlost`,l),c.disconnect()}})(),()=>{n=!0,r()}},[]),(0,u.jsx)(`canvas`,{ref:e,"aria-hidden":`true`,className:`pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full`})}export{h as default};