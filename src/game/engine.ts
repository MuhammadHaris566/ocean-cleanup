import { getSeabedHeightAt } from './sceneData';
import type { GameEffectsState, SceneLayout } from './types';

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export interface SubmarinePhysicsState {
  vx: number;
  vy: number;
}

// Tuned for responsive, smooth underwater steering
const MAX_SPEED = 400; // pixels per second (scaled subtly with viewport)
const ACCELERATION = 1450; // pixels per second^2
const WATER_DRAG = 7.5; // exponential damping when keys are released
const MAX_DT = 0.05; // prevents large jumps when returning to a hidden tab

// Submarine local bounding extents relative to its center (unscaled)
const SUB_RIGHT_EXTENT = 74; // hull front + headlight lamp
const SUB_LEFT_EXTENT = 88; // hull rear + propeller
const SUB_TOP_EXTENT = 82; // hull top + conning tower + periscope
const SUB_BOTTOM_EXTENT = 40; // hull bottom + slight clearance

export function createEmptyInput(): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
  };
}

export function createInitialPhysics(): SubmarinePhysicsState {
  return { vx: 0, vy: 0 };
}

/**
 * Clamps frame delta time so physics stays smooth and predictable.
 */
export function clampDeltaTime(rawSeconds: number): number {
  if (!Number.isFinite(rawSeconds) || rawSeconds <= 0) return 0;
  return Math.min(rawSeconds, MAX_DT);
}

/**
 * Ensures the submarine stays fully inside the playable underwater area:
 * below the surface waves, above the curved sandy seabed, and inside left/right walls.
 */
export function clampSubmarineToBounds(scene: SceneLayout): void {
  const { submarine, width, surfaceY, seabedY } = scene;
  const s = submarine.scale;

  const leftHalf = submarine.facing === 1 ? SUB_LEFT_EXTENT * s : SUB_RIGHT_EXTENT * s;
  const rightHalf = submarine.facing === 1 ? SUB_RIGHT_EXTENT * s : SUB_LEFT_EXTENT * s;

  const minX = leftHalf + 10;
  const maxX = Math.max(minX, width - rightHalf - 10);
  submarine.x = Math.max(minX, Math.min(maxX, submarine.x));

  const floorY = getSeabedHeightAt(submarine.x, width, seabedY);
  const minY = surfaceY + SUB_TOP_EXTENT * s + 6;
  const maxY = Math.max(minY, floorY - SUB_BOTTOM_EXTENT * s - 4);
  submarine.y = Math.max(minY, Math.min(maxY, submarine.y));
}

/**
 * Keeps the four submarine exhaust bubbles aligned behind the propeller as it moves.
 */
function syncSubmarineExhaustBubbles(scene: SceneLayout): void {
  const { submarine, frontBubbles } = scene;
  const s = submarine.scale;
  const dir = submarine.facing;
  const offsets = [
    { ox: -96, oy: 4 },
    { ox: -118, oy: -12 },
    { ox: -134, oy: 11 },
    { ox: -150, oy: -26 },
  ];

  for (let i = 0; i < offsets.length && i < frontBubbles.length; i++) {
    frontBubbles[i].x = submarine.x + offsets[i].ox * s * dir;
    frontBubbles[i].y = submarine.y + offsets[i].oy * s;
  }
}

/**
 * Updates submarine velocity and position from active keyboard inputs.
 * Handles diagonal normalization, smooth underwater drag, facing flips,
 * and strict edge clamping so the submarine never leaves the ocean area.
 */
export function updateSubmarine(
  scene: SceneLayout,
  physics: SubmarinePhysicsState,
  input: InputState,
  dt: number,
): void {
  if (dt <= 0) return;

  let dirX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let dirY = (input.down ? 1 : 0) - (input.up ? 1 : 0);

  // Flip submarine horizontally when player steers left or right
  if (dirX !== 0) {
    scene.submarine.facing = dirX > 0 ? 1 : -1;
  }

  // Normalize diagonal input so moving diagonally isn't faster
  if (dirX !== 0 && dirY !== 0) {
    const inv = Math.SQRT1_2;
    dirX *= inv;
    dirY *= inv;
  }

  const speedFactor = Math.max(0.75, Math.min(1.2, scene.width / 1280));
  const maxSpeed = MAX_SPEED * speedFactor;
  const accel = ACCELERATION * speedFactor;

  if (dirX !== 0) {
    physics.vx += dirX * accel * dt;
  } else {
    physics.vx *= Math.exp(-WATER_DRAG * dt);
    if (Math.abs(physics.vx) < 1) physics.vx = 0;
  }

  if (dirY !== 0) {
    physics.vy += dirY * accel * dt;
  } else {
    physics.vy *= Math.exp(-WATER_DRAG * dt);
    if (Math.abs(physics.vy) < 1) physics.vy = 0;
  }

  // Clamp total velocity vector length to maxSpeed
  const speedSq = physics.vx * physics.vx + physics.vy * physics.vy;
  if (speedSq > maxSpeed * maxSpeed) {
    const scale = maxSpeed / Math.sqrt(speedSq);
    physics.vx *= scale;
    physics.vy *= scale;
  }

  const prevX = scene.submarine.x;
  const prevY = scene.submarine.y;

  scene.submarine.x += physics.vx * dt;
  scene.submarine.y += physics.vy * dt;

  clampSubmarineToBounds(scene);

  // Zero out velocity along axes where the submarine hit a boundary wall
  if (scene.submarine.x === prevX && dirX !== 0 && Math.abs(physics.vx) > 0) {
    physics.vx = 0;
  }
  if (scene.submarine.y === prevY && dirY !== 0 && Math.abs(physics.vy) > 0) {
    physics.vy = 0;
  }

  syncSubmarineExhaustBubbles(scene);
}

