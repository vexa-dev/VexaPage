import{l as e,o as t,u as n}from"./index-Cx2aIzUB.js";import{a as r,i,n as a,o,r as s,s as c,t as l}from"./stars--BvKxxZg.js";var u=n(e(),1),d=[{top:-.383,bottom:.5,left:[-.448,-.448,-.433,-.412,-.39,-.367,-.344,-.326,-.314,-.305,-.296,-.287,-.277,-.268,-.259,-.25,-.241,-.232,-.222,-.213,-.204,-.195,-.185,-.176,-.167,-.158,-.149,-.139,-.13,-.121,-.112,-.102,-.093,-.084,-.075,-.066,-.057,-.047,-.038,-.029,-.02,-.011,-.002,.008,.017,.025,.034,.045],right:[-.176,-.144,-.131,-.123,-.115,-.106,-.097,-.089,-.08,-.071,-.062,-.053,-.044,-.035,-.026,-.017,-.008,.001,.01,.019,.028,.037,.046,.055,.064,.073,.082,.091,.1,.109,.118,.127,.137,.146,.155,.164,.173,.182,.19,.192,.187,.177,.167,.158,.149,.139,.128,.112]},{top:-.5,bottom:.272,left:[.56,.53,.501,.474,.447,.421,.399,.381,.364,.349,.334,.322,.31,.299,.288,.278,.268,.259,.25,.241,.232,.223,.214,.206,.197,.188,.179,.17,.161,.151,.142,.135,.127,.123,.123,.129,.136,.143,.151,.159,.167,.175,.183,.192,.2,.208,.217,.226],right:[.613,.613,.61,.6,.588,.578,.568,.56,.551,.543,.535,.527,.518,.51,.501,.493,.485,.477,.468,.46,.452,.444,.435,.427,.419,.41,.402,.394,.386,.378,.369,.361,.353,.345,.336,.328,.32,.311,.303,.295,.287,.279,.27,.262,.254,.246,.238,.227]}],f=t(),p=48,m=`#version 300 es
precision highp float;
in vec4 a_path;     // altura en el trazo (0..1), ángulo y distancia al eje, trazo (0, 1; -1 = campo)
in vec2 a_speed;    // velocidad de bajada y de giro
in vec3 a_field;    // lugar en el campo (-0.5..0.5 de la pantalla)
in vec4 a_random;   // retraso, fase, dispersión x, dispersión y
in vec3 a_color;
in float a_size;    // en px (más de 20 = resplandor)
in float a_brace;   // en las llaves: lugar a lo largo del trazo (-1 = no participa)
uniform vec3 u_brace[${p}]; // eje de la llave izquierda (x, y) y medio grosor
uniform vec4 u_frame;     // imagen que enmarcan: centro, distancia a cada lado y alto de las llaves
uniform float u_wide;     // escala a lo ancho: menor que el alto si no caben (móvil)
uniform float u_scatter;  // 1 = las llaves han explotado
uniform float u_join;     // 0 = estrellas sueltas, 1 = llaves formadas
uniform vec4 u_edges[48]; // borde izquierdo y derecho de cada trazo, de arriba abajo
uniform vec4 u_ends;      // altura a la que empieza y acaba cada trazo
uniform vec2 u_size, u_center, u_turn;
uniform vec2 u_keep;      // parte de las estrellas del cielo y de la V que sobreviven a la explosión
uniform float u_scroll, u_floor; // scroll y altura a la que empieza Contacto
uniform float u_unit, u_dpr, u_time, u_gather, u_fade, u_logo, u_burst;
out vec3 v_color;
out float v_big;
out float v_glow;
${o}

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}

vec2 edges(float along){
  float row=clamp(along,0.,1.)*float(47);
  int i=int(min(floor(row),float(46)));
  vec4 e=mix(u_edges[i],u_edges[i+1],row-float(i));
  return a_path.w<.5?e.xy:e.zw;
}

/** Lugar en el cielo: a la deriva y con profundidad al hacer scroll. Lo que sale vuelve a entrar */
vec2 sky(vec2 place){
  float near=a_field.z+.5;
  vec2 area=u_size+60.;
  vec2 drift=vec2(.8+near*1.2,-.5-near*.8)*u_time;
  drift.y-=u_scroll*mix(.03,.14,near);
  return fract(place+drift/area)*area-30.;
}

void main(){
  v_big=smoothstep(2.,3.6,a_size);
  v_glow=step(20.,a_size);
  vec3 p;
  float light;
  float inLogo=step(-.5,a_path.w);

  if(inLogo<.5){
    p=vec3(sky(a_field.xy+.5)-u_center,0.);
    light=1.;
  }else{
    // Bajan hacia el vértice y, al llegar, vuelven a entrar por arriba
    float along=fract(a_path.x+u_time*a_speed.x);
    float angle=a_path.y+u_time*a_speed.y;

    // Entrada: cada estrella sale a su ritmo, primero a la nube de su trazo y luego a su sitio
    float t=clamp(u_gather*1.45-a_random.x*.45,0.,1.);
    float toCloud=smoothstep(0.,.62,t);
    float toPlace=smoothstep(.3,1.,t);
    toPlace=1.-pow(1.-toPlace,2.);

    vec2 ends=a_path.w<.5?u_ends.xy:u_ends.zw;
    vec2 e=edges(along);
    float middle=(e.x+e.y)*.5,girth=(e.y-e.x)*.5;
    vec3 place=vec3(middle,mix(ends.x,ends.y,along),0.);
    place.x+=girth*a_path.z*cos(angle);
    place.z=girth*a_path.z*sin(angle);
    // Una onda recorre los trazos
    place.x+=.007*sin(along*6.-u_time*.45+a_path.w*2.);
    place.z+=.05*sin(along*5.-u_time*.35+a_path.w*2.5);

    // Al principio, repartidas por la mitad de la pantalla que le toca a su trazo
    float side=a_path.w*2.-1.;
    vec3 field=vec3(sky(vec2(.5+side*abs(a_field.x),a_field.y+.5))-u_center,0.);
    vec2 e2=edges(.5);
    vec3 heart=vec3((e2.x+e2.y)*.5,(ends.x+ends.y)*.5,0.);
    vec3 cloud=(place-heart)*.6+vec3(a_random.zw*vec2(.2,.3),a_field.z*.5);
    // La nube gira mientras se compacta, cada una en su sentido, y llega recta
    float spin=toCloud*(1.-toPlace);
    cloud.xy=rot(side*spin*1.7)*cloud.xy;
    cloud.xz=rot(side*spin*1.5)*cloud.xz;
    p=mix(mix(field,(heart+cloud)*u_unit,toCloud),place*u_unit,toPlace);
    p.xz=rot(u_turn.x*mix(.12,1.,toCloud))*p.xz;
    p.yz=rot(u_turn.y*mix(.12,1.,toCloud))*p.yz;

    // Al bajar con el scroll, explota: cada estrella sale despedida y acaba repartida por el cielo
    if(u_burst>0.){
      float push=1.-pow(1.-u_burst,2.);
      vec2 away=place.xy-vec2(.06,.05);
      away=away/(length(away)+.12)+a_random.zw*.6;
      p=mix(p,field,push*push*(3.-2.*push));
      p.xy+=away*(.4+a_random.x*1.3)*push*(1.-push)*2.2*u_unit;
      // Algunas pasan cerca de la cámara
      p.z+=a_random.x*a_random.x*push*(1.-push)*1600.;
    }

    // Donde el trazo se estrecha se juntan: brillan menos para no fundirse en una mancha
    float room=mix(.4,1.,smoothstep(.01,.08,girth));
    // Las de detrás brillan menos: así se nota el giro
    float facing=a_speed.y==0.?1.:mix(.16,1.25,smoothstep(-.7,.8,sin(angle)));
    float passing=a_speed.x>0.?smoothstep(0.,.03,along)*(1.-smoothstep(.965,1.,along)):1.;
    light=mix(mix(.55,.9,toCloud),facing*passing*room*mix(1.1,1.25,along),toPlace)*u_logo;
    if(v_glow>.5)light=toPlace*toPlace*mix(.8,1.4,along)*u_logo*pow(1.-u_burst,3.);
  }

  // Las que forman las llaves: la blanca a la izquierda y la verde a la derecha, como en la V
  float join=0.;
  if(u_join>0.&&inLogo>.5&&a_brace>=0.){
    join=clamp(u_join*1.6-a_random.x*.6,0.,1.);
    join=join*join*(3.-2.*join);
    // También aquí avanzan a lo largo del trazo
    float along=fract(a_brace+u_time*.024);
    float row=along*float(47);
    int i=int(min(floor(row),float(46)));
    vec3 a=u_brace[i],b=u_brace[i+1];
    vec3 at=mix(a,b,row-float(i));
    vec2 way=normalize(b.xy-a.xy);
    // Giran alrededor del trazo, como en la V; las del borde no, y perfilan la silueta
    float around=a_path.y+u_time*a_speed.y*3.2;
    // Unas pocas orbitan más lejos, como polvo
    float loose=step(.86,fract(a_random.y*9.7))*step(.001,a_speed.y);
    at.xy+=vec2(-way.y,way.x)*at.z*a_path.z*cos(around)*mix(1.,3.6,loose);
    // La llave ondula de arriba abajo y su punta se estira y se encoge
    at.x*=1.+.16*sin(u_time*.8+a_path.w*2.);
    at.x+=.011*sin(at.y*9.-u_time*1.3+a_path.w*3.)+.004*sin(at.y*24.+u_time*1.9);
    float side=a_path.w*2.-1.;
    vec2 spot=vec2(side*(u_frame.z-at.x*u_wide),at.y*u_frame.w);

    // Al seguir bajando, explotan: salen despedidas hacia fuera y vuelven a su sitio en el cielo
    float push=clamp(u_scatter*1.25-a_random.x*.25,0.,1.);
    push=1.-(1.-push)*(1.-push);
    vec2 away=normalize(spot*vec2(.7,1.))+a_random.zw*.7;
    vec2 blast=away*(.3+a_random.x)*push*(1.-push)*1.8*u_frame.w;

    // Al formarse llegan en curva, no en línea recta
    vec2 bend=a_random.zw*u_frame.w*.3*join*(1.-join);
    float hold=join*(1.-push*push*(3.-2.*push));
    p=vec3(mix(p.xy,u_frame.xy-u_center+spot,hold)+bend+blast*join,p.z*(1.-hold));
    float passing=smoothstep(0.,.04,along)*(1.-smoothstep(.96,1.,along));
    float front=a_speed.y==0.?.9:mix(.25,1.,smoothstep(-.7,.8,sin(around)));
    // Donde se afina se juntan: brillan menos
    float room=mix(.5,1.,smoothstep(.002,.011,at.z))*mix(1.,.6,loose);
    float glow=1.1*passing*(1.-push);
    join*=1.-push*push;
    light=mix(light,mix(passing*front*room*1.45,glow,v_glow)*mix(.85,1.05,a_path.w),join);
  }

  float depth=1400./(1400.-p.z);
  vec2 px=u_center+p.xy*depth;
  px+=sweep(px,a_random.x,mix(1.,.65,v_glow));
  gl_Position=vec4(px.x/u_size.x*2.-1.,1.-px.y/u_size.y*2.,0.,1.);

  // Las grandes llevan halo: el sprite es mayor que el núcleo
  float scale=clamp(u_unit/400.,.72,1.1)*depth;
  float sprite=max(a_size*mix(2.6,9.5,v_big)*scale,2.4)*mix(1.,1.25,join*(1.-v_big));
  gl_PointSize=mix(sprite,a_size*scale,v_glow)*u_dpr;

  float twinkle=.78+.22*sin(u_time*(.4+a_random.x*.9)+a_random.y*6.283);
  // Detrás del menú y del texto de la portada, el cielo se atenúa
  float quiet=mix(.3,1.,smoothstep(50.,95.,px.y));
  float textTop=u_center.y+u_unit*.5+10.;
  float textHeight=u_size.x<768.?330.:190.;
  quiet*=1.-.65*smoothstep(0.,60.,px.y-textTop)*(1.-smoothstep(0.,60.,px.y-textTop-textHeight));
  // Con la explosión la mayoría se apaga en pleno vuelo, cada una a su tiempo. Las pocas que
  // quedan son el fondo del resto de la página, salvo sobre la imagen de Contacto
  float gone=smoothstep(0.,.35,u_burst-.12-a_random.x*.5);
  float stays=step(fract(a_random.y*13.7+a_random.x*3.1),mix(u_keep.x,u_keep.y,inLogo));
  light*=mix(mix(1.,stays,gone),1.,join)*(1.-smoothstep(u_floor-140.,u_floor,px.y));
  v_color=a_color*mix(twinkle,1.,v_glow)*u_fade*light*mix(quiet,1.,max(inLogo*(1.-u_burst),join));
}`,h=.6;function g(){let e=[[0,-.5,-.046,-.498,-.07,-.47,-.07,-.405],[-.07,-.405,-.07,-.3,-.07,-.22,-.07,-.115],[-.07,-.115,-.07,-.045,-.095,-.012,-.145,0]],t=t=>{let n=Math.min(t*3,2.9999),[r,i,a,o,s,c,l,u]=e[Math.floor(n)],d=n%1,f=(e,t,n,r)=>e*(1-d)**3+3*t*d*(1-d)**2+3*n*d*d*(1-d)+r*d**3;return[f(r,a,s,l),f(i,o,c,u)]},n=Array.from({length:601},(e,n)=>t(n/600)),r=[0];for(let e=1;e<n.length;e++){let[t,i]=n[e-1];r.push(r[e-1]+Math.hypot(n[e][0]-t,n[e][1]-i))}return Array.from({length:p},(e,t)=>{let i=t/47,a=i<.5?i*2:(1-i)*2,o=a*r[r.length-1],[s,c]=n[r.findIndex(e=>e>=o-1e-9)];return[s,i<.5?c:-c,.002+.0115*Math.sin(a*Math.PI)**1.1]})}var _=3.2,v=.5,y=.45,b=[[`a_path`,4],[`a_speed`,2],[`a_field`,3],[`a_random`,4],[`a_color`,3],[`a_size`,1],[`a_brace`,1]],x=18,S=60,C=1/65,w=.24;function T(e,t,n){let r=e*Math.PI*2,i=.7*Math.sin(r+n)+.3*Math.sin(r*3+n*2),a=.5+.5*Math.sin(t*2-r*3+i),o=.5+.5*Math.sin(t*5-r*7-i);return .35+.55*a**2+.3*a**2*o**3}async function E(e,t){let n=s(6),i=s(23),o=()=>(n()+n()+n()+n()-2)*.87,c=new Float32Array((e+t)*x),u=[0,0,0],d=e=>{let t=++u[e];return[t*.7548776662%1,t*.5698402909%1*Math.PI*2]},f=performance.now()+5;for(let s=0;s<e+t;s++){s%64==0&&performance.now()>f&&(await new Promise(e=>setTimeout(e)),f=performance.now()+5);let t=-1,u=0,p=0,m=0,g=0,_=0,v=.55+n()**2*1.1,y=.4+n()*.55,b=a;if(s<e){if(t=n()<.58?0:1,b=t===0?a:l,u=n(),p=n()*Math.PI*2,s<S)u=.04+s/S*.88,m=n()*.35,_=w,v=60+n()*100,y=.026;else if(n()<.36){let e=n()<(t===0?.13:.03);u=e?t===0&&n()<.3?1-n()*.02:n()**2*.025:s*.618034%1,p=n()<.5?0:Math.PI,m=e?n():1.02-Math.abs(o())*.11,g=e?0:C,v=.7+n()**4*2,y=.45+n()*.5}else{let e=n()<.13,r=!e&&n()<.18;[u,p]=d(e?t:2);let i=0;for(;!r&&!e&&i++<24&&n()>T(u,p,t*1.7);)[u,p]=d(2);m=r?Math.sqrt(n())*1.15:.55+Math.sqrt(n())*.45,g=C*(r?.6+n()*1.4:1),_=w*(r?.5+n():1),v=.65+n()**3*1.25,y=.34+n()**2*.66,e&&(m=.4+n()*.45,v=2+n()**2*3.4,y=.6+n()*.25)}}else n()<.055&&(v=2+n()**3*3.2,y=.65);let E=s<S?b[+(t===0)]:r(b,n());c.set([u,p,m,t,g,_],s*x),c.set([n()-.5,n()-.5,n()-.5],s*x+6),c.set([n(),n(),o(),o()],s*x+9),c.set([E[1]*y,E[2]*y,E[3]*y,v],s*x+13);let D=t===0?h:h*1.45,O=s<S?s%3==0:s<e&&v<3.4&&i()<D;c[s*x+17]=O?s<S?s/S:i():-1}return c}function D({slotRef:e,onUnavailable:t}){let n=(0,u.useRef)(null);return(0,u.useEffect)(()=>{let r=n.current,a=e.current;if(!r||!a)return;let o=!1,s=[];return(async()=>{let e=window.innerWidth<768,n=e?1500:2300,l=n+(e?400:1100),u=await i(r,m,E(n,l-n),b,()=>o);if(o)return;if(!u)return t();let{gl:f,uniform:p}=u,h={size:p(`u_size`),center:p(`u_center`),turn:p(`u_turn`),unit:p(`u_unit`),dpr:p(`u_dpr`),time:p(`u_time`),gather:p(`u_gather`),fade:p(`u_fade`),logo:p(`u_logo`),burst:p(`u_burst`),scroll:p(`u_scroll`),floor:p(`u_floor`),radius:p(`u_radius`),frame:p(`u_frame`),wide:p(`u_wide`),join:p(`u_join`),scatter:p(`u_scatter`)},[x,S]=d;f.uniform4f(p(`u_ends`),x.top,x.bottom,S.top,S.bottom),f.uniform4fv(p(`u_edges`),x.left.flatMap((e,t)=>[e,x.right[t],S.left[t],S.right[t]])),f.uniform3fv(p(`u_brace`),g().flat()),f.uniform2f(p(`u_keep`),.2,e?.03:.06),f.uniform1f(p(`u_force`),1.7);let C=2,w=()=>{let e=Math.min(window.devicePixelRatio||1,C),t=r.getBoundingClientRect(),n=a.getBoundingClientRect();r.width=Math.round(t.width*e),r.height=Math.round(t.height*e),f.viewport(0,0,r.width,r.height),f.uniform2f(h.size,t.width,t.height);let i=Math.min(n.height,n.width*530/650);f.uniform1f(h.unit,i),f.uniform1f(h.radius,Math.max(30,i*.11)),f.uniform1f(h.dpr,e)},T={x:0,y:0},D={x:0,y:0},O={active:!1,moved:0,x:0,y:0,turnX:0,turnY:0},k=0,A=!1,j=0,M=0,N=0,P=0,F=e=>{O.active?(O.moved+=Math.abs(e.clientX-O.x)+Math.abs(e.clientY-O.y),O.turnX=Math.max(-2.6,Math.min(2.6,O.turnX+(e.clientX-O.x)*.008)),O.turnY=Math.max(-1,Math.min(1,O.turnY-(e.clientY-O.y)*.006)),O.x=e.clientX,O.y=e.clientY):e.pointerType===`mouse`&&(D.x=(e.clientX/window.innerWidth-.5)*.2,D.y=-(e.clientY/window.innerHeight-.5)*.12)},I=e=>{Object.assign(O,{active:!0,moved:0,x:e.clientX,y:e.clientY}),a.setPointerCapture(e.pointerId)},L=()=>{O.active&&O.moved<6&&(k=P+y,A=!0),O.active=!1},R=()=>{O.active=!1};window.addEventListener(`pointermove`,F,{passive:!0}),a.addEventListener(`pointerdown`,I),a.addEventListener(`pointerup`,L),a.addEventListener(`pointercancel`,R);let z=c(r,e=>O.active&&e.pointerType===`mouse`);s.push(()=>{z.stop(),window.removeEventListener(`pointermove`,F),a.removeEventListener(`pointerdown`,I),a.removeEventListener(`pointerup`,L),a.removeEventListener(`pointercancel`,R)});let B=0,V=0,H=0,U=-1,W=document.getElementById(`contacto`),G=document.getElementById(`quienes-somos-imagen`),K=e=>{B=requestAnimationFrame(K);let t=window.scrollY;W?.isConnected||(W=document.getElementById(`contacto`)),G?.isConnected||(G=document.getElementById(`quienes-somos-imagen`));let n=W?.getBoundingClientRect().top??1/0;if(n<=0)return;let r=G?.getBoundingClientRect(),i=0,o=0;if(r&&r.width>0){let e=(r.top+r.height/2)/window.innerHeight;i=Math.max(0,Math.min(1,(1.12-e)/.36)),o=Math.max(0,Math.min(1,(.38-e)/.22))}let s=j>.99&&t===U&&!(M>.01&&N<.99)&&i-M<.01;if(s&&e-V<30)return;U=t;let c=V?e-V:16;V=e;let d=Math.min(c,40)/1e3;P+=d,H=!s&&c>26&&c<200?H+1:Math.max(0,H-1),H>25&&C>1&&(C=1,w()),O.active||(O.turnX*=.965,O.turnY*=.965);let p=Math.sin(P*.26)*.34;T.x+=(D.x+O.turnX+p-T.x)*.09,T.y+=(D.y+O.turnY+Math.sin(P*.17)*.07-T.y)*.09;let m=(t-12)/(window.innerHeight*v);if(j+=(Math.max(0,Math.min(1,m))-j)*(1-Math.exp(-d*9)),j<.001&&(j=0),f.uniform1f(h.burst,j),M+=(i-M)*(1-Math.exp(-d*5)),M<.001&&(M=0),f.uniform1f(h.join,M),N+=(o-N)*(1-Math.exp(-d*9)),f.uniform1f(h.scatter,N),r&&M>0){let{left:e,top:t,width:n,height:i}=r,a=i*1.1,o=Math.min(a*.03,14),s=(window.innerWidth-n)/2-o;f.uniform1f(h.wide,Math.min(a,s/.17)),f.uniform4f(h.frame,e+n/2,t+i/2,n/2+o,a)}f.uniform1f(h.scroll,t),f.uniform1f(h.floor,Math.min(n,1e5));let g=a.getBoundingClientRect();f.uniform2f(h.center,g.left+g.width/2,g.top+g.height/2),f.uniform2f(h.turn,T.x,T.y),f.uniform1f(h.time,P);let b=A&&P<k,x=Math.max(0,Math.min(1,(P-k)/_));f.uniform1f(h.gather,b?1:x);let S=A?Math.min(1,(P-k)/y):1;f.uniform1f(h.logo,b?(k-P)/y:S),f.uniform1f(h.fade,Math.min(1,P/.6)),u.draw(l,d,z.take())},q=()=>{cancelAnimationFrame(B),B=0};k=document.documentElement.classList.contains(`intro`)?.7:.25;let J=new ResizeObserver(w);J.observe(r),J.observe(a),w(),B=requestAnimationFrame(K);let Y=()=>{q(),t()};r.addEventListener(`webglcontextlost`,Y),s.push(()=>{q(),J.disconnect(),r.removeEventListener(`webglcontextlost`,Y)})})(),()=>{o=!0,s.forEach(e=>e())}},[e,t]),(0,f.jsx)(`canvas`,{ref:n,"aria-hidden":`true`,className:`pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full`})}export{D as default};