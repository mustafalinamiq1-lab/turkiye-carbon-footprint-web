import type {
  CalculationPayload,
  CalculationResult,
  EmissionFactor,
  SavedCalculation,
  UserProfile,
  WhatIfResult,
} from "../types/carbon";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";

function authHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

async function handleJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function calculateFootprintApi(
  payload: CalculationPayload
): Promise<CalculationResult> {
  const res = await fetch(`${API_BASE}/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJson<CalculationResult>(res);
}

export async function calculateWhatIfApi(
  calculation: CalculationPayload,
  action_ids: string[]
): Promise<WhatIfResult> {
  const res = await fetch(`${API_BASE}/calculate/what-if`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ calculation, action_ids }),
  });
  return handleJson<WhatIfResult>(res);
}

export async function fetchFactorsApi(
  version = "v2024.1",
  category?: string
): Promise<{ metadata: Record<string, unknown>; factors: EmissionFactor[] }> {
  const qs = new URLSearchParams({ version });
  if (category) qs.set("category", category);
  const res = await fetch(`${API_BASE}/factors?${qs.toString()}`);
  return handleJson(res);
}

export async function downloadReportApi(
  format: "csv" | "pdf",
  calculation: CalculationPayload,
  language: "tr" | "en"
): Promise<void> {
  const res = await fetch(`${API_BASE}/exports/${format}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ calculation, language }),
  });
  if (!res.ok) throw new Error(`Export failed (${res.status})`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `karbon-ayak-izi-raporu.${format}`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function registerApi(payload: {
  email: string;
  password: string;
  display_name: string;
  preferred_language: "tr" | "en";
  kvkk_accepted: boolean;
}): Promise<{ access_token: string; user: UserProfile }> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function loginApi(payload: {
  email: string;
  password: string;
}): Promise<{ access_token: string; user: UserProfile }> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJson(res);
}

export async function saveCalculationApi(
  token: string,
  label: string,
  calculation: CalculationPayload
): Promise<SavedCalculation> {
  const res = await fetch(`${API_BASE}/calculations`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ label, calculation }),
  });
  return handleJson(res);
}

export async function listCalculationsApi(token: string): Promise<SavedCalculation[]> {
  const res = await fetch(`${API_BASE}/calculations`, {
    headers: authHeaders(token),
  });
  return handleJson(res);
}

export async function deleteCalculationApi(token: string, id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/calculations/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok) throw new Error(`Delete failed (${res.status})`);
}

export async function kvkkExportApi(token: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${API_BASE}/privacy/export`, {
    headers: authHeaders(token),
  });
  return handleJson(res);
}

export async function kvkkDeleteAccountApi(token: string): Promise<void> {
  const res = await fetch(`${API_BASE}/privacy/account`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok) throw new Error(`Account deletion failed (${res.status})`);
}
