import React, { useEffect, useState } from "react";
import { ShieldCheck, Trash2, Download, LogOut } from "lucide-react";
import { BENCHMARK_MATRIX } from "../data/personas";
import {
  deleteCalculationApi,
  kvkkDeleteAccountApi,
  kvkkExportApi,
  listCalculationsApi,
  loginApi,
  registerApi,
} from "../services/api";
import type { SavedCalculation, UserProfile } from "../types/carbon";

interface Props {
  token: string | null;
  user: UserProfile | null;
  lang: "tr" | "en";
  onAuthChange: (token: string | null, user: UserProfile | null) => void;
  onSelectPersona: (personaId: string) => void;
}

export const PrivacyAndHistory: React.FC<Props> = ({
  token,
  user,
  lang,
  onAuthChange,
  onSelectPersona,
}) => {
  const isTr = lang === "tr";
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedCalculation[]>([]);

  useEffect(() => {
    if (token) {
      listCalculationsApi(token)
        .then(setHistory)
        .catch(() => setHistory([]));
    } else {
      setHistory([]);
    }
  }, [token]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (mode === "register") {
        const res = await registerApi({
          email,
          password,
          display_name: displayName,
          preferred_language: lang,
          kvkk_accepted: kvkkAccepted,
        });
        onAuthChange(res.access_token, res.user);
      } else {
        const res = await loginApi({ email, password });
        onAuthChange(res.access_token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  const handleKvkkExport = async () => {
    if (!token) return;
    const data = await kvkkExportApi(token);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kvkk-personal-data-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async () => {
    if (!token) return;
    if (
      !window.confirm(
        isTr
          ? "Hesabınızı ve tüm geçmiş kayıtlarınızı kalıcı olarak silmek istiyor musunuz?"
          : "Permanently erase your account and all saved history?"
      )
    ) {
      return;
    }
    await kvkkDeleteAccountApi(token);
    onAuthChange(null, null);
  };

  const handleDeleteRecord = async (id: number) => {
    if (!token) return;
    await deleteCalculationApi(token, id);
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* 5-Persona Benchmark Matrix (Contribution C5) */}
      <section className="pro-card overflow-hidden">
        <div className="p-4 border-b border-[var(--border)]">
          <h2 className="text-sm font-semibold">
            {isTr
              ? "5 Türkiye Personası × 3 Hesaplayıcı Tutarlılık Matrisi (Katkı C5)"
              : "5 Türkiye Personas × 3 Calculators Consistency Matrix (C5)"}
          </h2>
          <p className="text-xs text-[var(--ink-3)] mt-0.5">
            {isTr
              ? "Carbon Footprint Ltd. (MAD: 0.315 t), CoolClimate/EPA (MAD: 1.095 t), WWF-UK MRIO (MAD: 1.405 t). Yüklemek için satıra tıklayın."
              : "Carbon Footprint Ltd. (MAD: 0.315 t), CoolClimate/EPA (MAD: 1.095 t), WWF-UK MRIO (MAD: 1.405 t). Click a row to load."}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--ink-3)]">
                <th className="py-2.5 px-4">Persona</th>
                <th className="py-2.5 px-4">{isTr ? "Bizim Model (t)" : "Ours (t)"}</th>
                <th className="py-2.5 px-4">{isTr ? "RSS Aralığı" : "RSS Range"}</th>
                <th className="py-2.5 px-4">CarbonFootprint Ltd</th>
                <th className="py-2.5 px-4">WWF-UK (MRIO)</th>
                <th className="py-2.5 px-4">CoolClimate / EPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {BENCHMARK_MATRIX.map((b) => (
                <tr
                  key={b.personaId}
                  onClick={() => onSelectPersona(b.personaId)}
                  className="cursor-pointer hover:bg-[var(--bg-subtle)] transition"
                >
                  <td className="py-3 px-4 font-semibold">{isTr ? b.name_tr : b.name_en}</td>
                  <td className="py-3 px-4 font-mono font-bold" style={{ color: "var(--accent)" }}>
                    {b.ours.toFixed(2)} t
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--ink-2)]">{b.rss} t</td>
                  <td className="py-3 px-4 font-mono">{b.cfl.toFixed(2)} t</td>
                  <td className="py-3 px-4 font-mono">{b.wwf.toFixed(2)} t</td>
                  <td className="py-3 px-4 font-mono">{b.epa.toFixed(2)} t</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* KVKK Privacy Banner */}
      <section
        className="pro-card p-4 flex items-start gap-3"
        style={{ background: "var(--accent-soft)", borderColor: "var(--accent-border)" }}
      >
        <ShieldCheck
          className="w-5 h-5 shrink-0 mt-0.5"
          style={{ color: "var(--accent)" }}
          aria-hidden="true"
        />
        <div>
          <h3 className="text-sm font-semibold">
            {isTr ? "6698 Sayılı KVKK Gizlilik Merkezi" : "KVKK (Law No. 6698) Privacy Center"}
          </h3>
          <p className="text-xs text-[var(--ink-2)] mt-1">
            {isTr
              ? "Anonim modda yaptığınız hiçbir hesaplama sunucuda saklanmaz. Yalnızca geçmiş takibi için isteğe bağlı hesap açabilir; Madde 11 kapsamında verilerinizi JSON olarak indirebilir veya kalıcı olarak silebilirsiniz."
              : "Zero personal data is persisted in Anonymous Mode. Sign in optionally to store history, export all personal data as JSON (Art. 11), or permanently erase your account."}
          </p>
        </div>
      </section>

      {/* Optional Account Auth / Saved History */}
      {!user ? (
        <section className="pro-card p-5 max-w-lg">
          <div className="flex gap-2 mb-4">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition"
                style={
                  mode === m
                    ? {
                        background: "var(--bg-active)",
                        color: "var(--fg-active)",
                        borderColor: "var(--bg-active)",
                      }
                    : {
                        background: "var(--bg-subtle)",
                        color: "var(--ink-2)",
                        borderColor: "var(--border)",
                      }
                }
              >
                {m === "login"
                  ? isTr
                    ? "Giriş Yap"
                    : "Sign In"
                  : isTr
                  ? "Hesap Oluştur"
                  : "Create Account"}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
            {mode === "register" && (
              <label className="block">
                <span className="font-semibold text-[var(--ink-2)]">
                  {isTr ? "Ad Soyad" : "Display Name"}
                </span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 outline-none"
                />
              </label>
            )}
            <label className="block">
              <span className="font-semibold text-[var(--ink-2)]">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 outline-none"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[var(--ink-2)]">
                {isTr ? "Parola (en az 8 karakter)" : "Password (min 8 chars)"}
              </span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 outline-none"
              />
            </label>

            {mode === "register" && (
              <label className="flex items-start gap-2 text-[11.5px] text-[var(--ink-2)]">
                <input
                  type="checkbox"
                  checked={kvkkAccepted}
                  onChange={(e) => setKvkkAccepted(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  {isTr
                    ? "6698 sayılı KVKK Aydınlatma Metni kapsamında verilerimin yalnızca hesaplama geçmişimi saklamak amacıyla işlenmesine açık rıza veriyorum."
                    : "I give explicit consent under KVKK Law No. 6698 to store my account and saved footprint history."}
                </span>
              </label>
            )}

            {error && <p className="text-xs font-medium text-[var(--rose)]">{error}</p>}

            <button
              type="submit"
              className="w-full py-2 rounded-lg font-semibold text-xs transition"
              style={{ background: "var(--accent)", color: "#ffffff" }}
            >
              {mode === "login"
                ? isTr
                  ? "Giriş Yap"
                  : "Sign In"
                : isTr
                ? "Hesap Oluştur"
                : "Create Account"}
            </button>
          </form>
        </section>
      ) : (
        <div className="space-y-4">
          <section className="pro-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm">{user.display_name || user.email}</div>
              <div className="text-xs text-[var(--ink-3)] font-mono">{user.email}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleKvkkExport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {isTr ? "KVKK JSON İndir" : "Export KVKK JSON"}
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[var(--border)] text-[var(--rose)]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                {isTr ? "Hesabı Kalıcı Sil" : "Erase Account"}
              </button>
              <button
                type="button"
                onClick={() => onAuthChange(null, null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--bg-subtle)]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                {isTr ? "Çıkış" : "Sign Out"}
              </button>
            </div>
          </section>

          <section className="pro-card p-4">
            <h3 className="text-sm font-semibold mb-3">
              {isTr ? `Kayıtlı Hesaplamalar (${history.length})` : `Saved Calculations (${history.length})`}
            </h3>
            {history.length === 0 ? (
              <p className="text-xs text-[var(--ink-3)]">
                {isTr ? "Henüz kaydedilmiş hesaplama yok." : "No saved calculations yet."}
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {history.map((item) => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-[11px] text-[var(--ink-3)] font-mono">
                        {new Date(item.created_at).toLocaleString()} · {item.registry_version}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right font-mono">
                        <div className="text-xs font-bold" style={{ color: "var(--accent)" }}>
                          {item.total_annual_t_co2e.toFixed(2)} t CO₂e/yr
                        </div>
                        <div className="text-[10.5px] text-[var(--ink-3)]">
                          {item.rss_low_annual_t_co2e.toFixed(2)} –{" "}
                          {item.rss_high_annual_t_co2e.toFixed(2)} t
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(item.id)}
                        aria-label="Delete calculation"
                        className="p-1.5 text-[var(--ink-3)] hover:text-[var(--rose)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
