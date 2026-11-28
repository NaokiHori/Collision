import { Domain } from "./domain";

type CollisionPointer = number & { readonly __brand: unique symbol };
type PositionsPointer = number & { readonly __brand: unique symbol };
type TemperaturesPointer = number & { readonly __brand: unique symbol };

type CollisionExports = {
  memory: WebAssembly.Memory;
  collision_new: (
    domainWidth: number,
    domainHeight: number,
    nitems: number,
    rate: number,
    seed: number,
  ) => CollisionPointer;
  collision_get_positions: (collisionPointer: CollisionPointer) => PositionsPointer;
  collision_get_temperatures: (collisionPointer: CollisionPointer) => TemperaturesPointer;
  collision_get_radius: () => number;
  collision_update: (collisionPointer: CollisionPointer) => void;
  collision_destroy: (collision: CollisionPointer) => void;
};

const EXPECTED_ARITY = {
  collision_new: 5,
  collision_get_positions: 1,
  collision_get_temperatures: 1,
  collision_get_radius: 0,
  collision_update: 1,
  collision_destroy: 1,
} as const;

function isCollisionExports(exports: WebAssembly.Exports): exports is CollisionExports {
  return (
    exports.memory instanceof WebAssembly.Memory &&
    Object.entries(EXPECTED_ARITY).every(([name, arity]) => {
      const fn = exports[name];
      return typeof fn === "function" && fn.length === arity;
    })
  );
}

export class Collision implements Disposable {
  private exports: CollisionExports;
  private collisionPointer: CollisionPointer | null;
  private nitems: number;

  public constructor(
    wasmInstance: WebAssembly.Instance,
    domain: Domain,
    nitems: number,
    rate: number,
    seed: number,
  ) {
    const exports = wasmInstance.exports;
    if (!isCollisionExports(exports)) {
      throw new TypeError("WASM does not provide expected exports");
    }
    this.exports = exports;
    this.collisionPointer = exports.collision_new(
      domain.getWidth(),
      domain.getHeight(),
      nitems,
      rate,
      seed,
    );
    this.nitems = nitems;
  }

  private getCollisionPointerOrThrow(): CollisionPointer {
    const collisionPointer = this.collisionPointer;
    if (collisionPointer === null) {
      throw new Error("invalid collision pointer");
    }
    return collisionPointer;
  }

  public update() {
    const collisionPointer = this.getCollisionPointerOrThrow();
    this.exports.collision_update(collisionPointer);
  }

  public getPositions(): Float32Array {
    const collisionPointer = this.getCollisionPointerOrThrow();
    return new Float32Array(
      this.exports.memory.buffer,
      this.exports.collision_get_positions(collisionPointer),
      this.nitems * "xy".length,
    );
  }

  public getTemperatures(): Float32Array {
    const collisionPointer = this.getCollisionPointerOrThrow();
    return new Float32Array(
      this.exports.memory.buffer,
      this.exports.collision_get_temperatures(collisionPointer),
      this.nitems,
    );
  }

  public getRadius(): number {
    return this.exports.collision_get_radius();
  }

  public [Symbol.dispose](): void {
    if (this.collisionPointer === null) {
      return;
    }
    const collisionPointer = this.collisionPointer;
    this.collisionPointer = null;
    this.exports.collision_destroy(collisionPointer);
  }
}
