import { useEffect, useRef, type RefObject } from "react";
import { LOGO_STROKES } from "@/data/logoShape";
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
 * Campo de estrellas que se reúne hasta dibujar la V de VEXA. Al pasar el puntero, las barre.
 * Todo el movimiento se calcula en la GPU: JavaScript solo envía el tiempo, el giro y el puntero.
 */

const vertexShader = `#version 300 es
precision highp float;
in vec3 a_target;   // lugar en la V (unidades del logo)
in vec3 a_field;    // lugar en el campo (-0.5..0.5 de la pantalla)
in vec4 a_random;   // retraso, fase, dispersión x, dispersión y
in vec3 a_color;
in vec2 a_look;     // tamaño en px (más de 20 = resplandor), 1 si pertenece a la V
in vec2 a_flow;     // recorrido a lo largo del trazo (unidades del logo)
uniform vec2 u_size, u_center, u_turn;
uniform float u_unit, u_dpr, u_time, u_gather, u_fade;
out vec3 v_color;
out float v_big;
out float v_glow;
${sweepShader}

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}

void main(){
  // Cada estrella sale a su ritmo: primero a una nube y luego a su sitio en la V
  float t=clamp(u_gather*1.45-a_random.x*.45,0.,1.)*a_look.y;
  float toCloud=smoothstep(0.,.62,t);
  float toLogo=smoothstep(.3,1.,t);
  toLogo=1.-pow(1.-toLogo,2.);

  // Nada está quieto: las de la V fluyen hacia el vértice y todas oscilan un poco
  float phase=fract(a_random.y+u_time*(.05+a_random.x*.05));
  vec2 orbit=vec2(cos(u_time*(.3+a_random.x*.5)+a_random.y*40.),sin(u_time*(.35+a_random.y*.5)+a_random.x*40.));
  vec3 target=a_target+vec3(a_flow*(phase-.5)+orbit*.005,0.);
  float flowing=step(.0001,dot(a_flow,a_flow));
  float passing=mix(1.,1.-pow(abs(phase*2.-1.),5.),flowing*toLogo);

  vec3 field=vec3(a_field.xy*u_size*1.15+orbit*7.+u_size*.5-u_center,a_field.z*u_unit*1.6);
  vec3 cloud=(a_target*.8+vec3(a_random.zw,a_field.z*1.1)*.62)*u_unit;
  vec3 p=mix(mix(field,cloud,toCloud),target*u_unit,toLogo);

  // La nube gira mientras se compacta y llega recta
  float spin=toCloud*(1.-toLogo);
  p.xy=rot(spin*1.5)*p.xy;
  p.xz=rot(spin*1.9+u_turn.x*mix(.12,1.,toCloud))*p.xz;
  p.yz=rot(u_turn.y*mix(.12,1.,toCloud))*p.yz;

  float depth=1400./(1400.-p.z);
  vec2 px=u_center+p.xy*depth;
  px+=sweep(px,a_random.x,mix(1.,.65,step(20.,a_look.x)));
  gl_Position=vec4(px.x/u_size.x*2.-1.,1.-px.y/u_size.y*2.,0.,1.);

  float twinkle=.78+.22*sin(u_time*(.6+a_random.x*1.6)+a_random.y*6.283);
  v_big=smoothstep(2.,3.6,a_look.x);
  v_glow=step(20.,a_look.x);
  // Las grandes llevan halo: el sprite es mayor que el núcleo
  float scale=clamp(u_unit/400.,.72,1.1)*depth;
  float sprite=max(a_look.x*mix(2.6,9.5,v_big)*scale,2.4);
  gl_PointSize=mix(sprite,a_look.x*scale,v_glow)*u_dpr;
  float below=1.-smoothstep(.72,1.,px.y/u_size.y);
  // Detrás del texto, las estrellas del fondo se atenúan para que se lea bien
  vec2 text=(px-u_center-vec2(0.,u_unit*.5+150.))/vec2(min(u_size.x*.5,360.),190.);
  below*=mix(.3,1.,smoothstep(.75,1.25,length(text)));
  float alone=mix(mix(.85,1.,toCloud),toLogo,v_glow);
  v_color=a_color*mix(twinkle,1.,v_glow)*u_fade*alone*passing*mix(below,1.,toLogo);
}`;

const GATHER_SECONDS = 2.6;
/** Atributos de cada estrella, en el orden en que se guardan */
const LAYOUT = [
  ["a_target", 3],
  ["a_field", 3],
  ["a_random", 4],
  ["a_color", 3],
  ["a_look", 2],
  ["a_flow", 2],
] as const;
const FLOATS = 17;
/** Cuántas de las estrellas del logo son resplandor */
const GLOWS = 90;

/**
 * Cuántas estrellas hay en cada punto del trazo (0..1): cintas diagonales con huecos oscuros
 * entre ellas, como los brazos de una galaxia, bordes nítidos y más luz hacia el vértice.
 */
