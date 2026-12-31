import { PALETTE } from './palette';
import { getSeabedHeightAt } from './sceneData';
import type {
  BubbleEntity,
  CoralEntity,
  FishEntity,
  GameEffectsState,
  PlasticBottleEntity,
  RockEntity,
  SceneLayout,
  SchoolFish,
  SeaMineEntity,
  SeaPlantEntity,
  StarfishEntity,
  SubmarineEntity,
  SunRay,
} from './types';

function drawOceanBackground(ctx: CanvasRenderingContext2D, scene: SceneLayout): void {
  const { width, height, surfaceY } = scene;

  // Sunlit sky strip above waterline
  const skyGrad = ctx.createLinearGradient(0, 0, 0, surfaceY + 14);
  skyGrad.addColorStop(0, PALETTE.skyTop);
  skyGrad.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, surfaceY + 14);

  // Soft sunlit clouds peeking gently above the horizon
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  const cloudSpots = [
    { x: width * 0.16, y: surfaceY * 0.42, s: 1.0 },
    { x: width * 0.52, y: surfaceY * 0.34, s: 1.2 },
    { x: width * 0.84, y: surfaceY * 0.46, s: 0.9 },
  ];
  for (const c of cloudSpots) {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 44 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x - 26 * c.s, c.y + 4 * c.s, 26 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + 28 * c.s, c.y + 4 * c.s, 28 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Main rich underwater vertical gradient
  const waterGrad = ctx.createLinearGradient(0, surfaceY, 0, height);
  waterGrad.addColorStop(0, PALETTE.waterTop);
  waterGrad.addColorStop(0.24, PALETTE.waterUpperMid);
  waterGrad.addColorStop(0.58, PALETTE.waterMid);
  waterGrad.addColorStop(0.84, PALETTE.waterDeep);
  waterGrad.addColorStop(1, PALETTE.waterAbyss);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, surfaceY, width, height - surfaceY);
}

