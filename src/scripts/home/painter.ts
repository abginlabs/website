// One picture on one canvas, drawn by a fragment shader. The hall, the lens and the pool all use it.
import { shaderColors } from "./color";
import { nextFrame } from "./page";

const everywhere = `#version 300 es
in vec2 corner;
void main() {
  gl_Position = vec4(corner, 0., 1.);
}`;

/** One shader. Pick it up before setting its uniforms when a picture is painted with more than one. */
export interface Brush {
  pick(): void;
  /** Where a uniform lives. Looked up once. */
  place(name: string): WebGLUniformLocation | null;
  paint(): void;
}
export interface Painter extends Brush {
  readonly gl: WebGL2RenderingContext;
  resize(width: number, height: number): void;
  /** A picture under this one. It is as large as the canvas, and the shader reads it as `name`. */
  under(fragment: string, name: string): Promise<Brush>;
  /** Uploads a drawing, such as a word, as the picture the shader reads. */
  upload(drawing: HTMLCanvasElement): void;
}

function compile(gl: WebGL2RenderingContext, kind: GLenum, source: string) {
  const shader = gl.createShader(kind);
  if (!shader) throw new Error("The graphics card gave no shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/** Waits until the graphics card has a program ready. Asking for the result earlier would stop the whole page. */
async function linked(gl: WebGL2RenderingContext, program: WebGLProgram, shaders: WebGLShader[]) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const ready = () =>
    !parallel ||
    gl.isContextLost() ||
    gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
  while (!ready()) await nextFrame();
  if (gl.getProgramParameter(program, gl.LINK_STATUS) || gl.isContextLost()) return;
  const reasons = [...shaders.map((shader) => gl.getShaderInfoLog(shader)), "It did not link."];
  throw new Error(reasons.filter(Boolean).join("\n"));
}

/** The names of the renderers that work without a graphics card; the glass engine passes over the same ones. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|microsoft basic render|\bwarp\b/i;

let card: boolean | undefined;

/** Asked once, on a canvas of its own: one that gave up its WebGL covers the still picture with white. */
function hasGraphicsCard() {
  if (card !== undefined) return card;
  if (new URLSearchParams(location.search).get("renderer") === "software") return (card = true);
  const gl = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return (card = false);
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  card = !SOFTWARE.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return card;
}

/**
 * Nothing when the browser has no WebGL 2, the shader fails, or there is no graphics card: the page then keeps its still
 * picture. Drawn by the processor these pictures reach a few frames a second, and the page hardly answers a click.
 * `?renderer=software` draws them there too, for tests.
 */
export async function createPainter(
  canvas: HTMLCanvasElement,
  fragment: string,
): Promise<Painter | undefined> {
  try {
    if (!hasGraphicsCard()) return undefined;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) return undefined;
    const vertex = compile(gl, gl.VERTEX_SHADER, everywhere);
    const makeBrush = async (source: string, target: WebGLFramebuffer | null): Promise<Brush> => {
      const program = gl.createProgram();
      const picture = compile(gl, gl.FRAGMENT_SHADER, "#version 300 es\n" + shaderColors(source));
      gl.attachShader(program, vertex);
      gl.attachShader(program, picture);
      gl.bindAttribLocation(program, 0, "corner");
      gl.linkProgram(program);
      await linked(gl, program, [vertex, picture]);
      const places = new Map<string, WebGLUniformLocation | null>();
      return {
        pick() {
          gl.bindFramebuffer(gl.FRAMEBUFFER, target);
          gl.useProgram(program);
        },
        place(name) {
          let place = places.get(name);
          if (place === undefined) places.set(name, (place = gl.getUniformLocation(program, name)));
          return place;
        },
        paint() {
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
      };
    };
    const smooth = () => {
      for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
        gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
      }
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
        gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      }
    };

    // One triangle, larger than the canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const main = await makeBrush(fragment, null);
    main.pick();
    let drawn: WebGLTexture | undefined;
    let below: WebGLTexture | undefined;
    const stretch = () => {
      const { width, height } = canvas;
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.activeTexture(gl.TEXTURE0);
    };
    return {
      ...main,
      gl,
      resize(width, height) {
        canvas.width = Math.round(width);
        canvas.height = Math.round(height);
        gl.viewport(0, 0, canvas.width, canvas.height);
        if (below) stretch();
      },
      async under(source, name) {
        below = gl.createTexture();
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, below);
        smooth();
        stretch();
        const frame = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, below, 0);
        const brush = await makeBrush(source, frame);
        main.pick();
        gl.uniform1i(main.place(name), 1);
        return brush;
      },
      upload(drawing) {
        drawn ??= gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, drawn);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawing);
        smooth();
      },
    };
  } catch (error) {
    console.warn("This picture stays still:", error);
    return undefined;
  }
}

/** Says when a picture is too heavy. A slow graphics card gets fewer pixels, not fewer frames. */
export function createPace() {
  let late = 0;
  return (passed: number) => {
    late = passed > 34 && passed < 400 ? late + 1 : Math.max(0, late - 0.5);
    if (late <= 24) return false;
    late = 0;
    return true;
  };
}
