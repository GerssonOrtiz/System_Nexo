'use client';

import { useMemo } from 'react';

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

type Palette = Record<string, string>;

interface SpriteDef {
  palette: Palette;
  frame0: string[];
  frame1: string[];
  sleep: string[];
}

// Strict 24×20 pixel-art grids facing RIGHT.
// Bottom-most row (index 19) is ALWAYS the ground baseline (paws/feet/belly flush).
const SPRITES: Record<PetId, SpriteDef> = {
  cat: {
    palette: {
      '.': '',
      O: '#020617', // outline
      B: '#1e293b', // dark slate coat
      H: '#334155', // top highlight
      D: '#0f172a', // belly / back leg shade
      P: '#f472b6', // inner ear & nose
      E: '#34d399', // emerald eye
      W: '#ecfdf5', // eye glint
      S: '#64748b', // closed eye
    },
    frame0: [
      '........................',
      '........................',
      '........................',
      '..............O....O....',
      '.............OBO..OBO...',
      '............OBPO..OPBO..',
      '.OO.........OBBBBBBBBO..',
      'OBBO........OBHBBBBHBO..',
      'OBBO........OBBEOOBBEO..',
      '.OBO........OBBWBBBWBO..',
      '.OBO........OBBBBBPBB...',
      '.OBO.OOOOOOOBBBBBBBBO...',
      '..OBOBBBHBBBBBBBBBBBO...',
      '..OBBHHBBBBBBBBBBBBO....',
      '...OBBBBBBBBBBBBBBBBO...',
      '...OBBBBBDDDDDBBBBBO....',
      '...ODBBDO....OOBBBDO....',
      '...OBBO.O....O.OBBO.....',
      '...OBBO........OBBO.....',
      '...OOO..........OOO.....',
    ],
    frame1: [
      '........................',
      '........................',
      '........................',
      '..............O....O....',
      '.............OBO..OBO...',
      '............OBPO..OPBO..',
      '..OO........OBBBBBBBBO..',
      '.OBO........OBHBBBBHBO..',
      '.OBO........OBBEOOBBEO..',
      '.OBO........OBBWBBBWBO..',
      '.OBO........OBBBBBPBB...',
      '.OBO.OOOOOOOBBBBBBBBO...',
      '..OBOBBBHBBBBBBBBBBBO...',
      '..OBBHHBBBBBBBBBBBBO....',
      '...OBBBBBBBBBBBBBBBBO...',
      '...OBBBBBDDDDDBBBBBO....',
      '....OBBDO...OOBBBDO.....',
      '.....OBBO...OBBO.O......',
      '.....OBBO...OBBO........',
      '.....OOO....OOO.........',
    ],
    sleep: [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '..............O....O....',
      '.............OBO..OBO...',
      '............OBPO..OPBO..',
      '......OOOOOOBBBBBBBBBO..',
      '....OOBBBHBBBBBBBBBBBO..',
      '...OBBHHBBBBBSBBBBSBBO..',
      '..OBBBBBBBBBBBBBBPBBBO..',
      '..OBBBBBBDDDDBBBBBBBBO..',
      '..OOBBBBDDDDDDBBBBBBO...',
      '...OOOOOOOOOOOOOOOOO....',
    ],
  },

  dog: {
    palette: {
      '.': '',
      O: '#451a03', // warm dark outline
      F: '#f59e0b', // golden fur
      L: '#fbbf24', // highlight
      D: '#d97706', // shade
      C: '#fef3c7', // cream cheeks/belly/tail
      N: '#1e293b', // eyes & nose
      W: '#ffffff', // eye glint
      R: '#ef4444', // collar
      G: '#fde047', // bell
      S: '#78350f', // closed eye
    },
    frame0: [
      '........................',
      '........................',
      '........................',
      '.............OO...OO....',
      '............OFOO.OFFO...',
      '............OFCO.OCFO...',
      '..OOO.......OFLFFFFFO...',
      '.OCFFO......OFFFFFFFO...',
      '.OFFFO......OFFNOOFNO...',
      '.OFOFO......OFFWOFFWO...',
      '..OFO......OCFFFFCCCFO..',
      '..OFOOOOOOOCCFFFFCNCCO..',
      '..OFFFFFFLCCRRRRRRCCO...',
      '...OFFFFLFCGRRCCCCCOO...',
      '...OFFFFFCCCCCCCCCCO....',
      '...ODFFFDCCCCCDCCCCO....',
      '...OCFDO......OOCFDO....',
      '...OCCO........OCCO.....',
      '...OCCO........OCCO.....',
      '...OOO..........OOO.....',
    ],
    frame1: [
      '........................',
      '........................',
      '........................',
      '.............OO...OO....',
      '............OFOO.OFFO...',
      '............OFCO.OCFO...',
      '.OOO........OFLFFFFFO...',
      'OCFFO.......OFFFFFFFO...',
      '.OFFO.......OFFNOOFNO...',
      '.OFOFO......OFFWOFFWO...',
      '..OFO......OCFFFFCCCFO..',
      '..OFOOOOOOOCCFFFFCNCCO..',
      '..OFFFFFFLCCRRRRRRCCO...',
      '...OFFFFLFCGRRCCCCCOO...',
      '...OFFFFFCCCCCCCCCCO....',
      '...ODFFFDCCCCCDCCCCO....',
      '....OCFDO....OCFDO......',
      '.....OCCO....OCCO.......',
      '.....OCCO....OCCO.......',
      '.....OOO.....OOO........',
    ],
    sleep: [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '.............OO...OO....',
      '............OFOO.OFFO...',
      '............OFCO.OCFO...',
      '......OOOOOOOFLFFFFFO...',
      '....OOFFFFFFFCSFFCSFO...',
      '...OCFFFFFFFCCCCCNCCO...',
      '..OFFFFFFLCCCRRRRRCCO...',
      '..OFFFFFFFCCCCCCCCCO....',
      '...OODDFFFFFFFFFFOO.....',
      '....OOOOOOOOOOOOOO......',
    ],
  },

  fox: {
    palette: {
      '.': '',
      O: '#27120a', // espresso outline
      R: '#ea580c', // fox orange
      L: '#fb923c', // warm highlight
      D: '#9a3412', // rust shade
      W: '#f8fafc', // white tip/cheeks/chest
      C: '#e2e8f0', // soft white shade
      K: '#1e293b', // dark ears, nose & socks
    },
    frame0: [
      '........................',
      '........................',
      '........................',
      '.............OK...OK....',
      '............OKKO.OKKO...',
      '............OKRO.ORKO...',
      '.OO.........ORLLRRRRO...',
      'OWWRO.......ORRRRRRRO...',
      'OWWRRO......ORRKORRKOO..',
      'OWWRRRO.....ORRWORRWOO..',
      '.OWRRRRO...OWRRRWWWWWO..',
      '.OWRRRROOOOWWWWWWKKWOO..',
      '..ORRRRLRRWWWWWWWWOO....',
      '...ORRRRRRWWWWWWCWO.....',
      '...ORRRRRRWWWWWWWOO.....',
      '...ODRRRRDDDWWWWOO......',
      '...ODKKO.....OKKDO......',
      '...OKKO.......OKKO......',
      '...OKKO.......OKKO......',
      '...OOO........OOO.......',
    ],
    frame1: [
      '........................',
      '........................',
      '........................',
      '.............OK...OK....',
      '............OKKO.OKKO...',
      '............OKRO.ORKO...',
      '..OO........ORLLRRRRO...',
      '.OWWRO......ORRRRRRRO...',
      '.OWWRRO.....ORRKORRKOO..',
      '.OWWRRRO....ORRWORRWOO..',
      '..OWRRRO...OWRRRWWWWWO..',
      '..OWRRROOOOWWWWWWKKWOO..',
      '..ORRRRLRRWWWWWWWWOO....',
      '...ORRRRRRWWWWWWCWO.....',
      '...ORRRRRRWWWWWWWOO.....',
      '...ODRRRRDDDWWWWOO......',
      '....OKKO....OKKDO.......',
      '.....OKKO...OKKO........',
      '.....OKKO...OKKO........',
      '.....OOO....OOO.........',
    ],
    sleep: [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '.............OK...OK....',
      '............OKKO.OKKO...',
      '............OKRO.ORKO...',
      '......OOOOOOORLLRRRRO...',
      '....OORRRRRRRCKCCKCCO...',
      '...OWWRRRRRRWWWWWWKKO...',
      '..OWWRRRRRRWWWWWWWWOO...',
      '..OOWRRRRRWWWWWWWCCO....',
      '...OODDRRRWWWWWWOO......',
      '....OOOOOOOOOOOOO.......',
    ],
  },

  duck: {
    palette: {
      '.': '',
      O: '#422006', // soft brown outline
      Y: '#facc15', // sunny yellow
      L: '#fef08a', // crown highlight
      D: '#eab308', // body shade
      A: '#f59e0b', // wing amber
      B: '#f97316', // orange beak & webbed feet
      K: '#1e293b', // eye
      W: '#ffffff', // glint
      S: '#78350f', // closed eye
    },
    frame0: [
      '........................',
      '........................',
      '.............OO.........',
      '............OYYO........',
      '...........OOLLOO.......',
      '..........OYYLLYYO......',
      '.........OYYYYYYYYO.....',
      '.........OYYYYYKKYO.....',
      '.........OYYYYYKWYOOO...',
      '.........OYYYYYYBBBBBO..',
      '..OO.....OYYYYYYBBBBBO..',
      '.OYYO...OYYYYYYYYOOO....',
      '.OYYYOOOYYYYYYYDYO......',
      '.OYYYYYYYYYAAYYDYO......',
      '..OYYYYYYYDAAYDDYO......',
      '...OYYYYYYDDYYDDYO......',
      '....OODDDDDDDDDOO.......',
      '.....OBBO...OBBO........',
      '....OBBBO..OBBBO........',
      '....OOOO...OOOO.........',
    ],
    frame1: [
      '........................',
      '........................',
      '.............OO.........',
      '............OYYO........',
      '...........OOLLOO.......',
      '..........OYYLLYYO......',
      '.........OYYYYYYYYO.....',
      '.........OYYYYYKKYO.....',
      '.........OYYYYYKWYOOO...',
      '.........OYYYYYYBBBBBO..',
      '.OO......OYYYYYYBBBBBO..',
      'OYYO....OYYYYYYYYOOO....',
      '.OYYYOOOYYYYYYYDYO......',
      '.OYYYYYYYYDAAYYDYO......',
      '..OYYYYYYDDAAYDDYO......',
      '...OYYYYYYDDYYDDYO......',
      '....OODDDDDDDDDOO.......',
      '......OBBO.OBBO.........',
      '......OBBO.OBBBO........',
      '......OOO...OOOO........',
    ],
    sleep: [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '.............OO.........',
      '............OYYO........',
      '...........OOLLOO.......',
      '..........OYYLLYYO......',
      '..OO.....OYYYYYYYYO.....',
      '.OYYO...OYYYYYSSYYO.....',
      '.OYYYOOOYYYYYYYBBBBBO...',
      '.OYYYYYYYYAAYYBBBBBO....',
      '..OYYYYYYDAAYYDDOOO.....',
      '...OODDDDDDDDDDOO.......',
      '....OOOOOOOOOOOO........',
      '....OBBBO..OBBBO........',
    ],
  },
};

interface RunRect {
  x: number;
  y: number;
  w: number;
  fill: string;
}

function compileRows(rows: string[], palette: Palette): RunRect[] {
  const rects: RunRect[] = [];
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y]!;
    let x = 0;
    while (x < row.length) {
      const ch = row[x]!;
      const fill = palette[ch] ?? '';
      if (!fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end++;
      }
      rects.push({ x, y, w: end - x, fill });
      x = end;
    }
  }
  return rects;
}

export function PetSprite({ id, frame, facingLeft, isSleeping = false, size = 60 }: PetSpriteProps) {
  const def = SPRITES[id];
  const rows = isSleeping ? def.sleep : frame === 0 ? def.frame0 : def.frame1;

  const rects = useMemo(() => compileRows(rows, def.palette), [rows, def.palette]);
  const height = Math.round((size * 20) / 24);

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 24 20"
      shapeRendering="crispEdges"
      className="block select-none"
      style={{
        transform: facingLeft ? 'scaleX(-1)' : undefined,
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  );
}
