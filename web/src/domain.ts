import { getNumber } from "./urlSearchParams";

export class Domain {
  private width: number;
  private height: number;

  public constructor(container: HTMLDivElement) {
    const rect: DOMRect = container.getBoundingClientRect();
    const canvasAspectRatio: number = getNumber(
      "aspect-ratio",
      rect.width / rect.height,
      1e-2,
      1e2,
    );
    const length: number = getNumber("length", 256, 16, 1024);
    if (canvasAspectRatio < 1) {
      this.width = length * canvasAspectRatio;
      this.height = length;
    } else {
      this.width = length;
      this.height = length / canvasAspectRatio;
    }
  }

  public getWidth(): number {
    return this.width;
  }

  public getHeight(): number {
    return this.height;
  }
}
