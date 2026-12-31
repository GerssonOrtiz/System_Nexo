'use client';

export type PetId = 'cat' | 'dog' | 'fox' | 'duck';

export interface PetMeta {
  id: PetId;
  name: string;
  emoji: string;
  sounds: string[];
}

export const PET_CATALOG: PetMeta[] = [
  { id: 'cat', name: 'Gato Negro', emoji: '🐈‍⬛', sounds: ['Miau!', '♥', 'Prrr...', '♪'] },
  { id: 'dog', name: 'Shiba', emoji: '🐕', sounds: ['Guau!', '♥', 'Woof!', '♪'] },
  { id: 'fox', name: 'Zorro', emoji: '🦊', sounds: ['Yip!', '♥', '⚡', '♪'] },
  { id: 'duck', name: 'Pato', emoji: '🦆', sounds: ['Cuac!', '♥', 'Debug?', '♪'] },
];

interface PetSpriteProps {
  id: PetId;
  frame: 0 | 1;
  facingLeft: boolean;
  isSleeping?: boolean;
  size?: number;
}

function PixelRect({ x, y, w = 1, h = 1, fill }: { x: number; y: number; w?: number; h?: number; fill: string }) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} />;
}

export function PetSprite({ id, frame, facingLeft, isSleeping = false, size = 40 }: PetSpriteProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="block select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
      style={{
        transform: facingLeft ? 'scaleX(-1)' : undefined,
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    >
      {id === 'cat' && <CatPixels frame={frame} sleeping={isSleeping} />}
      {id === 'dog' && <DogPixels frame={frame} sleeping={isSleeping} />}
      {id === 'fox' && <FoxPixels frame={frame} sleeping={isSleeping} />}
      {id === 'duck' && <DuckPixels frame={frame} sleeping={isSleeping} />}
    </svg>
  );
}

function CatPixels({ frame, sleeping }: { frame: 0 | 1; sleeping: boolean }) {
  const body = '#1e293b';
  const bodyDark = '#0f172a';
  const earInner = '#f472b6';
  const eye = '#34d399';
  return (
    <>
      {/* Tail */}
      <PixelRect x={1} y={frame === 0 ? 7 : 6} w={1} h={4} fill={body} />
      <PixelRect x={2} y={10} w={2} h={1} fill={bodyDark} />
      {/* Body */}
      <PixelRect x={4} y={9} w={6} h={4} fill={body} />
      <PixelRect x={4} y={12} w={6} h={1} fill={bodyDark} />
      {/* Head */}
      <PixelRect x={8} y={4} w={5} h={5} fill={body} />
      {/* Ears */}
      <PixelRect x={8} y={2} w={1} h={2} fill={body} />
      <PixelRect x={9} y={3} w={1} h={1} fill={earInner} />
      <PixelRect x={12} y={2} w={1} h={2} fill={body} />
      <PixelRect x={11} y={3} w={1} h={1} fill={earInner} />
      {/* Eyes */}
      {sleeping ? (
        <>
          <PixelRect x={10} y={6} w={1} h={1} fill="#64748b" />
          <PixelRect x={12} y={6} w={1} h={1} fill="#64748b" />
        </>
      ) : (
        <>
          <PixelRect x={10} y={6} w={1} h={1} fill={eye} />
          <PixelRect x={12} y={6} w={1} h={1} fill={eye} />
        </>
      )}
      {/* Nose */}
      <PixelRect x={11} y={7} w={1} h={1} fill={earInner} />
      {/* Legs */}
      <PixelRect x={frame === 0 ? 4 : 5} y={13} w={2} h={2} fill={bodyDark} />
      <PixelRect x={frame === 0 ? 9 : 8} y={13} w={2} h={2} fill={bodyDark} />
    </>
  );
}

function DogPixels({ frame, sleeping }: { frame: 0 | 1; sleeping: boolean }) {
  const fur = '#f59e0b';
  const furDark = '#d97706';
  const cream = '#fef3c7';
  const nose = '#1e293b';
  return (
    <>
      {/* Tail */}
      <PixelRect x={2} y={frame === 0 ? 7 : 6} w={2} h={2} fill={fur} />
      <PixelRect x={2} y={frame === 0 ? 6 : 5} w={1} h={1} fill={cream} />
      {/* Body */}
      <PixelRect x={4} y={9} w={6} h={4} fill={fur} />
      <PixelRect x={5} y={11} w={5} h={2} fill={cream} />
      {/* Head */}
      <PixelRect x={8} y={4} w={5} h={5} fill={fur} />
      <PixelRect x={9} y={7} w={4} h={2} fill={cream} />
      {/* Ears */}
      <PixelRect x={8} y={2} w={2} h={2} fill={furDark} />
      <PixelRect x={11} y={2} w={2} h={2} fill={furDark} />
      {/* Eyes */}
      {sleeping ? (
        <>
          <PixelRect x={10} y={6} w={1} h={1} fill={nose} />
          <PixelRect x={12} y={6} w={1} h={1} fill={nose} />
        </>
      ) : (
        <>
          <PixelRect x={10} y={5} w={1} h={1} fill={nose} />
          <PixelRect x={12} y={5} w={1} h={1} fill={nose} />
        </>
      )}
      {/* Nose */}
      <PixelRect x={12} y={7} w={1} h={1} fill={nose} />
      {/* Collar */}
      <PixelRect x={8} y={9} w={3} h={1} fill="#ef4444" />
      {/* Legs */}
      <PixelRect x={frame === 0 ? 4 : 5} y={13} w={2} h={2} fill={cream} />
      <PixelRect x={frame === 0 ? 9 : 8} y={13} w={2} h={2} fill={cream} />
    </>
  );
}

function FoxPixels({ frame, sleeping }: { frame: 0 | 1; sleeping: boolean }) {
  const orange = '#ea580c';
  const orangeLight = '#fb923c';
  const white = '#f8fafc';
  const dark = '#1e293b';
  return (
    <>
      {/* Fluffy Tail */}
      <PixelRect x={1} y={frame === 0 ? 8 : 7} w={3} h={3} fill={orange} />
      <PixelRect x={1} y={frame === 0 ? 8 : 7} w={1} h={2} fill={white} />
      {/* Body */}
      <PixelRect x={4} y={9} w={6} h={4} fill={orange} />
      <PixelRect x={6} y={11} w={3} h={2} fill={white} />
      {/* Head */}
      <PixelRect x={8} y={4} w={5} h={5} fill={orangeLight} />
      <PixelRect x={9} y={7} w={4} h={2} fill={white} />
      {/* Ears */}
      <PixelRect x={8} y={2} w={1} h={2} fill={dark} />
      <PixelRect x={9} y={3} w={1} h={1} fill={orange} />
      <PixelRect x={12} y={2} w={1} h={2} fill={dark} />
      <PixelRect x={11} y={3} w={1} h={1} fill={orange} />
      {/* Eyes */}
      {sleeping ? (
        <>
          <PixelRect x={10} y={6} w={1} h={1} fill={dark} />
          <PixelRect x={12} y={6} w={1} h={1} fill={dark} />
        </>
      ) : (
        <>
          <PixelRect x={10} y={5} w={1} h={1} fill={dark} />
          <PixelRect x={12} y={5} w={1} h={1} fill={dark} />
        </>
      )}
      {/* Nose */}
      <PixelRect x={13} y={7} w={1} h={1} fill={dark} />
      {/* Legs */}
      <PixelRect x={frame === 0 ? 4 : 5} y={13} w={2} h={2} fill={dark} />
      <PixelRect x={frame === 0 ? 9 : 8} y={13} w={2} h={2} fill={dark} />
    </>
  );
}

function DuckPixels({ frame, sleeping }: { frame: 0 | 1; sleeping: boolean }) {
  const yellow = '#facc15';
  const yellowDark = '#eab308';
  const orange = '#f97316';
  const dark = '#1e293b';
  return (
    <>
      {/* Tail */}
      <PixelRect x={2} y={9} w={2} h={2} fill={yellowDark} />
      {/* Body */}
      <PixelRect x={4} y={9} w={7} h={4} fill={yellow} />
      <PixelRect x={5} y={10} w={3} h={2} fill={yellowDark} />
      {/* Head */}
      <PixelRect x={8} y={4} w={5} h={5} fill={yellow} />
      <PixelRect x={9} y={3} w={2} h={1} fill={yellow} />
      {/* Beak */}
      <PixelRect x={13} y={6} w={2} h={2} fill={orange} />
      {/* Eye */}
      {sleeping ? (
        <PixelRect x={11} y={5} w={1} h={1} fill={dark} />
      ) : (
        <PixelRect x={11} y={5} w={1} h={1} fill={dark} />
      )}
      {/* Feet */}
      <PixelRect x={frame === 0 ? 5 : 4} y={13} w={2} h={2} fill={orange} />
      <PixelRect x={frame === 0 ? 9 : 10} y={13} w={2} h={2} fill={orange} />
    </>
  );
}
