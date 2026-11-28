import { Domain } from "./domain";
import { Drawer } from "./drawer";

export class Canvas2dDrawer implements Drawer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private domain: Domain;
  private radius: number;

  public constructor(canvas: HTMLCanvasElement, domain: Domain, radius: number) {
    const ctx = canvas.getContext("2d");
    if (null === ctx) {
      throw new Error("failed to get context");
    }
    this.canvas = canvas;
    this.ctx = ctx;
    this.domain = domain;
    this.radius = radius;
  }

  public draw(nitems: number, positions: Float32Array): void {
    const canvas = this.canvas;
    const ctx = this.ctx;
    const amplificationFactor = canvas.width / this.domain.getWidth();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    for (let index = 0; index < nitems; index++) {
      const x: number = amplificationFactor * positions[2 * index + 0];
      const y: number = amplificationFactor * positions[2 * index + 1];
      const r: number = amplificationFactor * this.radius;
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, 0, 2 * Math.PI);
    }
    ctx.fill();
  }

  public handleResizeEvent(): void {
    // nothing special to do
  }
}
