import { SPRITES } from "@/data/sprites";
import { spriteRects } from "./PixelSprite";

/** Small seeded random generator so the city looks the same on every render. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

type Building = { x: number; w: number; h: number; windows: { x: number; y: number; blue: boolean }[] };

function makeSkyline(seed: number, minH: number, maxH: number, withWindows: boolean): Building[] {
  const rand = seeded(seed);
  const out: Building[] = [];
  let x = -4;
  while (x < 320) {
    const w = 14 + Math.floor(rand() * 18);
    const h = minH + Math.floor(rand() * (maxH - minH));
    const windows: Building["windows"] = [];
    if (withWindows) {
      for (let wy = 160 - h + 5; wy < 154; wy += 6) {
        for (let wx = x + 3; wx < x + w - 3; wx += 5) {
          if (rand() > 0.45) windows.push({ x: wx, y: wy, blue: rand() > 0.7 });
        }
      }
    }
    out.push({ x, w, h, windows });
    x += w + Math.floor(rand() * 3);
  }
  return out;
}

const FAR = makeSkyline(7, 34, 70, false);
const NEAR = makeSkyline(42, 18, 48, true);
const STARS = Array.from({ length: 45 }, (_, i) => {
  const r = seeded(i * 97 + 13);
  return { x: Math.floor(r() * 320), y: Math.floor(r() * 90), big: r() > 0.8 };
});

// Night sky bands, darkest at the top, glowing lavender near the horizon
const SKY = [
  ["#1F2052", 0, 40],
  ["#272A63", 40, 22],
  ["#2F3274", 62, 18],
  ["#383D88", 80, 16],
  ["#454C9E", 96, 14],
  ["#5660B5", 110, 12],
  ["#6B76CC", 122, 38],
] as const;

const CLOUDS = [
  { x: 24, y: 34, c: "#4A4F9F" },
  { x: 120, y: 20, c: "#3E428D" },
  { x: 200, y: 56, c: "#5961B4" },
  { x: 282, y: 40, c: "#4A4F9F" },
];

/** Full-screen pixel-art city at night with grass and a stone path. */
export default function CityBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-night">
      <svg
        className="absolute inset-x-0 top-0 h-[calc(100%-4.5rem)] w-full"
        viewBox="0 0 320 160"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
      >
        {SKY.map(([fill, y, h]) => (
          <rect key={y} x={0} y={y} width={320} height={h} fill={fill} />
        ))}

        {STARS.map((s, i) => (
          <rect
            key={i}
            x={s.x}
            y={s.y}
            width={s.big ? 2 : 1}
            height={s.big ? 2 : 1}
            fill="#FFF5DF"
            className={i % 3 === 0 ? "animate-twinkle" : undefined}
            style={{ animationDelay: `${(i % 5) * 0.4}s` }}
          />
        ))}

        {/* Moon */}
        <g fill="#FFF5DF">
          <rect x={262} y={14} width={12} height={16} />
          <rect x={260} y={16} width={16} height={12} />
          <rect x={258} y={18} width={20} height={8} />
        </g>
        <rect x={266} y={18} width={3} height={3} fill="#E9DDF5" />
        <rect x={270} y={24} width={2} height={2} fill="#E9DDF5" />

        {CLOUDS.map((c) => (
          <g key={c.x}>{spriteRects(SPRITES.cloud, c.x, c.y, { w: c.c })}</g>
        ))}

        {FAR.map((b) => (
          <rect key={`f${b.x}`} x={b.x} y={160 - b.h} width={b.w} height={b.h} fill="#353886" />
        ))}

        {NEAR.map((b) => (
          <g key={`n${b.x}`}>
            <rect x={b.x} y={160 - b.h} width={b.w} height={b.h} fill="#25275F" />
            <rect x={b.x} y={160 - b.h} width={b.w} height={2} fill="#4A52A8" />
            {b.windows.map((w) => (
              <rect key={`${w.x}-${w.y}`} x={w.x} y={w.y} width={2} height={3} fill={w.blue ? "#9FD3FF" : "#FFCB70"} />
            ))}
          </g>
        ))}

        {[6, 44, 92, 214, 262, 300].map((x) => (
          <g key={x}>{spriteRects(SPRITES.tree, x, 149)}</g>
        ))}
      </svg>

      {/* Grass with a stone path leading into the scene */}
      <div className="absolute inset-x-0 bottom-0 h-[4.5rem] border-t-[6px] border-[#58b86a] bg-[#3f9450] bg-[radial-gradient(#4fa85f_2px,transparent_2px)] bg-[length:14px_14px]">
        <div
          className="absolute bottom-0 left-1/2 h-full w-72 -translate-x-1/2 bg-[#a9a6cf] bg-[linear-gradient(#8f8bbd_3px,transparent_3px),linear-gradient(90deg,#8f8bbd_3px,transparent_3px)] bg-[length:36px_18px]"
          style={{ clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }}
        />
      </div>
    </div>
  );
}
