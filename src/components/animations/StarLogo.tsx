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
 * La V de VEXA dibujada con estrellas. Entran como dos corrientes, una por trazo, y la llenan
 * desde arriba. Luego nunca se detiene: cada trazo es un remolino que gira sobre su eje mientras
 * sus estrellas bajan y convergen en el vértice. Al pasar el puntero, se apartan y vuelven.
 * Todo el movimiento se calcula en la GPU: JavaScript solo envía el tiempo, el giro y el puntero.
 */

const vertexShader = `#version 300 es
precision highp float;
in vec4 a_path;     // altura en el trazo (0..1), ángulo y distancia al eje, trazo (0, 1; -1 = campo)
in vec2 a_speed;    // velocidad de bajada y de giro
in vec3 a_field;    // lugar en el campo (-0.5..0.5 de la pantalla)
in vec4 a_random;   // retraso, fase, dispersión x, dispersión y
in vec3 a_color;
in vec2 a_look;     // tamaño en px (más de 20 = resplandor), radio de su órbita en el núcleo
uniform vec4 u_edges[${LOGO_STEPS}]; // borde izquierdo y derecho de cada trazo, de arriba abajo
uniform vec4 u_ends;      // altura a la que empieza y acaba cada trazo
uniform vec2 u_size, u_center, u_turn;
uniform float u_unit, u_dpr, u_time, u_gather, u_fade, u_logo;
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

void main(){
  v_big=smoothstep(2.,3.6,a_look.x);
  v_glow=step(20.,a_look.x);
  vec3 p;
  float light;
  float inLogo=step(-.5,a_path.w);

  if(inLogo<.5){
    vec2 drift=vec2(cos(u_time*(.3+a_random.x*.5)+a_random.y*40.),sin(u_time*(.35+a_random.y*.5)+a_random.x*40.));
    p=vec3(a_field.xy*u_size*1.15+drift*7.+u_size*.5-u_center,a_field.z*u_unit*1.6);
    p.xz=rot(u_turn.x*.12)*p.xz;
    p.yz=rot(u_turn.y*.12)*p.yz;
    light=1.;
  }else{
    // Bajan hacia el vértice, cada vez más juntas, y al llegar vuelven a entrar por arriba
    float s=fract(a_path.x+u_time*a_speed.x);
    float along=1.-pow(1.-s,1.14);
    float angle=a_path.y+u_time*a_speed.y;

    // Entrada: primero llegan las que ocupan la parte baja
    float order=(1.-a_path.x)*.6+a_random.x*.4;
    float t=clamp(u_gather*1.75-order*.75,0.,1.);
    float arrived=1.-pow(1.-t,3.);
    float q=mix(-1.,along,arrived);
    float inside=smoothstep(-.35,.03,q);

    vec2 ends=a_path.w<.5?u_ends.xy:u_ends.zw;
    float at=max(q,0.);
    vec2 e=edges(at);
    float middle=(e.x+e.y)*.5,girth=(e.y-e.x)*.5;
    vec3 place=vec3(middle,mix(ends.x,ends.y,at),0.);
    if(a_look.y>0.){
      // Núcleo: órbitas alrededor de un centro, como en una galaxia
      place+=vec3(cos(angle),sin(angle)*1.25,sin(angle+1.)*.8)*a_look.y*girth;
    }else{
      place.x+=girth*a_path.z*cos(angle);
      place.z=girth*a_path.z*sin(angle);
    }
    // Una onda recorre los trazos
    place.x+=.007*sin(along*6.-u_time*1.1+a_path.w*2.);
    place.z+=.05*sin(along*5.-u_time*.8+a_path.w*2.5);

    // Corriente de entrada: un arco desde fuera de la pantalla hasta lo alto del trazo
    float b=1.+min(q,0.);
    float side=a_path.w*2.-1.;
    vec2 from=vec2(side*(u_size.x*.5/u_unit+.2),.22);
    vec2 to=vec2(middle,ends.x);
    vec2 bend=vec2(mix(from.x,to.x,.4),ends.x-.26);
    float twist=angle+b*8.;
    vec3 stream=vec3(mix(mix(from,bend,b),mix(bend,to,b),b),sin(twist)*.07);
    stream.xy+=vec2(cos(twist)*.4,sin(twist))*(.03+.035*a_path.z)+a_random.zw*.05*(1.-b);

    p=mix(stream,place,inside)*u_unit;
    p.xz=rot(u_turn.x*inside)*p.xz;
    p.yz=rot(u_turn.y*inside)*p.yz;

    // Las de detrás brillan menos: así se nota el giro
    float facing=a_look.y>0.?1.:mix(.16,1.25,smoothstep(-.7,.8,sin(angle)));
    float passing=a_speed.x>0.?smoothstep(0.,.03,s)*(1.-smoothstep(.965,1.,s)):1.;
    light=mix(.95*smoothstep(0.,.2,b),facing*passing*mix(1.1,1.25,along)*(1.-.45*smoothstep(.93,1.,along)),inside)*u_logo;
    if(v_glow>.5)light=pow(arrived,4.)*mix(.8,1.4,along)*u_logo;
  }

  float depth=1400./(1400.-p.z);
  vec2 px=u_center+p.xy*depth;
  px+=sweep(px,a_random.x,mix(1.,.65,v_glow));
  gl_Position=vec4(px.x/u_size.x*2.-1.,1.-px.y/u_size.y*2.,0.,1.);

  // Las grandes llevan halo: el sprite es mayor que el núcleo
  float scale=clamp(u_unit/400.,.72,1.1)*depth;
  float sprite=max(a_look.x*mix(2.6,9.5,v_big)*scale,2.4);
  gl_PointSize=mix(sprite,a_look.x*scale,v_glow)*u_dpr;

  float twinkle=.78+.22*sin(u_time*(.6+a_random.x*1.6)+a_random.y*6.283);
  // Detrás del menú, del texto y al final de la portada, las estrellas del fondo se atenúan
  float below=1.-smoothstep(.72,1.,px.y/u_size.y);
  below*=mix(.3,1.,smoothstep(50.,95.,px.y));
  vec2 text=(px-u_center-vec2(0.,u_unit*.5+150.))/vec2(min(u_size.x*.5,360.),190.);
  below*=mix(.3,1.,smoothstep(.75,1.25,length(text)));
  v_color=a_color*mix(twinkle,1.,v_glow)*u_fade*light*mix(below,1.,inLogo);
}`;

