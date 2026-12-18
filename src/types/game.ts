export type GameScreen =
  | 'START'
  | 'CHARACTER_SELECT'
  | 'MAIN_HUB'
  | 'FIGHT_MODE'
  | 'MINI_GAMES'
  | 'TRAINING_MODE'
  | 'BELT_PROGRESSION'
  | 'CHARACTER_PROFILE'
  | 'DOJO';

export type GiColor = 'black' | 'white';

export type BeltId = 'white' | 'blue' | 'purple' | 'brown' | 'black';

export interface FighterStats {
  strength: number;
  technique: number;
  defense: number;
  agility: number;
  grappling: number;
}

export interface CharacterArchetype {
  id: string;
  code: string;
  name: string;
  alias: string;
  kanji: string;
  style: string;
  image: string;
  bio: string;
  passiveBonus: string;
  baseStats: FighterStats;
  starterTechniques: string[];
}

export interface RivalFighter {
  id: string;
  rankLabel: string;
  name: string;
  title: string;
  kanji: string;
  beltId: BeltId;
  giColor: GiColor;
  image: string;
  difficulty: 'Fácil' | 'Media' | 'Difícil' | 'Maestro';
  maxControl: number;
  xpReward: number;
  aiStyle: 'defensive' | 'grappler' | 'hunter' | 'master';
  quote: string;
}

export interface BeltDefinition {
  id: BeltId;
  level: number;
  name: string;
  spanishName: string;
  kanji: string;
  xpRequired: number;
  nextXp: number;
  beltHex: string;
  barHex: string;
  textHex: string;
  perk: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  kanji: string;
  description: string;
  xpBonus: number;
}

export interface PlayerProgress {
  playerName: string;
  characterId: string;
  giColor: GiColor;
  xp: number;
  wins: number;
  losses: number;
  submissions: number;
  winStreak: number;
  bestStreak: number;
  defeatedRivals: string[];
  completedDrills: Record<string, number>;
  learnedTechniques: string[];
  unlockedAchievements: string[];
  statBonuses: FighterStats;
  trialBooked: boolean;
  createdAt: string;
}

export type CombatMove = 'GUARD' | 'ESCAPE' | 'SWEEP' | 'SUBMISSION';

export type GrapplingPosition =
  | 'STANDING'
  | 'CLOSED_GUARD'
  | 'TOP_CONTROL'
  | 'MOUNT'
  | 'BACK_CONTROL'
  | 'PINNED';
