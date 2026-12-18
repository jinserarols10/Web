import type {
  AchievementDefinition,
  BeltDefinition,
  BeltId,
  CharacterArchetype,
  PlayerProgress,
  RivalFighter,
} from '../types/game';

export const HERO_ART = '/src/assets/images/hero_bjj_warrior_1797594516406.jpg';
export const DOJO_ARENA_BG = '/src/assets/images/dojo_tatami_stage_1797594518349.jpg';

export const CHARACTERS: CharacterArchetype[] = [
  {
    id: 'renji',
    code: 'P1',
    name: 'RENJI',
    alias: 'The Relentless Apprentice',
    kanji: '初心',
    style: 'Fundamentos y Defensa Impenetrable',
    image: '/src/assets/images/fighter_beginner_1797594516147.jpg',
    bio: 'Entrena con disciplina feroz desde cero. Sobresale manteniendo la calma bajo presión, escapando de posiciones cerradas y esperando el error rival.',
    passiveBonus: '+10% recuperación de Stamina al usar GUARD o ESCAPE.',
    baseStats: {
      strength: 68,
      technique: 76,
      defense: 88,
      agility: 82,
      grappling: 74,
    },
    starterTechniques: ['Guardia Cerrada', 'Escape de Cadera (Shrimp)', 'Postura Base'],
  },
  {
    id: 'takuma',
    code: 'P2',
    name: 'TAKUMA',
    alias: 'The Iron Grappler',
    kanji: '剛腕',
    style: 'Agarres de Hierro y Presión Total',
    image: '/src/assets/images/fighter_grappler_1797594518254.jpg',
    bio: 'Un especialista en dominio posicional. Su presión en media guardia y sus derribos implacables agotan la resistencia de cualquier oponente en segundos.',
    passiveBonus: '+15% impacto de Control al ejecutar SWEEP.',
    baseStats: {
      strength: 95,
      technique: 80,
      defense: 86,
      agility: 66,
      grappling: 94,
    },
    starterTechniques: ['Knee Cut Pass', 'Grip Fighting', 'Presión Cien Kilos'],
  },
  {
    id: 'kaede',
    code: 'P3',
    name: 'KAEDE',
    alias: 'The Submission Hunter',
    kanji: '必殺',
    style: 'Velocidad Letal y Cadenas de Sumisión',
    image: '/src/assets/images/fighter_submission_hunter_1797594517161.jpg',
    bio: 'Ágil, técnica y despiadada al encontrar ángulos. Ataca triángulos, llaves de brazo y estrangulaciones en transición cuando el rival menos lo espera.',
    passiveBonus: '+15% daño de finalización al lanzar SUBMISSION.',
    baseStats: {
      strength: 70,
      technique: 96,
      defense: 75,
      agility: 95,
      grappling: 88,
    },
    starterTechniques: ['Triángulo Volador', 'Armbar en Cadena', 'Darce Choke'],
  },
  {
    id: 'kenshin',
    code: 'P4',
    name: 'KENSHIN',
    alias: 'The Dojo Ronin',
    kanji: '武士',
    style: 'Maestría Equilibrada de Competición',
    image: '/src/assets/images/fighter_warrior_1797594519375.jpg',
    bio: 'Veterano de torneos internacionales con temple de samurái. Equilibra derribos precisos, control milimétrico y lectura anticipada del combate.',
    passiveBonus: '+10% XP adicional en cada victoria de combate.',
    baseStats: {
      strength: 86,
      technique: 92,
      defense: 90,
      agility: 82,
      grappling: 93,
    },
    starterTechniques: ['Toma de Espalda', 'Estrangulación Arco y Flecha', 'Timing de Contragolpe'],
  },
];

export const RIVALS: RivalFighter[] = [
  {
    id: 'rival-hiro',
    rankLabel: 'STAGE 01',
    name: 'HIRO TANAKA',
    title: 'Guardián del Tatami',
    kanji: '入門',
    beltId: 'white',
    giColor: 'white',
    image: '/src/assets/images/fighter_beginner_1797594516147.jpg',
    difficulty: 'Fácil',
    maxControl: 85,
    xpReward: 160,
    aiStyle: 'defensive',
    quote: '«Demuestra tus fundamentos antes de buscar el cinturón azul.»',
  },
  {
    id: 'rival-kaede',
    rankLabel: 'STAGE 02',
    name: 'KAEDE MORI',
    title: 'Cazadora de Sumisiones',
    kanji: '必殺',
    beltId: 'blue',
    giColor: 'black',
    image: '/src/assets/images/fighter_submission_hunter_1797594517161.jpg',
    difficulty: 'Media',
    maxControl: 100,
    xpReward: 240,
    aiStyle: 'hunter',
    quote: '«Un solo segundo con el brazo extendido y el combate termina.»',
  },
  {
    id: 'rival-takuma',
    rankLabel: 'STAGE 03',
    name: 'TAKUMA GORO',
    title: 'Muralla de Presión',
    kanji: '剛腕',
    beltId: 'purple',
    giColor: 'black',
    image: '/src/assets/images/fighter_grappler_1797594518254.jpg',
    difficulty: 'Difícil',
    maxControl: 115,
    xpReward: 340,
    aiStyle: 'grappler',
    quote: '«Cuando cierro mis agarres, el tatami se vuelve de acero.»',
  },
  {
    id: 'rival-sensei',
    rankLabel: 'FINAL BOSS',
    name: 'SENSEI KENSHIN',
    title: 'Maestro Cinturón Negro',
    kanji: '師範',
    beltId: 'black',
    giColor: 'black',
    image: '/src/assets/images/fighter_warrior_1797594519375.jpg',
    difficulty: 'Maestro',
    maxControl: 130,
    xpReward: 500,
    aiStyle: 'master',
    quote: '«La verdadera técnica no usa fuerza: lee la intención antes del movimiento.»',
  },
];

