export type Point = { x: number; y: number };

export function eventPoint(event: unknown, preferChanged = false): Point | undefined {
  if (!event || typeof event !== 'object') return;
  const input = event as {
    touches?: ArrayLike<{ clientX?: number; clientY?: number; pageX?: number; pageY?: number; x?: number; y?: number }>;
    changedTouches?: ArrayLike<{ clientX?: number; clientY?: number; pageX?: number; pageY?: number; x?: number; y?: number }>;
    detail?: { x?: number; y?: number };
    clientX?: number;
    clientY?: number;
  };
  const active = input.touches?.[0];
  const changed = input.changedTouches?.[0];
  const touch = preferChanged ? changed ?? active : active ?? changed;
  const x = touch?.clientX ?? touch?.pageX ?? touch?.x ?? input.clientX ?? input.detail?.x;
  const y = touch?.clientY ?? touch?.pageY ?? touch?.y ?? input.clientY ?? input.detail?.y;
  if (typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y)) return { x, y };
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function containsPoint(shape: readonly Point[], point: Point) {
  let inside = false;
  let previous = shape[shape.length - 1];
  for (const current of shape) {
    if (previous && (current.y > point.y) !== (previous.y > point.y)) {
      const edgeX = (previous.x - current.x) * (point.y - current.y) / (previous.y - current.y) + current.x;
      if (point.x < edgeX) inside = !inside;
    }
    previous = current;
  }
  return inside;
}
