/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { SimulationEngine } from './core/engine';
import { StatsBar } from './components/StatsBar';
import { VictoryScreen } from './components/VictoryScreen';
import { BettingScreen } from './components/BettingScreen';
import * as Popover from '@radix-ui/react-popover';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeTogglerButton } from './components/ThemeTogglerButton';
import { Settings } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { Stats, EntityType, GameSettings } from './core/types';
import { audio } from './core/audio';
import { detectGifSituation, resetGifTracker, GifState } from './core/GifReactor';

const STATIC_NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.07'/%3E%3C/svg%3E")`;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SimulationEngine | null>(null);
  
  const [stats, setStats] = useState<Stats>({ total: 0, rock: 0, paper: 0, scissors: 0, collisions: 0, conversions: 0, fps: 0, duration: 0 });
  const [winner, setWinner] = useState<EntityType | null>(null);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'ended'>('betting');
  const [bet, setBet] = useState<EntityType | null>(null);

  const [focusMode, setFocusMode] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  // GIF REACTOR: state
  const [gifState, setGifState] = useState<GifState>({ situation: null, gifUrl: null, label: '' });
  const gifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [settings, setSettings] = useState<GameSettings>({
    play: true,
    timeScale: 0.6,
    enableConversions: true,
    conversionDelay: 100,
    mutationChance: 0,
    impactThreshold: 0,
    comboChains: false,
    minSpeed: 2,
    maxSpeed: 4,
    globalSpeed: 1,
    restitution: 1,
    friction: 0,
    frictionAir: 0,
    mass: 1,
    size: typeof window !== 'undefined' ? Math.max(16, Math.min(32, Math.floor(window.innerWidth / 40))) : 32,
    theme: 'light',
    showTrails: false,
    trailLength: 0.2,
    glowIntensity: 1,
    showCollisionEffects: true,
    soundEnabled: true,
    soundVolume: 0.5,
    soundTheme: 'smooth',
    autoRestart: false,
    autoRestartDelay: 3,
    gravity: 0,
    vortexPull: 0,
    showNetwork: false,
    boundaryWrap: false
  });

  const updateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // GIF REACTOR: detect situations on stats change
  useEffect(() => {
    if (gameState !== 'playing') return;
    const gifResult = detectGifSituation(stats, bet);
    if (gifResult.situation !== null) {
      setGifState(gifResult);
      if (gifTimerRef.current) clearTimeout(gifTimerRef.current);
      gifTimerRef.current = setTimeout(
        () => setGifState({ situation: null, gifUrl: null, label: '' }),
        gifResult.duration || 3000
      );
    }
  }, [stats, gameState, bet]);

  // GIF REACTOR: winning/losing gif on game end
  useEffect(() => {
    if (gameState === 'ended' && bet) {
      const showEndgameGif = () => {
        if (winner === bet) {
          setGifState({ situation: 'winning' as any, gifUrl: '/gifs/scuba-scuba-cat-chill.gif', label: '' });
        } else {
          setGifState({ situation: 'extinction' as any, gifUrl: '/gifs/guy-crying-meme-guy-crying.gif', label: '' });
        }
      };

      if (gifTimerRef.current) {
        clearTimeout(gifTimerRef.current);
        gifTimerRef.current = setTimeout(showEndgameGif, 5000);
      } else {
        showEndgameGif();
      }
    }
  }, [gameState, winner, bet]);

  // Initialization
  useEffect(() => {
    if (!canvasRef.current) return;
    
    engineRef.current = new SimulationEngine(
      canvasRef.current, 
      settings, 
      setStats, 
      (winType) => {
        setWinner(winType);
        setGameState('ended');
      }
    );
    
    engineRef.current.resize(window.innerWidth, window.innerHeight);
    
    const parent = canvasRef.current?.parentElement;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        engineRef.current?.resize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    if (parent) {
      observer.observe(parent);
    }
    
    const handleInteraction = () => {
      audio.init();
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
    const handleReset = () => {
      // GIF REACTOR: reset tracker on simulation reset
      resetGifTracker();
      setGifState({ situation: null, gifUrl: null, label: '' });
      engineRef.current?.reset(0, 0, 0);
      engineRef.current?.stop();
      setGameState('betting');
      setWinner(null);
    };
    
    window.addEventListener('reset-simulation', handleReset);
    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    
    return () => {
      observer.disconnect();
      window.removeEventListener('reset-simulation', handleReset);
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      engineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.updateSettings(settings);
    }
  }, [settings]);

  const handleStart = (selectedBet: EntityType | null, initialCounts: { rock: number, paper: number, scissors: number }, speed: number) => {
    setBet(selectedBet);
    setWinner(null);
    setStats({
      total: initialCounts.rock + initialCounts.paper + initialCounts.scissors,
      rock: initialCounts.rock,
      paper: initialCounts.paper,
      scissors: initialCounts.scissors,
      collisions: 0,
      conversions: 0,
      fps: 0,
      duration: 0
    });
    updateSettings({ timeScale: speed });
    engineRef.current?.reset(initialCounts.rock, initialCounts.paper, initialCounts.scissors);
    engineRef.current?.start();
    setGameState('playing');
  };

  const handleRestart = () => {
    // GIF REACTOR: reset tracker on restart
    resetGifTracker();
    setGifState({ situation: null, gifUrl: null, label: '' });
    setStats({ total: 0, rock: 0, paper: 0, scissors: 0, collisions: 0, conversions: 0, fps: 0, duration: 0 });
    engineRef.current?.reset(0, 0, 0);
    engineRef.current?.stop();
    setGameState('betting');
  };

  return (
    <div className={`flex flex-col w-full h-[100dvh] font-display overflow-hidden relative transition-colors duration-300 ${settings.theme === 'light' ? 'bg-[#0f5132] text-zinc-100' : 'bg-[#0a0a0a] text-zinc-200'}`}>
      {/* Static Noise Overlay to prevent lag on theme transition */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.06] mix-blend-overlay z-[1]" 
        style={{ backgroundImage: STATIC_NOISE_SVG }}
      />
      
      <AnimatePresence>
        {gameState === 'betting' && (
          <ThemeTogglerButton 
            theme={settings.theme} 
            onChange={(theme) => updateSettings({ theme })} 
          />
        )}
      </AnimatePresence>

      {gameState === 'betting' && (
        <BettingScreen onStart={handleStart} theme={settings.theme} />
      )}

      {gameState === 'ended' && (
        <VictoryScreen 
          winner={winner} 
          bet={bet} 
          duration={stats.duration}
          onRestart={handleRestart} 
          theme={settings.theme}
        />
      )}

      {!focusMode && gameState === 'playing' && (
        <Popover.Root open={showControls} onOpenChange={setShowControls}>
          <Popover.Trigger asChild>
            <button 
              className={`cursor-pointer absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 p-3 rounded-full backdrop-blur-md shadow-md border transition-all active:scale-95 ${
                settings.theme === 'light' 
                  ? 'bg-black/5 hover:bg-black/10 text-white border-white/10' 
                  : 'bg-black/20 hover:bg-black/30 text-white border-white/5'
              }`}
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </Popover.Trigger>
          <AnimatePresence>
            {showControls && (
              <Popover.Portal forceMount>
                <Popover.Content 
                  className="z-40 outline-none" 
                  side="top"
                  sideOffset={16} 
                  align="end"
                  collisionPadding={16}
                  asChild
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <ControlPanel 
                      settings={settings}
                      onChange={updateSettings}
                      onClose={() => setShowControls(false)}
                      canInstall={!!installPrompt}
                      onInstall={handleInstallApp}
                    />
                  </motion.div>
                </Popover.Content>
              </Popover.Portal>
            )}
          </AnimatePresence>
        </Popover.Root>
      )}

      {/* Main Viewport Area */}
      <main className="flex-1 flex flex-col relative w-full h-full overflow-hidden bg-transparent">
        <div className="flex-1 w-full h-full relative">
          {!focusMode && <StatsBar stats={stats} theme={settings.theme} />}
          
          <canvas 
            ref={canvasRef} 
            className="absolute inset-0 block w-full h-full touch-none"
          />

          {/* GIF REACTOR: overlay */}
          <AnimatePresence>
            {gifState.gifUrl && (
              <motion.div 
                key={gifState.gifUrl}
                initial={{ opacity: 0, scale: 0.3, y: 50, x: -20, rotate: -15 }}
                animate={{ opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, y: 50, x: -20, rotate: 15 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="absolute bottom-16 left-4 sm:bottom-20 sm:left-6 md:bottom-8 md:left-8 z-50 pointer-events-none"
              >
                <img
                  src={gifState.gifUrl}
                  alt=""
                  className="w-24 sm:w-28 md:w-36 lg:w-40 rounded-xl border-2 border-white/20 shadow-2xl object-contain"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
