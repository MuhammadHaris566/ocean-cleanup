import { getSeabedHeightAt } from './sceneData';
import type {
  BottleVariant,
  GameEffectsState,
  PlasticBottleEntity,
  SceneLayout,
  SeaMineEntity,
  SubmarineEntity,
} from './types';

// Collision & invulnerability tuning
export const INVULNERABILITY_DURATION = 1.8; // seconds after hitting a mine
export const HIT_FLASH_DURATION = 0.22; // initial crisp flash on submarine
export const SHAKE_DURATION = 0.28; // brief impact camera shake
export const POINTS_PER_BOTTLE = 10;

// Submarine hull hitbox ratios (unscaled local space) matching drawn silhouette
const SUB_HULL_RX = 64;
const SUB_HULL_RY = 34;
const SUB_HULL_OFFSET_X = 2;

const BOTTLE_HIT_RADIUS = 24;
const BOTTLE_VARIANTS: BottleVariant[] = ['clear', 'blue', 'mint'];

export interface CollisionCallbacks {
  onBottleCollected: (points: number) => void;
  onMineHit: () => void;
}

export function createInitialEffectsState(): GameEffectsState {
  return {
    elapsedTime: 0,
    propellerPhase: 0,
    subPitch: 0,
    bubbleSpawnTimer: 0,
    invulnerableTimer: 0,
    hitFlashTimer: 0,
    shakeTimer: 0,
    shakeIntensity: 0,
    particles: [],
    rings: [],
    floatingTexts: [],
    trailBubbles: [],
    explosionFlashes: [],
  };
}

/**
 * Accurate ellipse-vs-circle overlap test used for fair submarine hitboxes.
 * Transforms the target circle into the submarine's local hull space and
 * evaluates distance against the expanded ellipse axes.
 */
function checkSubmarineEllipseCircle(
  sub: SubmarineEntity,
  circleX: number,
  circleY: number,
  circleRadius: number,
): boolean {
  const s = sub.scale;
  const cx = sub.x + SUB_HULL_OFFSET_X * s * sub.facing;
  const cy = sub.y;

  const rx = SUB_HULL_RX * s + circleRadius;
  const ry = SUB_HULL_RY * s + circleRadius;

  const dx = circleX - cx;
  const dy = circleY - cy;

  return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1;
}

/**
 * Also checks the submarine's conning tower box slightly above the hull so
 * glancing contacts on top feel accurate and responsive.
 */
function checkSubmarineTowerCircle(
  sub: SubmarineEntity,
  circleX: number,
  circleY: number,
  circleRadius: number,
): boolean {
  const s = sub.scale;
  const left = sub.x + (-25 * sub.facing) * s;
  const right = sub.x + (25 * sub.facing) * s;
  const minX = Math.min(left, right);
  const maxX = Math.max(left, right);
  const minY = sub.y - 60 * s;
  const maxY = sub.y - 24 * s;

  const closestX = Math.max(minX, Math.min(circleX, maxX));
  const closestY = Math.max(minY, Math.min(circleY, maxY));
  const dx = circleX - closestX;
  const dy = circleY - closestY;

  return dx * dx + dy * dy <= circleRadius * circleRadius;
}

export function checkSubmarineBottleCollision(
  sub: SubmarineEntity,
  bottle: PlasticBottleEntity,
): boolean {
  const r = BOTTLE_HIT_RADIUS * bottle.scale;
  return (
    checkSubmarineEllipseCircle(sub, bottle.x, bottle.y, r) ||
    checkSubmarineTowerCircle(sub, bottle.x, bottle.y, r)
  );
}

export function checkSubmarineMineCollision(
  sub: SubmarineEntity,
  mine: SeaMineEntity,
): boolean {
  // Include fair portion of contact spikes without feeling punishing
  const r = mine.radius * 1.12;
  return (
    checkSubmarineEllipseCircle(sub, mine.x, mine.y, r) ||
    checkSubmarineTowerCircle(sub, mine.x, mine.y, r)
  );
}

