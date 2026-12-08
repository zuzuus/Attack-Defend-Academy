/**
 * Pixel-art sprites drawn as character grids.
 * Each character maps to a palette colour; "." is transparent.
 * Rendered by <PixelSprite /> as crisp SVG rectangles.
 */

export const PALETTE: Record<string, string> = {
  k: "#292747", // ink outline
  d: "#25234D", // night purple
  D: "#3A3670", // hoodie purple
  w: "#FFF5DF", // cream
  W: "#FFFFFF",
  s: "#F7C8A0", // skin
  S: "#D9A07C", // skin shade
  H: "#7A4B2A", // brown hair
  h: "#2F2748", // dark hair
  R: "#B8324A", // red hoodie
  Q: "#8A2238", // red hoodie shade
  y: "#FFCB70", // sun yellow
  Y: "#E0A344",
  b: "#647DD9", // pixel blue
  B: "#4357B0",
  c: "#A9B8F0", // light blue
  p: "#F28EAE", // pixel pink
  P: "#D9607F",
  r: "#E0475B",
  g: "#B8B5DA", // light grey-violet
  G: "#615E8F",
  m: "#6CCB8F", // mint
  M: "#3F9E64",
  o: "#8A5A3C", // wood
};

export type Grid = string[];

/** Overlay `top` onto `base` at (x, y). Transparent pixels are skipped. */
function compose(width: number, height: number, layers: { grid: Grid; x: number; y: number }[]): Grid {
  const canvas = Array.from({ length: height }, () => Array.from({ length: width }, () => "."));
  for (const { grid, x, y } of layers) {
    grid.forEach((row, ry) => {
      [...row].forEach((ch, rx) => {
        const cy = y + ry;
        const cx = x + rx;
        if (ch !== "." && cy >= 0 && cy < height && cx >= 0 && cx < width) canvas[cy][cx] = ch;
      });
    });
  }
  return canvas.map((r) => r.join(""));
}

const student: Grid = [
  ".....kkkkkk.....",
  "....kHHHHHHk....",
  "...kHHHHHHHHk...",
  "...kHHssssHHk...",
  "...kHsssssssk...",
  "...kssksskssk...",
  "...kpsssssspk...",
  "....kssPPssk....",
  ".....kkkkkk.....",
  "....kbbwwbbk....",
  "...kbbbwwbbbk...",
  "..kbbbbyybbbbk..",
  "..kbkbbbbbbkbk..",
  "..kskBBBBBBksk..",
  "...kkBBBBBBkk...",
  "....kBBkkBBk....",
  "....kBBkkBBk....",
  "...kkkk..kkkk...",
];

const guide: Grid = [
  "....kkkkkkkk....",
  "...khhPPPPhhk...",
  "..khhhhhhhhhhk..",
  "..khhsssssshhk..",
  ".kPPhssssssshPPk",
  ".kPPhskssskshPPk",
  ".kPPhpssssspPPk.",
  "..khhsssPsshhk..",
  "..khhhssssshPk..",
  "..khhhkkkkkPPk..",
  "...kkbbccbbkk...",
  "..kbbbbccbbbbk..",
  ".kbbbbbbbbbbbbk.",
  ".kbbbbyybbbbbbk.",
];

const studentBack: Grid = [
  ".....kkkkkk.....",
  "....khhhhhhk....",
  "...khhhhhhhhk...",
  "...khhhhhhhhk...",
  "...khhhhhhhhk...",
  "...khhhhhhhhkk..",
  "....khhhhhhkhhk.",
  ".....kkhhkk.khk.",
  "....kwwwwwwk.k..",
  "...kwwwwwwwwk...",
  "..kwwwwwwwwwwk..",
  "..kGGGGGGGGGGk..",
  "..kGggggggggGk..",
  "..kGggggggggGk..",
  "..kGggggggggGk..",
  "..kGGGGGGGGGGk..",
  "......kGGk......",
  "......kGGk......",
  "...kkkkkkkkkk...",
];

const plant: Grid = [
  "..m....m..",
  ".mMm..mMm.",
  ".mMmmmmMm.",
  "mMmMmmMmMm",
  ".mmMmmMmm.",
  "...mMMm...",
  "..kkkkkk..",
  "..kooook..",
  "..kooook..",
  "...kook...",
  "...kkkk...",
];

const laptopSmall: Grid = [
  "kkkkkkkkk",
  "kgggggggk",
  "kgwkgkwgk",
  "kggwwwggk",
  "kkkkkkkkk",
  "kGGGGGGGk",
];

const hacker: Grid = [
  ".....kkkkkk.....",
  "....kRRRRRRk....",
  "...kRRRRRRRRk...",
  "..kRRRkkkkRRRk..",
  "..kRRkSSSSkRRk..",
  "..kRRkpSSpkRRk..",
  "..kRRkSSSSkRRk..",
  "..kRRRkkkkRRRk..",
  "...kRRRRRRRRk...",
  "..kRRRRwwRRRRk..",
  ".kRQRRRwRwRRRQk.",
  ".kRRkRRRRRRkRRk.",
  ".kSSkRRRRRRkSSk.",
  "..kkkddddddkkk..",
  "....kddkkddk....",
  "....kddkkddk....",
  "...kkkk..kkkk...",
];