/**
 * Rescales submarine position proportionally when the browser viewport changes size
 * so the player stays at roughly the same relative spot in the ocean.
 */
export function rescaleSceneKeepingSubmarine(
  previous: SceneLayout | null,
  next: SceneLayout,
): void {
  if (!previous || previous.width <= 0 || previous.height <= 0) return;

  const prevPlayHeight = Math.max(1, previous.seabedY - previous.surfaceY);
  const nextPlayHeight = Math.max(1, next.seabedY - next.surfaceY);
  const baseScale = Math.max(0.68, Math.min(1.18, Math.min(next.width / 1280, next.height / 760)));

  const rx = previous.submarine.x / previous.width;
  const ry = (previous.submarine.y - previous.surfaceY) / prevPlayHeight;

  next.submarine.x = rx * next.width;
  next.submarine.y = next.surfaceY + ry * nextPlayHeight;
  next.submarine.facing = previous.submarine.facing;

  // Keep active bottles and mines at their proportional positions on resize
  next.bottles = previous.bottles.map((b) => {
    const bx = Math.max(48, Math.min(next.width - 48, (b.x / previous.width) * next.width));
    const byRatio = (b.y - previous.surfaceY) / prevPlayHeight;
    const floorY = getSeabedHeightAt(bx, next.width, next.seabedY);
    const by = Math.max(
      next.surfaceY + 76,
      Math.min(floorY - 62, next.surfaceY + byRatio * nextPlayHeight),
    );
    return { ...b, x: bx, y: by };
  });

  next.mines = previous.mines.map((m) => {
    const mx = Math.max(66, Math.min(next.width - 66, (m.x / previous.width) * next.width));
    const myRatio = (m.y - previous.surfaceY) / prevPlayHeight;
    const floorY = getSeabedHeightAt(mx, next.width, next.seabedY);
    const prevScaleRatio = m.radius / Math.max(0.01, previous.submarine.scale / 1.05);
    const radius = Math.max(22, Math.min(44, prevScaleRatio * baseScale));
    const my = Math.max(
      next.surfaceY + 86,
      Math.min(floorY - radius * 1.8 - 28, next.surfaceY + myRatio * nextPlayHeight),
    );
    return { ...m, x: mx, y: my, radius, anchorY: floorY + 12 };
  });

  clampSubmarineToBounds(next);
  syncSubmarineExhaustBubbles(next);
}

/**
 * Updates smooth propeller rotation, gentle pitch tilt, and spawns rising
 * bubbles behind the submarine propeller (more frequent while moving).
 */
export function updateSubmarineAnimation(
  scene: SceneLayout,
  physics: SubmarinePhysicsState,
  effects: GameEffectsState,
  dt: number,
): void {
  if (dt <= 0) return;

  const speed = Math.hypot(physics.vx, physics.vy);
  const speedRatio = Math.min(1, speed / 280);

  // Spin propeller faster when thrusting, gently when idling
  effects.propellerPhase += dt * (7.5 + speedRatio * 18);

  // Subtle tilt into vertical climb/dive plus soft idle rocking
  const targetPitch = (physics.vy / 340) * 0.14;
  effects.subPitch += (targetPitch - effects.subPitch) * Math.min(1, dt * 8);

  // Emit small trail bubbles behind the propeller
  const isMoving = speed > 24;
  const spawnInterval = isMoving ? 0.055 : 0.65;
  effects.bubbleSpawnTimer -= dt;

  if (effects.bubbleSpawnTimer <= 0 && effects.trailBubbles.length < 34) {
    effects.bubbleSpawnTimer = spawnInterval;
    const { submarine } = scene;
    const s = submarine.scale;
    const bobY = Math.sin(effects.elapsedTime * 2.4) * 5.5 * s;
    const tailX = submarine.x - 90 * s * submarine.facing;
    const tailY = submarine.y + bobY + (Math.random() - 0.5) * 14 * s;
    const baseRadius = isMoving ? 4 + Math.random() * 4.5 : 3.5 + Math.random() * 3.5;

    effects.trailBubbles.push({
      x: tailX,
      y: tailY,
      vx: -submarine.facing * (isMoving ? 36 + Math.random() * 48 : 12 + Math.random() * 14),
      vy: -(28 + Math.random() * 34),
      radius: baseRadius * s,
      wobblePhase: Math.random() * Math.PI * 2,
      life: isMoving ? 0.85 + Math.random() * 0.45 : 1.05 + Math.random() * 0.4,
      maxLife: 1.35,
    });
  }
}
