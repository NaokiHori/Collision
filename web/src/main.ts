import { Canvas2dDrawer } from "./canvas2d";
import { checkWebGLAvailability } from "./drawer";
import { WebGLObjects } from "./webgl";
import { getNumber } from "./urlSearchParams";
import { getElementByIdOrThrow, syncCanvasSize } from "./dom";
import { Animation } from "./animation";
import { Collision } from "./collision";
import { Domain } from "./domain";
import wasmUrl from "./collision.wasm?url";

async function getWasmInstance(): Promise<WebAssembly.Instance> {
  const { instance } = await WebAssembly.instantiateStreaming(fetch(wasmUrl));
  return instance;
}

async function main() {
  const wasmInstance = await getWasmInstance();
  const container = getElementByIdOrThrow(HTMLDivElement, "canvas-container");
  const canvas = getElementByIdOrThrow(HTMLCanvasElement, "my-canvas");
  const domain = new Domain(container);
  const canvasAspectRatio: number = domain.getWidth() / domain.getHeight();
  const nitems: number = getNumber(
    "nitems",
    Math.round((domain.getWidth() * domain.getHeight()) / 6),
    2,
    32768,
  );
  const rate: number = getNumber("rate", 5e-2, 1e-4, 1e3);
  const collision = new Collision(wasmInstance, domain, nitems, rate, Math.random());
  const drawer = checkWebGLAvailability()
    ? new WebGLObjects(canvas, domain, nitems, collision.getRadius())
    : new Canvas2dDrawer(canvas, domain, collision.getRadius());
  window.addEventListener("resize", () => {
    syncCanvasSize(canvasAspectRatio, container, canvas);
    drawer.handleResizeEvent();
  });
  syncCanvasSize(canvasAspectRatio, container, canvas);
  drawer.handleResizeEvent();
  const animation = new Animation(120, () => {
    collision.update();
    // create a view to the shared memory
    // NOTE: this should be called every time as the pointer seems to be changed
    const positions = collision.getPositions();
    const temperatures = collision.getTemperatures();
    drawer.draw(nitems, positions, temperatures);
  });
  animation.start();
}

window.addEventListener("load", () => {
  main().catch((error: unknown) => {
    if (error instanceof Error) {
      console.error(error);
    } else {
      throw error;
    }
  });
});
