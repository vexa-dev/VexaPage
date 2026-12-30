import { useEffect, useRef, type RefObject } from "react";
import { LOGO_STEPS, LOGO_STROKES } from "@/data/logoShape";
import {
  createRandom,
  createStarRenderer,
  GREEN_PALETTE,
  pickColor,
  sweepShader,
  trackPointer,
  WHITE_PALETTE,
} from "@/lib/stars";

/**
 * La V de VEXA dibujada con estrellas. Al entrar están repartidas por la pantalla: las de cada
 * lado se reúnen en una nube que gira y se convierte en su trazo. Luego la V nunca se detiene:
 * los trazos giran despacio sobre su eje mientras sus estrellas bajan hacia el vértice. Al pasar el puntero, se apartan y vuelven.
 * Es un único lienzo fijo detrás de toda la página: al bajar, la V explota y sus estrellas se
 * quedan como fondo del resto de secciones, cada vez más escasas para no estorbar al texto.
 * En Quiénes somos, algunas se reúnen otra vez y dibujan dos llaves de código que enmarcan la imagen.
 * El movimiento se calcula en la GPU: JavaScript solo envía el tiempo, el giro, el scroll y el puntero.
 */

/** Puntos en los que está medido el eje de una llave */
const BRACE_STEPS = 48;

const vertexShader = `#version 300 es
precision highp float;
in vec4 a_path;     // altura en el trazo (0..1), ángulo y distancia al eje, trazo (0, 1; -1 = campo)
in vec2 a_speed;    // velocidad de bajada y de giro
in vec3 a_field;    // lugar en el campo (-0.5..0.5 de la pantalla)
in vec4 a_random;   // retraso, fase, dispersión x, dispersión y
in vec3 a_color;
in float a_size;    // en px (más de 20 = resplandor)
in float a_brace;   // en las llaves: lugar a lo largo del trazo (-1 = no participa)
uniform vec3 u_brace[${BRACE_STEPS}]; // eje de la llave izquierda (x, y) y medio grosor
uniform vec4 u_frame;     // imagen que enmarcan: centro, distancia a cada lado y alto de las llaves
uniform float u_wide;     // escala a lo ancho: menor que el alto si no caben (móvil)
uniform float u_scatter;  // 1 = las llaves han explotado
uniform float u_join;     // 0 = estrellas sueltas, 1 = llaves formadas
uniform vec4 u_edges[${LOGO_STEPS}]; // borde izquierdo y derecho de cada trazo, de arriba abajo
uniform vec4 u_ends;      // altura a la que empieza y acaba cada trazo
uniform vec2 u_size, u_center, u_turn;
uniform vec2 u_keep;      // parte de las estrellas del cielo y de la V que sobreviven a la explosión
uniform float u_scroll, u_floor; // scroll y altura a la que empieza Contacto
uniform float u_unit, u_dpr, u_time, u_gather, u_fade, u_logo, u_burst;
out vec3 v_color;
out float v_big;
out float v_glow;
${sweepShader}

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}

vec2 edges(float along){
  float row=clamp(along,0.,1.)*float(${LOGO_STEPS - 1});
  int i=int(min(floor(row),float(${LOGO_STEPS - 2})));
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
    float row=along*float(${BRACE_STEPS - 1});
    int i=int(min(floor(row),float(${BRACE_STEPS - 2})));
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
}`;

/** Parte de las estrellas de la V que después dibujan las llaves */
const BRACE_SHARE = 0.6;

