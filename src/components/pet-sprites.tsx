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

// 24x20 pixel-art grids facing RIGHT
const SPRITES: Record<PetId, SpriteDef> = {
  cat: {
    palette: {
      '.': '',
      O: '#020617', // outline / deep shadow
      B: '#1e293b', // main dark coat
      H: '#334155', // subtle slate highlight
      D: '#0f172a', // darker coat / belly shade
      P: '#f472b6', // pink inner ear & nose
      E: '#34d399', // emerald glowing eye
      W: '#ecfdf5', // eye glint
      S: '#64748b', // closed eye
    },
    frame0: [
      '........................',
      '............O..O...O....',
      '...........OBO.O..OBO...',
      '..........OBPO.OOOBPO...',
      '..........OBBBBBBBBBO...',
      '..OO......OBHBBBBBBBO...',
      '.OBO......OBBEOOBBEOO...',
      '.OBO......OBBWBBOBWBO...',
      '.OBO......OBBBBBPBBBO...',
      '.OBO..OOOOOBBBBBBBBBO...',
      '..OBOOBBBHBBBBBBDDDO....',
      '..OBBBHBBBBBBBBBBBBO....',
      '...OOBBBBBBBBBBBBBBO....',
      '....OBBBBBBBBBBBBBBO....',
      '....ODBBDDDBBBDBBDDO....',
      '....OBBBO.OBBO.OBBBO....',
      '....OBBO...OO...OBBO....',
      '....OOO..........OOO....',
      '........................',
      '........................',
    ],
    frame1: [
      '........................',
      '............O..O...O....',
      '...........OBO.O..OBO...',
      '..........OBPO.OOOBPO...',
      '..........OBBBBBBBBBO...',
      '...OO.....OBHBBBBBBBO...',
      '..OBO.....OBBEOOBBEOO...',
      '..OBO.....OBBWBBOBWBO...',
      '..OBO.....OBBBBBPBBBO...',
      '..OBO.OOOOOBBBBBBBBBO...',
      '..OBOOBBBHBBBBBBDDDO....',
      '..OBBBHBBBBBBBBBBBBO....',
      '...OOBBBBBBBBBBBBBBO....',
      '....OBBBBBBBBBBBBBBO....',
      '....ODBBDDDBBBDBBDDO....',
      '.....OBBO.OBBBO.OBBO....',
      '.....OOO...OOO...OO.....',
      '........................',
      '........................',
      '........................',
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
      '............O..O...O....',
      '...........OBO.O..OBO...',
      '..........OBPO.OOOBPO...',
      '.....OOOOOOBBBBBBBBBO...',
      '...OOBBBHBBBBHBBBBBBO...',
      '..OBBBBBBBBBBSBBBSBBO...',
      '.OBBBBBBBBBBBBBBPBBBO...',
      '.OBBBBBBDDDBBBBBBBBO....',
      '..OOBBBBDDDDDDBBBBO.....',
      '...OOOOOOOOOOOOOOO......',
      '........................',
      '........................',
    ],
  },

  dog: {
    palette: {
      '.': '',
      O: '#451a03', // warm dark outline
      F: '#f59e0b', // shiba golden fur
      L: '#fbbf24', // lighter golden highlight
      D: '#d97706', // deeper amber shade
      C: '#fef3c7', // cream belly/cheeks/tail tip
      W: '#ffffff', // eye glint
      N: '#1e293b', // nose & eyes
      R: '#ef4444', // red collar
      G: '#fde047', // collar bell
    },
    frame0: [
      '........................',
      '...........OO....OO.....',
      '..........OFOO..OFFO....',
      '..........OFCOOOOFCO....',
      '..........OFLFFFFFFO....',
      '..OOO.....OFFFFFFFFO....',
      '.OCFFO....OFFNOOFFNO....',
      '.OFFFO....OFFWOOFFWO....',
      '.OFOFO...OCFFFFCCCFO....',
      '..OFOOOOOCCFFFFCNCCO....',
      '..OFFFFFFCCRRRRRCCCO....',
      '...OFFFFLFCGRRCCCCCCOO..',
      '...OFFFFFCCCCCCCCCCCO...',
      '....OFFFFCCCCCCCCCCO....',
      '....ODFFFDCCCCDCCCCO....',
      '....OCFO..OCFO..OCFO....',
      '....OCCO..OCCO..OCCO....',
      '....OOO...OOO...OOO.....',
      '........................',
      '........................',
    ],
    frame1: [
      '........................',
      '...........OO....OO.....',
      '..........OFOO..OFFO....',
      '..........OFCOOOOFCO....',
      '..........OFLFFFFFFO....',
      '.OOO......OFFFFFFFFO....',
      'OCFFO.....OFFNOOFFNO....',
      '.OFFFO....OFFWOOFFWO....',
      '.OFOFO...OCFFFFCCCFO....',
      '..OFOOOOOCCFFFFCNCCO....',
      '..OFFFFFFCCRRRRRCCCO....',
      '...OFFFFLFCGRRCCCCCCOO..',
      '...OFFFFFCCCCCCCCCCCO...',
      '....OFFFFCCCCCCCCCCO....',
      '....ODFFFDCCCCDCCCCO....',
      '.....OCFO..OCFO.OCFO....',
      '.....OCCO...OO..OCCO....',
      '.....OOO........OOO.....',
      '........................',
      '........................',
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
      '...........OO....OO.....',
      '..........OFOO..OFFO....',
      '..........OFCOOOOFCO....',
      '.....OOOOOOFLFFFFFFO....',
      '...OOFFFFFFFCNOONCCO....',
      '..OCFFFFFFFCCCCCNCCO....',
      '..OFFFFFFLCCCRRRRRCO....',
      '..OFFFFFFFCCCCCCCCO.....',
      '...OODDFFFFFFFFFFO......',
      '....OOOOOOOOOOOOO.......',
      '........................',
      '........................',
    ],
  },

  fox: {
    palette: {
      '.': '',
      O: '#27120a', // dark espresso outline
      R: '#ea580c', // rich fox orange
      L: '#fb923c', // warm highlight
      D: '#9a3412', // deep rust shade
      W: '#f8fafc', // crisp white tip/cheeks/chest
      C: '#e2e8f0', // soft white shade
      K: '#1e293b', // dark ears, nose & socks
    },
    frame0: [
      '........................',
      '...........OK....OK.....',
      '..........OKKO..OKKO....',
      '..........OKROOOKRKO....',
      '..........ORLLRRRRRO....',
      '.OOO......ORRRRRRRRRO...',
      'OWWRO.....ORRKORRKOO....',
      'OWWRRO....ORRWORRWOO....',
      'OWWRRRO..OWRRRWWWWWWO...',
      '.OWRRRROOOWWWWWWWKKWO...',
      '..ORRRRLRRWWWWWWWWOO....',
      '...ORRRRRRWWWWWWCWO.....',
      '...ORRRRRRWWWWWWWO......',
      '....ODRRRRDDWWWWWO......',
      '....ODKRRDDWWDDKDO......',
      '....OKKO..OKKO.OKKO.....',
      '....OKKO..OKKO.OKKO.....',
      '....OOO...OOO..OOO......',
      '........................',
      '........................',
    ],
    frame1: [
      '........................',
      '...........OK....OK.....',
      '..........OKKO..OKKO....',
      '..........OKROOOKRKO....',
      '..........ORLLRRRRRO....',
      '..OOO.....ORRRRRRRRRO...',
      '.OWWRO....ORRKORRKOO....',
      '.OWWRRO...ORRWORRWOO....',
      '.OWWRRRO.OWRRRWWWWWWO...',
      '..OWRRROOOWWWWWWWKKWO...',
      '..ORRRRLRRWWWWWWWWOO....',
      '...ORRRRRRWWWWWWCWO.....',
      '...ORRRRRRWWWWWWWO......',
      '....ODRRRRDDWWWWWO......',
      '....ODKRRDDWWDDKDO......',
      '.....OKKO.OKKO..OKKO....',
      '.....OOO...OO...OKKO....',
      '................OOO.....',
      '........................',
      '........................',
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
      '...........OK....OK.....',
      '..........OKKO..OKKO....',
      '..........OKROOOKRKO....',
      '.....OOOOOORLLRRRRRO....',
      '...OORRRRRRRCKCCKCCO....',
      '..OWWRRRRRRWWWWWWKKO....',
      '..OWWRRRRRRWWWWWWWWOO...',
      '..OOWRRRRRWWWWWWWCCO....',
      '...OODDRRRWWWWWWOO......',
      '....OOOOOOOOOOOOO.......',
      '........................',
      '........................',
    ],
  },

  duck: {
    palette: {
      '.': '',
      O: '#422006', // soft brown outline
      Y: '#facc15', // bright sunny yellow
      L: '#fef08a', // light yellow crown/highlight
      D: '#eab308', // golden shade
      A: '#f59e0b', // warm amber wing shadow
      B: '#f97316', // orange beak & webbed feet
      K: '#1e293b', // eye
      W: '#ffffff', // eye glint
    },
    frame0: [
      '........................',
      '............OO..........',
      '...........OYYO.........',
      '..........OOLLOO........',
      '.........OYYLLYYO.......',
      '........OYYYYYYYYO......',
      '........OYYYYYKKYO......',
      '........OYYYYYKWYOOO....',
      '........OYYYYYYBBBBBO...',
      '........OYYYYYYBBBBBO...',
      '..OO.....OYYYYYYYOOO....',
      '.OYYO...OYYYYYYYO.......',
      '.OYYYOOOYYYYYYDYO.......',
      '.OYYYYYYYYAAYYDYO.......',
      '..OYYYYYYDAAYDDYO.......',
      '...OYYYYYDDYYDDYO.......',
      '....OODDDDDDDDOO........',
      '.....OBBO..OBBO.........',
      '....OBBBO..OBBBO........',
      '....OOOO...OOOO.........',
    ],
    frame1: [
      '........................',
      '............OO..........',
      '...........OYYO.........',
      '..........OOLLOO........',
      '.........OYYLLYYO.......',
      '........OYYYYYYYYO......',
      '........OYYYYYKKYO......',
      '........OYYYYYKWYOOO....',
      '........OYYYYYYBBBBBO...',
      '........OYYYYYYBBBBBO...',
      '..OO.....OYYYYYYYOOO....',
      '.OYYO...OYYYYYYYO.......',
      '.OYYYOOOYYYYYYDYO.......',
      '.OYYYYYYDDAAYYDYO.......',
      '..OYYYYYDDAAYDDYO.......',
      '...OYYYYYDDYYDDYO.......',
      '....OODDDDDDDDOO........',
      '......OBBO.OBBO.........',
      '.....OBBBO..OBBO........',
      '.....OOOO...OOO.........',
    ],
    sleep: [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '............OO..........',
      '...........OYYO.........',
      '..........OOLLOO........',
      '.........OYYLLYYO.......',
      '..OO....OYYYYYYYYO......',
      '.OYYO...OYYYYYKKYO......',
      '.OYYYOOOYYYYYYYBBBBBO...',
      '.OYYYYYYYYAAYYBBBBBO....',
      '..OYYYYYYDAAYYDDOOO.....',
      '...OODDDDDDDDDOO........',
      '....OOOOOOOOOOO.........',
      '........................',
      '........................',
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
