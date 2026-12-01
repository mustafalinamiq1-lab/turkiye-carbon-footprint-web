import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { fetchFactorsApi } from "../services/api";
import type { CalculationResult, EmissionFactor, LineItemBreakdown } from "../types/carbon";

export type InspectorTarget =
  | { kind: "audit"; item: LineItemBreakdown }
  | { kind: "factor"; factor: EmissionFactor }
  | null;

interface AuditProps {
  result: CalculationResult | null;
  lang: "tr" | "en";
  onInspect: (target: InspectorTarget) => void;
}

export const AuditLedgerView: React.FC<AuditProps> = ({ result, lang, onInspect }) => {
  const isTr = lang === "tr";
  const [catFilter, setCatFilter] = useState("");
  if (!result) return null;

  const rows = result.breakdown.filter((r) => !catFilter || r.category === catFilter);

  return (
    <section className="pro-card overflow-hidden">
      <div className="p-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">
            {isTr ? "Şeffaf Hesaplama Dökümü" : "Transparent Calculation Ledger"}
          </h2>
          <p className="text-xs text-[var(--ink-3)] mt-0.5">
            {isTr
              ? "Tam formül, atıf ve belirsizlik profilini incelemek için herhangi bir satıra tıklayın."
              : "Click any row to open the slide-over factor provenance & citation inspector."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-medium"
          >
            <option value="">{isTr ? "Tüm Kategoriler" : "All Categories"}</option>
            <option value="transport">{isTr ? "Ulaşım" : "Transport"}</option>
            <option value="electricity">{isTr ? "Elektrik" : "Electricity"}</option>
            <option value="heating">{isTr ? "Isınma" : "Heating"}</option>
            <option value="diet">{isTr ? "Beslenme" : "Diet"}</option>
            <option value="waste">{isTr ? "Atık" : "Waste"}</option>
          </select>
          <span className="font-mono text-xs text-[var(--ink-3)]">
            {rows.length} {isTr ? "kalem" : "items"}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
              <th className="py-2.5 px-4">{isTr ? "Kalem" : "Line Item"}</th>
              <th className="py-2.5 px-4">{isTr ? "Formül" : "Formula"}</th>
              <th className="py-2.5 px-4">{isTr ? "Yıllık (kg)" : "Annual (kg)"}</th>
              <th className="py-2.5 px-4">{isTr ? "Düşük–Yüksek" : "Low–High"}</th>
              <th className="py-2.5 px-4">{isTr ? "Belirsizlik" : "Uncertainty"}</th>
              <th className="py-2.5 px-4">{isTr ? "Kaynak" : "Source"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {rows.map((row, idx) => (
              <tr
                key={`${row.factor_id}-${idx}`}
                onClick={() => onInspect({ kind: "audit", item: row })}
                className="cursor-pointer hover:bg-[var(--bg-subtle)] transition"
              >
                <td className="py-3 px-4">
                  <div className="font-semibold">{isTr ? row.label_tr : row.label_en}</div>
                  <div className="font-mono text-[10.5px] text-[var(--ink-3)]">{row.factor_id}</div>
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-[var(--ink-2)]">
                  {row.formula}
                </td>
                <td className="py-3 px-4 font-mono font-bold">{row.annual_kg_co2e.toFixed(1)}</td>
                <td className="py-3 px-4 font-mono whitespace-nowrap text-[var(--ink-2)]">
                  {row.low_annual_kg_co2e.toFixed(0)} – {row.high_annual_kg_co2e.toFixed(0)}
                </td>
                <td className="py-3 px-4">
                  <UncertaintyBadge cls={row.uncertainty_class} />
                </td>
                <td className="py-3 px-4 text-[var(--ink-2)]">
                  {row.factor_source} <span className="font-mono">({row.factor_year})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

interface RegistryProps {
  lang: "tr" | "en";
  onInspect: (target: InspectorTarget) => void;
}

export const RegistryExplorerView: React.FC<RegistryProps> = ({ lang, onInspect }) => {
  const isTr = lang === "tr";
  const [version, setVersion] = useState("v2024.1");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [factors, setFactors] = useState<EmissionFactor[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFactorsApi(version, category || undefined)
      .then((res) => {
        setFactors(res.factors);
        setError(null);
      })
      .catch((err: Error) => setError(err.message));
  }, [version, category]);

  const filtered = factors.filter((f) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      f.id.toLowerCase().includes(q) ||
      f.name_tr.toLowerCase().includes(q) ||
      f.name_en.toLowerCase().includes(q) ||
      f.source.toLowerCase().includes(q)
    );
  });

  return (
    <section className="pro-card overflow-hidden">
      <div className="p-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">
            {isTr
              ? "Türkiye Emisyon Faktörü Kayıt Defteri (40 Faktör · CC BY 4.0)"
              : "Türkiye Emission-Factor Registry (40 Factors · CC BY 4.0)"}
          </h2>
          <p className="text-xs text-[var(--ink-3)] mt-0.5">
            {isTr
              ? "JSON Schema doğrulamalı; detay çekmecesi için satıra tıklayın."
              : "JSON Schema validated; click any row to inspect full provenance."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] font-mono text-xs"
          >
            <option value="v2024.1">v2024.1 (EVÇED 2022)</option>
            <option value="v2023.1">v2023.1 (EVÇED 2021)</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs"
          >
            <option value="">{isTr ? "Tüm Kategoriler" : "All Categories"}</option>
            <option value="transport">{isTr ? "Ulaşım" : "Transport"}</option>
            <option value="electricity">{isTr ? "Elektrik" : "Electricity"}</option>
            <option value="heating">{isTr ? "Isınma" : "Heating"}</option>
            <option value="diet">{isTr ? "Beslenme" : "Diet"}</option>
            <option value="waste">{isTr ? "Atık" : "Waste"}</option>
          </select>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isTr ? "Faktör veya kaynak ara..." : "Search factor or source..."}
            className="h-8 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-xs min-w-[200px] outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 text-xs text-[var(--rose)] border-b border-[var(--border)]">{error}</div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
              <th className="py-2.5 px-4">{isTr ? "Faktör / ID" : "Factor / ID"}</th>
              <th className="py-2.5 px-4">{isTr ? "Değer" : "Value"}</th>
              <th className="py-2.5 px-4">{isTr ? "Belirsizlik" : "Uncertainty"}</th>
              <th className="py-2.5 px-4">{isTr ? "Yıl" : "Year"}</th>
              <th className="py-2.5 px-4">{isTr ? "Kaynak" : "Source"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.map((f) => (
              <tr
                key={f.id}
                onClick={() => onInspect({ kind: "factor", factor: f })}
                className="cursor-pointer hover:bg-[var(--bg-subtle)] transition"
              >
                <td className="py-3 px-4">
                  <div className="font-semibold">{isTr ? f.name_tr : f.name_en}</div>
                  <div className="font-mono text-[10.5px] text-[var(--ink-3)]">{f.id}</div>
                </td>
                <td className="py-3 px-4 font-mono whitespace-nowrap">
                  <strong>{f.value}</strong>{" "}
                  <span className="text-[var(--ink-3)]">{f.unit}</span>
                </td>
                <td className="py-3 px-4">
                  <UncertaintyBadge
                    cls={f.uncertainty_class}
                    suffix={` (-${f.uncertainty_pct_low}%/+${f.uncertainty_pct_high}%)`}
                  />
                </td>
                <td className="py-3 px-4 font-mono">{f.year}</td>
                <td className="py-3 px-4 text-[var(--ink-2)]">{f.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

interface DrawerProps {
  target: InspectorTarget;
  lang: "tr" | "en";
  onClose: () => void;
}

export const ProvenanceDrawer: React.FC<DrawerProps> = ({ target, lang, onClose }) => {
  const isTr = lang === "tr";
  const open = target !== null;

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/45 backdrop-blur-sm transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        aria-hidden={!open}
        className={`fixed top-0 right-0 bottom-0 z-50 w-[min(430px,94vw)] bg-[var(--bg-surface)] border-l border-[var(--border)] shadow-2xl flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between gap-2">
          <div>
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
              {isTr ? "Faktör & Kaynak İnceleyici" : "Factor & Provenance Inspector"}
            </div>
            <div className="text-sm font-bold mt-0.5">
              {target?.kind === "audit"
                ? isTr
                  ? target.item.label_tr
                  : target.item.label_en
                : target?.kind === "factor"
                ? isTr
                  ? target.factor.name_tr
                  : target.factor.name_en
                : "—"}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="p-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {target?.kind === "audit" && (
            <>
              <div className="flex flex-wrap gap-1.5">
                <span className="font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)]">
                  {target.item.factor_id}
                </span>
                <UncertaintyBadge cls={target.item.uncertainty_class} />
                <span className="font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)]">
                  {target.item.factor_year}
                </span>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-3)] mb-1">
                  {isTr ? "Hesaplama Formülü" : "Exact Formula"}
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)] font-mono text-[11.5px] break-words">
                  {target.item.formula}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                  <div className="text-[11px] text-[var(--ink-3)]">
                    {isTr ? "Yıllık Merkez" : "Annual Central"}
                  </div>
                  <div className="font-mono text-lg font-bold mt-1">
                    {target.item.annual_kg_co2e.toFixed(1)} kg
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                  <div className="text-[11px] text-[var(--ink-3)]">
                    {isTr ? "Aylık Pay" : "Monthly Share"}
                  </div>
                  <div className="font-mono text-lg font-bold mt-1">
                    {target.item.monthly_kg_co2e.toFixed(1)} kg
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <div className="text-[11px] text-[var(--ink-3)]">
                  {isTr ? "Belirsizlik Aralığı" : "Uncertainty Range"}
                </div>
                <div className="font-mono text-sm font-bold mt-1">
                  {target.item.low_annual_kg_co2e.toFixed(1)} –{" "}
                  {target.item.high_annual_kg_co2e.toFixed(1)} kg CO₂e/yr
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-3)] mb-1">
                  {isTr ? "Resmi Kaynak & Atıf" : "Official Source & Citation"}
                </div>
                <div className="font-semibold">{target.item.factor_source}</div>
                <p className="text-[var(--ink-2)] mt-1">{target.item.factor_citation}</p>
              </div>
              {target.item.notes && (
                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-3)] mb-1">
                    {isTr ? "Metodoloji Notu" : "Methodology Note"}
                  </div>
                  <p className="text-[var(--ink-2)]">{target.item.notes}</p>
                </div>
              )}
            </>
          )}

          {target?.kind === "factor" && (
            <>
              <div className="flex flex-wrap gap-1.5">
                <span className="font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)]">
                  {target.factor.id}
                </span>
                <UncertaintyBadge
                  cls={target.factor.uncertainty_class}
                  suffix={` (-${target.factor.uncertainty_pct_low}%/+${target.factor.uncertainty_pct_high}%)`}
                />
                <span className="font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border)]">
                  {target.factor.region} · {target.factor.year}
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border)]">
                <div className="text-[11px] text-[var(--ink-3)]">
                  {isTr ? "Emisyon Faktörü Değeri" : "Emission Factor Value"}
                </div>
                <div
                  className="font-mono text-2xl font-bold mt-1"
                  style={{ color: "var(--accent)" }}
                >
                  {target.factor.value}{" "}
                  <span className="text-xs text-[var(--ink-2)]">{target.factor.unit}</span>
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-3)] mb-1">
                  {isTr ? "Kaynak & Atıf" : "Source & Citation"}
                </div>
                <div className="font-semibold">{target.factor.source}</div>
                <p className="text-[var(--ink-2)] mt-1">{target.factor.source_citation}</p>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-3)] mb-1">
                  {isTr ? "Açıklama" : "Notes"}
                </div>
                <p className="text-[var(--ink-2)]">{target.factor.notes}</p>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

const UncertaintyBadge: React.FC<{ cls: "low" | "medium" | "high"; suffix?: string }> = ({
  cls,
  suffix = "",
}) => {
  const style =
    cls === "low"
      ? { background: "var(--accent-soft)", color: "var(--accent)" }
      : cls === "medium"
      ? { background: "rgba(217,119,6,0.14)", color: "var(--amber)" }
      : { background: "rgba(244,63,94,0.12)", color: "var(--rose)" };
  return (
    <span
      className="inline-block text-[10.5px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded"
      style={style}
    >
      {cls}
      {suffix}
    </span>
  );
};
