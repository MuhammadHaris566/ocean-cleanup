/**
 * Centralized tropical underwater cartoon color palette.
 * Keeps figure-ground separation crisp: cool blues in the background,
 * bright yellow submarine, high-contrast translucent bottles, dark spiky mines.
 */

export const PALETTE = {
  // Sky & ocean surface
  skyTop: '#9BE9FF',
  skyBottom: '#4FD1F9',
  surfaceFoam: '#F0FBFF',
  surfaceCrest: '#B8F2FF',

  // Water depth gradient
  waterTop: '#16B5EA',
  waterUpperMid: '#0A8ECF',
  waterMid: '#0669A3',
  waterDeep: '#084B78',
  waterAbyss: '#06375C',

  // Distant silhouettes
  distantReefFar: '#0C5885',
  distantReefNear: '#0E4E75',
  schoolFish: 'rgba(138, 220, 252, 0.28)',

  // Sandy seabed
  sandHighlight: '#FBE3A6',
  sandTop: '#F3CD7D',
  sandMid: '#E3B05C',
  sandShadow: '#C78E3F',

  // Submarine (focal hero)
  subOutline: '#15304A',
  subYellowLight: '#FFE566',
  subYellow: '#FFC928',
  subYellowDark: '#E69B14',
  subTrimRed: '#F25041',
  subTrimRedDark: '#C9382B',
  subWindowFrame: '#204A6E',
  subWindowGlass: '#9AEBFF',
  subWindowShine: '#E6FAFF',
  subMetal: '#B8C9D9',
  subMetalDark: '#7C93A8',

  // Plastic bottles
  bottleOutline: '#0D4B6E',
  bottleClear: 'rgba(220, 248, 255, 0.78)',
  bottleMint: 'rgba(196, 255, 243, 0.78)',
  bottleBlue: 'rgba(186, 232, 255, 0.8)',
  bottleCap: '#2563EB',
  bottleLabel: '#38BDF8',
  bottleLabelStripe: '#FFFFFF',
  bottleGlow: 'rgba(224, 250, 255, 0.34)',

  // Sea mines
  mineOutline: '#0F172A',
  mineBody: '#334155',
  mineBodyDark: '#1E293B',
  mineHighlight: '#64748B',
  mineHazardRed: '#EF4444',
  mineHazardDark: '#991B1B',
  mineChain: '#243447',

  // Coral reefs
  coralPink: '#FF6F91',
  coralPinkDark: '#D94B6F',
  coralOrange: '#FF8E47',
  coralOrangeDark: '#D96528',
  coralPurple: '#9B7EDE',
  coralPurpleDark: '#6F55B0',
  coralYellow: '#FBBF24',
  coralYellowDark: '#D9910F',
  coralTeal: '#2DD4BF',
  coralTealDark: '#0D9488',

  // Kelp & sea plants
  kelpBack: '#0E7C6B',
  kelpBackLight: '#17A389',
  kelpFront: '#0E9F6E',
  kelpFrontLight: '#34D399',
  kelpDeep: '#0B6E59',

  // Rocks
  rockMid: '#4A748C',
  rockLight: '#6895AE',
  rockDark: '#2F5266',

  // Starfish
  starCoral: '#FF7066',
  starGold: '#FFB830',
} as const;
