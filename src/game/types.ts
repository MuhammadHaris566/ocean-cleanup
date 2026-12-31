/**
 * Core types for Ocean Cleanup.
 * Structured cleanly so future gameplay systems (movement, collision,
 * scoring, lives, animation, and audio) can extend these entities directly.
 */

export type GameScreen = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

export interface SubmarineEntity {
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
}

export type BottleVariant = 'clear' | 'mint' | 'blue';

export interface PlasticBottleEntity {
  id: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  variant: BottleVariant;
}

export interface SeaMineEntity {
  id: string;
  x: number;
  y: number;
  radius: number;
  rotation: number;
  anchored: boolean;
  anchorY: number;
}

export type FishSpecies = 'clownfish' | 'tang' | 'butterfly' | 'angelfish';

export interface FishEntity {
  x: number;
  y: number;
  scale: number;
  facing: 1 | -1;
  species: FishSpecies;
  layer: 'back' | 'mid';
}

export interface SchoolFish {
  x: number;
  y: number;
  size: number;
  facing: 1 | -1;
}

export interface BubbleEntity {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  depth: 'back' | 'front';
}

export type CoralType = 'staghorn' | 'brain' | 'tube' | 'fan';

export interface CoralEntity {
  x: number;
  y: number;
  scale: number;
  type: CoralType;
  primaryColor: string;
  accentColor: string;
  flip: boolean;
}

export interface SeaPlantEntity {
  x: number;
  y: number;
  height: number;
  width: number;
  blades: number;
  curve: number;
  color: string;
  highlightColor: string;
  layer: 'back' | 'front';
}

export interface RockEntity {
  x: number;
  y: number;
  rx: number;
  ry: number;
  color: string;
  highlightColor: string;
}

export interface StarfishEntity {
  x: number;
  y: number;
  radius: number;
  rotation: number;
  color: string;
}

export interface SunRay {
  topX: number;
  topWidth: number;
  bottomOffset: number;
  bottomWidth: number;
  alpha: number;
}

export interface SceneLayout {
  width: number;
  height: number;
  surfaceY: number;
  seabedY: number;
  sunRays: SunRay[];
  school: SchoolFish[];
  backPlants: SeaPlantEntity[];
  frontPlants: SeaPlantEntity[];
  rocks: RockEntity[];
  corals: CoralEntity[];
  starfish: StarfishEntity[];
  backBubbles: BubbleEntity[];
  frontBubbles: BubbleEntity[];
  fish: FishEntity[];
  submarine: SubmarineEntity;
  bottles: PlasticBottleEntity[];
  mines: SeaMineEntity[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface TrailBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  wobblePhase: number;
  life: number;
  maxLife: number;
}

export interface ExplosionFlash {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface GameEffectsState {
  elapsedTime: number;
  propellerPhase: number;
  subPitch: number;
  bubbleSpawnTimer: number;
  invulnerableTimer: number;
  hitFlashTimer: number;
  shakeTimer: number;
  shakeIntensity: number;
  particles: Particle[];
  rings: ShockwaveRing[];
  floatingTexts: FloatingText[];
  trailBubbles: TrailBubble[];
  explosionFlashes: ExplosionFlash[];
}
