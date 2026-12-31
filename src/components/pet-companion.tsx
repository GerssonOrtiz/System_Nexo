'use client';

import { useEffect, useRef, useState } from 'react';
import { PET_CATALOG, PetSprite } from '@/components/pet-sprites';
import { usePet } from '@/components/pet-provider';

type PetState = 'idle' | 'walk' | 'sleep';

export function PetCompanion() {
  const { enabled, petId } = usePet();
  const [pos, setPos] = useState({ x: 180, y: 120 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [state, setState] = useState<PetState>('idle');
  const [frame, setFrame] = useState<0 | 1>(0);
  const [moveDuration, setMoveDuration] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [jumping, setJumping] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const posRef = useRef(pos);
  posRef.current = pos;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Place initial position nicely inside viewport
  useEffect(() => {
    if (!enabled) return;
    const x = Math.max(100, window.innerWidth - 140);
    const y = Math.max(100, window.innerHeight - 100);
    setPos({ x, y });
    setMoveDuration(0);
  }, [enabled]);

  // Sprite frame toggle while walking
  useEffect(() => {
    if (!enabled || state !== 'walk' || reducedMotion) return;
    const id = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 220);
    return () => window.clearInterval(id);
  }, [enabled, state, reducedMotion]);

  // Free-roam behavior loop
  useEffect(() => {
    if (!enabled || reducedMotion) {
      setState('idle');
      return;
    }

    let timeoutId: number;

    const scheduleNext = () => {
      const roll = Math.random();
      if (roll < 0.25) {
        // Rest / sleep briefly
        setState(roll < 0.12 ? 'sleep' : 'idle');
        setMoveDuration(0);
        timeoutId = window.setTimeout(scheduleNext, 2600 + Math.random() * 2400);
        return;
      }

      // Explore a random point in the viewport (keeping clear of edges and narrow collapsed sidebar)
      const marginX = 96;
      const marginY = 64;
      const maxX = Math.max(marginX + 40, window.innerWidth - 72);
      const maxY = Math.max(marginY + 40, window.innerHeight - 72);
      const nextX = marginX + Math.random() * (maxX - marginX);
      const nextY = marginY + Math.random() * (maxY - marginY);

      const dx = nextX - posRef.current.x;
      const dy = nextY - posRef.current.y;
      const dist = Math.hypot(dx, dy);
      const speed = 65; // px per second
      const durationMs = Math.max(900, Math.min(8000, (dist / speed) * 1000));

      setFacingLeft(dx < 0);
      setMoveDuration(durationMs);
      setState('walk');
      setPos({ x: nextX, y: nextY });

      timeoutId = window.setTimeout(() => {
        setState('idle');
        timeoutId = window.setTimeout(scheduleNext, 900 + Math.random() * 1400);
      }, durationMs);
    };

    timeoutId = window.setTimeout(scheduleNext, 1200);
    return () => window.clearTimeout(timeoutId);
  }, [enabled, reducedMotion, petId]);

  if (!enabled) return null;

  const meta = PET_CATALOG.find((p) => p.id === petId) ?? PET_CATALOG[0]!;

  const handlePetClick = () => {
    const sound = meta.sounds[Math.floor(Math.random() * meta.sounds.length)] ?? '♥';
    setBubble(sound);
    setJumping(true);
    setState('idle');
    window.setTimeout(() => setJumping(false), 380);
    window.setTimeout(() => setBubble(null), 1500);
  };

  return (
    <div
      aria-hidden="false"
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
    >
      <div
        className="absolute top-0 left-0 will-change-transform"
        style={{
          transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)`,
          transition: moveDuration > 0 ? `transform ${moveDuration}ms linear` : 'none',
        }}
      >
        <div className="relative flex flex-col items-center">
          {bubble && (
            <div className="absolute -top-7 whitespace-nowrap rounded-lg border border-slate-300/80 bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-md dark:border-white/20 dark:bg-slate-900/95 dark:text-slate-100 pointer-events-none">
              {bubble}
            </div>
          )}
          {state === 'sleep' && !bubble && (
            <div className="absolute -top-5 right-0 text-[10px] font-mono font-bold text-sky-600 dark:text-neon-blue animate-pulse pointer-events-none">
              Zzz
            </div>
          )}
          <button
            type="button"
            onClick={handlePetClick}
            title={`${meta.name} — haz clic para saludar`}
            aria-label={`Interactuar con ${meta.name}`}
            className={`pointer-events-auto cursor-pointer rounded-full p-0.5 transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              jumping ? '-translate-y-3 scale-110' : 'hover:scale-110'
            }`}
          >
            <PetSprite
              id={petId}
              frame={state === 'walk' ? frame : 0}
              facingLeft={facingLeft}
              isSleeping={state === 'sleep'}
              size={44}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
