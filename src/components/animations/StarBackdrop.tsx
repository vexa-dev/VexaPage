import { useEffect, useRef } from "react";
import {
  createRandom,
  createStarRenderer,
  GREEN_PALETTE,
  pickColor,
  sweepShader,
  WHITE_PALETTE,
} from "@/lib/stars";

/**
 * Cielo quieto para quien prefiere menos movimiento: un solo dibujo, fijo detrás de la página.
 * En el resto de casos el cielo lo pone StarLogo.tsx.
 */

const vertexShader = `#version 300 es
precision highp float;
in vec4 a_place;    // lugar en la pantalla (0..1), profundidad (0..1) y fase
in vec3 a_color;
in float a_size;
uniform vec2 u_size;
uniform float u_dpr;
out vec3 v_color;
out float v_big;
out float v_glow;
${sweepShader}

void main(){
  float depth=a_place.z,phase=a_place.w;
  vec2 px=a_place.xy*u_size;
  px+=sweep(px,phase,0.);
  gl_Position=vec4(px.x/u_size.x*2.-1.,1.-px.y/u_size.y*2.,0.,1.);

  v_big=smoothstep(2.,3.6,a_size);
  v_glow=0.;
  gl_PointSize=max(a_size*mix(2.6,9.5,v_big),2.4)*u_dpr;
  v_color=a_color*mix(.35,.8,depth);
}`;

const LAYOUT = [
  ["a_place", 4],
  ["a_color", 3],
  ["a_size", 1],
] as const;
const MAX_STARS = 560;

function createStars() {
  const random = createRandom(11);
  const data: number[] = [];
  for (let i = 0; i < MAX_STARS; i++) {
    const isBig = random() < 0.08;
    const size = isBig ? 2.2 + random() ** 2 * 2.2 : 0.6 + random() ** 2 * 0.9;
    const light = isBig ? 0.8 : 0.42 + random() * 0.5;
    const color = pickColor(random() < 0.7 ? WHITE_PALETTE : GREEN_PALETTE, random());
    data.push(random(), random(), isBig ? 0.6 + random() * 0.4 : random(), random());
    data.push(color[1] * light, color[2] * light, color[3] * light, size);
  }
  return new Float32Array(data);
}

export default function StarBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    let cleanup = () => {};

    const start = async () => {
      const renderer = await createStarRenderer(
        canvas,
        vertexShader,
        createStars(),
        LAYOUT,
        () => cancelled,
      );
      if (cancelled || !renderer) return;
      const { gl, uniform } = renderer;
      const u = { size: uniform("u_size"), dpr: uniform("u_dpr") };

      const resizeObserver = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = canvas;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.size, width, height);
        gl.uniform1f(u.dpr, dpr);
        // Misma densidad en cualquier pantalla, algo mayor en móvil
        const area = width < 768 ? 3000 : 3700;
        renderer.draw(Math.min(MAX_STARS, Math.round((width * height) / area)), 0, [0, 0, 0, 0]);
      });
      resizeObserver.observe(canvas);

      const onLost = () => {
        canvas.hidden = true;
      };
      canvas.addEventListener("webglcontextlost", onLost);

      cleanup = () => {
        canvas.removeEventListener("webglcontextlost", onLost);
        resizeObserver.disconnect();
      };
    };

    start();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full"
    />
  );
}
