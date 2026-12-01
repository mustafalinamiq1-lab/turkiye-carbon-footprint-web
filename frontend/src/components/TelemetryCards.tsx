import React from "react";
import type { CalculationResult } from "../types/carbon";

interface Props {
  result: CalculationResult | null;
  lang: "tr" | "en";
  onOpenWhatIf: () => void;
}

export const TelemetryCards: React.FC<Props> = ({ result, lang, onOpenWhatIf }) => {
  const isTr = lang === "tr";
  const totalT = result?.total_annual_t_co2e ?? 0;
  const totalKg = result?.total_annual_kg_co2e ?? 0;
  const monthlyKg = result?.total_monthly_kg_co2e ?? 0;
  const dailyKg = totalKg / 365;
  const diffTr = result?.benchmarks.vs_turkiye_avg_pct ?? 0;
  const parisRatio = result?.benchmarks.vs_paris_target_ratio ?? 0;
  const lowT = result?.rss_low_annual_t_co2e ?? 0;
  const highT = result?.rss_high_annual_t_co2e ?? 0;
  const halfPct = totalT > 0 ? (((highT - lowT) / 2) / totalT) * 100 : 0;

  const top3 = result?.recommendations.slice(0, 3) ?? [];
  const top3Sum = top3.reduce((s, r) => s + r.estimated_saving_t_co2e_year, 0);
  const potPct = totalT > 0 ? Math.min(95, (top3Sum / totalT) * 100) : 0;

  // 12-month Türkiye seasonal curve (winter heating peak + summer A/C bump)
  const heatMo =
    (result?.categories.find((c) => c.category === "heating")?.annual_kg_co2e ?? 0) / 12;
  const elecMo =
    (result?.categories.find((c) => c.category === "electricity")?.annual_kg_co2e ?? 0) / 12;
  const baseMo = Math.max(10, monthlyKg - heatMo - elecMo);
  const hW = [2.1, 1.9, 1.5, 0.9, 0.3, 0.1, 0.1, 0.1, 0.2, 0.7, 1.4, 2.0];
  const eW = [1.05, 1.0, 0.95, 0.9, 0.9, 1.05, 1.25, 1.25, 1.0, 0.9, 0.95, 1.05];
  const pts = hW.map((w, i) => baseMo + heatMo * w + elecMo * eW[i]);
  const minP = Math.min(...pts) * 0.85;
  const maxP = Math.max(...pts) * 1.05;
  const W = 94;
  const H = 28;
  const coords = pts.map((v, i) => [
    (i / 11) * W,
    H - ((v - minP) / Math.max(1, maxP - minP)) * (H - 4) - 2,
  ]);
  const linePath = coords
    .map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${W},${H} L0,${H} Z`;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
      {/* KPI 1: Annual Total */}
      <div className="pro-card p-4 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-2)]">
          <span>{isTr ? "Yıllık Toplam Ayak İzi" : "Annual Total Footprint"}</span>
          <span
            className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md"
            style={{
              background: diffTr <= 0 ? "var(--accent-soft)" : "rgba(244,63,94,0.12)",
              color: diffTr <= 0 ? "var(--accent)" : "var(--rose)",
            }}
          >
            {diffTr >= 0 ? "+" : ""}
            {diffTr}% TR
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-[28px] font-bold tracking-tight leading-none tnum">
            {totalT.toFixed(2)}
          </span>
          <span className="text-xs font-medium text-[var(--ink-3)]">t CO₂e</span>
        </div>
        <div className="flex items-center justify-between text-[11.5px] text-[var(--ink-3)]">
          <span>Paris 2050: {parisRatio}×</span>
          <span className="font-mono">
            {Math.round(totalKg).toLocaleString()} kg/{isTr ? "yıl" : "yr"}
          </span>
        </div>
      </div>

      {/* KPI 2: Monthly & Seasonal Sparkline */}
      <div className="pro-card p-4 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-2)]">
          <span>{isTr ? "Aylık Ort. & Mevsimsellik" : "Monthly Avg & Seasonality"}</span>
          <span className="font-mono text-[11px] text-[var(--ink-3)]">
            {dailyKg.toFixed(1)} kg/{isTr ? "gün" : "day"}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-[28px] font-bold tracking-tight leading-none tnum">
              {monthlyKg.toFixed(1)}
            </span>
            <span className="text-xs font-medium text-[var(--ink-3)] ml-1">
              kg/{isTr ? "ay" : "mo"}
            </span>
          </div>
          <svg width="94" height="30" viewBox="0 0 94 30" aria-hidden="true">
            <defs>
              <linearGradient id="reactSparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.32" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#reactSparkGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="text-[11.5px] text-[var(--ink-3)]">
          {isTr ? "Oca–Ara tahmini mevsimsel eğri" : "Jan–Dec estimated seasonal curve"}
        </div>
      </div>

      {/* KPI 3: RSS Uncertainty Band */}
      <div className="pro-card p-4 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-2)]">
          <span>{isTr ? "Belirsizlik Bandı (RSS)" : "Uncertainty Band (RSS)"}</span>
          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--ink-2)]">
            ±{halfPct.toFixed(1)}%
          </span>
        </div>
        <div className="font-mono text-[21px] font-bold tracking-tight">
          {lowT.toFixed(2)} – {highT.toFixed(2)} t
        </div>
        <div className="text-[11.5px] text-[var(--ink-3)]">
          {isTr ? "Kareler toplamı (quadrature) yayılımı" : "Root-sum-square (quadrature) bounds"}
        </div>
      </div>

      {/* KPI 4: Top-3 Reduction Potential */}
      <div className="pro-card p-4 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-2)]">
          <span>{isTr ? "Azaltım Potansiyeli (İlk 3)" : "Reduction Potential (Top 3)"}</span>
          <span
            className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md"
            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
          >
            -{potPct.toFixed(0)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <span
              className="text-[28px] font-bold tracking-tight leading-none tnum"
              style={{ color: "var(--accent)" }}
            >
              -{top3Sum.toFixed(2)}
            </span>
            <span className="text-xs font-medium text-[var(--ink-3)] ml-1">
              t/{isTr ? "yıl" : "yr"}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenWhatIf}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] transition"
          >
            {isTr ? "Simülatör →" : "Simulator →"}
          </button>
        </div>
        <div className="text-[11.5px] text-[var(--ink-3)] truncate">
          {top3[0] ? (isTr ? top3[0].title_tr : top3[0].title_en) : "—"}
        </div>
      </div>
    </section>
  );
};
