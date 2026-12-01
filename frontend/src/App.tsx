import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LayoutGrid,
  TrendingDown,
  FileSpreadsheet,
  Database,
  ShieldCheck,
  Sun,
  Moon,
  Download,
  Printer,
  Save,
  Menu,
  Layers,
} from "lucide-react";
import { CAT_COLORS, DEFAULT_CALCULATION, DEMO_PERSONAS } from "./data/personas";
import {
  calculateFootprintApi,
  calculateWhatIfApi,
  downloadReportApi,
  saveCalculationApi,
} from "./services/api";
import { TelemetryCards } from "./components/TelemetryCards";
import { InputWorkbench } from "./components/InputWorkbench";
import { StudioCharts } from "./components/StudioCharts";
import { WhatIfLab } from "./components/WhatIfLab";
import {
  AuditLedgerView,
  ProvenanceDrawer,
  RegistryExplorerView,
  type InspectorTarget,
} from "./components/AuditAndRegistry";
import { PrivacyAndHistory } from "./components/PrivacyAndHistory";
import type {
  CalculationPayload,
  CalculationResult,
  UserProfile,
  WhatIfResult,
} from "./types/carbon";

type ViewId = "overview" | "whatif" | "audit" | "registry" | "privacy";

const NAV_ITEMS: { id: ViewId; key: string; tr: string; en: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", key: "1", tr: "Genel Bakış", en: "Overview", Icon: LayoutGrid },
  { id: "whatif", key: "2", tr: "What-If Simülatör", en: "What-If Lab", Icon: TrendingDown },
  { id: "audit", key: "3", tr: "Hesaplama Dökümü", en: "Audit Ledger", Icon: FileSpreadsheet },
  { id: "registry", key: "4", tr: "Faktör Defteri", en: "Factor Registry", Icon: Database },
  { id: "privacy", key: "5", tr: "Kıyaslama & KVKK", en: "Benchmark & KVKK", Icon: ShieldCheck },
];

