export type GifSituation =
  | 'danger'        // any species drops to ≤4
  | 'comeback'      // a species that was ≤4 recovers above 4
  | 'extinction'    // user bet species hits 0
  | 'enemy_extinction' // enemy species hits 0
  | 'domination'    // one species has >70% of total
  | null;

export const GIF_MAP: Record<NonNullable<GifSituation>, string> = {
  danger:           '/gifs/ohno-oh.gif',
  comeback:         '/gifs/yesyesyes.gif',
  extinction:       '/gifs/guy-crying-meme-guy-crying.gif',
  enemy_extinction: '/gifs/rat-cry-mouse-cutie.gif',
  domination:       '/gifs/mind-blown.gif',
};

export interface GifState {
  situation: GifSituation;
  gifUrl: string | null;
  label: string;
  duration?: number;
}

const _tracker = {
  /** Whether each species has been in danger (≤4) — persists until comeback fires */
  wasInDanger: { rock: false, paper: false, scissors: false } as Record<string, boolean>,
  /** Whether we've fired danger for a given drop */
  dangerFired: { rock: false, paper: false, scissors: false } as Record<string, boolean>,
  /** Whether we already showed extinction for each species */
  extinctionFired: { rock: false, paper: false, scissors: false } as Record<string, boolean>,
  /** Timestamp of last GIF shown — cooldown */
  lastGifTime: 0,
  /** Current cooldown duration before next GIF can play */
  currentCooldown: 4000,
  /** Last situation — prevent same GIF twice in a row */
  lastSituation: null as GifSituation,
  /** Whether domination was already fired */
  dominationFired: false,
  /** Queue: if a GIF is detected during cooldown, store it here */
  pending: null as GifState | null,
};

export function detectGifSituation(
  stats: {
    rock: number;
    paper: number;
    scissors: number;
    total: number;
  },
  bet: string | null
): GifState {
  const { rock, paper, scissors, total } = stats;
  const counts = { rock, paper, scissors };
  const now = Date.now();
  const inCooldown = now - _tracker.lastGifTime < _tracker.currentCooldown;

  // --- Track danger state always (even during cooldown) ---
  for (const t of ['rock', 'paper', 'scissors'] as const) {
    if (counts[t] > 0 && counts[t] <= 4) {
      _tracker.wasInDanger[t] = true;
    }
  }

  // --- 1. EXTINCTION: a species is at 0 (FORCE OVERRIDE COOLDOWN) ---
  for (const t of ['rock', 'paper', 'scissors'] as const) {
    if (counts[t] === 0 && total > 0 && !_tracker.extinctionFired[t]) {
      _tracker.extinctionFired[t] = true;
      if (bet === t) {
        return fire('extinction', now, true); // User bet died (crying man)
      } else {
        return fire('enemy_extinction', now, true); // Enemy died (rat crying)
      }
    }
  }

  // If in cooldown, block all lower-priority GIFs
  if (inCooldown) {
    return none();
  }

  // If there's a pending GIF from cooldown, fire it now
  if (_tracker.pending) {
    const p = _tracker.pending;
    _tracker.pending = null;
    if (p.situation !== _tracker.lastSituation) {
      _tracker.lastGifTime = now;
      _tracker.lastSituation = p.situation;
      return p;
    }
  }

  // --- 2. COMEBACK: a species that was ≤4 is now > 4 ---
  for (const t of ['rock', 'paper', 'scissors'] as const) {
    if (_tracker.wasInDanger[t] && counts[t] > 4) {
      _tracker.wasInDanger[t] = false;
      _tracker.dangerFired[t] = false;
      return fire('comeback', now);
    }
  }

  // --- 3. DANGER: any species is at ≤4 (and > 0) — fire once per drop ---
  for (const t of ['rock', 'paper', 'scissors'] as const) {
    if (counts[t] > 0 && counts[t] <= 4 && !_tracker.dangerFired[t]) {
      _tracker.dangerFired[t] = true;
      return fire('danger', now);
    }
  }

  // --- 4. DOMINATION: one species has >70% of total ---
  if (total > 6 && !_tracker.dominationFired) {
    const max = Math.max(rock, paper, scissors);
    if (max > total * 0.7) {
      _tracker.dominationFired = true;
      return fire('domination', now);
    }
  }

  return none();
}

function fire(situation: NonNullable<GifSituation>, now: number, force: boolean = false): GifState {
  // Don't show the same GIF twice in a row (unless forced)
  if (!force && situation === _tracker.lastSituation) {
    return none();
  }
  
  // Base duration is 3s, comeback is random 5-7s, enemy extinction is random 6-10s
  let duration = 3000;
  if (situation === 'comeback') {
    duration = Math.floor(Math.random() * 2000) + 5000;
  } else if (situation === 'enemy_extinction') {
    duration = Math.floor(Math.random() * 4000) + 6000;
  }
  
  _tracker.lastGifTime = now;
  _tracker.lastSituation = situation;
  _tracker.currentCooldown = duration + 500; // 500ms breather between GIFs
  
  return { situation, gifUrl: GIF_MAP[situation], label: '', duration };
}

function none(): GifState {
  return { situation: null, gifUrl: null, label: '' };
}

export function resetGifTracker() {
  _tracker.wasInDanger = { rock: false, paper: false, scissors: false };
  _tracker.dangerFired = { rock: false, paper: false, scissors: false };
  _tracker.extinctionFired = { rock: false, paper: false, scissors: false };
  _tracker.lastGifTime = 0;
  _tracker.currentCooldown = 4000;
  _tracker.lastSituation = null;
  _tracker.dominationFired = false;
  _tracker.pending = null;
}