function drawSunRays(ctx: CanvasRenderingContext2D, rays: SunRay[], surfaceY: number, seabedY: number): void {
  ctx.save();
  for (const ray of rays) {
    const grad = ctx.createLinearGradient(0, surfaceY, 0, seabedY);
    grad.addColorStop(0, `rgba(218, 250, 255, ${ray.alpha})`);
    grad.addColorStop(0.6, `rgba(186, 244, 255, ${ray.alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(186, 244, 255, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(ray.topX - ray.topWidth * 0.5, surfaceY);
    ctx.lineTo(ray.topX + ray.topWidth * 0.5, surfaceY);
    ctx.lineTo(ray.topX + ray.bottomOffset + ray.bottomWidth * 0.5, seabedY + 20);
    ctx.lineTo(ray.topX + ray.bottomOffset - ray.bottomWidth * 0.5, seabedY + 20);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSurfaceWaves(ctx: CanvasRenderingContext2D, width: number, surfaceY: number): void {
  const waveCount = Math.max(8, Math.round(width / 120));
  const segment = width / waveCount;

  // Translucent bright turquoise subsurface band
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, surfaceY);
  for (let i = 0; i <= waveCount; i++) {
    const x = i * segment;
    const prevX = (i - 0.5) * segment;
    const y = surfaceY + (i % 2 === 0 ? -5 : 6);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.quadraticCurveTo(prevX, surfaceY + (i % 2 === 0 ? 11 : -10), x, y);
  }
  ctx.lineTo(width, surfaceY + 26);
  ctx.lineTo(0, surfaceY + 26);
  ctx.closePath();
  ctx.fillStyle = 'rgba(148, 238, 255, 0.28)';
  ctx.fill();

  // Crisp glossy white wave crest line
  ctx.beginPath();
  for (let i = 0; i <= waveCount; i++) {
    const x = i * segment;
    const prevX = (i - 0.5) * segment;
    const y = surfaceY + (i % 2 === 0 ? -4 : 5);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.quadraticCurveTo(prevX, surfaceY + (i % 2 === 0 ? 9 : -9), x, y);
  }
  ctx.lineWidth = 6;
  ctx.strokeStyle = PALETTE.surfaceCrest;
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.surfaceFoam;
  ctx.stroke();
  ctx.restore();
}

function drawDistantReef(ctx: CanvasRenderingContext2D, width: number, height: number, seabedY: number): void {
  ctx.save();
  // Far misty reef ridge
  ctx.fillStyle = PALETTE.distantReefFar;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, seabedY - 58);
  ctx.bezierCurveTo(width * 0.16, seabedY - 125, width * 0.28, seabedY - 38, width * 0.44, seabedY - 82);
  ctx.bezierCurveTo(width * 0.58, seabedY - 120, width * 0.72, seabedY - 40, width * 0.86, seabedY - 96);
  ctx.bezierCurveTo(width * 0.94, seabedY - 124, width * 0.98, seabedY - 78, width, seabedY - 68);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Nearer subtle reef hills
  ctx.fillStyle = PALETTE.distantReefNear;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, seabedY - 32);
  ctx.bezierCurveTo(width * 0.12, seabedY - 80, width * 0.25, seabedY - 24, width * 0.39, seabedY - 46);
  ctx.bezierCurveTo(width * 0.55, seabedY - 74, width * 0.67, seabedY - 18, width * 0.82, seabedY - 58);
  ctx.bezierCurveTo(width * 0.92, seabedY - 82, width * 0.97, seabedY - 44, width, seabedY - 36);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSchoolFish(ctx: CanvasRenderingContext2D, school: SchoolFish[]): void {
  ctx.save();
  ctx.fillStyle = PALETTE.schoolFish;
  for (const f of school) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size * 0.7, 0);
    ctx.lineTo(-f.size * 1.45, -f.size * 0.48);
    ctx.lineTo(-f.size * 1.45, f.size * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawSeaPlant(ctx: CanvasRenderingContext2D, plant: SeaPlantEntity): void {
  ctx.save();
  for (let i = 0; i < plant.blades; i++) {
    const spread = plant.blades === 1 ? 0 : (i / (plant.blades - 1) - 0.5) * plant.width * 1.4;
    const heightScale = 0.78 + (i % 2 === 0 ? 0.22 : 0.04);
    const h = plant.height * heightScale;
    const w = plant.width * (0.48 - Math.abs(i - (plant.blades - 1) / 2) * 0.04);
    const baseX = plant.x + spread;
    const sway = plant.curve + (i - 1) * 8;

    ctx.beginPath();
    ctx.moveTo(baseX - w * 0.5, plant.y);
    ctx.bezierCurveTo(
      baseX - w * 0.8 + sway * 0.45,
      plant.y - h * 0.4,
      baseX - w * 0.4 - sway * 0.35,
      plant.y - h * 0.72,
      baseX + sway * 0.65,
      plant.y - h,
    );
    ctx.bezierCurveTo(
      baseX + w * 0.7 - sway * 0.35,
      plant.y - h * 0.72,
      baseX + w * 0.9 + sway * 0.45,
      plant.y - h * 0.4,
      baseX + w * 0.5,
      plant.y,
    );
    ctx.closePath();
    ctx.fillStyle = plant.color;
    ctx.fill();

    // Soft bright leaf vein
    ctx.beginPath();
    ctx.moveTo(baseX, plant.y - 4);
    ctx.bezierCurveTo(
      baseX + sway * 0.4,
      plant.y - h * 0.4,
      baseX - sway * 0.3,
      plant.y - h * 0.72,
      baseX + sway * 0.62,
      plant.y - h + 6,
    );
    ctx.strokeStyle = plant.highlightColor;
    ctx.lineWidth = Math.max(1.5, w * 0.16);
    ctx.lineCap = 'round';
    ctx.globalAlpha = plant.layer === 'front' ? 0.55 : 0.4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawRock(ctx: CanvasRenderingContext2D, rock: RockEntity): void {
  ctx.save();
  ctx.translate(rock.x, rock.y);

  // Main stone silhouette
  ctx.beginPath();
  ctx.moveTo(-rock.rx, 8);
  ctx.bezierCurveTo(-rock.rx * 0.95, -rock.ry * 0.9, -rock.rx * 0.35, -rock.ry * 1.15, rock.rx * 0.12, -rock.ry * 0.96);
  ctx.bezierCurveTo(rock.rx * 0.62, -rock.ry * 0.98, rock.rx * 0.98, -rock.ry * 0.45, rock.rx, 8);
  ctx.closePath();
  ctx.fillStyle = rock.color;
  ctx.fill();

  // Top sunlit highlight cap
  ctx.beginPath();
  ctx.moveTo(-rock.rx * 0.66, -rock.ry * 0.42);
  ctx.bezierCurveTo(-rock.rx * 0.35, -rock.ry * 1.02, rock.rx * 0.15, -rock.ry * 0.95, rock.rx * 0.45, -rock.ry * 0.66);
  ctx.bezierCurveTo(rock.rx * 0.12, -rock.ry * 0.52, -rock.rx * 0.28, -rock.ry * 0.58, -rock.rx * 0.66, -rock.ry * 0.42);
  ctx.closePath();
  ctx.fillStyle = rock.highlightColor;
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.restore();
}

function drawCoral(ctx: CanvasRenderingContext2D, coral: CoralEntity): void {
  ctx.save();
  ctx.translate(coral.x, coral.y);
  ctx.scale(coral.flip ? -coral.scale : coral.scale, coral.scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (coral.type === 'staghorn') {
    const drawBranch = (color: string, widthOffset: number) => {
      ctx.strokeStyle = color;
      // Central trunk & arms
      ctx.lineWidth = 14 + widthOffset;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(-4, -28, 0, -56);
      ctx.stroke();

      ctx.lineWidth = 11 + widthOffset;
      ctx.beginPath();
      ctx.moveTo(-2, -20);
      ctx.quadraticCurveTo(-24, -28, -28, -50);
      ctx.moveTo(2, -26);
      ctx.quadraticCurveTo(22, -34, 28, -54);
      ctx.moveTo(-14, -34);
      ctx.quadraticCurveTo(-18, -50, -14, -64);
      ctx.moveTo(14, -38);
      ctx.quadraticCurveTo(18, -54, 14, -68);
      ctx.stroke();
    };
    drawBranch(coral.accentColor, 4);
    drawBranch(coral.primaryColor, 0);
  } else if (coral.type === 'brain') {
    // Rounded dome coral
    ctx.fillStyle = coral.accentColor;
    ctx.beginPath();
    ctx.ellipse(0, -6, 35, 29, 0, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = coral.primaryColor;
    ctx.beginPath();
    ctx.ellipse(-2, -8, 31, 25, 0, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();

    // Wavy coral ridges
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-21, -13);
    ctx.bezierCurveTo(-14, -22, -8, -10, -1, -18);
    ctx.bezierCurveTo(6, -26, 12, -11, 20, -15);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-13, -24);
    ctx.quadraticCurveTo(-4, -30, 5, -24);
    ctx.stroke();
  } else if (coral.type === 'tube') {
    const tubes = [
      { x: -18, h: 46, r: 9, tilt: -0.14 },
      { x: 0, h: 64, r: 11, tilt: 0.04 },
      { x: 18, h: 40, r: 8.5, tilt: 0.16 },
    ];
    for (const t of tubes) {
      ctx.save();
      ctx.translate(t.x, 4);
      ctx.rotate(t.tilt);
      ctx.fillStyle = coral.primaryColor;
      ctx.beginPath();
      ctx.moveTo(-t.r, 0);
      ctx.lineTo(-t.r * 0.85, -t.h);
      ctx.lineTo(t.r * 0.85, -t.h);
      ctx.lineTo(t.r, 0);
      ctx.closePath();
      ctx.fill();

      // Side shading
      ctx.fillStyle = coral.accentColor;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -t.h);
      ctx.lineTo(t.r * 0.85, -t.h);
      ctx.lineTo(t.r, 0);
      ctx.closePath();
      ctx.globalAlpha = 0.4;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Dark opening rim
      ctx.fillStyle = coral.accentColor;
      ctx.beginPath();
      ctx.ellipse(0, -t.h, t.r * 0.85, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3B1D36';
      ctx.beginPath();
      ctx.ellipse(0, -t.h, t.r * 0.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Sea fan coral
    ctx.strokeStyle = coral.accentColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -14);
    ctx.stroke();

    ctx.fillStyle = coral.primaryColor;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(-40, -18, -38, -62, 0, -68);
    ctx.bezierCurveTo(38, -62, 40, -18, 0, -10);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = coral.accentColor;
    ctx.lineWidth = 2.5;
    for (const angle of [-0.65, -0.32, 0, 0.32, 0.65]) {
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(Math.sin(angle) * 34, -12 - Math.cos(angle) * 48);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawSeabed(ctx: CanvasRenderingContext2D, scene: SceneLayout): void {
  const { width, height, seabedY } = scene;
  const steps = 40;

  ctx.save();
  // Warm top sand ridge
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const y = getSeabedHeightAt(x, width, seabedY);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();

  const sandGrad = ctx.createLinearGradient(0, seabedY - 22, 0, height);
  sandGrad.addColorStop(0, PALETTE.sandTop);
  sandGrad.addColorStop(0.35, PALETTE.sandMid);
  sandGrad.addColorStop(1, PALETTE.sandShadow);
  ctx.fillStyle = sandGrad;
  ctx.fill();

  // Sunlit sand highlight rim
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const y = getSeabedHeightAt(x, width, seabedY);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineWidth = 5;
  ctx.strokeStyle = PALETTE.sandHighlight;
  ctx.globalAlpha = 0.72;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Gentle cartoon sand speckles
  ctx.fillStyle = 'rgba(182, 122, 46, 0.28)';
  for (let i = 0; i < 24; i++) {
    const px = ((i * 73 + 29) % 100) * 0.01 * width;
    const base = getSeabedHeightAt(px, width, seabedY);
    const py = base + 18 + ((i * 37) % 44);
    if (py < height - 6) {
      ctx.beginPath();
      ctx.ellipse(px, py, 3 + (i % 3) * 1.5, 2 + (i % 2), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawStarfish(ctx: CanvasRenderingContext2D, star: StarfishEntity): void {
  ctx.save();
  ctx.translate(star.x, star.y);
  ctx.scale(1, 0.62); // Flattened slightly to sit naturally on sand perspective
  ctx.rotate(star.rotation);

  ctx.beginPath();
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? star.radius : star.radius * 0.44;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = star.color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(140, 50, 30, 0.35)';
  ctx.stroke();

  // Tiny center dots
  ctx.fillStyle = 'rgba(255, 245, 225, 0.72)';
  ctx.beginPath();
  ctx.arc(0, 0, star.radius * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBubble(ctx: CanvasRenderingContext2D, b: BubbleEntity): void {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.globalAlpha = b.alpha;

  const grad = ctx.createRadialGradient(-b.radius * 0.3, -b.radius * 0.3, b.radius * 0.1, 0, 0, b.radius);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(0.7, 'rgba(186, 242, 255, 0.14)');
  grad.addColorStop(1, 'rgba(220, 250, 255, 0.55)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(235, 252, 255, 0.75)';
  ctx.lineWidth = Math.max(1, b.radius * 0.12);
  ctx.stroke();

  // Specular glint
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-b.radius * 0.32, -b.radius * 0.32, b.radius * 0.24, b.radius * 0.15, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFish(ctx: CanvasRenderingContext2D, fish: FishEntity): void {
  ctx.save();
  ctx.translate(fish.x, fish.y);
  ctx.scale(fish.facing * fish.scale, fish.scale);
  if (fish.layer === 'back') ctx.globalAlpha = 0.72;

  const outline = '#123A58';

  if (fish.species === 'clownfish') {
    // Tail fin
    ctx.fillStyle = '#FF7A2F';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.quadraticCurveTo(-30, -14, -34, -8);
    ctx.quadraticCurveTo(-29, 0, -34, 8);
    ctx.quadraticCurveTo(-30, 14, -18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dorsal & bottom fins
    ctx.beginPath();
    ctx.ellipse(-2, -13, 10, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plump orange body
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 13.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FF7A2F';
    ctx.fill();

    // Crisp white stripes clipped to body
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-13, -16, 6, 32);
    ctx.fillRect(3, -16, 6.5, 32);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 13.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Side pectoral fin
    ctx.fillStyle = '#FF9C54';
    ctx.beginPath();
    ctx.ellipse(-3, 4, 7, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Friendly eye
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(13, -3, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(14, -3, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (fish.species === 'tang') {
    // Yellow tail
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-33, -12);
    ctx.lineTo(-29, 0);
    ctx.lineTo(-33, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright royal blue body
    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#2563EB';
    ctx.fill();

    // Dark tang palette marking
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#0F254A';
    ctx.beginPath();
    ctx.ellipse(-5, -8, 17, 7, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Yellow fin accent
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(-3, 4, 7.5, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(13, -3, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(14, -3, 1.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (fish.species === 'butterfly') {
    ctx.fillStyle = '#FDE047';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.1;

    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-28, -9);
    ctx.lineTo(-25, 0);
    ctx.lineTo(-28, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF7C2';
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-18, -18, 22, 36);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(8, -18, 5, 36);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 17, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(10.5, -3.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(11.2, -3.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Angelfish
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-25, -8);
    ctx.lineTo(-22, 0);
    ctx.lineTo(-25, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.quadraticCurveTo(2, -26, -15, -24);
    ctx.quadraticCurveTo(-8, -8, -12, 0);
    ctx.quadraticCurveTo(-8, 8, -15, 24);
    ctx.quadraticCurveTo(2, 26, 16, 0);
    ctx.closePath();
    ctx.fillStyle = '#F472B6';
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(-8, -28, 6, 56);
    ctx.fillRect(3, -28, 5, 56);
    ctx.restore();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(9, -2.5, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(9.7, -2.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws a clear, recognizable floating plastic bottle with a soft halo
 * so players can spot collectible trash immediately against the blue water.
 */
function getBottlePhase(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 360;
  }
  return (hash * Math.PI) / 180;
}

export function drawPlasticBottle(
  ctx: CanvasRenderingContext2D,
  bottle: PlasticBottleEntity,
  elapsedTime = 0,
): void {
  const phase = getBottlePhase(bottle.id);
  const floatY = elapsedTime > 0 ? Math.sin(elapsedTime * 2.1 + phase) * 6 * bottle.scale : 0;
  const rockAngle = elapsedTime > 0 ? Math.sin(elapsedTime * 1.55 + phase) * 0.14 : 0;

  ctx.save();
  ctx.translate(bottle.x, bottle.y + floatY);
  ctx.rotate(bottle.rotation + rockAngle);
  ctx.scale(bottle.scale, bottle.scale);

  // Soft collectible glow halo for instant HCI figure-ground clarity
  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, 40);
  halo.addColorStop(0, PALETTE.bottleGlow);
  halo.addColorStop(1, 'rgba(224, 250, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();

  const bodyFill =
    bottle.variant === 'mint'
      ? PALETTE.bottleMint
      : bottle.variant === 'blue'
        ? PALETTE.bottleBlue
        : PALETTE.bottleClear;

  // Molded PET bottle silhouette
  ctx.beginPath();
  ctx.moveTo(-7, -27);
  ctx.lineTo(7, -27);
  ctx.lineTo(8, -19);
  ctx.quadraticCurveTo(15, -13, 14, -4);
  ctx.lineTo(14, 20);
  ctx.quadraticCurveTo(14, 28, 7, 28);
  ctx.lineTo(-7, 28);
  ctx.quadraticCurveTo(-14, 28, -14, 20);
  ctx.lineTo(-14, -4);
  ctx.quadraticCurveTo(-15, -13, -8, -19);
  ctx.closePath();

  ctx.fillStyle = bodyFill;
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = PALETTE.bottleOutline;
  ctx.stroke();

  // Horizontal plastic ridge lines
  ctx.strokeStyle = 'rgba(13, 75, 110, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, 18);
  ctx.lineTo(11, 18);
  ctx.moveTo(-11, -5);
  ctx.lineTo(11, -5);
  ctx.stroke();

  // Crisp blue wrap-around label band
  ctx.fillStyle = PALETTE.bottleLabel;
  ctx.fillRect(-13, -1, 26, 13);
  ctx.fillStyle = PALETTE.bottleLabelStripe;
  ctx.fillRect(-13, 4.5, 26, 3.2);

  // Label border
  ctx.strokeStyle = PALETTE.bottleOutline;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-13, -1, 26, 13);

  // Bright screw cap
  ctx.fillStyle = PALETTE.bottleCap;
  ctx.beginPath();
  ctx.roundRect(-8.5, -34, 17, 8, 2.5);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = PALETTE.bottleOutline;
  ctx.stroke();

  // Glossy left highlight streak
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(-8, 21);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a classic cartoon naval sea mine with clear danger spikes and
 * red warning emblem so players distinguish hazards immediately.
 */
export function drawSeaMine(ctx: CanvasRenderingContext2D, mine: SeaMineEntity): void {
  // Optional anchor chain descending to the sandy seabed
  if (mine.anchored) {
    ctx.save();
    ctx.strokeStyle = PALETTE.mineChain;
    ctx.lineWidth = 4.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(mine.x, mine.y + mine.radius);
    ctx.lineTo(mine.x, mine.anchorY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(mine.x, mine.y);
  ctx.rotate(mine.rotation);

  const r = mine.radius;

  // Subtle dark danger halo so spikes stand out cleanly
  const dangerGlow = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.65);
  dangerGlow.addColorStop(0, 'rgba(239, 68, 68, 0.16)');
  dangerGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = dangerGlow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // 8 bold conical contact spikes around the sphere
  const spikeCount = 8;
  for (let i = 0; i < spikeCount; i++) {
    const angle = (i * Math.PI * 2) / spikeCount;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.mineBodyDark;
    ctx.strokeStyle = PALETTE.mineOutline;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.16, -r * 0.88);
    ctx.lineTo(-r * 0.08, -r * 1.38);
    ctx.lineTo(r * 0.08, -r * 1.38);
    ctx.lineTo(r * 0.16, -r * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red-tipped cap for unmistakable hazard affordance
    ctx.fillStyle = PALETTE.mineHazardRed;
    ctx.beginPath();
    ctx.arc(0, -r * 1.38, r * 0.095, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Main iron sphere with radial metallic shading
  const metalGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.15, 0, 0, r);
  metalGrad.addColorStop(0, PALETTE.mineHighlight);
  metalGrad.addColorStop(0.45, PALETTE.mineBody);
  metalGrad.addColorStop(1, PALETTE.mineBodyDark);

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = metalGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.mineOutline;
  ctx.stroke();

  // Outer rivet ring
  ctx.fillStyle = '#0F172A';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, Math.max(2, r * 0.08), 0, Math.PI * 2);
    ctx.fill();
  }

  // Center hazard warning disc (red ring + bright core dot)
  ctx.fillStyle = PALETTE.mineHazardDark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.mineOutline;
  ctx.stroke();

  ctx.fillStyle = PALETTE.mineHazardRed;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FCA5A5';
  ctx.beginPath();
  ctx.arc(-r * 0.06, -r * 0.06, r * 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Specular metallic highlight arc
  ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.26, r * 0.14, -0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the hero cartoon yellow submarine facing right (or flipped via facing).
 */
export interface SubmarineAnimOptions {
  bobY?: number;
  pitch?: number;
  propellerPhase?: number;
}

export function drawSubmarine(
  ctx: CanvasRenderingContext2D,
  sub: SubmarineEntity,
  anim?: SubmarineAnimOptions,
): void {
  const bobY = anim?.bobY ?? 0;
  const pitch = anim?.pitch ?? 0;
  const propellerPhase = anim?.propellerPhase ?? 0;
  const bladeScaleY = 0.45 + 0.55 * Math.abs(Math.cos(propellerPhase));

  ctx.save();
  ctx.translate(sub.x, sub.y + bobY);
  ctx.scale(sub.facing * sub.scale, sub.scale);
  ctx.rotate(pitch);

  // Soft warm headlight beam cone illuminating water ahead
  const beam = ctx.createLinearGradient(68, 8, 220, 8);
  beam.addColorStop(0, 'rgba(255, 248, 180, 0.32)');
  beam.addColorStop(1, 'rgba(255, 248, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(220, -48);
  ctx.lineTo(220, 62);
  ctx.lineTo(64, 18);
  ctx.closePath();
  ctx.fill();

  // Soft shadow aura beneath submarine for crisp separation
  ctx.fillStyle = 'rgba(4, 30, 52, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-2, 46, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Periscope pipe & lens housing
  ctx.strokeStyle = PALETTE.subOutline;
  ctx.lineWidth = 3;
  ctx.fillStyle = PALETTE.subMetalDark;
  ctx.beginPath();
  ctx.roundRect(-10, -78, 8, 26, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.subTrimRed;
  ctx.beginPath();
  ctx.roundRect(-11, -83, 21, 10, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.subWindowGlass;
  ctx.beginPath();
  ctx.arc(10, -78, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rear propeller blades spinning smoothly around hub
  ctx.save();
  ctx.translate(-83, 0);
  ctx.scale(1, bladeScaleY);
  ctx.fillStyle = PALETTE.subMetalDark;
  ctx.beginPath();
  ctx.ellipse(0, -15, 7, 17, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 15, 7, 17, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Red tail fin stabilizer
  ctx.fillStyle = PALETTE.subTrimRed;
  ctx.beginPath();
  ctx.moveTo(-46, -12);
  ctx.lineTo(-71, -33);
  ctx.lineTo(-64, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-46, 12);
  ctx.lineTo(-71, 33);
  ctx.lineTo(-64, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Propeller shaft & hub
  ctx.fillStyle = PALETTE.subMetal;
  ctx.beginPath();
  ctx.roundRect(-86, -6, 22, 12, 5);
  ctx.fill();
  ctx.stroke();

  // Conning tower hatch dome
  ctx.fillStyle = PALETTE.subYellow;
  ctx.beginPath();
  ctx.moveTo(-28, -28);
  ctx.lineTo(-22, -55);
  ctx.quadraticCurveTo(-20, -61, -12, -61);
  ctx.lineTo(14, -61);
  ctx.quadraticCurveTo(22, -61, 24, -55);
  ctx.lineTo(30, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red stripe on conning tower
  ctx.fillStyle = PALETTE.subTrimRed;
  ctx.fillRect(-24, -47, 47, 7);
  ctx.lineWidth = 2;
  ctx.strokeRect(-24, -47, 47, 7);

  // Main rounded submarine hull
  const hullGrad = ctx.createLinearGradient(0, -34, 0, 38);
  hullGrad.addColorStop(0, PALETTE.subYellowLight);
  hullGrad.addColorStop(0.55, PALETTE.subYellow);
  hullGrad.addColorStop(1, PALETTE.subYellowDark);

  ctx.beginPath();
  ctx.ellipse(2, 0, 68, 36, 0, 0, Math.PI * 2);
  ctx.fillStyle = hullGrad;
  ctx.fill();

  // Clip decorative stripes cleanly inside hull
  ctx.save();
  ctx.clip();

  // Racing red center stripe
  ctx.fillStyle = PALETTE.subTrimRed;
  ctx.fillRect(-70, 12, 145, 9);
  ctx.fillStyle = PALETTE.subTrimRedDark;
  ctx.fillRect(-70, 18.5, 145, 3);

  // Nose bright highlight patch
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.beginPath();
  ctx.ellipse(18, -20, 40, 11, -0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Crisp cartoon hull outline
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = PALETTE.subOutline;
  ctx.beginPath();
  ctx.ellipse(2, 0, 68, 36, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle decorative rivets along the hull seam
  ctx.fillStyle = 'rgba(21, 48, 74, 0.42)';
  for (const rx of [-44, -26, -8, 10, 28, 46]) {
    ctx.beginPath();
    ctx.arc(rx, 27, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front headlight lamp
  ctx.fillStyle = PALETTE.subMetal;
  ctx.beginPath();
  ctx.roundRect(62, -1, 10, 16, 4);
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.ellipse(71, 7, 3.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Three circular glass porthole windows
  const windows = [
    { x: -24, y: -3, r: 10 },
    { x: 4, y: -3, r: 11.5 },
    { x: 34, y: -3, r: 12.5 },
  ];
  for (const win of windows) {
    ctx.fillStyle = PALETTE.subWindowFrame;
    ctx.beginPath();
    ctx.arc(win.x, win.y, win.r + 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = PALETTE.subOutline;
    ctx.stroke();

    const glassGrad = ctx.createRadialGradient(win.x - 3, win.y - 3, 1, win.x, win.y, win.r);
    glassGrad.addColorStop(0, PALETTE.subWindowShine);
    glassGrad.addColorStop(0.55, PALETTE.subWindowGlass);
    glassGrad.addColorStop(1, '#38BDF8');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.arc(win.x, win.y, win.r, 0, Math.PI * 2);
    ctx.fill();

    // Diagonal shine streak inside glass
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.ellipse(win.x - win.r * 0.3, win.y - win.r * 0.3, win.r * 0.3, win.r * 0.16, -0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower dive fin
  ctx.fillStyle = PALETTE.subTrimRed;
  ctx.beginPath();
  ctx.ellipse(-6, 17, 13, 5.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = PALETTE.subOutline;
  ctx.stroke();

  ctx.restore();
}

function drawCollisionEffects(ctx: CanvasRenderingContext2D, effects: GameEffectsState): void {
  // Bright brief explosion core flash on mine impact
  for (const flash of effects.explosionFlashes) {
    const progress = Math.max(0, Math.min(1, flash.life / flash.maxLife));
    const currentR = flash.radius * (1.25 - 0.55 * progress);
    const grad = ctx.createRadialGradient(flash.x, flash.y, 4, flash.x, flash.y, currentR);
    grad.addColorStop(0, `rgba(255, 255, 235, ${progress * 0.95})`);
    grad.addColorStop(0.45, `rgba(251, 146, 60, ${progress * 0.65})`);
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, currentR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Expanding shockwave rings
  for (const ring of effects.rings) {
    const progress = Math.max(0, Math.min(1, ring.life / ring.maxLife));
    ctx.save();
    ctx.globalAlpha = progress * 0.9;
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.lineWidth * progress;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Spark / bubble / debris burst particles
  for (const p of effects.particles) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Rising feedback popups (+10 / -1 Life)
  for (const ft of effects.floatingTexts) {
    const alpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.35));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 22px "Fredoka", ui-rounded, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(7, 45, 72, 0.85)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

/**
 * Master scene render function.
 * Draws back-to-front so depth, readability, and overlap remain clean.
 */
export function renderOceanScene(
  ctx: CanvasRenderingContext2D,
  scene: SceneLayout,
  effects?: GameEffectsState,
): void {
  ctx.clearRect(0, 0, scene.width, scene.height);

  ctx.save();
  // Brief subtle screen shake during mine collisions
  if (effects && effects.shakeTimer > 0) {
    const strength = effects.shakeIntensity * (effects.shakeTimer / 0.28);
    const sx = (Math.random() - 0.5) * 2 * strength;
    const sy = (Math.random() - 0.5) * 2 * strength;
    ctx.translate(sx, sy);
  }

  // 1. Sky, ocean gradient, sunlit rays, and distant silhouettes
  drawOceanBackground(ctx, scene);
  drawSunRays(ctx, scene.sunRays, scene.surfaceY, scene.seabedY);
  drawDistantReef(ctx, scene.width, scene.height, scene.seabedY);
  drawSchoolFish(ctx, scene.school);

  // 2. Back kelp & bubbles
  for (const plant of scene.backPlants) drawSeaPlant(ctx, plant);
  for (const bubble of scene.backBubbles) drawBubble(ctx, bubble);

  // 3. Background fish
  for (const f of scene.fish) {
    if (f.layer === 'back') drawFish(ctx, f);
  }

  // 4. Rocks, corals, and sandy seabed
  for (const rock of scene.rocks) drawRock(ctx, rock);
  for (const coral of scene.corals) drawCoral(ctx, coral);
  drawSeabed(ctx, scene);
  for (const star of scene.starfish) drawStarfish(ctx, star);

  // 5. Midground tropical fish
  for (const f of scene.fish) {
    if (f.layer === 'mid') drawFish(ctx, f);
  }

  const elapsedTime = effects?.elapsedTime ?? 0;

  // 6. Core game entities (submarine, floating plastic bottles, sea mines)
  for (const bottle of scene.bottles) drawPlasticBottle(ctx, bottle, elapsedTime);
  for (const mine of scene.mines) drawSeaMine(ctx, mine);

  // Rising bubble trail behind the submarine when animated
  if (effects && effects.trailBubbles.length > 0) {
    for (const tb of effects.trailBubbles) {
      drawBubble(ctx, {
        x: tb.x,
        y: tb.y,
        radius: tb.radius,
        alpha: Math.max(0, Math.min(0.8, (tb.life / tb.maxLife) * 0.85)),
        depth: 'front',
      });
    }
  }

  const subAnim: SubmarineAnimOptions | undefined = effects
    ? {
        bobY: Math.sin(elapsedTime * 2.4) * 5.5 * scene.submarine.scale,
        pitch: effects.subPitch + Math.sin(elapsedTime * 1.8) * 0.025,
        propellerPhase: effects.propellerPhase,
      }
    : undefined;

  // Brief hit flash & invulnerability blink on the submarine after a mine hit
  if (effects && effects.invulnerableTimer > 0) {
    const isFlashingBright = effects.hitFlashTimer > 0;
    const blinkCycle = Math.floor(effects.invulnerableTimer * 14) % 2 === 0;
    ctx.save();
    if (isFlashingBright) {
      ctx.filter = 'brightness(1.85) saturate(0.4)';
      drawSubmarine(ctx, scene.submarine, subAnim);
    } else {
      ctx.globalAlpha = blinkCycle ? 0.38 : 1;
      drawSubmarine(ctx, scene.submarine, subAnim);
    }
    ctx.restore();
  } else {
    drawSubmarine(ctx, scene.submarine, subAnim);
  }

  // 7. Active collision effects above entities
  if (effects) {
    drawCollisionEffects(ctx, effects);
  }

  // 8. Foreground bubbles, framing kelp, and sparkling surface waves
  // Skip the 4 static exhaust bubbles while live animated trail bubbles are active
  const bubbleStartIdx = effects && effects.elapsedTime > 0 ? 4 : 0;
  for (let i = bubbleStartIdx; i < scene.frontBubbles.length; i++) {
    drawBubble(ctx, scene.frontBubbles[i]);
  }
  for (const plant of scene.frontPlants) drawSeaPlant(ctx, plant);
  drawSurfaceWaves(ctx, scene.width, scene.surfaceY);

  ctx.restore();
}