function getDensity(along: number, across: number, phase: number) {
  const bend = 0.3 * Math.sin(along * 5.2 + phase) + 0.1 * Math.sin(along * 13 + phase * 3);
  const ribbon = 0.5 + 0.5 * Math.sin(6.283 * (across * 1.9 + along * 1.5 + bend));
  const thread = 0.5 + 0.5 * Math.sin(6.283 * (across * 5.3 + along * 2.1 - bend * 1.6));
  const border = Math.min(across, 1 - across, along * 2.6, (1 - along) * 2.6);
  const edge = Math.exp(-((border / 0.032) ** 2));
  const body = 0.07 + 0.7 * ribbon ** 3 + 0.25 * ribbon * thread ** 3;
  return Math.max(body, edge * 0.8) * (0.76 + 0.24 * along * along);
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
    const inLogo = i < logoCount;
    let x = 0;
    let y = 0;
    let z = 0;
    let size = 0.55 + random() ** 2 * 1.1;
    let light = 0.4 + random() * 0.55;
    let palette = WHITE_PALETTE;

    let flowX = 0;
    let flowY = 0;

    if (inLogo) {
      const isLeft = random() < 0.58;
      const stroke = LOGO_STROKES[isLeft ? 0 : 1];
      palette = isLeft ? WHITE_PALETTE : GREEN_PALETTE;
      const phase = isLeft ? 0.4 : 2.1;
      let along = random();
      let across = random();

      if (i < GLOWS) {
        // Resplandor: grandes manchas muy tenues que dan cuerpo al trazo
        along = 0.05 + along * 0.92;
        across = 0.5 + normal() * 0.16;
        size = 60 + random() * 100;
        light = 0.045 + along * 0.035;
      } else if (random() < 0.05) {
        // Núcleo brillante hacia el vértice de la V
        along = Math.min(0.99, (isLeft ? 0.85 : 0.88) + normal() * 0.09);
        across = 0.5 + normal() * 0.17;
        if (random() < 0.04) size = 2 + random() * 1.8;
      } else {
        const isBig = random() < 0.017;
        let tries = 0;
        while (tries++ < 12 && random() > getDensity(along, across, phase)) {
          along = random();
          across = random();
        }
        // Mucho grano fino y pocas estrellas grandes, siempre dentro del trazo
        size = 0.5 + random() ** 4 * 1.2;
        light = 0.22 + random() ** 2 * 0.65;
        if (isBig) {
          across = 0.1 + across * 0.8;
          size = 2 + random() ** 3 * 5;
          light = 0.9;
        }
      }
      across = Math.min(1, Math.max(0, across));

      const steps = stroke.left.length - 1;
      const edgeAt = (edge: number[], at: number) => {
        const row = Math.min(1, Math.max(0, at)) * steps;
        const from = Math.min(steps - 1, Math.floor(row));
        return edge[from] + (edge[from + 1] - edge[from]) * (row - from);
      };
      const xAt = (at: number) => {
        const left = edgeAt(stroke.left, at);
        return left + (edgeAt(stroke.right, at) - left) * across;
      };
      x = xAt(along);
      y = stroke.top + (stroke.bottom - stroke.top) * along;
      // Volumen de tubo: el centro del trazo queda más cerca
      z =
        0.09 * Math.sqrt(1 - (2 * across - 1) ** 2) * (random() < 0.5 ? -1 : 1) + normal() * 0.015;
      if (size < 1.9) {
        const reach = Math.min(0.05, along * 0.9, (1 - along) * 0.9);
        flowX = xAt(along + reach) - xAt(along - reach);
        flowY = (stroke.bottom - stroke.top) * reach * 2;
      }
    } else if (random() < 0.09) {
      size = 2.2 + random() ** 3 * 5;
      light = 0.85;
    }

    const color = pickColor(palette, random());

    data.set(
      [
        x,
        y,
        z,
        random() - 0.5,
        random() - 0.5,
        random() - 0.5,
        random(),
        random(),
        normal(),
        normal(),
        color[1] * light,
        color[2] * light,
        color[3] * light,
        size,
        inLogo ? 1 : 0,
        flowX,
        flowY,
      ],
      i * FLOATS,
    );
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
      const logoCount = small ? 9000 : 17000;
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
        radius: uniform("u_radius"),
      };
      gl.uniform1f(uniform("u_force"), small ? 4.2 : 4.8);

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
        gl.uniform1f(u.radius, Math.max(34, unit * 0.12));
        gl.uniform1f(u.dpr, dpr);
      };

      // Giro: sigue un poco al cursor, se arrastra y vuelve solo a su posición
      const turn = { x: 0, y: 0 };
      const aim = { x: 0, y: 0 };
      const drag = { active: false, moved: 0, x: 0, y: 0, turnX: 0, turnY: 0 };
      let gatherAt = 0;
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
        if (drag.active && drag.moved < 6) gatherAt = now + 0.35;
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
        const sway = Math.sin(now * 0.45) * 0.16;
        turn.x += (aim.x + drag.turnX + sway - turn.x) * 0.09;
        turn.y += (aim.y + drag.turnY - turn.y) * 0.09;

        gl.uniform2f(u.turn, turn.x, turn.y);
        gl.uniform1f(u.time, now);
        gl.uniform1f(u.gather, Math.max(0, Math.min(1, (now - gatherAt) / GATHER_SECONDS)));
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
