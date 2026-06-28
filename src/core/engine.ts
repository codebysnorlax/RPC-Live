import Matter from 'matter-js';
import { EntityType, GameSettings, Stats, MatchHistory } from './types';
import { ASSETS, TYPE_COLORS } from './assets';
import { audio } from './audio';

const WIN_MATRIX: Record<EntityType, EntityType> = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
};

export class SimulationEngine {
  engine: Matter.Engine;
  runner: Matter.Runner | null = null;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  settings: GameSettings;
  width: number = 0;
  height: number = 0;
  
  stats: Stats = { total: 0, rock: 0, paper: 0, scissors: 0, collisions: 0, conversions: 0, fps: 0, duration: 0 };
  
  initialStats = { rock: 0, paper: 0, scissors: 0 };
  startTime: number = 0;

  onStatsUpdate?: (stats: Stats) => void;
  onVictory?: (winner: EntityType, history: MatchHistory) => void;
  
  lastFrameTime: number = 0;
  frameCount: number = 0;
  lastStatsUpdate: number = 0;
  reqRef: number = 0;
  
  walls: Matter.Body[] = [];
  particles: any[] = [];
  
  victoryAnnounced = false;

  victoryState: EntityType | null = null;
  finalEntity: Matter.Body | null = null;
  floatingTexts: {x: number, y: number, text: string, life: number, color: string}[] = [];
  