export const BELT_LADDER: BeltDefinition[] = [
  {
    id: 'white',
    level: 1,
    name: 'White Belt',
    spanishName: 'Cinturón Blanco',
    kanji: '白帯',
    xpRequired: 0,
    nextXp: 500,
    beltHex: '#ECE8E0',
    barHex: '#18181F',
    textHex: '#111115',
    perk: 'Acceso completo al tatami y fundamentos de supervivencia.',
  },
  {
    id: 'blue',
    level: 2,
    name: 'Blue Belt',
    spanishName: 'Cinturón Azul',
    kanji: '青帯',
    xpRequired: 500,
    nextXp: 1200,
    beltHex: '#1D4ED8',
    barHex: '#111115',
    textHex: '#F2EFE9',
    perk: 'Sistemas ofensivos de guardia y cadenas de raspado desbloqueados.',
  },
  {
    id: 'purple',
    level: 3,
    name: 'Purple Belt',
    spanishName: 'Cinturón Morado',
    kanji: '紫帯',
    xpRequired: 1200,
    nextXp: 2200,
    beltHex: '#6D28D9',
    barHex: '#111115',
    textHex: '#F2EFE9',
    perk: 'Flow de combate avanzado y contragolpes en transición.',
  },
  {
    id: 'brown',
    level: 4,
    name: 'Brown Belt',
    spanishName: 'Cinturón Marrón',
    kanji: '茶帯',
    xpRequired: 2200,
    nextXp: 3600,
    beltHex: '#78350F',
    barHex: '#111115',
    textHex: '#F2EFE9',
    perk: 'Presión quirúrgica y dominio integral Gi & No-Gi.',
  },
  {
    id: 'black',
    level: 5,
    name: 'Black Belt',
    spanishName: 'Cinturón Negro',
    kanji: '黒帯',
    xpRequired: 3600,
    nextXp: 5000,
    beltHex: '#15151A',
    barHex: '#DC2626',
    textHex: '#F2EFE9',
    perk: 'Maestría del Dojo Wars — Leyenda viviente del tatami.',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-blood',
    title: 'Primera Victoria en el Tatami',
    kanji: '初勝',
    description: 'Gana tu primer combate en Grappling Challenge o Fight Mode.',
    xpBonus: 100,
  },
  {
    id: 'submission-artist',
    title: 'Cazador de Sumisiones',
    kanji: '極技',
    description: 'Finaliza a un rival por Tap-Out usando SUBMISSION.',
    xpBonus: 120,
  },
  {
    id: 'drill-disciple',
    title: 'Disciplina de Entrenamiento',
    kanji: '修行',
    description: 'Completa al menos 2 módulos distintos de Training Mode.',
    xpBonus: 100,
  },
  {
    id: 'training-master',
    title: 'Maestro de los 4 Drills',
    kanji: '皆伝',
    description: 'Supera los 4 retos de Training Mode (Technique, Defense, Submission y Grappling).',
    xpBonus: 200,
  },
  {
    id: 'win-streak-3',
    title: 'Espíritu Samurái (Racha x3)',
    kanji: '連勝',
    description: 'Consigue 3 victorias consecutivas en combate.',
    xpBonus: 180,
  },
  {
    id: 'blue-belt-rank',
    title: 'Ascenso a Blue Belt',
    kanji: '青帯',
    description: 'Alcanza 500 XP para obtener el Cinturón Azul.',
    xpBonus: 150,
  },
  {
    id: 'boss-slayer',
    title: 'Vencedor del Sensei',
    kanji: '師超',
    description: 'Derrota a Sensei Kenshin en Fight Mode.',
    xpBonus: 300,
  },
  {
    id: 'real-dojo-guest',
    title: 'Paso al Mundo Real',
    kanji: '入門',
    description: 'Reserva una clase de prueba real en la sección Dojo.',
    xpBonus: 100,
  },
];