/** Eje de la llave izquierda. Origen en su lado interior, a media altura; 1 = su alto */
function getBrace() {
  // Cada tramo es una curva cúbica; la mitad de abajo es el reflejo de la de arriba
  const top = [
    [0, -0.5, -0.046, -0.498, -0.07, -0.47, -0.07, -0.405],
    [-0.07, -0.405, -0.07, -0.3, -0.07, -0.22, -0.07, -0.115],
    [-0.07, -0.115, -0.07, -0.045, -0.095, -0.012, -0.145, 0],
  ];
  const point = (t: number) => {
    const at = Math.min(t * 3, 2.9999);
    const [ax, ay, bx, by, cx, cy, dx, dy] = top[Math.floor(at)];
    const k = at % 1;
    const curve = (a: number, b: number, c: number, d: number) =>
      a * (1 - k) ** 3 + 3 * b * k * (1 - k) ** 2 + 3 * c * k * k * (1 - k) + d * k ** 3;
    return [curve(ax, bx, cx, dx), curve(ay, by, cy, dy)];
  };
  // Puntos a la misma distancia unos de otros: así las estrellas no se amontonan en las curvas
  const fine = Array.from({ length: 601 }, (_, i) => point(i / 600));
  const lengths = [0];
  for (let i = 1; i < fine.length; i++) {
    const [ax, ay] = fine[i - 1];
    lengths.push(lengths[i - 1] + Math.hypot(fine[i][0] - ax, fine[i][1] - ay));
  }
  return Array.from({ length: BRACE_STEPS }, (_, i) => {
    const t = i / (BRACE_STEPS - 1);
    const half = t < 0.5 ? t * 2 : (1 - t) * 2;
    const goal = half * lengths[lengths.length - 1];
    const [x, y] = fine[lengths.findIndex((length) => length >= goal - 1e-9)];
    // Como en una letra: el trazo engorda en el centro y se afina en los extremos y en la punta
    return [x, t < 0.5 ? y : -y, 0.002 + 0.0115 * Math.sin(half * Math.PI) ** 1.1];
  });
}

const GATHER_SECONDS = 3.2;
/** Parte de la pantalla que hay que bajar para que la V termine de explotar */
const BURST_SCROLL = 0.5;
/** Al repetir la animación, lo que tarda en apagarse la V */
const LEAVE_SECONDS = 0.45;
/** Atributos de cada estrella, en el orden en que se guardan */
const LAYOUT = [
  ["a_path", 4],
  ["a_speed", 2],
  ["a_field", 3],
  ["a_random", 4],
  ["a_color", 3],
  ["a_size", 1],
  ["a_brace", 1],
] as const;
const FLOATS = 18;
/** Cuántas de las estrellas del logo son resplandor */
const GLOWS = 60;
/** Bajan un trazo entero en algo más de un minuto y dan una vuelta a su eje en unos 26 s */
const FLOW_SPEED = 1 / 65;
const SPIN_SPEED = 0.24;

/**
 * Cuántas estrellas hay en cada punto del remolino (0..1): dos brazos en espiral con hilos finos
 * y huecos oscuros. Se repite cada 1 en `along` para que el flujo no tenga cortes.
 */
function getDensity(along: number, angle: number, phase: number) {
  const turn = along * Math.PI * 2;
  const bend = 0.7 * Math.sin(turn + phase) + 0.3 * Math.sin(turn * 3 + phase * 2);
  const arm = 0.5 + 0.5 * Math.sin(angle * 2 - turn * 3 + bend);
  const thread = 0.5 + 0.5 * Math.sin(angle * 5 - turn * 7 - bend);
  return 0.35 + 0.55 * arm ** 2 + 0.3 * arm ** 2 * thread ** 3;
}