const GATHER_SECONDS = 3.4;
/** Al repetir la animación, lo que tarda en apagarse la V */
const LEAVE_SECONDS = 0.45;
/** Atributos de cada estrella, en el orden en que se guardan */
const LAYOUT = [
  ["a_path", 4],
  ["a_speed", 2],
  ["a_field", 3],
  ["a_random", 4],
  ["a_color", 3],
  ["a_look", 2],
] as const;
const FLOATS = 18;
/** Cuántas de las estrellas del logo son resplandor */
const GLOWS = 90;
/** Bajan un trazo entero en unos 26 s y dan una vuelta a su eje en unos 20 s */
const FLOW_SPEED = 1 / 26;
const SPIN_SPEED = 0.32;

/**
 * Cuántas estrellas hay en cada punto del remolino (0..1): dos brazos en espiral con hilos finos
 * y huecos oscuros. Se repite cada 1 en `along` para que el flujo no tenga cortes.
 */
function getDensity(along: number, angle: number, phase: number) {
  const turn = along * Math.PI * 2;
  const bend = 0.7 * Math.sin(turn + phase) + 0.3 * Math.sin(turn * 3 + phase * 2);
  const arm = 0.5 + 0.5 * Math.sin(angle * 2 - turn * 3 + bend);
  const thread = 0.5 + 0.5 * Math.sin(angle * 5 - turn * 7 - bend);
  return 0.075 + 0.75 * arm ** 3 + 0.3 * arm ** 2 * thread ** 3;
}

