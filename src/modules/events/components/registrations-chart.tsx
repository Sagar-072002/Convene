"use client";

import { useState } from "react";

import { axisTicks, niceAxisMax, type DailyCount } from "@/lib/chart";

interface RegistrationsChartProps {
  /** Up to 30 days of counts, oldest first. */
  data: DailyCount[];
}

const RANGES = [7, 14, 30] as const;
const VIEW = { width: 640, height: 240, left: 36, right: 8, top: 12, bottom: 28 } as const;
const MAX_BAR_WIDTH = 24;
const CORNER_RADIUS = 4;
const BAR_COLOR = "#4f46e5";
const BAR_HOVER_COLOR = "#3730a3";

const labelFormatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const longFormatter = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const formatDay = (date: string, formatter: Intl.DateTimeFormat) => formatter.format(new Date(`${date}T00:00:00Z`));

/** Column with a rounded top and a square base, so it sits on the baseline. */
function columnPath(x: number, baseline: number, width: number, height: number): string {
  const radius = Math.min(CORNER_RADIUS, height, width / 2);
  return `M${x} ${baseline}V${baseline - height + radius}a${radius} ${radius} 0 0 1 ${radius} ${-radius}h${width - 2 * radius}a${radius} ${radius} 0 0 1 ${radius} ${radius}V${baseline}Z`;
}

export function RegistrationsChart({ data }: RegistrationsChartProps) {
  const [range, setRange] = useState<(typeof RANGES)[number]>(14);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  const visible = data.slice(-range);
  const total = visible.reduce((sum, day) => sum + day.count, 0);
  const axisMax = niceAxisMax(Math.max(...visible.map((day) => day.count), 0));
  const ticks = axisTicks(axisMax);

  const plotWidth = VIEW.width - VIEW.left - VIEW.right;
  const plotHeight = VIEW.height - VIEW.top - VIEW.bottom;
  const baseline = VIEW.top + plotHeight;
  const band = plotWidth / visible.length;
  const barWidth = Math.min(MAX_BAR_WIDTH, band * 0.6);
  const labelEvery = Math.ceil(visible.length / 7);
  const yFor = (value: number) => baseline - (value / axisMax) * plotHeight;

  const active = activeIndex === null ? null : visible[activeIndex];
  const activeCenterX = activeIndex === null ? 0 : VIEW.left + band * activeIndex + band / 2;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          <span className="text-2xl font-semibold text-slate-900">{total}</span> registrations in the last {range} days
        </p>
        <div className="flex gap-1" role="group" aria-label="Date range">
          {RANGES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setRange(option);
                setActiveIndex(null);
              }}
              aria-pressed={range === option}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${range === option ? "bg-slate-900 text-white" : "text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}
            >
              {option} days
            </button>
          ))}
        </div>
      </div>

      {showTable ? (
        <div className="max-h-64 overflow-y-auto rounded-lg ring-1 ring-slate-200">
          <table className="min-w-full text-sm">
            <caption className="sr-only">Registrations per day</caption>
            <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2">Day (UTC)</th>
                <th scope="col" className="px-3 py-2 text-right">Registrations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...visible].reverse().map((day) => (
                <tr key={day.date}>
                  <td className="px-3 py-1.5 text-slate-700">{formatDay(day.date, longFormatter)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums text-slate-900">{day.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative" onPointerLeave={() => setActiveIndex(null)}>
          <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} role="img" aria-label={`Registrations per day for the last ${range} days, ${total} in total`} className="h-auto w-full">
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={VIEW.left} x2={VIEW.width - VIEW.right} y1={yFor(tick)} y2={yFor(tick)} stroke="#e2e8f0" strokeWidth={1} />
                <text x={VIEW.left - 8} y={yFor(tick)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="#64748b">
                  {tick}
                </text>
              </g>
            ))}

            {visible.map((day, index) => {
              const centerX = VIEW.left + band * index + band / 2;
              const height = (day.count / axisMax) * plotHeight;
              return (
                <g key={day.date}>
                  {day.count > 0 && <path d={columnPath(centerX - barWidth / 2, baseline, barWidth, height)} fill={activeIndex === index ? BAR_HOVER_COLOR : BAR_COLOR} />}
                  {index % labelEvery === 0 && (
                    <text x={centerX} y={baseline + 18} textAnchor="middle" fontSize={11} fill="#64748b">
                      {formatDay(day.date, labelFormatter)}
                    </text>
                  )}
                  {/* Hit target: the whole column band, much bigger than the painted bar. */}
                  <rect
                    x={VIEW.left + band * index}
                    y={VIEW.top}
                    width={band}
                    height={plotHeight}
                    fill="transparent"
                    tabIndex={0}
                    role="img"
                    aria-label={`${formatDay(day.date, longFormatter)}: ${day.count} registrations`}
                    onPointerEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
                    onBlur={() => setActiveIndex(null)}
                    className="outline-none focus-visible:stroke-indigo-500 focus-visible:stroke-2"
                  />
                </g>
              );
            })}
            <line x1={VIEW.left} x2={VIEW.width - VIEW.right} y1={baseline} y2={baseline} stroke="#cbd5e1" strokeWidth={1} />
          </svg>

          {active && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg"
              style={{ left: `${(activeCenterX / VIEW.width) * 100}%`, top: 0 }}
              role="status"
            >
              <p className="text-base font-semibold tabular-nums">{active.count}</p>
              <p className="text-slate-300">{formatDay(active.date, longFormatter)}</p>
            </div>
          )}
        </div>
      )}

      <button type="button" onClick={() => setShowTable((current) => !current)} className="mt-3 text-xs font-medium text-indigo-600 hover:underline">
        {showTable ? "View as chart" : "View as table"}
      </button>
    </div>
  );
}