async function createStars(logoCount: number, fieldCount: number) {
  const random = createRandom(6);
  // Aparte, para que las llaves no cambien el dibujo de la V
  const braceRandom = createRandom(23);
  const normal = () => (random() + random() + random() + random() - 2) * 0.87;
  const data = new Float32Array((logoCount + fieldCount) * FLOATS);
  // Reparto uniforme (sucesión R2): el azar puro las amontona en grumos
  const steps = [0, 0, 0];
  /** Siguiente lugar libre de cada serie: grandes de cada trazo (0, 1) y el resto (2) */
  const spread = (series: number) => {
    const step = ++steps[series];
    return [(step * 0.7548776662) % 1, ((step * 0.5698402909) % 1) * Math.PI * 2];
  };
  let pauseAt = performance.now() + 5;

  for (let i = 0; i < logoCount + fieldCount; i++) {
    // Son miles: se calculan por tandas cortas para no frenar la entrada
    if (i % 64 === 0 && performance.now() > pauseAt) {
      await new Promise((resolve) => setTimeout(resolve));
      pauseAt = performance.now() + 5;
    }
    let stroke = -1;
    let along = 0;
    let angle = 0;
    let radius = 0;
    let flow = 0;
    let spin = 0;
    let size = 0.55 + random() ** 2 * 1.1;
    let light = 0.4 + random() * 0.55;
    let palette = WHITE_PALETTE;

    if (i < logoCount) {
      stroke = random() < 0.58 ? 0 : 1;
      palette = stroke === 0 ? WHITE_PALETTE : GREEN_PALETTE;
      along = random();
      angle = random() * Math.PI * 2;

      if (i < GLOWS) {
        // Resplandor: grandes manchas muy tenues que dan cuerpo al trazo
        along = 0.04 + (i / GLOWS) * 0.88;
        radius = random() * 0.35;
        spin = SPIN_SPEED;
        size = 60 + random() * 100;
        light = 0.026;
      } else if (random() < 0.36) {
        // Borde: estrellas finas que perfilan el trazo. No giran, así la silueta siempre se lee
        const isCap = random() < (stroke === 0 ? 0.13 : 0.03);
        along = isCap
          ? stroke === 0 && random() < 0.3
            ? 1 - random() * 0.02
            : random() ** 2 * 0.025
          : (i * 0.618034) % 1;
        angle = random() < 0.5 ? 0 : Math.PI;
        radius = isCap ? random() : 1.02 - Math.abs(normal()) * 0.11;
        flow = isCap ? 0 : FLOW_SPEED;
        size = 0.7 + random() ** 4 * 2;
        light = 0.45 + random() * 0.5;
      } else {
        const isBig = random() < 0.13;
        // Un poco de polvo va por libre; el resto se mueve junto y conserva los brazos
        const isDust = !isBig && random() < 0.18;
        [along, angle] = spread(isBig ? stroke : 2);
        let tries = 0;
        while (
          !isDust &&
          !isBig &&
          tries++ < 24 &&
          random() > getDensity(along, angle, stroke * 1.7)
        ) {
          [along, angle] = spread(2);
        }
        radius = isDust ? Math.sqrt(random()) * 1.15 : 0.55 + Math.sqrt(random()) * 0.45;
        flow = FLOW_SPEED * (isDust ? 0.6 + random() * 1.4 : 1);
        spin = SPIN_SPEED * (isDust ? 0.5 + random() : 1);
        // Mucho grano fino y pocas estrellas grandes
        size = 0.65 + random() ** 3 * 1.25;
        light = 0.34 + random() ** 2 * 0.66;
        if (isBig) {
          radius = 0.4 + random() * 0.45;
          size = 2 + random() ** 2 * 3.4;
          light = 0.6 + random() * 0.25;
        }
      }
    } else if (random() < 0.055) {
      size = 2 + random() ** 3 * 3.2;
      light = 0.65;
    }

    // Los resplandores, siempre del color de su trazo
    const color = i < GLOWS ? palette[stroke === 0 ? 1 : 0] : pickColor(palette, random());
    data.set([along, angle, radius, stroke, flow, spin], i * FLOATS);
    data.set([random() - 0.5, random() - 0.5, random() - 0.5], i * FLOATS + 6);
    data.set([random(), random(), normal(), normal()], i * FLOATS + 9);
    data.set([color[1] * light, color[2] * light, color[3] * light, size], i * FLOATS + 13);
    // El trazo verde tiene menos estrellas: participan más para igualar las dos llaves
    const share = stroke === 0 ? BRACE_SHARE : BRACE_SHARE * 1.45;
    // Un tercio de los resplandores también, para dar cuerpo al trazo
    const inBrace = i < GLOWS ? i % 3 === 0 : i < logoCount && size < 3.4 && braceRandom() < share;
    data[i * FLOATS + 17] = inBrace ? (i < GLOWS ? i / GLOWS : braceRandom()) : -1;
  }
  return data;
}

export interface StarLogoProps {
  /** Hueco de la portada donde se forma la V; también es la zona que se arrastra */
  slotRef: RefObject<HTMLElement | null>;
  /** No hay WebGL: conviene mostrar la imagen fija */
  onUnavailable: () => void;
}

