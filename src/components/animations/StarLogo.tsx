import { useEffect, useRef, type RefObject } from "react";
import { LOGO_STROKES } from "@/data/logoShape";

/**
 * Campo de estrellas que se reúne hasta dibujar la V de VEXA.
 * Todo el movimiento se calcula en la GPU: JavaScript solo envía el tiempo y el giro.
 */

const vertexShader = `#version 300 es
precision highp float;
in vec3 a_target;   // lugar en la V (unidades del logo)
in vec3 a_field;    // lugar en el campo (-0.5..0.5 de la pantalla)
in vec4 a_random;   // retraso, fase, dispersión x, dispersión y
in vec3 a_color;
in vec2 a_look;     // tamaño en px (más de 20 = resplandor), 1 si pertenece a la V
uniform vec2 u_size, u_center, u_turn;
uniform float u_unit, u_dpr, u_time, u_gather, u_fade;
out vec3 v_color;
out float v_big;
out float v_glow;

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}

void main(){
  // Cada estrella sale a su ritmo: primero a una nube y luego a su sitio en la V
  float t=clamp(u_gather*1.45-a_random.x*.45,0.,1.)*a_look.y;
  float toCloud=smoothstep(0.,.62,t);
  float toLogo=smoothstep(.3,1.,t);
  toLogo=1.-pow(1.-toLogo,2.);

  vec3 field=vec3(a_field.xy*u_size*1.15+u_size*.5-u_center,a_field.z*u_unit*1.6);
  vec3 cloud=(a_target*.8+vec3(a_random.zw,a_field.z*1.1)*.62)*u_unit;
  vec3 p=mix(mix(field,cloud,toCloud),a_target*u_unit,toLogo);

  // La nube gira mientras se compacta y llega recta
  float spin=toCloud*(1.-toLogo);
  p.xy=rot(spin*1.5)*p.xy;
  p.xz=rot(spin*1.9+u_turn.x*mix(.12,1.,toCloud))*p.xz;
  p.yz=rot(u_turn.y*mix(.12,1.,toCloud))*p.yz;

  float depth=1400./(1400.-p.z);
  vec2 px=u_center+p.xy*depth;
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
  v_color=a_color*mix(twinkle,1.,v_glow)*u_fade*alone*mix(below,1.,toLogo);
}`;

const fragmentShader = `#version 300 es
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
}`;

const BACKGROUND = [10 / 255, 12 / 255, 14 / 255] as const;
const GATHER_SECONDS = 2.6;
const FLOATS = 15;
/** Cuántas de las estrellas del logo son resplandor */
const GLOWS = 46;

type Palette = [weight: number, r: number, g: number, b: number][];

/** Como en el logo: el trazo izquierdo es blanco y el derecho, verde. Algunas cálidas dan contraste. */
const WHITE_PALETTE: Palette = [
  [0.5, 0.96, 0.98, 1],
  [0.24, 0.5, 0.78, 0.95],
  [0.14, 0.5, 0.88, 0.74],
  [0.12, 1, 0.64, 0.4],
];
const GREEN_PALETTE: Palette = [
  [0.56, 0.38, 0.88, 0.68],
  [0.26, 0.92, 1, 0.97],
  [0.1, 0.45, 0.76, 0.92],
  [0.08, 1, 0.66, 0.42],
];