  constructor(
    canvas: HTMLCanvasElement, 
    settings: GameSettings,
    onStatsUpdate?: (stats: Stats) => void,
    onVictory?: (winner: EntityType, history: MatchHistory) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.settings = settings;
    this.onStatsUpdate = onStatsUpdate;
    this.onVictory = onVictory;
    
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: settings.gravity, scale: 0.001 },
      positionIterations: 12,
      velocityIterations: 10,
    });
    this.engine.timing.timeScale = settings.timeScale;
    
    this.setupCollisions();
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    
    // Support high DPI
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx.scale(dpr, dpr);
    this.canvas.style.width = `100%`;
    this.canvas.style.height = `100%`;

    this.rebuildWalls();
  }

  rebuildWalls() {
    if (this.walls.length) {
      Matter.Composite.remove(this.engine.world, this.walls);
    }
    const t = 100; // thickness
    const w = this.width;
    const h = this.height;
    
    const opts = { isStatic: true, label: 'wall', friction: 0, restitution: 1 };
    this.walls = [
      Matter.Bodies.rectangle(w / 2, -t / 2, w + t * 2, t, opts),
      Matter.Bodies.rectangle(w / 2, h + t / 2, w + t * 2, t, opts),
      Matter.Bodies.rectangle(-t / 2, h / 2, t, h + t * 2, opts),
      Matter.Bodies.rectangle(w + t / 2, h / 2, t, h + t * 2, opts),
    ];
    Matter.Composite.add(this.engine.world, this.walls);
  }

  updateSettings(newSettings: GameSettings) {
    const oldSettings = this.settings;
    this.settings = newSettings;
    this.engine.timing.timeScale = newSettings.timeScale;
    this.engine.gravity.y = newSettings.gravity;
    
    // Apply new physics properties to existing bodies
    const bodies = Matter.Composite.allBodies(this.engine.world).filter(b => b.label !== 'wall');
    bodies.forEach(b => {
      Matter.Body.set(b, 'restitution', newSettings.restitution);
      Matter.Body.set(b, 'friction', newSettings.friction);
      Matter.Body.set(b, 'frictionAir', newSettings.frictionAir);
      Matter.Body.setMass(b, newSettings.mass);
    });
    
    if (oldSettings.size !== newSettings.size) {
      const scale = newSettings.size / oldSettings.size;
      bodies.forEach(b => {
        Matter.Body.scale(b, scale, scale);
      });
    }
  }

  spawn(type: EntityType, count: number) {
    const bodies: Matter.Body[] = [];
    for (let i = 0; i < count; i++) {
      const x = Math.random() * (this.width - 100) + 50;
      const y = Math.random() * (this.height - 100) + 50;
      
      const body = Matter.Bodies.circle(x, y, this.settings.size / 2, {
        label: type,
        restitution: this.settings.restitution,
        friction: this.settings.friction,
        frictionAir: this.settings.frictionAir,
        mass: this.settings.mass,
        inertia: Infinity,
        inverseInertia: 0,
        plugin: {
          custom: {
            lastConversion: 0,
            flashTime: 0,
            scale: 1,
            health: 100,
            lastCombatTime: 0,
            nextImpulseTime: Date.now() + Math.random() * 10000 + 5000
          }
        }
      });
      
      const dirAngle = Math.random() * Math.PI * 2;
      const speed = this.settings.minSpeed + Math.random() * (this.settings.maxSpeed - this.settings.minSpeed);
      Matter.Body.setVelocity(body, {
        x: Math.cos(dirAngle) * speed,
        y: Math.sin(dirAngle) * speed
      });
      
      bodies.push(body);
    }
    Matter.Composite.add(this.engine.world, bodies);
    this.victoryAnnounced = false;
    this.victoryState = null;
  }

  reset(countRock?: number, countPaper?: number, countScissors?: number) {
    // Remove all non-walls
    const bodies = Matter.Composite.allBodies(this.engine.world).filter(b => b.label !== 'wall');
    Matter.Composite.remove(this.engine.world, bodies);
    this.particles = [];
    this.victoryAnnounced = false;
    this.victoryState = null;
    this.finalEntity = null;
    this.floatingTexts = [];
    
    const min = 5;
    const max = 15;
    const r = countRock ?? (Math.floor(Math.random() * (max - min)) + min);
    const p = countPaper ?? (Math.floor(Math.random() * (max - min)) + min);
    const s = countScissors ?? (Math.floor(Math.random() * (max - min)) + min);
    
    this.spawn('rock', r);
    this.spawn('paper', p);
    this.spawn('scissors', s);
    
    this.initialStats = { rock: r, paper: p, scissors: s };
    this.startTime = Date.now();
    this.stats = { total: r + p + s, rock: r, paper: p, scissors: s, collisions: 0, conversions: 0, fps: 0, duration: 0 };
    this.victoryAnnounced = false;
  }

  setupCollisions() {
    Matter.Events.on(this.engine, 'collisionStart', (event) => {
      event.pairs.forEach((pair) => {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;
        if (bodyA.label === 'wall' || bodyB.label === 'wall') return;
        
        if (this.victoryState) return;

        const typeA = bodyA.label as EntityType;
        const typeB = bodyB.label as EntityType;
        if (typeA === typeB) return;

        const now = Date.now();
        const delay = this.settings.conversionDelay;
        if (now - (bodyA.plugin.custom.lastConversion || 0) < delay) return;
        if (now - (bodyB.plugin.custom.lastConversion || 0) < delay) return;

        this.stats.collisions++;

        const rules = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
        let winner: Matter.Body, loser: Matter.Body;
        if (rules[typeA] === typeB) { winner = bodyA; loser = bodyB; }
        else if (rules[typeB] === typeA) { winner = bodyB; loser = bodyA; }
        else return;

        if (this.settings.soundEnabled) {
          // 🔊 AUDIO: Scale collision volume based on relative impact speed
          const relativeVelocity = Matter.Vector.sub(bodyA.velocity, bodyB.velocity);
          const speed = Matter.Vector.magnitude(relativeVelocity);
          const maxExpectedSpeed = this.settings.maxSpeed * this.settings.globalSpeed * 2;
          const volumeScaling = Math.min(speed / (maxExpectedSpeed || 1), 1.0);
          
          audio.playCollision(this.settings.soundVolume * volumeScaling, this.settings.soundTheme);
        }

        if (this.settings.enableConversions) {
          if (Math.random() * 100 < this.settings.mutationChance) {
            const types: EntityType[] = ['rock', 'paper', 'scissors'];
            loser.label = types[Math.floor(Math.random() * types.length)];
          } else {
            loser.label = winner.label;
          }
          
          loser.plugin.custom.lastConversion = now;
          loser.plugin.custom.target = null;
          loser.plugin.custom.flashTime = now;
          this.stats.conversions++;
          this.spawnParticles(loser.position.x, loser.position.y, loser.label as EntityType);
          
          if (this.settings.soundEnabled) {
            // 🔊 AUDIO: Conversion sound
            audio.playConversion(loser.label, this.settings.soundVolume * 0.5, this.settings.soundTheme);
          }

          if (this.settings.comboChains) {
            const angle = Math.random() * Math.PI * 2;
            const force = 0.02 * this.settings.mass;
            Matter.Body.applyForce(winner, winner.position, { x: Math.cos(angle) * force, y: Math.sin(angle) * force });
            Matter.Body.applyForce(loser, loser.position, { x: Math.cos(angle + Math.PI) * force, y: Math.sin(angle + Math.PI) * force });
          }
        }
      });
    });
  }

  spawnParticles(x: number, y: number, type: EntityType) {
    if (!this.settings.showCollisionEffects) return;
    const color = TYPE_COLORS[type];
    
    // Manage garbage collection / prevent memory leak by capping particles
    if (this.particles.length > 300) {
      this.particles.splice(0, this.particles.length - 200);
    }
    
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color
      });
    }
  }

  enforceSpeedAndBounds() {
    if (this.victoryState) return;
    
    const bodies = Matter.Composite.allBodies(this.engine.world).filter(b => b.label !== 'wall');
    
    let r = 0, p = 0, s = 0;

    bodies.forEach(body => {
      // Prevent massive spinning by zeroing angular velocity. 
      // We will let them stay upright for clear visibility of the icons.
      Matter.Body.setAngularVelocity(body, 0);
      Matter.Body.setAngle(body, 0);

      // Boundaries bounce and clamp (DVD corner bounce style - 100% stuck proof)
      const pos = body.position;
      const radius = this.settings.size / 2;
      let newX = pos.x;
      let newY = pos.y;
      let newVx = body.velocity.x;
      let newVy = body.velocity.y;
      let bounced = false;

      if (this.settings.boundaryWrap) {
        let wrapped = false;
        if (pos.x < 0) {
          newX = this.width;
          wrapped = true;
        } else if (pos.x > this.width) {
          newX = 0;
          wrapped = true;
        }

        if (pos.y < 0) {
          newY = this.height;
          wrapped = true;
        } else if (pos.y > this.height) {
          newY = 0;
          wrapped = true;
        }

        if (wrapped) {
          Matter.Body.setPosition(body, { x: newX, y: newY });
        }
      } else {
        // Check horizontal boundary
        if (pos.x < radius) {
          newX = radius;
          newVx = Math.abs(newVx || 1); // Ensure it moves right
          bounced = true;
        } else if (pos.x > this.width - radius) {
          newX = this.width - radius;
          newVx = -Math.abs(newVx || -1); // Ensure it moves left
          bounced = true;
        }

        // Check vertical boundary
        if (pos.y < radius) {
          newY = radius;
          newVy = Math.abs(newVy || 1); // Ensure it moves down
          bounced = true;
        } else if (pos.y > this.height - radius) {
          newY = this.height - radius;
          newVy = -Math.abs(newVy || -1); // Ensure it moves up
          bounced = true;
        }

        if (bounced) {
          Matter.Body.setPosition(body, { x: newX, y: newY });
          Matter.Body.setVelocity(body, { x: newVx, y: newVy });
        }
      }

      // Apply Vortex Pull if active
      if (this.settings.vortexPull > 0) {
        const cx = this.width / 2;
        const cy = this.height / 2;
        const dx = cx - pos.x;
        const dy = cy - pos.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const forceMagnitude = 0.00008 * this.settings.vortexPull * body.mass;
        Matter.Body.applyForce(body, body.position, {
          x: (dx / dist) * forceMagnitude,
          y: (dy / dist) * forceMagnitude
        });
      }

      // Speed enforcement (direct precise scaling to prevent stops, sluggishness or slow drifts)
      const speed = Matter.Vector.magnitude(body.velocity);
      const min = this.settings.minSpeed * this.settings.globalSpeed;
      const max = this.settings.maxSpeed * this.settings.globalSpeed;

      if (speed < min) {
        if (speed < 0.1) {
          const dirAngle = Math.random() * Math.PI * 2;
          Matter.Body.setVelocity(body, {
            x: Math.cos(dirAngle) * min,
            y: Math.sin(dirAngle) * min
          });
        } else {
          Matter.Body.setVelocity(body, {
            x: (body.velocity.x / speed) * min,
            y: (body.velocity.y / speed) * min
          });
        }
      } else if (speed > max) {
        Matter.Body.setVelocity(body, {
          x: (body.velocity.x / speed) * max,
          y: (body.velocity.y / speed) * max
        });
      }

      // Count stats
      if (body.label === 'rock') r++;
      if (body.label === 'paper') p++;
      if (body.label === 'scissors') s++;
    });

    this.stats.rock = r;
    this.stats.paper = p;
    this.stats.scissors = s;

    if (this.victoryState) return;
    this.stats.total = r + p + s;
    
    if (this.stats.total > 0 && !this.victoryAnnounced) {
      let winner: EntityType | null = null;
      if (r === this.stats.total) winner = 'rock';
      else if (p === this.stats.total) winner = 'paper';
      else if (s === this.stats.total) winner = 'scissors';
      
      if (winner) {
        this.victoryAnnounced = true;
        this.victoryState = winner;
        
        // Start merging animation
        const mergeBodies = Matter.Composite.allBodies(this.engine.world).filter(b => b.label !== 'wall');
        mergeBodies.forEach(b => {
          b.collisionFilter = { group: -1, category: 0, mask: 0 };
        });

        // Delay the UI victory screen so the animation plays out
        setTimeout(() => {
          const history: MatchHistory = {
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            winner: winner!,
            initialRock: this.initialStats.rock,
            initialPaper: this.initialStats.paper,
            initialScissors: this.initialStats.scissors,
            finalRock: r,
            finalPaper: p,
            finalScissors: s,
            collisions: this.stats.collisions,
            conversions: this.stats.conversions,
            duration: Math.floor((Date.now() - this.startTime) / 1000)
          };
          this.onVictory?.(winner!, history);
        }, 2500);
      }
    }
  }

  loop = (timestamp: number) => {
    if (!this.lastFrameTime) this.lastFrameTime = timestamp;
    const dt = timestamp - this.lastFrameTime;
    this.lastFrameTime = timestamp;
    
    this.frameCount++;
    if (timestamp - this.lastStatsUpdate > 500) {
      this.stats.fps = Math.round((this.frameCount * 1000) / (timestamp - this.lastStatsUpdate));
      this.frameCount = 0;
      this.lastStatsUpdate = timestamp;
      
      if (this.startTime > 0 && !this.victoryAnnounced) {
        this.stats.duration = Math.floor((Date.now() - this.startTime) / 1000);
      }
      
      this.onStatsUpdate?.({ ...this.stats });
    }

    if (this.settings.play) {
      if (this.victoryState) {
        const bodies = Matter.Composite.allBodies(this.engine.world).filter(b => b.label !== 'wall');
        const cx = this.width / 2;
        const cy = this.height / 2;
        
        // Find the "chosen one" to become the final giant
        if (!this.finalEntity && bodies.length > 0) {
          this.finalEntity = bodies[0];
        }

        bodies.forEach(b => {
          if (b.plugin.custom.scale === undefined) b.plugin.custom.scale = 1;
          
          b.plugin.custom.scale = Math.max(0, b.plugin.custom.scale - 0.05);
          if (b.plugin.custom.scale === 0 && !b.plugin.custom.removed) {
            b.plugin.custom.removed = true;
            Matter.Composite.remove(this.engine.world, b);
          } else if (b !== this.finalEntity) {
            const dx = cx - b.position.x;
            const dy = cy - b.position.y;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            const forceMagnitude = 0.001 * b.mass; 
            Matter.Body.applyForce(b, b.position, {
              x: (dx / len) * forceMagnitude,
              y: (dy / len) * forceMagnitude
            });
          }
        });
      } else {
        this.applyAI();
        this.enforceSpeedAndBounds();
      }
      Matter.Engine.update(this.engine, 1000 / 60);
    }

    this.render();
    this.reqRef = requestAnimationFrame(this.loop);
  };

  start() {
    this.lastFrameTime = performance.now();
    this.reqRef = requestAnimationFrame(this.loop);
  }

  stop() {
    cancelAnimationFrame(this.reqRef);
  }

  applyAI() {
    const bodies = Matter.Composite.allBodies(this.engine.world).filter(b => b.label !== 'wall');
    const now = Date.now();
    
    bodies.forEach((body) => {
      const custom = body.plugin.custom;
      if (!custom.nextImpulseTime) {
        custom.nextImpulseTime = now + Math.random() * 10000 + 5000;
      }
      
      if (now >= custom.nextImpulseTime) {
        // Apply a very small random impulse (much weaker than collision forces)
        const forceMag = 0.0001 * body.mass; 
        const angle = Math.random() * Math.PI * 2;
        Matter.Body.applyForce(body, body.position, {
          x: Math.cos(angle) * forceMag,
          y: Math.sin(angle) * forceMag
        });
        
        // Schedule the next impulse between 5 and 15 seconds from now
        custom.nextImpulseTime = now + Math.random() * 10000 + 5000;
      }
    });
  }

  render() {
    const ctx = this.ctx;
    
    if (this.settings.showTrails && !this.victoryState) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      // When trailLength is 0.99, we want a very small alpha (like 0.05) to fade slowly.
      // When trailLength is 0.0, we want a high alpha (like 1.0) to fade instantly.
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - this.settings.trailLength})`;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    } else {
      ctx.clearRect(0, 0, this.width, this.height);
    }

    const bodies = Matter.Composite.allBodies(this.engine.world).filter(b => b.label !== 'wall');
    
    // Render network connections
    if (this.settings.showNetwork && !this.victoryState) {
      ctx.save();
      ctx.lineWidth = 1;
      const maxDist = 120;
      
      for (let i = 0; i < bodies.length; i++) {
        const bA = bodies[i];
        const typeA = bA.label as EntityType;
        
        for (let j = i + 1; j < bodies.length; j++) {
          const bB = bodies[j];
          const typeB = bB.label as EntityType;
          if (typeA !== typeB) continue; // Only same species connect!
          
          const dx = bB.position.x - bA.position.x;
          const dy = bB.position.y - bA.position.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDist * maxDist) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / maxDist) * 0.25; // fade based on distance
            ctx.strokeStyle = TYPE_COLORS[typeA];
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(bA.position.x, bA.position.y);
            ctx.lineTo(bB.position.x, bB.position.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }
    
    bodies.forEach(body => {
      const type = body.label as EntityType;
      const img = ASSETS[type];
      const size = this.settings.size;
      const flash = Math.max(0, 1 - (Date.now() - body.plugin.custom.flashTime) / 300);
      const scale = body.plugin.custom.scale !== undefined ? body.plugin.custom.scale : 1;

      if (scale <= 0) return;

      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);
      
      if (this.settings.glowIntensity > 0) {
        ctx.shadowBlur = this.settings.glowIntensity * 10;
        ctx.shadowColor = TYPE_COLORS[type];
      }

      ctx.scale(scale, scale);

      if (flash > 0) {
        ctx.scale(1 + flash * 0.5, 1 + flash * 0.5);
      }

      ctx.drawImage(img, -size/2, -size/2, size, size);
      ctx.restore();
    });

    // Render particles
    if (this.settings.showCollisionEffects) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}
