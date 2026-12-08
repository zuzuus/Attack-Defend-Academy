import { PALETTE, SPRITES, type Grid, type SpriteName } from "@/data/sprites";

/** Turn a sprite grid into SVG <rect>s, optionally offset (for use inside a bigger SVG). */
export function spriteRects(grid: Grid, ox = 0, oy = 0, palette: Record<string, string> = {}) {
  const rects: React.ReactElement[] = [];
  grid.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === ".") return;
      rects.push(
        <rect key={`${ox + x}-${oy + y}`} x={ox + x} y={oy + y} width={1} height={1} fill={palette[ch] ?? PALETTE[ch]} />,
      );
    });
  });
  return rects;
}

interface Props {
  name: SpriteName;
  /** Size of one pixel in CSS px */
  scale?: number;
  className?: string;
  /** Accessible label; omit for decorative sprites */
  label?: string;
  /** Recolour palette keys, e.g. { y: "#B8B5DA" } for an empty star */
  palette?: Record<string, string>;
}

export default function PixelSprite({ name, scale = 4, className, label, palette }: Props) {
  const grid = SPRITES[name];
  const w = Math.max(...grid.map((r) => r.length));
  const h = grid.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w * scale}
      height={h * scale}
      shapeRendering="crispEdges"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {spriteRects(grid, 0, 0, palette)}
    </svg>
  );
}
