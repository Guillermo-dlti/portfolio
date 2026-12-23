/**
 * The turn from the lockers to the board. The room is one panorama rendered from where the visitor
 * stands, and this draws the part in view, so it moves like a head turning. Plain WebGL, no library.
 */

/** Focal length of the scenes over their width: a 40 mm lens on a 36 mm sensor */
export const FOCAL = 40 / 36
/** Tilt of the camera at the lockers and at the board, in radians */
const TILT = [-0.035, 0.012]

const VERTEX = `attribute vec2 a; varying vec2 v; void main() { v = a; gl_Position = vec4(a, 0, 1); }`

// The panorama covers -28 to 118 degrees across and -20 to 20 up. The corner between the two walls is
// lifted a little, and the board dimmed, to match how the still of the board is shown.
const FRAGMENT = `precision highp float;
varying vec2 v; uniform sampler2D t; uniform vec2 half_; uniform float yaw, tilt, shift;
void main() {
  vec3 d = vec3(v.x * half_.x + shift, v.y * half_.y, 1.);
  d = vec3(d.x, d.y * cos(tilt) + d.z * sin(tilt), d.z * cos(tilt) - d.y * sin(tilt));
  float lon = atan(d.x, d.z) + yaw, lat = atan(d.y, length(d.xz));
  vec3 c = texture2D(t, vec2((lon + .488692) / 2.548181, .5 - lat / .698132)).rgb;
  c *= 1. + 1.4 * exp(-pow((lon - .8) / .24, 2.));
  c *= mix(1., .74, smoothstep(.9, 1.15, lon));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(c + grain / 160., 1.);
}`

export interface Turn {
  /**
   * Draws the view at k, from 0 (lockers) to 1 (board). `scene` is the width of the scene in CSS
   * pixels, and `offset` how far it is moved sideways at the lockers, as a share of that width.
   */
  draw: (k: number, scene: number, offset: number) => void
  dispose: () => void
}

/** Loads the panorama. Gives null where WebGL is missing or the image fails: the turn is then a cut. */
export async function createTurn(canvas: HTMLCanvasElement, src: string): Promise<Turn | null> {
  const gl = canvas.getContext('webgl')
  if (!gl) return null
  const image = new Image()
  image.src = src
  try {
    await image.decode()
  } catch {
    return null
  }

  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // One triangle that covers the canvas
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = { half: at('half_'), yaw: at('yaw'), tilt: at('tilt'), shift: at('shift') }

  return {
    draw(k, scene, offset) {
      const { clientWidth: w, clientHeight: h } = canvas
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = Math.round(w * dpr)
      const height = Math.round(h * dpr)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      const focal = scene * FOCAL
      gl.viewport(0, 0, width, height)
      gl.uniform2f(uniforms.half, w / 2 / focal, h / 2 / focal)
      gl.uniform1f(uniforms.yaw, (k * Math.PI) / 2)
      gl.uniform1f(uniforms.tilt, TILT[0] + (TILT[1] - TILT[0]) * k)
      gl.uniform1f(uniforms.shift, (-offset * scene * (1 - k)) / focal)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}