export function getBeltForXp(xp: number): {
  belt: BeltDefinition;
  nextBelt: BeltDefinition | null;
  level: number;
  stripes: number;
  progressPercent: number;
  xpToNext: number;
} {
  let currentIndex = 0;
  for (let i = 0; i < BELT_LADDER.length; i++) {
    if (xp >= BELT_LADDER[i].xpRequired) {
      currentIndex = i;
    }
  }
  const belt = BELT_LADDER[currentIndex];
  const nextBelt = BELT_LADDER[currentIndex + 1] ?? null;
  const level = Math.max(1, Math.floor(xp / 180) + 1);

  if (!nextBelt) {
    const extraProgress = Math.min(100, Math.round(((xp - belt.xpRequired) / 1400) * 100));
    const stripes = Math.min(4, Math.floor(extraProgress / 25));
    return {
      belt,
      nextBelt: null,
      level,
      stripes,
      progressPercent: 100,
      xpToNext: 0,
    };
  }

  const span = nextBelt.xpRequired - belt.xpRequired;
  const gained = Math.max(0, xp - belt.xpRequired);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));
  const stripes = Math.min(4, Math.floor((gained / span) * 4));
  const xpToNext = Math.max(0, nextBelt.xpRequired - xp);

  return { belt, nextBelt, level, stripes, progressPercent, xpToNext };
}

export function getStartingXpForBelt(beltId: BeltId): number {
  const found = BELT_LADDER.find((b) => b.id === beltId);
  return found ? found.xpRequired : 0;
}

export function evaluateNewAchievements(progress: PlayerProgress): string[] {
  const unlocked = new Set(progress.unlockedAchievements);

  if (progress.wins >= 1) unlocked.add('first-blood');
  if (progress.submissions >= 1) unlocked.add('submission-artist');
  const uniqueDrills = Object.keys(progress.completedDrills).filter(
    (k) => (progress.completedDrills[k] ?? 0) > 0
  ).length;
  if (uniqueDrills >= 2) unlocked.add('drill-disciple');
  if (uniqueDrills >= 4) unlocked.add('training-master');
  if (progress.bestStreak >= 3) unlocked.add('win-streak-3');
  if (progress.xp >= 500) unlocked.add('blue-belt-rank');
  if (progress.defeatedRivals.includes('rival-sensei')) unlocked.add('boss-slayer');
  if (progress.trialBooked) unlocked.add('real-dojo-guest');

  return Array.from(unlocked);
}

// Real-World Dojo Academy Information
export const REAL_DOJO_CLASSES = [
  {
    id: 'beginner',
    name: 'Beginner Training (Gi)',
    level: 'Principiantes',
    schedule: 'Lun · Mié · Vie — 18:30',
    duration: '60 min',
    description: 'Postura, caídas seguras, escapes esenciales y guardia cerrada desde cero.',
  },
  {
    id: 'advanced',
    name: 'Advanced Grappling (Gi)',
    level: 'Intermedio / Avanzado',
    schedule: 'Lun a Jue — 20:00',
    duration: '75 min',
    description: 'Batallas de agarre, pases con presión y cadenas ofensivas con kimono.',
  },
  {
    id: 'nogi',
    name: 'No-Gi Combat & Wrestling',
    level: 'Todos los niveles',
    schedule: 'Mar · Jue — 19:00 / Sáb — 11:00',
    duration: '75 min',
    description: 'Derribos sin kimono, scrambles dinámicos, estrangulaciones y control de piernas.',
  },
  {
    id: 'competition',
    name: 'Competition Mode',
    level: 'Equipo de Competición',
    schedule: 'Mié — 21:00 / Vie — 19:45',
    duration: '90 min',
    description: 'Asaltos cronometrados IBJJF/ADCC, estrategia por puntos y gestión bajo fatiga.',
  },
  {
    id: 'openmat',
    name: 'Open Mat',
    level: 'Abierto a todos',
    schedule: 'Sábados — 12:30 / Domingos — 11:00',
    duration: '90 min',
    description: 'Tatami libre para sparring, resolución de dudas y comunidad.',
  },
];

export const REAL_DOJO_SENSEIS = [
  {
    name: 'Sensei Kenji Takahashi',
    rank: 'Cinturón Negro · 3er Dan',
    kanji: '高橋',
    role: 'Director Técnico y Fundador',
    bio: '18 años de experiencia entre Tokio y São Paulo. Especialista en guardia clásica, derribos y formación integral.',
  },
  {
    name: 'Coach Mateo Silva',
    rank: 'Cinturón Negro · 1er Dan',
    kanji: '実戦',
    role: 'Entrenador de Competición y No-Gi',
    bio: 'Campeón Nacional No-Gi. Dirige los bloques tácticos de lucha en pie, scrambles y preparación de torneos.',
  },
  {
    name: 'Coach Elena Vargas',
    rank: 'Cinturón Marrón · 4 Grados',
    kanji: '柔道',
    role: 'Responsable de Iniciación',
    bio: 'Especialista en pedagogía de deportes de combate. Guía a nuevos alumnos para disfrutar del BJJ con seguridad.',
  },
];