const defender: Grid = [
  "........kkkkkk....",
  ".......kbbbbbbk...",
  "......kbbccbbbbk..",
  "......kbbbbbbbbk..",
  "......kBssssssBk..",
  "......kBskssksBk..",
  "......kBssssssBk..",
  "......kBssPPssBk..",
  "kkkkkk.kkkkkkkk...",
  "kyyyykkbbbyybbbk..",
  "kyBBykkbbbbbbbbk..",
  "kBBBBkkbbbbbbbsk..",
  "kyBBykkkBBBBBBkk..",
  ".kyyk..kBBkkBBk...",
  "..kk...kBBkkBBk...",
  "......kkkk..kkkk..",
];

const tree: Grid = [
  "...kkkk...",
  "..kmmmmk..",
  ".kmmMmmmk.",
  "kmmmmmmMmk",
  "kmMmmmmmmk",
  "kmmmmmMmmk",
  ".kmmmmmmk.",
  "..kkookk..",
  "...kook...",
  "...kook...",
  "..kkkkkk..",
];

const cloud: Grid = [
  "......wwww......",
  "..wwwwwwwwww....",
  ".wwwwwwwwwwwwww.",
  "wwwwwwwwwwwwwwww",
];

const star: Grid = [
  "...kk...",
  "..kyyk..",
  "kkkyykkk",
  "kyyyyyyk",
  ".kyyyyk.",
  ".kyyyyk.",
  "kyykkyyk",
  "kkk..kkk",
];



const shieldLogo: Grid = [
  "kkkkkkkkkkkkkkkkkk",
  "kyyyyyyyyyyyyyyyyk",
  "kypppppppbbbbbbbyk",
  "kyppppkkkkkkbbbbyk",
  "kypppkwwwwwwkbbbyk",
  "kypppkwkpbkwkbbbyk",
  "kypppkwkpbkwkbbbyk",
  "kypkkkkkkkkkkkkbyk",
  "kypkyyyyyyyyyykbyk",
  "kypkyyyykkyyyykbyk",
  "kypkyyyykkyyyykbyk",
  "kypkyyyyyyyyyykbyk",
  "kypkkkkkkkkkkkkbyk",
  "kypppppppbbbbbbbyk",
  ".kyppppppbbbbbbyk.",
  "..kypppppbbbbbyk..",
  "...kyppppbbbbyk...",
  "....kypppbbbyk....",
  ".....kyppbbyk.....",
  "......kypbyk......",
  ".......kyyk.......",
  "........kk........",
];

const laptopBase: Grid = [
  "................",
  "..kkkkkkkkkkkk..",
  "..kggggggggggk..",
  "..kgwwwwwwwwgk..",
  "..kgwPwwwwPwgk..",
  "..kgwwPwwPwwgk..",
  "..kgwwwPPwwwgk..",
  "..kgwwwwwwwwgk..",
  "..kggggggggggk..",
  "..kkkkkkkkkkkk..",
  ".kggggggggggggk.",
  "kkkkkkkkkkkkkkkk",
];

const alertBubble: Grid = [
  ".kkkk.",
  "krrrrk",
  "krWWrk",
  "krWWrk",
  "krrrrk",
  "krWWrk",
  ".kkkk.",
];

const padlock: Grid = [
  "..kkkk..",
  ".kgkkgk.",
  ".kk..kk.",
  "kkkkkkkk",
  "kyyyyyyk",
  "kyykkyyk",
  "kyykkyyk",
  "kyyyyyyk",
  "kkkkkkkk",
];

const server: Grid = [
  "kkkkkkkkkk",
  "kGmGggggGk",
  "kkkkkkkkkk",
  "kGmGggggGk",
  "kkkkkkkkkk",
  "kGmGggggGk",
  "kkkkkkkkkk",
  "kGmGggggGk",
  "kkkkkkkkkk",
];

const networkShield: Grid = [
  "................",
  "..kkkkkkkkkkkk..",
  "..kcbbbbbbbbbk..",
  "..kcbwwbbwwbbk..",
  "..kbbwwwwwwbbk..",
  "..kbbbbwwbbbbk..",
  "..kbbbbwwbbbbk..",
  "..kbbbwwwwbbbk..",
  "..kbbbwwwwbbbk..",
  "...kbbbbbbbbk...",
  "....kbbbbbbk....",
  ".....kbbbbk.....",
  "......kbbk......",
  ".......kk.......",
];




export const SPRITES = {
  student,
  studentBack,
  guide,
  plant,
  hacker,
  defender,
  tree,
  cloud,
  star,
  shieldLogo,
  networkShield,
  padlock,
  laptopMail: compose(16, 12, [
    { grid: laptopBase, x: 0, y: 0 },
    { grid: alertBubble, x: 10, y: 0 },
  ]),
  serverLock: compose(16, 16, [
    { grid: server, x: 1, y: 1 },
    { grid: padlock, x: 8, y: 7 },
  ]),
  hackerLaptop: compose(16, 17, [
    { grid: hacker, x: 0, y: 0 },
    { grid: laptopSmall, x: 4, y: 10 },
  ]),
  hackerLock: compose(18, 18, [
    { grid: hacker, x: 0, y: 0 },
    { grid: padlock, x: 10, y: 9 },
  ]),
} satisfies Record<string, Grid>;

export type SpriteName = keyof typeof SPRITES;
