"use client";

export interface SpinWheelSegment {
  id: number;
  label: string;
}

interface SpinWheelProps {
  segments: SpinWheelSegment[];
  rotation: number;
  isSpinning: boolean;
  spinDurationMs?: number;
  centerLabel?: string;
  onCenterClick?: () => void;
  disabled?: boolean;
}

const SLICE_PALETTE = [
  { bg: "#18181b", text: "#fafafa" }, // zinc-900
  { bg: "#3b82f6", text: "#ffffff" }, // blue-500
  { bg: "#10b981", text: "#ffffff" }, // emerald-500
  { bg: "#f59e0b", text: "#18181b" }, // amber-500
  { bg: "#8b5cf6", text: "#ffffff" }, // violet-500
  { bg: "#ec4899", text: "#ffffff" }, // pink-500
  { bg: "#06b6d4", text: "#18181b" }, // cyan-500
  { bg: "#f97316", text: "#ffffff" }, // orange-500
] as const;

const CENTER = 180;
const RADIUS = 164;

function getSliceColors(index: number, total: number) {
  let paletteIdx = index % SLICE_PALETTE.length;
  // Hindari warna yang sama antara irisan pertama dan terakhir
  if (total > 1 && index === total - 1 && paletteIdx === 0) {
    paletteIdx = 2;
  }
  return SLICE_PALETTE[paletteIdx];
}

function getLabelStyle(total: number): { fontSize: number; maxLen: number } {
  if (total <= 8) return { fontSize: 12, maxLen: 14 };
  if (total <= 16) return { fontSize: 10.5, maxLen: 12 };
  if (total <= 24) return { fontSize: 9, maxLen: 11 };
  return { fontSize: 8, maxLen: 10 };
}

function truncateLabel(label: string, maxLen: number): string {
  const clean = label.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1))}…`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startAngleDeg);
  const end = polarToCartesian(cx, cy, r, endAngleDeg);
  const largeArcFlag = endAngleDeg - startAngleDeg > 180 ? 1 : 0;

  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    `A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    "Z",
  ].join(" ");
}

export function SpinWheel({
  segments,
  rotation,
  isSpinning,
  spinDurationMs = 3200,
  centerLabel = "SPIN",
  onCenterClick,
  disabled = false,
}: SpinWheelProps) {
  const count = segments.length;
  const sliceAngle = count > 0 ? 360 / count : 360;
  const labelStyle = getLabelStyle(count);
  const isButtonDisabled = disabled || isSpinning || count === 0 || !onCenterClick;

  return (
    <div className="relative w-full max-w-[320px] sm:max-w-[356px] aspect-square mx-auto select-none">
      {/* Penunjuk arah jam 12 (statis) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 -translate-y-0.5 z-20 drop-shadow-sm"
      >
        <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[20px] border-l-transparent border-r-transparent border-t-zinc-950 dark:border-t-white" />
      </div>

      {/* Ring luar halus */}
      <div className="absolute inset-2 rounded-full border-4 border-zinc-200 dark:border-zinc-700 shadow-inner pointer-events-none z-10" />

      {/* Roda SVG berputar */}
      <div
        className="w-full h-full will-change-transform"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning
            ? `transform ${spinDurationMs}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)`
            : "none",
        }}
      >
        <svg
          viewBox="0 0 360 360"
          className="w-full h-full"
          role="img"
          aria-label={
            count > 0
              ? `Roda spinner berisi ${count} anggota`
              : "Roda spinner kosong"
          }
        >
          {count === 0 ? (
            <g>
              <circle
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                className="fill-zinc-100 dark:fill-zinc-800 stroke-zinc-200 dark:stroke-zinc-700"
                strokeWidth={2}
              />
              <text
                x={CENTER}
                y={CENTER + 58}
                textAnchor="middle"
                className="fill-zinc-400 dark:fill-zinc-500 text-xs font-medium"
              >
                Belum ada anggota
              </text>
            </g>
          ) : count === 1 ? (
            <g>
              <circle
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill={SLICE_PALETTE[0].bg}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <text
                x={CENTER}
                y={CENTER - 84}
                textAnchor="middle"
                dominantBaseline="central"
                fill={SLICE_PALETTE[0].text}
                fontSize={14}
                fontWeight={600}
              >
                {truncateLabel(segments[0].label, 18)}
              </text>
            </g>
          ) : (
            segments.map((seg, idx) => {
              const startAngle = idx * sliceAngle - 90;
              const endAngle = (idx + 1) * sliceAngle - 90;
              const midAngle = (idx + 0.5) * sliceAngle - 90;
              const colors = getSliceColors(idx, count);
              const d = describeSlicePath(
                CENTER,
                CENTER,
                RADIUS,
                startAngle,
                endAngle
              );

              return (
                <g key={seg.id}>
                  <path
                    d={d}
                    fill={colors.bg}
                    stroke="#ffffff"
                    strokeWidth={count > 20 ? 1.2 : 1.8}
                  />
                  <text
                    x={CENTER + RADIUS - 12}
                    y={CENTER}
                    textAnchor="end"
                    dominantBaseline="central"
                    fill={colors.text}
                    fontSize={labelStyle.fontSize}
                    fontWeight={600}
                    transform={`rotate(${midAngle} ${CENTER} ${CENTER})`}
                    style={{ letterSpacing: "0.01em" }}
                  >
                    {truncateLabel(seg.label, labelStyle.maxLen)}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      </div>

      {/* Tombol tengah (SPIN) */}
      <button
        type="button"
        onClick={onCenterClick}
        disabled={isButtonDisabled}
        aria-label={isSpinning ? "Sedang memutar roda" : "Putar roda spinner"}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 border-4 border-zinc-200 dark:border-zinc-700 shadow-lg text-xs font-bold tracking-wider hover:scale-105 active:scale-95 disabled:opacity-75 disabled:hover:scale-100 transition-transform cursor-pointer disabled:cursor-not-allowed"
      >
        {isSpinning ? "..." : centerLabel}
      </button>
    </div>
  );
}