function getDistance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * Math.max(0, max - min);
}

/**
 * Picks a safe, clearly visible random position inside the ocean play area
 * away from the submarine, sea mines, and other plastic bottles.
 */
export function findSafeBottlePosition(
  scene: SceneLayout,
  excludeBottleId?: string,
): { x: number; y: number } {
  const { width, surfaceY, seabedY, submarine, mines, bottles } = scene;
  const marginX = Math.max(58, width * 0.06);
  const minY = surfaceY + 86;

  let bestX = width * 0.5;
  let bestY = surfaceY + (seabedY - surfaceY) * 0.45;
  let bestScore = -1;

  for (let attempt = 0; attempt < 40; attempt++) {
    const x = randomBetween(marginX, Math.max(marginX + 10, width - marginX));
    const floorY = getSeabedHeightAt(x, width, seabedY);
    const maxY = Math.max(minY + 10, floorY - 70);
    const y = randomBetween(minY, maxY);

    const subDist = getDistance(x, y, submarine.x, submarine.y);
    if (subDist < 175 * submarine.scale) continue;

    const tooCloseToMine = mines.some(
      (m) => getDistance(x, y, m.x, m.y) < m.radius * 1.85 + 62,
    );
    if (tooCloseToMine) continue;

    const tooCloseToBottle = bottles.some(
      (b) => b.id !== excludeBottleId && getDistance(x, y, b.x, b.y) < 92,
    );
    if (tooCloseToBottle) continue;

    return { x, y };
  }

  // Fallback: pick farthest attempted point from submarine if space is tight
  for (let i = 0; i < 12; i++) {
    const x = randomBetween(marginX, Math.max(marginX + 10, width - marginX));
    const floorY = getSeabedHeightAt(x, width, seabedY);
    const maxY = Math.max(minY + 10, floorY - 70);
    const y = randomBetween(minY, maxY);
    const score = getDistance(x, y, submarine.x, submarine.y);
    if (score > bestScore) {
      bestScore = score;
      bestX = x;
      bestY = y;
    }
  }

  return { x: bestX, y: bestY };
}

/**
 * Repositions a sea mine safely away from the submarine, bottles, and other mines
 * while keeping anchored mines tethered straight down to the curved seabed.
 */
export function findSafeMinePosition(
  scene: SceneLayout,
  targetMine: SeaMineEntity,
): { x: number; y: number; anchorY: number } {
  const { width, surfaceY, seabedY, submarine, mines, bottles } = scene;
  const marginX = Math.max(76, width * 0.08);
  const minY = surfaceY + 95;

  let bestX = width * 0.65;
  let bestY = surfaceY + (seabedY - surfaceY) * 0.5;
  let bestSubDist = -1;

  for (let attempt = 0; attempt < 45; attempt++) {
    const x = randomBetween(marginX, Math.max(marginX + 10, width - marginX));
    const floorY = getSeabedHeightAt(x, width, seabedY);
    const maxY = Math.max(minY + 10, floorY - targetMine.radius * 1.9 - 36);
    const y = randomBetween(minY, maxY);

    const subDist = getDistance(x, y, submarine.x, submarine.y);
    if (subDist < 240 * submarine.scale) continue;

    const tooCloseToMine = mines.some(
      (m) => m.id !== targetMine.id && getDistance(x, y, m.x, m.y) < m.radius + targetMine.radius + 120,
    );
    if (tooCloseToMine) continue;

    const tooCloseToBottle = bottles.some(
      (b) => getDistance(x, y, b.x, b.y) < targetMine.radius * 1.8 + 56,
    );
    if (tooCloseToBottle) continue;

    return { x, y, anchorY: floorY + 12 };
  }

  for (let i = 0; i < 12; i++) {
    const x = randomBetween(marginX, Math.max(marginX + 10, width - marginX));
    const floorY = getSeabedHeightAt(x, width, seabedY);
    const maxY = Math.max(minY + 10, floorY - targetMine.radius * 1.9 - 36);
    const y = randomBetween(minY, maxY);
    const dist = getDistance(x, y, submarine.x, submarine.y);
    if (dist > bestSubDist) {
      bestSubDist = dist;
      bestX = x;
      bestY = y;
    }
  }

  return { x: bestX, y: bestY, anchorY: getSeabedHeightAt(bestX, width, seabedY) + 12 };
}

