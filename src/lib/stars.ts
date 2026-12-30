/**
 * Piezas comunes de los dos cielos de la página: el animado, que forma la V (StarLogo.tsx),
 * y el quieto, para movimiento reducido (StarBackdrop.tsx).
 */

export const BACKGROUND = [10 / 255, 12 / 255, 14 / 255] as const;

export type Palette = [weight: number, r: number, g: number, b: number][];

/** Como en el logo: el trazo izquierdo es blanco y el derecho, verde. Algunas cálidas dan contraste. */
export const WHITE_PALETTE: Palette = [
  [0.54, 0.96, 0.98, 1],
  [0.24, 0.52, 0.78, 0.96],
  [0.12, 0.5, 0.88, 0.74],
  [0.1, 1, 0.66, 0.42],
];
export const GREEN_PALETTE: Palette = [
  [0.6, 0.34, 0.86, 0.65],
  [0.2, 0.86, 1, 0.95],
  [0.12, 0.4, 0.74, 0.9],
  [0.08, 1, 0.68, 0.44],
];

export function pickColor(palette: Palette, random: number) {
  return palette.find(([weight]) => (random -= weight) < 0) ?? palette[0];
}

/** Generador con semilla: las estrellas salen igual en cada visita. */
export function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * El puntero barre las estrellas. Cada una guarda cuánto se ha apartado y su velocidad;
 * un muelle la devuelve siempre a su sitio. La GPU escribe el estado en cada fotograma.
 */
export const sweepShader = `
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
}`;

export const starFragmentShader = `#version 300 es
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

async function createProgram(
  gl: WebGL2RenderingContext,
  vertexShader: string,
  isCancelled: () => boolean,
) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, starFragmentShader],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.transformFeedbackVaryings(program, ["v_state"], gl.SEPARATE_ATTRIBS);
  gl.linkProgram(program);

  // Consultar el resultado antes de tiempo bloquea la página
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise((resolve) => setTimeout(resolve, 16));
    if (isCancelled()) return null;
  }
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (!gl.isContextLost()) {
    const shaders = gl.getAttachedShaders(program) ?? [];
    console.warn("Estrellas:", shaders.map((s) => gl.getShaderInfoLog(s)).join("\n"));
  }
  return null;
}

export interface StarRenderer {
  gl: WebGL2RenderingContext;
  uniform: (name: string) => WebGLUniformLocation | null;
  /** Avanza `delta` segundos y dibuja las primeras `count` estrellas */
  draw: (count: number, delta: number, sweep: readonly number[]) => void;
}

/**
 * Prepara el lienzo con sus estrellas. Devuelve null si no hay WebGL2.
 * `layout` describe los atributos de `stars`, en orden, con su número de componentes.
 */
export async function createStarRenderer(
  canvas: HTMLCanvasElement,
  vertexShader: string,
  stars: Float32Array | Promise<Float32Array>,
  layout: readonly (readonly [name: string, length: number])[],
  isCancelled: () => boolean,
): Promise<StarRenderer | null> {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  const program = gl && (await createProgram(gl, vertexShader, isCancelled));
  if (!gl || !program) return null;
  const data = await stars;
  if (isCancelled()) return null;

  const stride = layout.reduce((sum, [, length]) => sum + length, 0);
  const places = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, places);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  // El estado se lee de un búfer y se escribe en el otro, por turnos
  const states = [0, 1].map(() => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, (data.length / stride) * 16, gl.DYNAMIC_COPY);
    return buffer;
  });
  const sources = states.map((state) => {
    const source = gl.createVertexArray();
    gl.bindVertexArray(source);
    gl.bindBuffer(gl.ARRAY_BUFFER, places);
    let offset = 0;
    for (const [name, length] of layout) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, length, gl.FLOAT, false, stride * 4, offset * 4);
      offset += length;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, state);
    const location = gl.getAttribLocation(program, "a_state");
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0);
    return source;
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, gl.createTransformFeedback());

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(...BACKGROUND, 1);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const u = { sweep: uniform("u_sweep"), delta: uniform("u_delta") };
  let turn = 0;

  return {
    gl,
    uniform,
    draw(count, delta, sweep) {
      gl.uniform4f(u.sweep, sweep[0], sweep[1], sweep[2], sweep[3]);
      gl.uniform1f(u.delta, delta);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindVertexArray(sources[turn]);
      turn = 1 - turn;
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, states[turn]);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.endTransformFeedback();
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
    },
  };
}

const STILL = [0, 0, 0, 0] as const;

/** Sigue al puntero y entrega, en cada fotograma, el tramo que ha recorrido sobre el lienzo. */
export function trackPointer(canvas: HTMLCanvasElement, isPaused?: (e: PointerEvent) => boolean) {
  let from: [number, number] | null = null;
  let to: [number, number] = [0, 0];
  let moved = false;

  const forget = () => {
    from = null;
    moved = false;
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") forget();
  };
  const onMove = (e: PointerEvent) => {
    if (isPaused?.(e)) return forget();
    to = [e.clientX, e.clientY];
    if (from) moved = true;
    else from = to;
  };
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", forget);

  return {
    take(): readonly number[] {
      if (!moved || !from) return STILL;
      const box = canvas.getBoundingClientRect();
      const path = [from[0] - box.left, from[1] - box.top, to[0] - box.left, to[1] - box.top];
      from = to;
      moved = false;
      return path;
    },
    stop() {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", forget);
    },
  };
}
