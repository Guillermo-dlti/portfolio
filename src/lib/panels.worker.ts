/**
 * Draws the change on the big screen. It runs in a worker, apart from the page, so nothing the page does
 * can hold it back. The image breaks up into the lights of an LED wall, the wall's modules switch to the
 * new project one after another with a surge of light, and the lights come together again.
 */
import type { FromPanels, ToPanels } from './panels'

const DURATION = 1000

const VERTEX = `#version 300 es
in vec2 a; out vec2 v; void main() { v = vec2(a.x, -a.y) * .5 + .5; gl_Position = vec4(a, 0, 1); }`

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 color;
uniform sampler2D before, after;
uniform vec2 lights, modules, size;
uniform float time, side, flip;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 old(vec2 p, float level) { return textureLod(before, vec2(p.x, flip > .5 ? 1. - p.y : p.y), level).rgb; }
vec3 new_(vec2 p, float level) { return textureLod(after, p, level).rgb; }

void main() {
  // Each module has its moment, along the way the change goes and a little out of step
  vec2 module = floor(v * modules);
  vec2 m = (module + .5) / modules;
  float across = side > 0. ? 1. - m.x : m.x;
  float start = across * .5 + m.y * .08 + hash(module) * .12;
  float t = clamp((time - start) / .3, 0., 1.);
  // Its rows switch from top to bottom, as a module refreshes
  vec2 light = (floor(v * lights) + .5) / lights;
  float row = fract(light.y * modules.y);
  float on = step(row * .3 + .35, t);

  // How much of the wall's lights shows: it builds up before the switch and fades after it
  float led = smoothstep(0., .3, t) * (1. - smoothstep(.62, 1., t));
  float level = log2(size.x / lights.x);
  vec3 sharp = mix(old(v, 0.), new_(v, 0.), on);
  vec3 lit = mix(old(light, level), new_(light, level), on);

  vec2 d = fract(v * lights) - .5;
  float bulb = smoothstep(.47, .3, length(d));
  float since = t - (row * .3 + .35);
  float surge = on * exp(-since * 9.) * (1. - smoothstep(.75, 1., t));
  // A module comes on brighter than the picture and settles
  lit = lit * (1.5 + 2.2 * surge) + vec3(.30, .38, .46) * surge + vec3(.012, .02, .03);
  lit *= bulb;
  vec2 seam = abs(fract(v * modules) - .5) * size / modules;
  vec2 edge = .5 * size / modules - seam;
  lit *= mix(.35, 1., smoothstep(.5, 2., min(edge.x, edge.y)));

  color = vec4(mix(sharp, lit, led), 1.);
}`

let gl: WebGL2RenderingContext
let at: Record<string, WebGLUniformLocation | null>
const textures = new Map<string, WebGLTexture>()
let snapshot: WebGLTexture
let frame = 0
let running: { began: number; draw: (time: number) => void } | null = null

function texture() {
  const made = gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D, made)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return made
}

function start(canvas: OffscreenCanvas) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false })
  if (!context) throw new Error('No WebGL')
  gl = context
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('No program')
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0)
  at = Object.fromEntries(
    ['before', 'after', 'lights', 'modules', 'size', 'time', 'side', 'flip'].map((n) => [
      n,
      gl.getUniformLocation(program, n),
    ]),
  )
  gl.uniform1i(at.before, 0)
  gl.uniform1i(at.after, 1)
  snapshot = texture()
}

function change({ from, to, side, lights, modules }: Extract<ToPanels, { type: 'change' }>) {
  const { width, height } = gl.canvas
  let before = textures.get(from)!
  const cut = running
  if (cut) {
    // Cut short by another change: that one starts from what the wall shows right now
    cut.draw((performance.now() - cut.began) / DURATION)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, snapshot)
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, width, height, 0)
    gl.generateMipmap(gl.TEXTURE_2D)
    before = snapshot
  }
  const after = textures.get(to)!
  const draw = (time: number) => {
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, before)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, after)
    gl.uniform2f(at.lights, ...lights)
    gl.uniform2f(at.modules, ...modules)
    gl.uniform2f(at.size, width, height)
    gl.uniform1f(at.side, side)
    gl.uniform1f(at.flip, cut ? 1 : 0)
    gl.uniform1f(at.time, Math.min(1, time))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  cancelAnimationFrame(frame)
  gl.viewport(0, 0, width, height)
  draw(0)
  const run = { began: 0, draw }
  frame = requestAnimationFrame(() => {
    post({ type: 'started', to })
    run.began = performance.now()
    running = run
    const step = () => {
      const time = (performance.now() - run.began) / DURATION
      draw(time)
      if (time < 1) return void (frame = requestAnimationFrame(step))
      running = null
      post({ type: 'ended', to })
    }
    step()
  })
}

const post = (message: FromPanels) => self.postMessage(message)

self.onmessage = ({ data }: MessageEvent<ToPanels>) => {
  if (data.type === 'canvas') {
    try {
      start(data.canvas)
    } catch {
      post({ type: 'failed' })
    }
  } else if (!gl) {
    return
  } else if (data.type === 'size') {
    cancelAnimationFrame(frame)
    running = null
    textures.forEach((t) => gl.deleteTexture(t))
    textures.clear()
    gl.canvas.width = data.width
    gl.canvas.height = data.height
  } else if (data.type === 'picture') {
    gl.activeTexture(gl.TEXTURE1)
    const made = texture()
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, data.image)
    gl.generateMipmap(gl.TEXTURE_2D)
    data.image.close()
    textures.set(data.id, made)
  } else change(data)
}
