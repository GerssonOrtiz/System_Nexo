'use client';

import { useEffect, useRef, useState } from 'react';
import { PET_CATALOG, PetSprite } from '@/components/pet-sprites';
import { usePet } from '@/components/pet-provider';

type PetState = 'idle' | 'walk' | 'sleep';

export function PetCompanion() {
  const { enabled, petId } = usePet();
  const [x, setX] = useState(200);
  const [facingLeft, setFacingLeft] = useState(false);
  const [state, setState] = useState<PetState>('idle');
  const [frame, setFrame] = useState<0 | 1>(0);
  const [moveDuration, setMoveDuration] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [jumping, setJumping] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const xRef = useRef(x);
  xRef.current = x;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Place initial position near bottom-right corner
  useEffect(() => {
    if (!enabled) return;
    const startX = Math.max(96, window.innerWidth - 150);
    setX(startX);
    setMoveDuration(0);
  }, [enabled]);

  // Keep pet inside viewport on window resize
  useEffect(() => {
    if (!enabled) return;
    const handleResize = () => {
      const maxX = Math.max(96, window.innerWidth - 84);
      setX((prev) => Math.min(prev, maxX));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [enabled]);

  // Walk cycle frame toggle
  useEffect(() => {
    if (!enabled || state !== 'walk' || reducedMotion) return;
    const id = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 180);
    return () => window.clearInterval(id);
  }, [enabled, state, reducedMotion]);

  // Horizontal-only patrol loop along the bottom edge
  useEffect(() => {
    if (!enabled || reducedMotion) {
      setState('idle');
      return;
    }

    let timeoutId: number;

    const scheduleNext = () => {
      const roll = Math.random();
      if (roll < 0.28) {
        setState(roll < 0.14 ? 'sleep' : 'idle');
        setMoveDuration(0);
        timeoutId = window.setTimeout(scheduleNext, 2800 + Math.random() * 2600);
        return;
      }

      const minX = 92; // clears collapsed sidebar
      const maxX = Math.max(minX + 40, window.innerWidth - 88);
      const nextX = minX + Math.random() * (maxX - minX);
      const dist = Math.abs(nextX - xRef.current);

      if (dist < 24) {
        timeoutId = window.setTimeout(scheduleNext, 600);
        return;
      }

      const speed = 58; // px/s gentle stroll
      const durationMs = Math.max(800, Math.min(9000, (dist / speed) * 1000));

      setFacingLeft(nextX < xRef.current);
      setMoveDuration(durationMs);
      setState('walk');
      setX(nextX);

      timeoutId = window.setTimeout(() => {
        setState('idle');
        timeoutId = window.setTimeout(scheduleNext, 900 + Math.random() * 1500);
      }, durationMs);
    };

    timeoutId = window.setTimeout(scheduleNext, 1000);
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

  const bobClass = state === 'walk' && frame === 1 ? '-translate-y-0.5' : '';

  return (
    <div
      aria-hidden="false"
      className="fixed bottom-0 left-0 right-0 h-20 z-30 pointer-events-none overflow-hidden"
    >
      <div
        className="absolute bottom-1.5 left-0 will-change-transform"
        style={{
          transform: `translate3d(${Math.round(x)}px, 0, 0)`,
          transition: moveDuration > 0 ? `transform ${moveDuration}ms linear` : 'none',
        }}
      >
        <div className="relative flex flex-col items-center">
          {bubble && (
            <div className="absolute -top-6 whitespace-nowrap rounded-lg border border-slate-300/80 bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-md dark:border-white/20 dark:bg-slate-900/95 dark:text-slate-100 pointer-events-none">
              {bubble}
            </div>
          )}
          {state === 'sleep' && !bubble && (
            <div className="absolute -top-4 right-1 text-[10px] font-mono font-bold text-sky-600 dark:text-neon-blue animate-pulse pointer-events-none">
              Zzz
            </div>
          )}
          <button
            type="button"
            onClick={handlePetClick}
            title={`${meta.name} — haz clic para saludar`}
            aria-label={`Interactuar con ${meta.name}`}
            className={`pointer-events-auto cursor-pointer p-0.5 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md ${
              jumping ? '-translate-y-3.5 scale-110' : `${bobClass} hover:scale-105`
            }`}
          >
            <PetSprite
              id={petId}
              frame={state === 'walk' ? frame : 0}
              facingLeft={facingLeft}
              isSleeping={state === 'sleep'}
              size={60}
            />
          </button>
          {/* Soft ground shadow */}
          <div
            aria-hidden="true"
            className="h-1.5 w-10 rounded-full bg-slate-900/20 dark:bg-black/45 blur-[1px] -mt-1 pointer-events-none"
          />
        </div>
      </div>
    </div>
  );
}
