export type EntityType = 'rock' | 'paper' | 'scissors';

export interface GameSettings {
  // Simulation
  play: boolean;
  timeScale: number;
  
  // Gameplay
  enableConversions: boolean;
  conversionDelay: number;
  mutationChance: number;
  impactThreshold: number;
  comboChains: boolean;

  // Motion
  minSpeed: number;
  maxSpeed: number;
  globalSpeed: number;
  restitution: number;
  friction: number;
  frictionAir: number;
  mass: number;
  size: number;
  
  // Appearance
  theme: 'dark' | 'light' | 'auto';
  showTrails: boolean;
  trailLength: number;
  glowIntensity: number;
  showCollisionEffects: boolean;
  
  // Audio
  soundEnabled: boolean;
  soundVolume: number;
  soundTheme: 'arcade' | 'smooth' | 'calm';
  
  // Auto Restart
  autoRestart: boolean;
  autoRestartDelay: number;

  // New Custom Settings
  gravity: number;
  vortexPull: number;
  showNetwork: boolean;
  boundaryWrap: boolean;
}

export interface Stats {
  total: number;
  rock: number;
  paper: number;
  scissors: number;
  collisions: number;
  conversions: number;
  fps: number;
  duration?: number;
}

export interface MatchHistory {
  id: string;
  timestamp: number;
  winner: EntityType;
  initialRock: number;
  initialPaper: number;
  initialScissors: number;
  finalRock: number;
  finalPaper: number;
  finalScissors: number;
  collisions: number;
  conversions: number;
  duration: number; // in seconds
}
