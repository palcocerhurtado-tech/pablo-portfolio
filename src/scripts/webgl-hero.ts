import { motionPaused, onMotionChange } from './motion';

// Hero WebGL escrito a mano: un triángulo que cubre la pantalla + fragment shader.
// Paleta: obsidiana + oro claro (#C6AB77). Si algo falla, queda el fondo CSS (poster).

export interface HeroGLOptions {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  mobile: boolean;
}

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_layers;
uniform float u_pointer;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Partículas de polvo: celdas con vecinos, parpadeo suave y ascenso lento.
float dust(vec2 uv, float t, float scale, float seed) {
  vec2 g = uv * scale + vec2(0.0, t * 0.012 * scale);
  vec2 cell = floor(g);
  vec2 f = fract(g);
  float acc = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(float(i), float(j));
      float r1 = hash(c + seed);
      float r2 = hash(c + seed + 17.3);
      float r3 = hash(c + seed + 41.7);
      vec2 p = vec2(float(i), float(j)) + vec2(r1, r2) - f;
      float d = length(p);
      float tw = 0.55 + 0.45 * sin(t * (0.5 + r3 * 1.6) + r1 * 6.2831);
      acc += smoothstep(0.06, 0.0, d) * tw * step(0.6, r3);
    }
  }
  return acc;
}

void main() {
  float aspect = u_res.x / u_res.y;
  vec2 uv = gl_FragCoord.xy / u_res.y;
  vec2 center = vec2(0.5 * aspect, 0.5);
  vec2 mouseUv = vec2(u_mouse.x * aspect, u_mouse.y);

  vec3 obsidiana = vec3(0.043);
  vec3 oroClaro = vec3(0.776, 0.671, 0.467);

  // Mármol: venas finas muy tenues.
  float n = fbm(uv * 1.4 + vec2(0.0, u_time * 0.004));
  float vein = abs(sin((uv.x * 2.1 + uv.y * 0.9 + n * 3.0) * 3.14159));
  vein = pow(1.0 - vein, 12.0);
  float marble = (vein * 0.7 + n * 0.3) * 0.07;

  // Luz cálida que sigue al puntero y se suaviza.
  vec2 d = uv - mix(center, mouseUv, u_pointer);
  float light = exp(-dot(d, d) * 1.6) * 0.09;

  // Polvo dorado en 1 a 3 capas con paralaje.
  vec2 off = (u_mouse - 0.5) * u_pointer;
  float p = dust(uv + off * 0.03, u_time, 9.0, 1.0);
  if (u_layers > 1.5) p += 0.6 * dust(uv + off * 0.06, u_time, 16.0, 7.0);
  if (u_layers > 2.5) p += 0.35 * dust(uv + off * 0.10, u_time, 26.0, 13.0);

  float vig = smoothstep(1.4, 0.25, length(uv - center));

  vec3 col = obsidiana;
  col += oroClaro * (marble + light) * vig;
  col += oroClaro * p * 0.55 * (0.6 + 0.4 * vig);
  gl_FragColor = vec4(col, 1.0);
}
`;

export function startHeroWebGL(opts: HeroGLOptions): () => void {
  const { canvas, container, mobile } = opts;
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
  }) as WebGLRenderingContext | null;
  if (!gl) return () => {};

  const compile = (type: number, src: string): WebGLShader | null => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return () => {};
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uLayers = gl.getUniformLocation(prog, 'u_layers');
  const uPointer = gl.getUniformLocation(prog, 'u_pointer');

  const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
  const layers = mobile ? 1 : 3;
  const pointerEnabled = !mobile;
  let tx = 0.5;
  let ty = 0.5;
  let mx = 0.5;
  let my = 0.5;

  const resize = (): void => {
    const r = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  };

  let raf = 0;
  let running = false;
  let inView = true;
  let last = 0;
  let frameMs = 1000 / 60;
  let slowMs = 0;
  const t0 = performance.now();

  const frame = (now: number): void => {
    raf = requestAnimationFrame(frame);
    if (now - last < frameMs - 2) return;
    const dt = last ? now - last : 16;
    last = now;
    // Si el frame tarda más de 20 ms de forma sostenida, bajamos a 30 fps.
    if (dt > 20) slowMs += dt;
    else slowMs = Math.max(0, slowMs - dt);
    if (slowMs > 1500 && frameMs < 30) frameMs = 1000 / 30;

    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uLayers, layers);
    gl.uniform1f(uPointer, pointerEnabled ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.classList.add('is-live');
  };

  const start = (): void => {
    if (running || !inView || document.hidden || motionPaused() || gl.isContextLost()) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = (): void => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const io = new IntersectionObserver((entries) => {
    inView = !!entries[0]?.isIntersecting;
    if (inView) start();
    else stop();
  });
  io.observe(container);

  const onVisibility = (): void => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  const offMotion = onMotionChange((paused) => {
    if (paused) stop();
    else start();
  });

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const onMove = (e: PointerEvent): void => {
    const r = container.getBoundingClientRect();
    tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    ty = Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height));
  };
  if (pointerEnabled) container.addEventListener('pointermove', onMove, { passive: true });

  const onLost = (e: Event): void => {
    e.preventDefault();
    stop();
    canvas.classList.remove('is-live');
  };
  canvas.addEventListener('webglcontextlost', onLost);

  start();

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    offMotion();
    document.removeEventListener('visibilitychange', onVisibility);
    if (pointerEnabled) container.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('webglcontextlost', onLost);
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };
}