export const App: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = (i18n.language === "tr" ? "tr" : "en") as "tr" | "en";
  const isTr = lang === "tr";

  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("karbontr_theme") === "light" ? "light" : "dark"
  );
  const [view, setView] = useState<ViewId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [activePersona, setActivePersona] = useState<string | null>("ankara_commuter");

  const [payload, setPayload] = useState<CalculationPayload>(DEFAULT_CALCULATION);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [whatIf, setWhatIf] = useState<WhatIfResult | null>(null);
  const [inspector, setInspector] = useState<InspectorTarget>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("karbontr_theme", theme);
  }, [theme]);

  // Real-time debounced recalculation whenever payload changes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      calculateFootprintApi(payload)
        .then((res) => {
          setResult(res);
          setError(null);
          setSelectedActions((prev) => {
            const valid = new Set(res.recommendations.map((r) => r.id));
            return prev.filter((id) => valid.has(id));
          });
        })
        .catch((err: Error) => setError(err.message));
    }, 90);
    return () => window.clearTimeout(timer);
  }, [payload]);

  // Recalculate What-If whenever selected actions or payload change
  useEffect(() => {
    if (selectedActions.length === 0) {
      setWhatIf(null);
      return;
    }
    calculateWhatIfApi(payload, selectedActions)
      .then(setWhatIf)
      .catch(() => setWhatIf(null));
  }, [payload, selectedActions]);

  // Keyboard shortcuts 1..5 and Escape for drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspector(null);
        setSidebarOpen(false);
        return;
      }
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag && ["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < NAV_ITEMS.length) {
        setView(NAV_ITEMS[idx].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleLanguage = () => {
    const next = isTr ? "en" : "tr";
    i18n.changeLanguage(next);
    document.documentElement.lang = next;
  };

  const handleLoadPersona = (personaId: string, jumpToOverview = false) => {
    const found = DEMO_PERSONAS.find((p) => p.id === personaId);
    if (!found) return;
    setActivePersona(personaId);
    setSelectedActions([]);
    setPayload({
      ...found.payload,
      options: { ...payload.options },
    });
    if (jumpToOverview) setView("overview");
  };

  const handleToggleAction = (actionId: string) => {
    setSelectedActions((prev) =>
      prev.includes(actionId) ? prev.filter((id) => id !== actionId) : [...prev, actionId]
    );
  };

  const handleSave = async () => {
    if (token) {
      await saveCalculationApi(token, `KarbonTR (${payload.options.factor_version})`, payload);
      showToast(isTr ? "Hesaplama hesabınıza kaydedildi." : "Saved to your account history.");
    } else {
      setView("privacy");
      showToast(
        isTr
          ? "Geçmişi sunucuda saklamak için KVKK sekmesinden giriş yapabilirsiniz."
          : "Sign in on the KVKK tab to persist snapshots."
      );
    }
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === view) ?? NAV_ITEMS[0];
  const halfPct =
    result && result.total_annual_t_co2e > 0
      ? (((result.rss_high_annual_t_co2e - result.rss_low_annual_t_co2e) / 2) /
          result.total_annual_t_co2e) *
        100
      : 0;

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[244px_minmax(0,1fr)]">
      {/* LEFT PERSISTENT SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-[244px] z-30 bg-[var(--bg-sidebar)] border-r border-[var(--border)] flex flex-col p-3 gap-3.5 transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-2 py-1.5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[var(--ink)] text-[var(--bg-surface)] grid place-items-center">
              <Layers className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight leading-tight">KarbonTR</div>
              <div className="text-[10.5px] text-[var(--ink-3)] font-medium">
                {isTr ? "Emisyon Stüdyosu" : "Emissions Studio"}
              </div>
            </div>
          </div>
          <span className="font-mono text-[10px] text-[var(--ink-3)] border border-[var(--border)] px-1.5 py-0.5 rounded">
            {payload.options.factor_version}
          </span>
        </div>

        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--ink-3)] px-2.5 mb-1.5">
            {isTr ? "Çalışma Alanı" : "Workspace"}
          </div>
          <nav className="space-y-0.5" aria-label="Workspace navigation">
            {NAV_ITEMS.map(({ id, key, tr, en, Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setView(id);
                    setSidebarOpen(false);
                  }}
                  className={`relative w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] transition ${
                    active
                      ? "bg-[var(--bg-subtle)] text-[var(--ink)] font-semibold"
                      : "text-[var(--ink-2)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] font-medium"
                  }`}
                >
                  {active && (
                    <span
                      className="absolute -left-3 top-1.5 bottom-1.5 w-[3px] rounded-r"
                      style={{ background: "var(--accent)" }}
                    />
                  )}
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className="w-4 h-4 shrink-0"
                    />
                    <span>{isTr ? tr : en}</span>
                  </span>
                  <span className="font-mono text-[10px] text-[var(--ink-3)] border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 rounded">
                    {key}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex-1" />

        {/* Live Mini Footprint Monitor */}
        <div className="rounded-xl p-3 bg-[var(--bg-subtle)] border border-[var(--border)] space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="flex items-center gap-1.5" style={{ color: "var(--accent)" }}>
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "var(--accent)" }}
              />
              {isTr ? "CANLI MODEL" : "LIVE MODEL"}
            </span>
            <span className="font-mono text-[var(--ink-3)]">±{halfPct.toFixed(0)}%</span>
          </div>
          <div className="text-xl font-bold tracking-tight tnum leading-none">
            {(result?.total_annual_t_co2e ?? 0).toFixed(2)}{" "}
            <span className="text-xs font-medium text-[var(--ink-3)]">
              t CO₂e/{isTr ? "yıl" : "yr"}
            </span>
          </div>
          <div className="flex h-1.5 rounded-full overflow-hidden gap-0.5 bg-[var(--track-bg)]">
            {result?.categories
              .filter((c) => c.share_pct > 0)
              .map((c) => (
                <div
                  key={c.category}
                  style={{ width: `${c.share_pct}%`, background: CAT_COLORS[c.category] }}
                />
              ))}
          </div>
          <div className="flex justify-between font-mono text-[11px] text-[var(--ink-3)]">
            <span>
              {(result?.total_monthly_kg_co2e ?? 0).toFixed(0)} kg/{isTr ? "ay" : "mo"}
            </span>
            <span>
              {(result?.benchmarks.vs_turkiye_avg_pct ?? 0) >= 0 ? "+" : ""}
              {result?.benchmarks.vs_turkiye_avg_pct ?? 0}% TR
            </span>
          </div>
        </div>

        {/* Bottom Theme & Language Controls */}
        <div className="pt-2 border-t border-[var(--border)] flex gap-1.5">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            className="flex-1 h-8 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[var(--bg-subtle)]"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isTr ? "Açık Mod" : "Light"}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isTr ? "Koyu Mod" : "Dark"}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Switch language"
            className="h-8 w-12 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
          >
            {isTr ? "EN" : "TR"}
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="min-w-0 flex flex-col">
        {/* TOP COMMAND HEADER */}
        <header
          className="sticky top-0 z-20 h-14 px-5 border-b border-[var(--border)] flex items-center justify-between gap-3 backdrop-blur-md"
          style={{ background: "var(--glass)" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="lg:hidden w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] grid place-items-center"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-[13px] truncate">
              <span className="text-[var(--ink-3)] font-medium">KarbonTR</span>
              <span className="text-[var(--ink-3)] opacity-50">/</span>
              <span className="font-semibold">{isTr ? currentNav.tr : currentNav.en}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Factor version"
              value={payload.options.factor_version}
              onChange={(e) =>
                setPayload((prev) => ({
                  ...prev,
                  options: { ...prev.options, factor_version: e.target.value },
                }))
              }
              className="h-8 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] font-mono text-xs"
            >
              <option value="v2024.1">v2024.1 · EVÇED 2022</option>
              <option value="v2023.1">v2023.1 · EVÇED 2021</option>
            </select>
            <button
              type="button"
              onClick={() => downloadReportApi("csv", payload, lang)}
              className="h-8 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={() => downloadReportApi("pdf", payload, lang)}
              className="h-8 px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)]"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              style={{ background: "var(--bg-active)", color: "var(--fg-active)" }}
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isTr ? "Kaydet" : "Save"}</span>
            </button>
          </div>
        </header>

        <main className="p-5 max-w-[1380px] w-full mx-auto space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl border border-[var(--rose)] text-xs text-[var(--rose)]"
            >
              {error}
            </div>
          )}

          {view === "overview" && (
            <>
              {/* Persona Switcher Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {DEMO_PERSONAS.map((p) => {
                    const active = activePersona === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleLoadPersona(p.id)}
                        className="inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full text-xs border transition"
                        style={
                          active
                            ? {
                                background: "var(--bg-active)",
                                borderColor: "var(--bg-active)",
                                color: "var(--fg-active)",
                                fontWeight: 600,
                              }
                            : {
                                background: "var(--bg-surface)",
                                borderColor: "var(--border)",
                                color: "var(--ink-2)",
                              }
                        }
                      >
                        <span className="w-5 h-5 rounded-full grid place-items-center text-[9.5px] font-bold bg-black/15">
                          {p.initials}
                        </span>
                        <span>{isTr ? p.name_tr : p.name_en}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--ink-2)]">
                  <ShieldCheck className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                  {user
                    ? user.email
                    : isTr
                    ? "Anonim Mod · KVKK 6698"
                    : "Anonymous · KVKK 6698"}
                </span>
              </div>

              <TelemetryCards
                result={result}
                lang={lang}
                onOpenWhatIf={() => setView("whatif")}
              />

              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.32fr)_minmax(360px,0.88fr)] gap-4 items-start">
                <InputWorkbench
                  payload={payload}
                  result={result}
                  activeStep={activeStep}
                  lang={lang}
                  onStepChange={setActiveStep}
                  onChange={(next) => {
                    setActivePersona(null);
                    setPayload(next);
                  }}
                />
                <StudioCharts
                  result={result}
                  whatIf={whatIf}
                  selectedActions={selectedActions}
                  lang={lang}
                  onSelectCategoryStep={setActiveStep}
                  onToggleAction={handleToggleAction}
                  onOpenWhatIf={() => setView("whatif")}
                />
              </div>
            </>
          )}

          {view === "whatif" && (
            <WhatIfLab
              result={result}
              whatIf={whatIf}
              selectedActions={selectedActions}
              lang={lang}
              onToggleAction={handleToggleAction}
              onReset={() => setSelectedActions([])}
            />
          )}

          {view === "audit" && (
            <AuditLedgerView result={result} lang={lang} onInspect={setInspector} />
          )}

          {view === "registry" && (
            <RegistryExplorerView lang={lang} onInspect={setInspector} />
          )}

          {view === "privacy" && (
            <PrivacyAndHistory
              token={token}
              user={user}
              lang={lang}
              onAuthChange={(newToken, newUser) => {
                setToken(newToken);
                setUser(newUser);
              }}
              onSelectPersona={(pid) => handleLoadPersona(pid, true)}
            />
          )}
        </main>
      </div>

      <ProvenanceDrawer target={inspector} lang={lang} onClose={() => setInspector(null)} />

      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-2xl"
          style={{ background: "var(--bg-active)", color: "var(--fg-active)" }}
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
