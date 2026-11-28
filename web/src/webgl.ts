import { getContext, WebGLContext } from "./webgl/context";
import { initProgram } from "./webgl/program";
import { initVBO } from "./webgl/vbo";
import { Domain } from "./domain";
import { Drawer } from "./drawer";
import vertexShaderSourceES2 from "../shader/vertexShader.es2.glsl?raw";
import fragmentShaderSourceES2 from "../shader/fragmentShader.es2.glsl?raw";
import vertexShaderSourceES3 from "../shader/vertexShader.es3.glsl?raw";
import fragmentShaderSourceES3 from "../shader/fragmentShader.es3.glsl?raw";

export class WebGLObjects implements Drawer {
  private canvas: HTMLCanvasElement;
  private gl: WebGLContext;
  private program: WebGLProgram;
  private positionsVBO: WebGLBuffer;
  private temperaturesVBO: WebGLBuffer;

  public constructor(canvas: HTMLCanvasElement, domain: Domain, nitems: number, radius: number) {
    const gl: WebGLContext = getContext(canvas);
    const isGL2: boolean = gl instanceof WebGL2RenderingContext;
    const program = initProgram(
      gl,
      isGL2 ? vertexShaderSourceES3 : vertexShaderSourceES2,
      isGL2 ? fragmentShaderSourceES3 : fragmentShaderSourceES2,
    );
    gl.uniform2f(gl.getUniformLocation(program, "u_domain"), domain.getWidth(), domain.getHeight());
    gl.uniform1f(gl.getUniformLocation(program, "u_diameter"), 2 * radius);
    (function setPointSizeRange() {
      const pointSizeRange: unknown = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
      if (!(pointSizeRange instanceof Float32Array)) {
        throw new TypeError();
      }
      gl.uniform2f(
        gl.getUniformLocation(program, "u_point_size_range"),
        pointSizeRange[0],
        pointSizeRange[1],
      );
    })();
    const positionsVBO = initVBO({
      nitems,
      gl,
      program,
      attributeName: "a_position",
      stride: "xy".length,
      usage: gl.DYNAMIC_DRAW,
    });
    const temperaturesVBO = initVBO({
      nitems,
      gl,
      program,
      attributeName: "a_temperature",
      stride: 1,
      usage: gl.DYNAMIC_DRAW,
    });
    this.canvas = canvas;
    this.gl = gl;
    this.program = program;
    this.positionsVBO = positionsVBO;
    this.temperaturesVBO = temperaturesVBO;
  }

  public draw(nitems: number, positions: Float32Array, temperatures: Float32Array) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionsVBO);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, positions);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.temperaturesVBO);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, temperatures);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.drawArrays(gl.POINTS, 0, nitems);
  }

  public handleResizeEvent(): void {
    const canvas = this.canvas;
    const gl = this.gl;
    const program = this.program;
    const w: number = canvas.width;
    const h: number = canvas.height;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(gl.getUniformLocation(program, "u_resolution"), w, h);
  }
}
