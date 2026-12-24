// One picture on one canvas, drawn by a fragment shader. The hall, the lens and the pool all use it.
import { shaderColors } from "./color";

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
  under(fragment: string, name: string): Brush;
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
    const vertex = compile(gl, gl.VERTEX_SHADER, everywhere);
    const makeBrush = (source: string, target: WebGLFramebuffer | null): Brush => {
      const program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(
        program,
        compile(gl, gl.FRAGMENT_SHADER, "#version 300 es\n" + shaderColors(source)),
      );
      gl.bindAttribLocation(program, 0, "corner");
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) ?? "The shaders did not link.");
      }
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

    const main = makeBrush(fragment, null);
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
      under(source, name) {
        below = gl.createTexture();
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, below);
        smooth();
        stretch();
        const frame = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, below, 0);
        const brush = makeBrush(source, frame);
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
