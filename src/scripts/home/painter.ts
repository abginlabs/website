// One picture on one canvas, drawn by a fragment shader. The hall, the lens and the pool all use it.
import { shaderColors } from "./color";

const everywhere = `#version 300 es
in vec2 corner;
void main() {
  gl_Position = vec4(corner, 0., 1.);
}`;

export interface Painter {
  readonly gl: WebGL2RenderingContext;
  /** Where a uniform lives. Looked up once. */
  place(name: string): WebGLUniformLocation | null;
  resize(width: number, height: number): void;
  paint(): void;
  /** Uploads a drawing, such as a word, as the picture the shader reads. */
  upload(drawing: HTMLCanvasElement): void;
}

function compile(gl: WebGL2RenderingContext, kind: GLenum, source: string) {
  const shader = gl.createShader(kind);
  if (!shader) throw new Error("The graphics card gave no shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "The shader did not compile.");
  }
  return shader;
}

/** Nothing when the browser has no WebGL 2 or the shader fails: the page then keeps its still picture. */
export function createPainter(canvas: HTMLCanvasElement, fragment: string): Painter | undefined {
  try {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) return undefined;
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, everywhere));
    gl.attachShader(
      program,
      compile(gl, gl.FRAGMENT_SHADER, "#version 300 es\n" + shaderColors(fragment)),
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "The shaders did not link.");
    }
    gl.useProgram(program);

    // One triangle, larger than the canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const places = new Map<string, WebGLUniformLocation | null>();
    let texture: WebGLTexture | undefined;
    return {
      gl,
      place(name) {
        let place = places.get(name);
        if (place === undefined) places.set(name, (place = gl.getUniformLocation(program, name)));
        return place;
      },
      resize(width, height) {
        canvas.width = Math.round(width);
        canvas.height = Math.round(height);
        gl.viewport(0, 0, canvas.width, canvas.height);
      },
      paint() {
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      upload(drawing) {
        texture ??= gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawing);
        for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
          gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
        }
        for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
          gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
        }
      },
    };
  } catch (error) {
    console.warn("This picture stays still:", error);
    return undefined;
  }
}