function spawnCollectEffect(effects: GameEffectsState, x: number, y: number): void {
  effects.rings.push({
    x,
    y,
    radius: 10,
    maxRadius: 48,
    color: '#A7F3D0',
    lineWidth: 4,
    life: 0.36,
    maxLife: 0.36,
  });

  const sparkleColors = ['#E0F9FF', '#6EE7B7', '#FDE68A', '#FFFFFF'];
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + randomBetween(-0.2, 0.2);
    const speed = randomBetween(55, 135);
    effects.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 20,
      radius: randomBetween(3, 6),
      color: sparkleColors[i % sparkleColors.length],
      alpha: 1,
      life: randomBetween(0.32, 0.55),
      maxLife: 0.55,
    });
  }

  effects.floatingTexts.push({
    x,
    y: y - 14,
    vy: -65,
    text: `+${POINTS_PER_BOTTLE}`,
    color: '#A7F3D0',
    life: 0.72,
    maxLife: 0.72,
  });
}

function spawnMineExplosionEffect(effects: GameEffectsState, x: number, y: number): void {
  effects.explosionFlashes.push({
    x,
    y,
    radius: 74,
    life: 0.22,
    maxLife: 0.22,
  });

  effects.rings.push({
    x,
    y,
    radius: 14,
    maxRadius: 88,
    color: '#FCA5A5',
    lineWidth: 6,
    life: 0.44,
    maxLife: 0.44,
  });
  effects.rings.push({
    x,
    y,
    radius: 6,
    maxRadius: 56,
    color: '#FDE047',
    lineWidth: 4,
    life: 0.3,
    maxLife: 0.3,
  });

  const burstColors = ['#EF4444', '#F97316', '#FDE047', '#E2E8F0', '#334155'];
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + randomBetween(-0.18, 0.18);
    const speed = randomBetween(85, 220);
    effects.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: randomBetween(4, 9),
      color: burstColors[i % burstColors.length],
      alpha: 1,
      life: randomBetween(0.38, 0.65),
      maxLife: 0.65,
    });
  }

  effects.floatingTexts.push({
    x,
    y: y - 24,
    vy: -58,
    text: '-1 Life',
    color: '#FCA5A5',
    life: 0.9,
    maxLife: 0.9,
  });
}

/**
 * Evaluates live submarine collisions against all plastic bottles and sea mines.
 * Collected bottles are removed and replaced at a safe random position.
 * Sea mine hits deduct one life, flash the submarine, start invulnerability,
 * trigger an explosion effect, and reposition the mine out of the way.
 */
