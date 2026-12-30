import { useEffect, useRef } from "react";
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
 * Fondo de estrellas de la página, mucho más escaso y tenue que el de la portada.
 * Es un solo lienzo fijo detrás de las secciones; el scroll lo mueve un poco para dar profundidad.
 */

const vertexShader = `#version 300 es
precision highp float;
in vec4 a_place;    // lugar en la pantalla (0..1), profundidad (0..1) y fase
in vec3 a_color;
in float a_size;
uniform vec2 u_size, u_strip;
uniform float u_dpr, u_time, u_scroll, u_fade;
out vec3 v_color;
out float v_big;
out float v_glow;
${sweepShader}

void main(){
  float depth=a_place.z,phase=a_place.w;
  // Van a la deriva y, al salir por un borde, entran por el opuesto
  vec2 area=u_size+60.;
  vec2 drift=vec2(1.6+depth*2.4,-1.-depth*1.6)*u_time;
  drift.y-=u_scroll*mix(.03,.14,depth);
  vec2 home=fract(a_place.xy+drift/area)*area-30.;
  home+=vec2(sin(u_time*.4+phase*40.),cos(u_time*.33+phase*70.))*5.;
  vec2 px=home+sweep(home,phase,.45+depth*.55);
  gl_Position=vec4(px.x/u_size.x*2.-1.,1.-px.y/u_size.y*2.,0.,1.);

  v_big=smoothstep(2.,3.6,a_size);
  v_glow=0.;
  gl_PointSize=max(a_size*mix(2.6,9.5,v_big),2.4)*u_dpr;
  float twinkle=.72+.28*sin(u_time*(.4+phase*1.3)+phase*50.);
  v_color=a_color*twinkle*mix(.45,1.,depth)*u_fade;
  // Solo se ven entre la portada y Contacto, que tienen su propio fondo
  v_color*=smoothstep(u_strip.x,u_strip.x+120.,px.y)*(1.-smoothstep(u_strip.y-120.,u_strip.y,px.y));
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
      const u = {
        size: uniform("u_size"),
        strip: uniform("u_strip"),
        dpr: uniform("u_dpr"),
        time: uniform("u_time"),
        scroll: uniform("u_scroll"),
        fade: uniform("u_fade"),
      };
      gl.uniform1f(uniform("u_radius"), 95);
      gl.uniform1f(uniform("u_force"), 3.2);

      const isStatic = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pointer = trackPointer(canvas);
      const hero = document.getElementById("inicio");
      const contact = document.getElementById("contacto");
      /** Franja de la pantalla que no tapan la portada ni Contacto */
      const getStrip = () => [
        // Con movimiento reducido la portada no lleva su propio cielo
        isStatic ? -200 : (hero?.getBoundingClientRect().bottom ?? -200),
        isStatic ? 1e5 : (contact?.getBoundingClientRect().top ?? 1e5),
      ];

      let count = 0;
      let now = 0;
      let last = 0;
      let lastScroll = 0;
      let frame = 0;

      const draw = (time: number, [top, bottom] = getStrip()) => {
        const step = Math.min(time - last, 40) / 1000;
        last = time;
        lastScroll = window.scrollY;
        now += step;
        gl.uniform2f(u.strip, top, bottom);
        gl.uniform1f(u.time, now);
        gl.uniform1f(u.scroll, isStatic ? 0 : lastScroll);
        gl.uniform1f(u.fade, isStatic ? 1 : Math.min(1, now / 0.8));
        renderer.draw(count, step, isStatic ? [0, 0, 0, 0] : pointer.take());
      };
      const loop = (time: number) => {
        frame = requestAnimationFrame(loop);
        // En reposo basta con la mitad de fotogramas
        if (window.scrollY === lastScroll && time - last < 30) return;
        const strip = getStrip();
        if (strip[0] < canvas.clientHeight && strip[1] > 0) draw(time, strip);
      };

      const resizeObserver = new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = canvas;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.size, width, height);
        gl.uniform1f(u.dpr, dpr);
        // Misma densidad en cualquier pantalla, algo mayor en móvil
        count = Math.min(MAX_STARS, Math.round((width * height) / (width < 768 ? 3000 : 3700)));
        // Cambiar el tamaño borra el lienzo
        draw(performance.now());
      });
      resizeObserver.observe(canvas);
      if (!isStatic) frame = requestAnimationFrame(loop);

      const onLost = () => {
        canvas.hidden = true;
      };
      canvas.addEventListener("webglcontextlost", onLost);

      cleanup = () => {
        canvas.removeEventListener("webglcontextlost", onLost);
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        pointer.stop();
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