async function createStars(logoCount: number, fieldCount: number) {
  const random = createRandom(6);
  const normal = () => (random() + random() + random() + random() - 2) * 0.87;
  const data = new Float32Array((logoCount + fieldCount) * FLOATS);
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
    let orbit = 0;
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
        light = 0.058;
      } else if (random() < 0.075) {
        // Núcleo: giran alrededor del punto donde converge el trazo, más rápido las de dentro
        along = 0.66;
        orbit = 0.08 + random() ** 1.4 * 0.95;
        spin = 0.42 / Math.sqrt(orbit);
        light = 0.35 + random() * 0.6;
        if (random() < 0.03) size = 2 + random() * 1.8;
      } else {
        const isBig = random() < 0.018;
        // Un poco de polvo va por libre; el resto se mueve junto y conserva los brazos
        const isDust = !isBig && random() < 0.1;
        let tries = 0;
        while (!isDust && tries++ < 24 && random() > getDensity(along, angle, stroke * 1.7)) {
          along = random();
          angle = random() * Math.PI * 2;
        }
        radius = isDust ? Math.sqrt(random()) : 0.8 + random() * 0.2;
        flow = FLOW_SPEED * (isDust ? 0.6 + random() * 1.4 : 1);
        spin = SPIN_SPEED * (isDust ? 0.5 + random() : 1);
        // Mucho grano fino y pocas estrellas grandes
        size = 0.55 + random() ** 4 * 1.2;
        light = 0.3 + random() ** 2 * 0.7;
        if (isBig) {
          radius *= 0.85;
          size = 2 + random() ** 3 * 5;
          light = 0.9;
        }
      }
    } else if (random() < 0.09) {
      size = 2.2 + random() ** 3 * 5;
      light = 0.85;
    }

    // Los resplandores, siempre del color de su trazo
    const color = i < GLOWS ? palette[stroke === 0 ? 1 : 0] : pickColor(palette, random());
    data.set([along, angle, radius, stroke, flow, spin], i * FLOATS);
    data.set([random() - 0.5, random() - 0.5, random() - 0.5], i * FLOATS + 6);
    data.set([random(), random(), normal(), normal()], i * FLOATS + 9);
    data.set([color[1] * light, color[2] * light, color[3] * light, size, orbit], i * FLOATS + 13);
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
      const logoCount = small ? 10000 : 20000;
      const total = logoCount + (small ? 550 : 1700);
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
        radius: uniform("u_radius"),
      };
      const [left, right] = LOGO_STROKES;
      gl.uniform4f(uniform("u_ends"), left.top, left.bottom, right.top, right.bottom);
      gl.uniform4fv(
        uniform("u_edges"),
        left.left.flatMap((x, i) => [x, left.right[i], right.left[i], right.right[i]]),
      );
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
        gl.uniform2f(
          u.center,
          place.left - box.left + place.width / 2,
          place.top - box.top + place.height / 2,
        );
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
      const render = (time: number) => {
        const delta = last ? time - last : 16;
        last = time;
        const step = Math.min(delta, 40) / 1000;
        now += step;

        // Si el equipo no llega a unos 40 fps, baja la resolución una vez
        slow = delta > 26 && delta < 200 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 25 && maxDpr > 1) {
          maxDpr = 1;
          resize();
        }

        if (!drag.active) {
          drag.turnX *= 0.965;
          drag.turnY *= 0.965;
        }
        const sway = Math.sin(now * 0.4) * 0.3;
        turn.x += (aim.x + drag.turnX + sway - turn.x) * 0.09;
        turn.y += (aim.y + drag.turnY + Math.sin(now * 0.31) * 0.09 - turn.y) * 0.09;

        gl.uniform2f(u.turn, turn.x, turn.y);
        gl.uniform1f(u.time, now);
        // Al repetir, la V se apaga antes de volver a entrar
        const isLeaving = isReplay && now < gatherAt;
        const gather = Math.max(0, Math.min(1, (now - gatherAt) / GATHER_SECONDS));
        gl.uniform1f(u.gather, isLeaving ? 1 : gather);
        gl.uniform1f(u.logo, isLeaving ? (gatherAt - now) / LEAVE_SECONDS : 1);
        gl.uniform1f(u.fade, Math.min(1, now / 0.6));
        renderer.draw(total, step, pointer.take());
        frame = requestAnimationFrame(render);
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
      // Fuera de pantalla no se dibuja
      const visibility = new IntersectionObserver(([entry]) => {
        stop();
        if (!entry.isIntersecting) return;
        last = 0;
        frame = requestAnimationFrame(render);
      });
      visibility.observe(canvas);

      const onLost = () => {
        stop();
        onUnavailable();
      };
      canvas.addEventListener("webglcontextlost", onLost);

      cleanups.push(() => {
        stop();
        resizeObserver.disconnect();
        visibility.disconnect();
        canvas.removeEventListener("webglcontextlost", onLost);
      });
    };

    start();
    return () => {
      cancelled = true;
      cleanups.forEach((clean) => clean());
    };
  }, [slotRef, onUnavailable]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
