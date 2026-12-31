import { PALETTE } from './palette';
import type {
  BubbleEntity,
  CoralEntity,
  FishEntity,
  PlasticBottleEntity,
  RockEntity,
  SceneLayout,
  SchoolFish,
  SeaMineEntity,
  SeaPlantEntity,
  StarfishEntity,
  SunRay,
} from './types';

/**
 * Computes the height of the gentle curved sandy seabed at a given x position.
 * Shared between seabed drawing, anchored sea mines, coral reefs, and kelp
 * so every grounded object sits firmly on the sand floor.
 */
export function getSeabedHeightAt(x: number, width: number, baseSeabedY: number): number {
  const nx = x / Math.max(width, 1);
  return (
    baseSeabedY +
    Math.sin(nx * Math.PI * 2.1 - 0.5) * 18 +
    Math.cos(nx * Math.PI * 4.4 + 0.8) * 8
  );
}

/**
 * Builds a responsive, balanced cartoon ocean scene tailored to the viewport.
 * Entities are positioned using normalized fractions of width/height so the
 * layout looks hand-composed at desktop, laptop, and narrower browser sizes.
 */
export function createSceneLayout(width: number, height: number): SceneLayout {
  const surfaceY = Math.max(46, Math.min(82, height * 0.085));
  const seabedY = height - Math.max(66, Math.min(110, height * 0.125));
  const playHeight = seabedY - surfaceY;
  const baseScale = Math.max(0.68, Math.min(1.18, Math.min(width / 1280, height / 760)));

  const sunRays: SunRay[] = [
    { topX: width * 0.12, topWidth: width * 0.08, bottomOffset: -width * 0.06, bottomWidth: width * 0.16, alpha: 0.16 },
    { topX: width * 0.34, topWidth: width * 0.1, bottomOffset: -width * 0.02, bottomWidth: width * 0.21, alpha: 0.18 },
    { topX: width * 0.56, topWidth: width * 0.09, bottomOffset: width * 0.03, bottomWidth: width * 0.18, alpha: 0.15 },
    { topX: width * 0.78, topWidth: width * 0.11, bottomOffset: width * 0.06, bottomWidth: width * 0.22, alpha: 0.14 },
  ];

  // Subtle distant fish school for depth
  const schoolCenters = [
    { cx: width * 0.68, cy: surfaceY + playHeight * 0.24, facing: -1 as const },
    { cx: width * 0.29, cy: surfaceY + playHeight * 0.58, facing: 1 as const },
  ];
  const schoolOffsets = [
    [0, 0, 1],
    [-22, -10, 0.85],
    [-24, 11, 0.9],
    [-46, -2, 0.78],
    [-48, -20, 0.7],
    [-52, 18, 0.72],
    [22, 6, 0.8],
  ];
  const school: SchoolFish[] = schoolCenters.flatMap(({ cx, cy, facing }) =>
    schoolOffsets.map(([ox, oy, sz]) => ({
      x: cx + ox * baseScale * facing,
      y: cy + oy * baseScale,
      size: 11 * baseScale * sz,
      facing,
    })),
  );

  // Back-layer kelp and seagrass (anchored to seabed)
  const backPlantSpecs = [
    { nx: 0.04, h: 170, w: 22, blades: 3, curve: 18, color: PALETTE.kelpBack, hi: PALETTE.kelpBackLight },
    { nx: 0.14, h: 130, w: 18, blades: 3, curve: -14, color: PALETTE.kelpDeep, hi: PALETTE.kelpBackLight },
    { nx: 0.28, h: 110, w: 16, blades: 2, curve: 12, color: PALETTE.kelpBack, hi: PALETTE.kelpBackLight },
    { nx: 0.44, h: 125, w: 18, blades: 3, curve: -10, color: PALETTE.kelpDeep, hi: PALETTE.kelpBackLight },
    { nx: 0.63, h: 145, w: 20, blades: 3, curve: 15, color: PALETTE.kelpBack, hi: PALETTE.kelpBackLight },
    { nx: 0.79, h: 120, w: 17, blades: 3, curve: -14, color: PALETTE.kelpDeep, hi: PALETTE.kelpBackLight },
    { nx: 0.93, h: 185, w: 24, blades: 4, curve: -18, color: PALETTE.kelpBack, hi: PALETTE.kelpBackLight },
  ];
  const backPlants: SeaPlantEntity[] = backPlantSpecs.map((p) => {
    const x = p.nx * width;
    return {
      x,
      y: getSeabedHeightAt(x, width, seabedY) + 10,
      height: p.h * baseScale,
      width: p.w * baseScale,
      blades: p.blades,
      curve: p.curve * baseScale,
      color: p.color,
      highlightColor: p.hi,
      layer: 'back',
    };
  });

  // Foreground framing kelp near left & right corners
  const frontPlantSpecs = [
    { nx: 0.025, h: 215, w: 26, blades: 3, curve: 22, color: PALETTE.kelpFront, hi: PALETTE.kelpFrontLight },
    { nx: 0.095, h: 120, w: 19, blades: 3, curve: 12, color: PALETTE.kelpBack, hi: PALETTE.kelpFrontLight },
    { nx: 0.89, h: 135, w: 20, blades: 3, curve: -14, color: PALETTE.kelpBack, hi: PALETTE.kelpFrontLight },
    { nx: 0.97, h: 225, w: 27, blades: 3, curve: -24, color: PALETTE.kelpFront, hi: PALETTE.kelpFrontLight },
  ];
  const frontPlants: SeaPlantEntity[] = frontPlantSpecs.map((p) => {
    const x = p.nx * width;
    return {
      x,
      y: getSeabedHeightAt(x, width, seabedY) + 24,
      height: p.h * baseScale,
      width: p.w * baseScale,
      blades: p.blades,
      curve: p.curve * baseScale,
      color: p.color,
      highlightColor: p.hi,
      layer: 'front',
    };
  });

  // Decorative reef rocks
  const rockSpecs = [
    { nx: 0.08, rx: 58, ry: 28, color: PALETTE.rockMid, hi: PALETTE.rockLight },
    { nx: 0.23, rx: 42, ry: 22, color: PALETTE.rockDark, hi: PALETTE.rockMid },
    { nx: 0.51, rx: 48, ry: 24, color: PALETTE.rockMid, hi: PALETTE.rockLight },
    { nx: 0.74, rx: 64, ry: 30, color: PALETTE.rockDark, hi: PALETTE.rockMid },
    { nx: 0.88, rx: 50, ry: 26, color: PALETTE.rockMid, hi: PALETTE.rockLight },
  ];
  const rocks: RockEntity[] = rockSpecs.map((r) => {
    const x = r.nx * width;
    return {
      x,
      y: getSeabedHeightAt(x, width, seabedY) + 8,
      rx: r.rx * baseScale,
      ry: r.ry * baseScale,
      color: r.color,
      highlightColor: r.hi,
    };
  });

  // Colorful cartoon corals clustered naturally across the floor
  const coralSpecs: Array<{
    nx: number;
    scale: number;
    type: CoralEntity['type'];
    primary: string;
    accent: string;
    flip: boolean;
  }> = [
    { nx: 0.11, scale: 1.05, type: 'staghorn', primary: PALETTE.coralPink, accent: PALETTE.coralPinkDark, flip: false },
    { nx: 0.19, scale: 0.9, type: 'brain', primary: PALETTE.coralPurple, accent: PALETTE.coralPurpleDark, flip: false },
    { nx: 0.32, scale: 0.88, type: 'tube', primary: PALETTE.coralOrange, accent: PALETTE.coralOrangeDark, flip: false },
    { nx: 0.41, scale: 0.8, type: 'fan', primary: PALETTE.coralYellow, accent: PALETTE.coralYellowDark, flip: true },
    { nx: 0.57, scale: 0.95, type: 'staghorn', primary: PALETTE.coralTeal, accent: PALETTE.coralTealDark, flip: true },
    { nx: 0.68, scale: 0.9, type: 'brain', primary: PALETTE.coralPink, accent: PALETTE.coralPinkDark, flip: false },
    { nx: 0.77, scale: 1.05, type: 'tube', primary: PALETTE.coralPurple, accent: PALETTE.coralPurpleDark, flip: true },
    { nx: 0.84, scale: 0.95, type: 'staghorn', primary: PALETTE.coralOrange, accent: PALETTE.coralOrangeDark, flip: false },
    { nx: 0.91, scale: 0.82, type: 'fan', primary: PALETTE.coralYellow, accent: PALETTE.coralYellowDark, flip: false },
  ];
  const corals: CoralEntity[] = coralSpecs.map((c) => {
    const x = c.nx * width;
    return {
      x,
      y: getSeabedHeightAt(x, width, seabedY) + 4,
      scale: c.scale * baseScale,
      type: c.type,
      primaryColor: c.primary,
      accentColor: c.accent,
      flip: c.flip,
    };
  });

  // Starfish resting on the sand
  const starfish: StarfishEntity[] = [
    {
      x: width * 0.27,
      y: getSeabedHeightAt(width * 0.27, width, seabedY) + 26 * baseScale,
      radius: 17 * baseScale,
      rotation: -0.25,
      color: PALETTE.starCoral,
    },
    {
      x: width * 0.62,
      y: getSeabedHeightAt(width * 0.62, width, seabedY) + 32 * baseScale,
      radius: 15 * baseScale,
      rotation: 0.35,
      color: PALETTE.starGold,
    },
    {
      x: width * 0.83,
      y: getSeabedHeightAt(width * 0.83, width, seabedY) + 24 * baseScale,
      radius: 16 * baseScale,
      rotation: 0.12,
      color: PALETTE.starCoral,
    },
  ];

  // Scattered bubbles across depth layers
  const backBubbleCoords = [
    [0.08, 0.24, 6], [0.11, 0.16, 4], [0.19, 0.36, 7], [0.26, 0.18, 5],
    [0.37, 0.28, 6], [0.43, 0.14, 4], [0.54, 0.42, 8], [0.61, 0.21, 5],
    [0.72, 0.34, 6], [0.81, 0.17, 5], [0.88, 0.38, 7], [0.94, 0.22, 4],
    [0.33, 0.72, 5], [0.58, 0.78, 6], [0.76, 0.7, 5], [0.14, 0.68, 5],
  ];
  const backBubbles: BubbleEntity[] = backBubbleCoords.map(([nx, ny, r]) => ({
    x: nx * width,
    y: surfaceY + ny * playHeight,
    radius: r * baseScale,
    alpha: 0.38,
    depth: 'back',
  }));

  // Submarine exhaust bubbles trail behind the tail
  const subX = width * 0.19;
  const subY = surfaceY + playHeight * 0.48;
  const frontBubbles: BubbleEntity[] = [
    { x: subX - 96 * baseScale, y: subY + 4 * baseScale, radius: 9 * baseScale, alpha: 0.72, depth: 'front' },
    { x: subX - 118 * baseScale, y: subY - 12 * baseScale, radius: 7 * baseScale, alpha: 0.64, depth: 'front' },
    { x: subX - 134 * baseScale, y: subY + 11 * baseScale, radius: 5 * baseScale, alpha: 0.56, depth: 'front' },
    { x: subX - 150 * baseScale, y: subY - 26 * baseScale, radius: 10 * baseScale, alpha: 0.58, depth: 'front' },
    { x: width * 0.48, y: surfaceY + playHeight * 0.19, radius: 8 * baseScale, alpha: 0.55, depth: 'front' },
    { x: width * 0.67, y: surfaceY + playHeight * 0.62, radius: 9 * baseScale, alpha: 0.52, depth: 'front' },
    { x: width * 0.85, y: surfaceY + playHeight * 0.54, radius: 6 * baseScale, alpha: 0.52, depth: 'front' },
    { x: width * 0.41, y: surfaceY + playHeight * 0.82, radius: 7 * baseScale, alpha: 0.48, depth: 'front' },
  ];

  // Colorful cartoon fish
  const fish: FishEntity[] = [
    { x: width * 0.25, y: surfaceY + playHeight * 0.24, scale: 0.92 * baseScale, facing: 1, species: 'clownfish', layer: 'mid' },
    { x: width * 0.78, y: surfaceY + playHeight * 0.21, scale: 0.95 * baseScale, facing: -1, species: 'tang', layer: 'mid' },
    { x: width * 0.62, y: surfaceY + playHeight * 0.73, scale: 0.84 * baseScale, facing: -1, species: 'butterfly', layer: 'mid' },
    { x: width * 0.34, y: surfaceY + playHeight * 0.78, scale: 0.78 * baseScale, facing: 1, species: 'angelfish', layer: 'back' },
    { x: width * 0.88, y: surfaceY + playHeight * 0.66, scale: 0.72 * baseScale, facing: -1, species: 'clownfish', layer: 'back' },
    { x: width * 0.13, y: surfaceY + playHeight * 0.74, scale: 0.66 * baseScale, facing: 1, species: 'tang', layer: 'back' },
  ];

  // Floating plastic bottles (collectible targets with clear spacing)
  const bottles: PlasticBottleEntity[] = [
    {
      id: 'bottle-1',
      x: width * 0.39,
      y: surfaceY + playHeight * 0.3,
      rotation: -0.34,
      scale: 1.0 * baseScale,
      variant: 'clear',
    },
    {
      id: 'bottle-2',
      x: width * 0.56,
      y: surfaceY + playHeight * 0.53,
      rotation: 0.42,
      scale: 1.04 * baseScale,
      variant: 'blue',
    },
    {
      id: 'bottle-3',
      x: width * 0.69,
      y: surfaceY + playHeight * 0.27,
      rotation: -0.52,
      scale: 0.96 * baseScale,
      variant: 'mint',
    },
    {
      id: 'bottle-4',
      x: width * 0.84,
      y: surfaceY + playHeight * 0.41,
      rotation: 0.28,
      scale: 1.0 * baseScale,
      variant: 'clear',
    },
    {
      id: 'bottle-5',
      x: width * 0.45,
      y: surfaceY + playHeight * 0.7,
      rotation: -0.18,
      scale: 0.94 * baseScale,
      variant: 'blue',
    },
  ];

  // Sea mines (dangerous spiked obstacles, clearly separated from bottles and submarine)
  const mineConfigs = [
    { id: 'mine-1', nx: 0.49, ny: 0.27, r: 30, rot: 0.18, anchored: false },
    { id: 'mine-2', nx: 0.74, ny: 0.58, r: 34, rot: -0.22, anchored: true },
    { id: 'mine-3', nx: 0.33, ny: 0.62, r: 27, rot: 0.31, anchored: true },
  ];
  const mines: SeaMineEntity[] = mineConfigs.map((m) => {
    const x = width * m.nx;
    return {
      id: m.id,
      x,
      y: surfaceY + playHeight * m.ny,
      radius: m.r * baseScale,
      rotation: m.rot,
      anchored: m.anchored,
      anchorY: getSeabedHeightAt(x, width, seabedY) + 12,
    };
  });

  return {
    width,
    height,
    surfaceY,
    seabedY,
    sunRays,
    school,
    backPlants,
    frontPlants,
    rocks,
    corals,
    starfish,
    backBubbles,
    frontBubbles,
    fish,
    submarine: {
      x: subX,
      y: subY,
      scale: 1.05 * baseScale,
      facing: 1,
    },
    bottles,
    mines,
  };
}
