export interface Drawer {
  draw(items: number, positions: Float32Array, temperatures: Float32Array): void;
  handleResizeEvent(): void;
}

export function checkWebGLAvailability(): boolean {
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  const gl: WebGLRenderingContext | null = canvas.getContext("webgl");
  canvas.remove();
  return null !== gl;
}