export function processCollisions(
  scene: SceneLayout,
  effects: GameEffectsState,
  callbacks: CollisionCallbacks,
): void {
  // 1. Plastic bottle collection checks
  const remainingBottles: PlasticBottleEntity[] = [];
  const collectedIds: string[] = [];

  for (const bottle of scene.bottles) {
    if (checkSubmarineBottleCollision(scene.submarine, bottle)) {
      spawnCollectEffect(effects, bottle.x, bottle.y);
      collectedIds.push(bottle.id);
      callbacks.onBottleCollected(POINTS_PER_BOTTLE);
    } else {
      remainingBottles.push(bottle);
    }
  }

  if (collectedIds.length > 0) {
    scene.bottles = remainingBottles;
    for (const id of collectedIds) {
      const pos = findSafeBottlePosition(scene, id);
      const baseScale = Math.max(0.68, Math.min(1.18, Math.min(scene.width / 1280, scene.height / 760)));
      const variant = BOTTLE_VARIANTS[Math.floor(Math.random() * BOTTLE_VARIANTS.length)];
      scene.bottles.push({
        id,
        x: pos.x,
        y: pos.y,
        rotation: randomBetween(-0.6, 0.6),
        scale: randomBetween(0.92, 1.06) * baseScale,
        variant,
      });
    }
  }

  // 2. Sea mine collision checks (skipped while submarine is invulnerable)
  if (effects.invulnerableTimer > 0) return;

  for (const mine of scene.mines) {
    if (checkSubmarineMineCollision(scene.submarine, mine)) {
      const impactX = (scene.submarine.x + mine.x) * 0.5;
      const impactY = (scene.submarine.y + mine.y) * 0.5;

      spawnMineExplosionEffect(effects, impactX, impactY);
      effects.invulnerableTimer = INVULNERABILITY_DURATION;
      effects.hitFlashTimer = HIT_FLASH_DURATION;
      effects.shakeTimer = SHAKE_DURATION;
      effects.shakeIntensity = 9;

      // Relocate the hit mine so the submarine doesn't overlap it when flashing ends
      const nextPos = findSafeMinePosition(scene, mine);
      mine.x = nextPos.x;
      mine.y = nextPos.y;
      mine.anchorY = nextPos.anchorY;
      mine.rotation = randomBetween(-0.35, 0.35);

      callbacks.onMineHit();
      break; // Process at most one mine collision per frame
    }
  }
}

/**
 * Advances invulnerability timers, flash timers, shake, particles, rings, and popups.
 */
export function updateGameEffects(effects: GameEffectsState, dt: number): void {
  if (dt <= 0) return;

  effects.elapsedTime += dt;

  if (effects.invulnerableTimer > 0) {
    effects.invulnerableTimer = Math.max(0, effects.invulnerableTimer - dt);
  }
  if (effects.hitFlashTimer > 0) {
    effects.hitFlashTimer = Math.max(0, effects.hitFlashTimer - dt);
  }
  if (effects.shakeTimer > 0) {
    effects.shakeTimer = Math.max(0, effects.shakeTimer - dt);
  }

  // Update radial explosion flashes
  for (let i = effects.explosionFlashes.length - 1; i >= 0; i--) {
    const flash = effects.explosionFlashes[i];
    flash.life -= dt;
    if (flash.life <= 0) {
      effects.explosionFlashes.splice(i, 1);
    }
  }

  // Update rising bubble trail behind the submarine
  for (let i = effects.trailBubbles.length - 1; i >= 0; i--) {
    const b = effects.trailBubbles[i];
    b.life -= dt;
    if (b.life <= 0) {
      effects.trailBubbles.splice(i, 1);
      continue;
    }
    b.x += (b.vx + Math.sin(effects.elapsedTime * 5 + b.wobblePhase) * 14) * dt;
    b.y += b.vy * dt;
    b.vx *= Math.exp(-2.8 * dt);
    b.radius += dt * 2.2;
  }

  // Update burst particles
  for (let i = effects.particles.length - 1; i >= 0; i--) {
    const p = effects.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      effects.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-3.2 * dt);
    p.vy *= Math.exp(-3.2 * dt);
    p.alpha = Math.max(0, p.life / p.maxLife);
  }

  // Update expanding shockwave rings
  for (let i = effects.rings.length - 1; i >= 0; i--) {
    const ring = effects.rings[i];
    ring.life -= dt;
    if (ring.life <= 0) {
      effects.rings.splice(i, 1);
      continue;
    }
    const progress = 1 - ring.life / ring.maxLife;
    ring.radius = ring.maxRadius * (0.2 + 0.8 * progress);
  }

  // Update rising score / life popups
  for (let i = effects.floatingTexts.length - 1; i >= 0; i--) {
    const ft = effects.floatingTexts[i];
    ft.life -= dt;
    if (ft.life <= 0) {
      effects.floatingTexts.splice(i, 1);
      continue;
    }
    ft.y += ft.vy * dt;
    ft.vy *= Math.exp(-2.2 * dt);
  }
}
