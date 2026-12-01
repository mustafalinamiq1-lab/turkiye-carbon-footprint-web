import React from "react";
import type { CalculationResult, WhatIfResult } from "../types/carbon";

interface Props {
  result: CalculationResult | null;
  whatIf: WhatIfResult | null;
  selectedActions: string[];
  lang: "tr" | "en";
  onToggleAction: (actionId: string) => void;
  onReset: () => void;
}

const CAT_NAMES: Record<string, { tr: string; en: string }> = {
  transport: { tr: "Ulaşım", en: "Transport" },
  electricity: { tr: "Elektrik", en: "Electricity" },
  heating: { tr: "Isınma", en: "Heating" },
  diet: { tr: "Beslenme", en: "Diet" },
  waste: { tr: "Atık", en: "Waste" },
};

export const WhatIfLab: React.FC<Props> = ({
  result,
  whatIf,
  selectedActions,
  lang,
  onToggleAction,
  onReset,
}) => {
  const isTr = lang === "tr";
  if (!result) return null;

  const base = result.total_annual_t_co2e;
  const endVal = whatIf ? whatIf.new_annual_t_co2e : base;
  const picked = result.recommendations.filter((rec) => selectedActions.includes(rec.id));
  const rawSum = picked.reduce((s, r) => s + r.estimated_saving_t_co2e_year, 0);
  const actualSaved = Math.max(0, base - endVal);
  const scale = rawSum > 0 ? actualSaved / rawSum : 1;

  interface WfBar {
    label: string;
    start: number;
    end: number;
    drop?: number;
    type: "base" | "drop" | "end";
  }

  const bars: WfBar[] = [
    { label: isTr ? "Mevcut" : "Baseline", start: 0, end: base, type: "base" },
  ];
  let cur = base;
  picked.forEach((rec, idx) => {
    const step = rec.estimated_saving_t_co2e_year * scale;
    const next = Math.max(endVal, cur - step);
    const catLbl = CAT_NAMES[rec.category]
      ? isTr
        ? CAT_NAMES[rec.category].tr
        : CAT_NAMES[rec.category].en
      : rec.category;
    bars.push({ label: `#${idx + 1} ${catLbl}`, start: next, end: cur, drop: step, type: "drop" });
    cur = next;
  });
  bars.push({ label: isTr ? "Yeni İz" : "New Total", start: 0, end: endVal, type: "end" });

  const W = 820;
  const H = 220;
  const padL = 44;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const yMax = Math.max(base * 1.15, 3.0);
  const yOf = (v: number) => padT + chartH - (v / yMax) * chartH;
  const slot = chartW / bars.length;
  const bw = Math.min(82, slot * 0.56);

  return (
    <div className="space-y-4">
      {/* Waterfall Bridge Chart */}
      <section className="pro-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="text-[15px] font-semibold">
              {isTr
                ? "Azaltım Şelalesi (What-If Waterfall Analizi)"
                : "Reduction Waterfall (What-If Bridge Analysis)"}
            </h2>
            <p className="text-xs text-[var(--ink-3)] mt-0.5">
              {isTr
                ? "Seçtiğiniz her aksiyonun yıllık ayak izinizi Paris 2050 hedefine (2.0 t) nasıl yaklaştırdığını görün."
                : "See how each selected action steps your footprint down toward Paris 2050 (2.0 t)."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md"
              style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
            >
              {whatIf
                ? `-${whatIf.saved_annual_t_co2e.toFixed(2)} t (-${whatIf.reduction_pct.toFixed(1)}%)`
                : isTr
                ? "0.00 t tasarruf"
                : "0.00 t saved"}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-semibold px-3 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]"
            >
              {isTr ? "Sıfırla" : "Reset"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <svg
            width="100%"
            height="225"
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="xMidYMid meet"
            aria-label="What-If reduction waterfall chart"
          >
            {[0, 1, 2, 3, 4].map((i) => {
              const val = (yMax / 4) * i;
              const y = yOf(val);
              return (
                <g key={i}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={W - padR}
                    y2={y}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10.5"
                    fill="var(--ink-3)"
                    className="font-mono"
                  >
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {2.0 <= yMax && (
              <g>
                <line
                  x1={padL}
                  y1={yOf(2.0)}
                  x2={W - padR}
                  y2={yOf(2.0)}
                  stroke="var(--blue)"
                  strokeWidth="1.3"
                  strokeDasharray="5 4"
                />
                <text
                  x={W - padR}
                  y={yOf(2.0) - 5}
                  textAnchor="end"
                  fontSize="10.5"
                  fontWeight="600"
                  fill="var(--blue)"
                >
                  Paris 2050 (2.0 t)
                </text>
              </g>
            )}

            {bars.map((b, i) => {
              const x = padL + i * slot + (slot - bw) / 2;
              const yTop = yOf(b.end);
              const yBot = yOf(b.start);
              const bh = Math.max(2, yBot - yTop);
              const fill =
                b.type === "base"
                  ? "var(--ink-2)"
                  : b.type === "drop"
                  ? "var(--accent)"
                  : "var(--blue)";
              const valTxt =
                b.type === "drop" ? `-${(b.drop ?? 0).toFixed(2)}t` : `${b.end.toFixed(2)}t`;
              const nextX = padL + (i + 1) * slot + (slot - bw) / 2;
              const connY = b.type === "drop" ? yBot : yTop;
              return (
                <g key={`${b.label}-${i}`}>
                  <rect
                    x={x}
                    y={yTop}
                    width={bw}
                    height={bh}
                    rx="6"
                    fill={fill}
                    opacity={b.type === "base" ? 0.78 : 0.92}
                  />
                  <text
                    x={x + bw / 2}
                    y={yTop - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={b.type === "drop" ? "var(--accent)" : "var(--ink)"}
                    className="font-mono"
                  >
                    {valTxt}
                  </text>
                  <text
                    x={x + bw / 2}
                    y={H - 12}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="500"
                    fill="var(--ink-2)"
                  >
                    {b.label}
                  </text>
                  {i < bars.length - 1 && (
                    <line
                      x1={x + bw}
                      y1={connY}
                      x2={nextX}
                      y2={connY}
                      stroke="var(--border-strong)"
                      strokeDasharray="2 2"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Action Toggle List + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)] gap-4 items-start">
        <div className="space-y-2.5">
          {result.recommendations.map((rec, idx) => {
            const on = selectedActions.includes(rec.id);
            return (
              <button
                key={rec.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => onToggleAction(rec.id)}
                className="w-full text-left p-4 rounded-xl border transition flex items-start justify-between gap-4"
                style={{
                  borderColor: on ? "var(--accent)" : "var(--border)",
                  background: on ? "var(--accent-soft)" : "var(--bg-surface)",
                }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="mt-0.5 w-9 h-5 rounded-full relative shrink-0 transition"
                    style={{ background: on ? "var(--accent)" : "var(--track-bg)" }}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                        on ? "translate-x-4" : ""
                      }`}
                    />
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--ink-2)]">
                        #{idx + 1}
                      </span>
                      <span className="text-sm font-semibold">
                        {isTr ? rec.title_tr : rec.title_en}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-2)] mt-1">
                      {isTr ? rec.description_tr : rec.description_en}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span
                        className="text-[10.5px] font-semibold px-2 py-0.5 rounded border"
                        style={
                          rec.cost_impact === "saves_money"
                            ? {
                                background: "var(--accent-soft)",
                                color: "var(--accent)",
                                borderColor: "var(--accent-border)",
                              }
                            : {
                                background: "var(--bg-subtle)",
                                color: "var(--ink-2)",
                                borderColor: "var(--border)",
                              }
                        }
                      >
                        {rec.cost_impact === "saves_money"
                          ? isTr
                            ? "Maliyet düşürür"
                            : "Saves money"
                          : rec.cost_impact === "investment"
                          ? isTr
                            ? "Yatırım"
                            : "Investment"
                          : isTr
                          ? "Nötr"
                          : "Neutral"}
                      </span>
                      <span className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)] text-[var(--ink-2)]">
                        {rec.source}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className="font-mono text-sm font-bold"
                    style={{ color: "var(--accent)" }}
                  >
                    -{rec.estimated_saving_t_co2e_year.toFixed(2)} t
                  </div>
                  <div className="font-mono text-[11px] text-[var(--ink-3)]">
                    -{rec.percent_of_total.toFixed(1)}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <aside className="pro-card p-5 sticky top-20 space-y-3">
          <div className="text-sm font-semibold">
            {isTr ? "Senaryo Karşılaştırması" : "Scenario Comparison"}
          </div>
          <div className="flex items-baseline justify-between p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
            <span className="text-xs text-[var(--ink-2)]">
              {isTr ? "Mevcut Durum" : "Baseline"}
            </span>
            <span className="font-mono text-xl font-bold">{base.toFixed(2)} t</span>
          </div>
          <div
            className="flex items-baseline justify-between p-3.5 rounded-lg border"
            style={{ background: "var(--accent-soft)", borderColor: "var(--accent-border)" }}
          >
            <span className="text-xs font-semibold" style={{ color: "var(--accent)" }}>
              {isTr ? "Simülasyon Sonrası" : "Simulated Result"}
            </span>
            <span
              className="font-mono text-2xl font-extrabold"
              style={{ color: "var(--accent)" }}
            >
              {endVal.toFixed(2)} t
            </span>
          </div>
          <p className="text-xs text-[var(--ink-2)]">
            {whatIf
              ? isTr
                ? `${whatIf.applied_action_ids.length} aksiyon uygulandı; yıllık ${Math.round(
                    whatIf.saved_annual_kg_co2e
                  )} kg CO₂e azaltım sağlandı.`
                : `${whatIf.applied_action_ids.length} actions applied, saving ${Math.round(
                    whatIf.saved_annual_kg_co2e
                  )} kg CO₂e/yr.`
              : isTr
              ? "Aksiyon anahtarlarını açarak şelale grafiğinin anlık güncellenmesini izleyin."
              : "Toggle switches on the left to watch the waterfall chart step down live."}
          </p>
        </aside>
      </div>
    </div>
  );
};