/** Generador con semilla: la V sale igual en cada visita. */
function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createStars(logoCount: number, fieldCount: number): Float32Array {
  const random = createRandom(6);
  const normal = () => (random() + random() + random() + random() - 2) * 0.87;
  const data = new Float32Array((logoCount + fieldCount) * FLOATS);

  for (let i = 0; i < logoCount + fieldCount; i++) {
    const inLogo = i < logoCount;
    let x = 0;
    let y = 0;
    let z = 0;
    let size = 0.55 + random() ** 2 * 1.1;
    let light = 0.4 + random() * 0.55;
    let palette = WHITE_PALETTE;

    if (inLogo) {
      const isLeft = random() < 0.57;
      const stroke = LOGO_STROKES[isLeft ? 0 : 1];
      const phase = isLeft ? 0.4 : 2.4;
      palette = isLeft ? WHITE_PALETTE : GREEN_PALETTE;
      let along = random();
      let across: number;
      const kind = random();

      if (i < GLOWS) {
        // Resplandor: grandes manchas muy tenues que dan cuerpo al trazo
        along = 0.06 + along * 0.88;
        across = 0.5 + normal() * 0.12;
        size = 70 + random() * 90;
        light = 0.06;
      } else if (kind < 0.24) {
        // Contorno: define la silueta sin dibujar una línea
        const inset = Math.abs(normal()) * 0.1;
        across = random() < 0.5 ? inset : 1 - inset;
        light *= 1.1;
      } else if (kind < 0.28) {
        // Remate superior
        along = Math.abs(normal()) * 0.035;
        across = random();
      } else if (kind < 0.68) {
        // Dos corrientes que se trenzan a lo largo del trazo, con cúmulos
        const side = random() < 0.5 ? 1 : -1;
        along = Math.min(1, Math.max(0, along + Math.sin(along * 34 + phase) * 0.009));
        const wave = along * 6.2 + phase;
        across = 0.5 + side * 0.28 * Math.sin(wave) + normal() * 0.1;
        z = side * 0.09 * Math.cos(wave);
        if (random() < 0.085) {
          size = 2 + random() ** 2.5 * 3.4;
          light = 0.9;
        }
      } else if (kind < 0.76) {
        // Núcleo brillante hacia el vértice de la V
        along = Math.min(1, Math.max(0, (isLeft ? 0.84 : 0.9) + normal() * 0.07));
        across = 0.5 + normal() * 0.2;
        light *= 1.25;
        if (random() < 0.06) size = 2 + random() * 1.6;
      } else {
        // Polvo que rellena
        across = 0.5 + (random() - 0.5) * 0.92;
        light *= 0.75;
      }

      const row = along * (stroke.left.length - 1);
      const from = Math.floor(row);
      const to = Math.min(from + 1, stroke.left.length - 1);
      const left = stroke.left[from] + (stroke.left[to] - stroke.left[from]) * (row - from);
      const right = stroke.right[from] + (stroke.right[to] - stroke.right[from]) * (row - from);
      x = left + (right - left) * Math.min(1, Math.max(0, across));
      y = stroke.top + (stroke.bottom - stroke.top) * along;
      z += normal() * 0.02;
    } else if (random() < 0.09) {
      size = 2.2 + random() ** 3 * 5;
      light = 0.85;
    }

    let pick = random();
    const color = palette.find(([weight]) => (pick -= weight) < 0) ?? palette[0];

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
      ],
      i * FLOATS,
    );
  }
  return data;
}

async function createProgram(gl: WebGL2RenderingContext, isCancelled: () => boolean) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);

  // Consultar el resultado antes de tiempo bloquea la página
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise((resolve) => setTimeout(resolve, 16));
    if (isCancelled()) return null;
  }
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (!gl.isContextLost()) {
    console.warn(
      "StarLogo:",
      gl
        .getAttachedShaders(program)
        ?.map((s) => gl.getShaderInfoLog(s))
        .join("\n"),
    );
  }
  return null;
}

interface StarLogoProps {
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
      const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
      const program = gl && (await createProgram(gl, () => cancelled));
      if (cancelled) return;
      if (!gl || !program) return onUnavailable();

      const small = window.innerWidth < 768;
      const logoCount = small ? 3400 : 5600;
      const total = logoCount + (small ? 550 : 1700);

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, createStars(logoCount, total - logoCount), gl.STATIC_DRAW);
      let offset = 0;
      for (const [name, length] of [
        ["a_target", 3],
        ["a_field", 3],
        ["a_random", 4],
        ["a_color", 3],
        ["a_look", 2],
      ] as const) {
        const location = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, length, gl.FLOAT, false, FLOATS * 4, offset * 4);
        offset += length;
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.clearColor(...BACKGROUND, 1);

      const uniform = (name: string) => gl.getUniformLocation(program, name);
      const u = {
        size: uniform("u_size"),
        center: uniform("u_center"),
        turn: uniform("u_turn"),
        unit: uniform("u_unit"),
        dpr: uniform("u_dpr"),
        time: uniform("u_time"),
        gather: uniform("u_gather"),
        fade: uniform("u_fade"),
      };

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
        gl.uniform1f(u.unit, Math.min(place.height, (place.width * 530) / 650));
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
          aim.x = (e.clientX / window.innerWidth - 0.5) * 0.35;
          aim.y = -(e.clientY / window.innerHeight - 0.5) * 0.2;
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
      cleanups.push(() => {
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
        now += Math.min(delta, 50) / 1000;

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
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, total);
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
