import React, { useState } from "react";
import { CAT_COLORS } from "../data/personas";
import type { CalculationResult, WhatIfResult } from "../types/carbon";

interface Props {
  result: CalculationResult | null;
  whatIf: WhatIfResult | null;
  selectedActions: string[];
  lang: "tr" | "en";
  onSelectCategoryStep: (stepIdx: number) => void;
  onToggleAction: (actionId: string) => void;
  onOpenWhatIf: () => void;
}

const CAT_LABELS: Record<string, { tr: string; en: string; step: number }> = {
  transport: { tr: "Ulaşım", en: "Transport", step: 0 },
  electricity: { tr: "Elektrik", en: "Electricity", step: 1 },
  heating: { tr: "Isınma", en: "Heating", step: 2 },
  diet: { tr: "Beslenme", en: "Diet", step: 3 },
  waste: { tr: "Atık", en: "Waste", step: 4 },
};

export const StudioCharts: React.FC<Props> = ({
  result,
  whatIf,
  selectedActions,
  lang,
  onSelectCategoryStep,
  onToggleAction,
  onOpenWhatIf,
}) => {
  const isTr = lang === "tr";
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  if (!result) return null;

  const totalKg = Math.max(result.total_annual_kg_co2e, 0.001);
  const R = 66;
  const C = 2 * Math.PI * R;
  let offset = 0;

  const activeCat = hoveredCat
    ? result.categories.find((c) => c.category === hoveredCat) ?? null
    : null;

  const benchRows = [
    {
      label: isTr ? "Sizin Profiliniz (RSS aralıklı)" : "Your Footprint (w/ RSS)",
      value: result.total_annual_t_co2e,
      color: "var(--accent)",
      low: result.rss_low_annual_t_co2e,
      high: result.rss_high_annual_t_co2e,
    },
    ...(whatIf
      ? [
          {
            label: isTr ? "What-If Simülasyonu" : "What-If Scenario",
            value: whatIf.new_annual_t_co2e,
            color: "var(--cyan)",
          },
        ]
      : []),
    {
      label: isTr ? "Türkiye Kişi Başı Ort." : "Türkiye Per-Capita Avg",
      value: result.benchmarks.turkiye_per_capita_tco2e_year,
      color: "var(--amber)",
    },
    {
      label: isTr ? "Dünya Ortalaması" : "Global Average",
      value: result.benchmarks.global_per_capita_tco2e_year,
      color: "var(--ink-3)",
    },
    {
      label: "Paris 2050",
      value: result.benchmarks.paris_2050_target_tco2e_year,
      color: "var(--blue)",
    },
  ];
  const benchMax = Math.max(
    ...benchRows.map((b) => Math.max(b.value, "high" in b && b.high ? b.high : 0)),
    7.5
  );

  return (
    <div className="space-y-3.5">
      {/* Interactive Hover Donut */}
      <section className="pro-card p-4">
        <div className="mb-3">
          <div className="text-[13px] font-semibold">
            {isTr ? "Kategori Dağılımı" : "Category Breakdown"}
          </div>
          <div className="text-[11.5px] text-[var(--ink-3)]">
            {isTr ? "Detay için dilimlerin üzerine gelin" : "Hover any slice for live details"}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[148px_minmax(0,1fr)] gap-3.5 items-center">
          <svg className="w-[148px] h-[148px] mx-auto overflow-visible" viewBox="0 0 180 180">
            <circle cx="90" cy="90" r={R} fill="none" stroke="var(--bg-subtle)" strokeWidth="20" />
            {result.categories.map((c) => {
              const frac = c.annual_kg_co2e / totalKg;
              const len = frac * C;
              const dashOffset = -offset;
              offset += len;
              if (len <= 0.5) return null;
              const isHov = hoveredCat === c.category;
              return (
                <circle
                  key={c.category}
                  cx="90"
                  cy="90"
                  r={R}
                  fill="none"
                  stroke={CAT_COLORS[c.category]}
                  strokeWidth={isHov ? 23 : 20}
                  opacity={hoveredCat && !isHov ? 0.28 : 1}
                  strokeDasharray={`${Math.max(0.5, len - 2).toFixed(2)} ${(C - len + 2).toFixed(2)}`}
                  strokeDashoffset={dashOffset.toFixed(2)}
                  transform="rotate(-90 90 90)"
                  className="cursor-pointer transition-all duration-150"
                  onMouseEnter={() => setHoveredCat(c.category)}
                  onMouseLeave={() => setHoveredCat(null)}
                  onClick={() => onSelectCategoryStep(CAT_LABELS[c.category].step)}
                />
              );
            })}
            <text
              x="90"
              y="87"
              textAnchor="middle"
              fontSize="20"
              fontWeight="700"
              fill="var(--ink)"
              className="font-mono"
            >
              {(activeCat ? activeCat.annual_t_co2e : result.total_annual_t_co2e).toFixed(2)} t
            </text>
            <text
              x="90"
              y="105"
              textAnchor="middle"
              fontSize="11"
              fontWeight="500"
              fill="var(--ink-3)"
            >
              {activeCat
                ? `${isTr ? CAT_LABELS[activeCat.category].tr : CAT_LABELS[activeCat.category].en} · ${activeCat.share_pct.toFixed(0)}%`
                : `CO₂e / ${isTr ? "yıl" : "yr"}`}
            </text>
          </svg>

          <div className="space-y-1 min-w-0">
            {result.categories.map((c) => {
              const meta = CAT_LABELS[c.category];
              return (
                <div
                  key={c.category}
                  onMouseEnter={() => setHoveredCat(c.category)}
                  onMouseLeave={() => setHoveredCat(null)}
                  onClick={() => onSelectCategoryStep(meta.step)}
                  className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer whitespace-nowrap transition ${
                    hoveredCat === c.category ? "bg-[var(--bg-subtle)]" : "hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      className="w-2 h-2 rounded-sm shrink-0"
                      style={{ backgroundColor: CAT_COLORS[c.category] }}
                    />
                    {isTr ? meta.tr : meta.en}
                  </span>
                  <span className="font-mono text-[11.5px]">
                    <strong>{c.annual_t_co2e.toFixed(2)} t</strong>{" "}
                    <span className="text-[var(--ink-3)]">{c.share_pct.toFixed(0)}%</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benchmarks + RSS Whisker */}
      <section className="pro-card p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-[13px] font-semibold">
              {isTr ? "Referans Kıyaslaması & RSS Aralığı" : "Benchmarks & RSS Range"}
            </div>
            <div className="text-[11px] text-[var(--ink-3)]">{result.benchmarks.source}</div>
          </div>
          <span className="font-mono text-[11px] text-[var(--ink-3)]">t CO₂e / {isTr ? "yıl" : "yr"}</span>
        </div>

        <div className="space-y-2.5">
          {benchRows.map((b) => {
            const w = (b.value / benchMax) * 100;
            const hasWhisker = "low" in b && b.low !== undefined && b.high !== undefined;
            return (
              <div key={b.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--ink-2)] font-medium">{b.label}</span>
                  <strong className="font-mono">{b.value.toFixed(2)} t</strong>
                </div>
                <div className="relative h-2 rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${w.toFixed(1)}%`, backgroundColor: b.color }}
                  />
                  {hasWhisker && (
                    <div
                      title={`RSS: ${b.low!.toFixed(2)} – ${b.high!.toFixed(2)} t`}
                      className="absolute top-1/2 -translate-y-1/2 h-0.5 bg-[var(--ink)] opacity-70"
                      style={{
                        left: `${((b.low! / benchMax) * 100).toFixed(1)}%`,
                        width: `${Math.max(1, ((b.high! - b.low!) / benchMax) * 100).toFixed(1)}%`,
                      }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Top-3 Quick-Win Actions */}
      <section className="pro-card p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <div className="text-[13px] font-semibold">
              {isTr ? "En Yüksek Etkili 3 Aksiyon" : "Top 3 High-Impact Actions"}
            </div>
            <div className="text-[11px] text-[var(--ink-3)]">
              {isTr ? "Anlık What-If önizlemesi" : "Instant What-If preview"}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenWhatIf}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)]"
          >
            {isTr ? "Tümü →" : "All →"}
          </button>
        </div>

        <div className="space-y-1.5">
          {result.recommendations.slice(0, 3).map((rec) => {
            const on = selectedActions.includes(rec.id);
            return (
              <button
                key={rec.id}
                type="button"
                onClick={() => onToggleAction(rec.id)}
                className="w-full text-left flex items-center justify-between gap-2.5 p-2.5 rounded-lg border transition"
                style={{
                  borderColor: on ? "var(--accent)" : "var(--border)",
                  background: on ? "var(--accent-soft)" : "var(--bg-surface)",
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-8 h-4 rounded-full relative shrink-0 transition"
                    style={{ background: on ? "var(--accent)" : "var(--track-bg)" }}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                        on ? "translate-x-4" : ""
                      }`}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {isTr ? rec.title_tr : rec.title_en}
                    </div>
                    <div className="text-[10.5px] text-[var(--ink-3)] truncate">{rec.source}</div>
                  </div>
                </div>
                <span
                  className="font-mono text-xs font-bold shrink-0"
                  style={{ color: "var(--accent)" }}
                >
                  -{rec.estimated_saving_t_co2e_year.toFixed(2)}t
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