export default function StarLogo({ slotRef, onUnavailable }: StarLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const slot = slotRef.current;
    if (!canvas || !slot) return;

    let cancelled = false;
    const cleanups: (() => void)[] = [];

    const start = async () => {
      const small = window.innerWidth < 768;
      const logoCount = small ? 1500 : 2300;
      const total = logoCount + (small ? 400 : 1100);
      const renderer = await createStarRenderer(
        canvas,
        vertexShader,
        createStars(logoCount, total - logoCount),
        LAYOUT,
        () => cancelled,
      );
      if (cancelled) return;
      if (!renderer) return onUnavailable();
      const { gl, uniform } = renderer;

      const u = {
        size: uniform("u_size"),
        center: uniform("u_center"),
        turn: uniform("u_turn"),
        unit: uniform("u_unit"),
        dpr: uniform("u_dpr"),
        time: uniform("u_time"),
        gather: uniform("u_gather"),
        fade: uniform("u_fade"),
        logo: uniform("u_logo"),
        burst: uniform("u_burst"),
        scroll: uniform("u_scroll"),
        floor: uniform("u_floor"),
        radius: uniform("u_radius"),
        frame: uniform("u_frame"),
        wide: uniform("u_wide"),
        join: uniform("u_join"),
        scatter: uniform("u_scatter"),
      };
      const [left, right] = LOGO_STROKES;
      gl.uniform4f(uniform("u_ends"), left.top, left.bottom, right.top, right.bottom);
      gl.uniform4fv(
        uniform("u_edges"),
        left.left.flatMap((x, i) => [x, left.right[i], right.left[i], right.right[i]]),
      );
      gl.uniform3fv(uniform("u_brace"), getBrace().flat());
      gl.uniform2f(uniform("u_keep"), 0.2, small ? 0.03 : 0.06);
      // Cuánto empuja el puntero
      gl.uniform1f(uniform("u_force"), 1.7);

      let maxDpr = 2;
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        const box = canvas.getBoundingClientRect();
        const place = slot.getBoundingClientRect();
        canvas.width = Math.round(box.width * dpr);
        canvas.height = Math.round(box.height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.size, box.width, box.height);
        // La V cabe entera aunque el hueco sea más estrecho que alto (móvil)
        const unit = Math.min(place.height, (place.width * 530) / 650);
        gl.uniform1f(u.unit, unit);
        gl.uniform1f(u.radius, Math.max(30, unit * 0.11));
        gl.uniform1f(u.dpr, dpr);
      };

      // Giro: sigue un poco al cursor, se arrastra y vuelve solo a su posición
      const turn = { x: 0, y: 0 };
      const aim = { x: 0, y: 0 };
      const drag = { active: false, moved: 0, x: 0, y: 0, turnX: 0, turnY: 0 };
      let gatherAt = 0;
      let isReplay = false;
      let burst = 0;
      let join = 0;
      let scatter = 0;
      let now = 0;

      const onMove = (e: PointerEvent) => {
        if (drag.active) {
          drag.moved += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
          drag.turnX = Math.max(-2.6, Math.min(2.6, drag.turnX + (e.clientX - drag.x) * 0.008));
          drag.turnY = Math.max(-1, Math.min(1, drag.turnY - (e.clientY - drag.y) * 0.006));
          drag.x = e.clientX;
          drag.y = e.clientY;
        } else if (e.pointerType === "mouse") {
          aim.x = (e.clientX / window.innerWidth - 0.5) * 0.2;
          aim.y = -(e.clientY / window.innerHeight - 0.5) * 0.12;
        }
      };
      const onDown = (e: PointerEvent) => {
        Object.assign(drag, { active: true, moved: 0, x: e.clientX, y: e.clientY });
        slot.setPointerCapture(e.pointerId);
      };
      const onUp = () => {
        // Un clic sin arrastrar repite la animación
        if (drag.active && drag.moved < 6) {
          gatherAt = now + LEAVE_SECONDS;
          isReplay = true;
        }
        drag.active = false;
      };
      const onCancel = () => {
        drag.active = false;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      slot.addEventListener("pointerdown", onDown);
      slot.addEventListener("pointerup", onUp);
      slot.addEventListener("pointercancel", onCancel);
      // Mientras se arrastra con el ratón, la V gira en vez de barrerse
      const pointer = trackPointer(canvas, (e) => drag.active && e.pointerType === "mouse");
      cleanups.push(() => {
        pointer.stop();
        window.removeEventListener("pointermove", onMove);
        slot.removeEventListener("pointerdown", onDown);
        slot.removeEventListener("pointerup", onUp);
        slot.removeEventListener("pointercancel", onCancel);
      });

      let frame = 0;
      let last = 0;
      let slow = 0;
      let lastScroll = -1;
      let contact = document.getElementById("contacto");
      let framed = document.getElementById("quienes-somos-imagen");
      const render = (time: number) => {
        frame = requestAnimationFrame(render);
        const scroll = window.scrollY;
        if (!contact?.isConnected) contact = document.getElementById("contacto");
        if (!framed?.isConnected) framed = document.getElementById("quienes-somos-imagen");
        const floor = contact?.getBoundingClientRect().top ?? Infinity;
        // Contacto y el pie lo tapan todo
        if (floor <= 0) return;
        // Las llaves se forman al entrar la imagen y explotan al subir hacia la siguiente sección
        const frameBox = framed?.getBoundingClientRect();
        let joinTo = 0;
        let scatterTo = 0;
        if (frameBox && frameBox.width > 0) {
          const middle = (frameBox.top + frameBox.height / 2) / window.innerHeight;
          joinTo = Math.max(0, Math.min(1, (1.12 - middle) / 0.36));
          scatterTo = Math.max(0, Math.min(1, (0.38 - middle) / 0.22));
        }
        const hasBraces = join > 0.01 && scatter < 0.99;
        // Lejos de la V y sin mover la página, basta con la mitad de fotogramas
        const isResting =
          burst > 0.99 && scroll === lastScroll && !hasBraces && joinTo - join < 0.01;
        if (isResting && time - last < 30) return;
        lastScroll = scroll;

        const delta = last ? time - last : 16;
        last = time;
        const step = Math.min(delta, 40) / 1000;
        now += step;

        // Si el equipo no llega a unos 40 fps, baja la resolución una vez
        slow = !isResting && delta > 26 && delta < 200 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 25 && maxDpr > 1) {
          maxDpr = 1;
          resize();
        }

        if (!drag.active) {
          drag.turnX *= 0.965;
          drag.turnY *= 0.965;
        }
        const sway = Math.sin(now * 0.26) * 0.34;
        turn.x += (aim.x + drag.turnX + sway - turn.x) * 0.09;
        turn.y += (aim.y + drag.turnY + Math.sin(now * 0.17) * 0.07 - turn.y) * 0.09;

        // Sigue al scroll con un poco de inercia; al subir, las estrellas vuelven a la V
        const scrolled = (scroll - 12) / (window.innerHeight * BURST_SCROLL);
        burst += (Math.max(0, Math.min(1, scrolled)) - burst) * (1 - Math.exp(-step * 9));
        if (burst < 0.001) burst = 0;
        gl.uniform1f(u.burst, burst);
        join += (joinTo - join) * (1 - Math.exp(-step * 5));
        if (join < 0.001) join = 0;
        gl.uniform1f(u.join, join);
        scatter += (scatterTo - scatter) * (1 - Math.exp(-step * 9));
        gl.uniform1f(u.scatter, scatter);
        if (frameBox && join > 0) {
          const { left, top, width, height } = frameBox;
          const tall = height * 1.1;
          const gap = Math.min(tall * 0.03, 14);
          // En móvil el alto da para más de lo que cabe a los lados
          const room = (window.innerWidth - width) / 2 - gap;
          gl.uniform1f(u.wide, Math.min(tall, room / 0.17));
          gl.uniform4f(u.frame, left + width / 2, top + height / 2, width / 2 + gap, tall);
        }
        gl.uniform1f(u.scroll, scroll);
        gl.uniform1f(u.floor, Math.min(floor, 1e5));
        const place = slot.getBoundingClientRect();
        gl.uniform2f(u.center, place.left + place.width / 2, place.top + place.height / 2);

        gl.uniform2f(u.turn, turn.x, turn.y);
        gl.uniform1f(u.time, now);
        // Al repetir, la V se apaga antes de volver a entrar
        const isLeaving = isReplay && now < gatherAt;
        const gather = Math.max(0, Math.min(1, (now - gatherAt) / GATHER_SECONDS));
        gl.uniform1f(u.gather, isLeaving ? 1 : gather);
        // …y sus estrellas reaparecen repartidas por la pantalla
        const back = isReplay ? Math.min(1, (now - gatherAt) / LEAVE_SECONDS) : 1;
        gl.uniform1f(u.logo, isLeaving ? (gatherAt - now) / LEAVE_SECONDS : back);
        gl.uniform1f(u.fade, Math.min(1, now / 0.6));
        renderer.draw(total, step, pointer.take());
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };

      // Con la intro en marcha, espera a que el logo haya despegado hacia el menú
      gatherAt = document.documentElement.classList.contains("intro") ? 0.7 : 0.25;

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
      resizeObserver.observe(slot);
      resize();
      frame = requestAnimationFrame(render);

      const onLost = () => {
        stop();
        onUnavailable();
      };
      canvas.addEventListener("webglcontextlost", onLost);

      cleanups.push(() => {
        stop();
        resizeObserver.disconnect();
        canvas.removeEventListener("webglcontextlost", onLost);
      });
    };

    start();
    return () => {
      cancelled = true;
      cleanups.forEach((clean) => clean());
    };
  }, [slotRef, onUnavailable]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full"
    />
  );
}
