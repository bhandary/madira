import { API, apiFetch, notifyStatusChanged, notifyTabletChanged, readJson } from "./client";
import { readCachedJson } from "@/lib/offline";
import type {
  Account,
  AuditEventList,
  AuditPackPreview,
  AuditorQuery,
  AuthConfig,
  BriefingReport,
  CertificateList,
  CertificateRecord,
  DeletedFlag,
  DemoPersonaList,
  DocumentEnvelope,
  DocumentList,
  LlmSettings,
  PinSaved,
  RemovedMember,
  RetentionPolicy,
  TabletState,
  TeamInvite,
  TeamMember,
  TeamProgress,
  TeamRoster,
  TonightBoard,
  TonightBriefing,
  TonightEnvelope,
  UsageReport,
} from "../api-types.gen";

export async function getTeam(): Promise<TeamRoster> {
  const res = await apiFetch(`${API}/team`, { cache: "no-store" });
  return readJson(res);
}

export async function getTeamProgress(): Promise<TeamProgress> {
  const res = await apiFetch(`${API}/team/progress`, { cache: "no-store" });
  return readJson(res);
}

export async function inviteTeamMember(body: { email: string; role: string; position: string | null }): Promise<TeamInvite> {
  const res = await apiFetch(`${API}/team/invites`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function revokeTeamInvite(inviteId: string): Promise<TeamInvite> {
  const res = await apiFetch(`${API}/team/invites/${inviteId}/revoke`, { method: "POST" });
  return readJson(res);
}

export async function updateTeamMember(userId: string, body: { role: string; position: string | null }): Promise<TeamMember> {
  const res = await apiFetch(`${API}/team/members/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function removeTeamMember(userId: string): Promise<RemovedMember> {
  const res = await apiFetch(`${API}/team/members/${userId}`, { method: "DELETE" });
  return readJson(res);
}

export async function getTeamCertificates(): Promise<CertificateList> {
  const res = await apiFetch(`${API}/team/certificates`, { cache: "no-store" });
  return readJson(res);
}

export async function createCertificate(input: {
  userId: string;
  kind: string;
  label: string;
  issuedOn: string;
  expiresOn: string;
  file: File | null;
}): Promise<CertificateRecord> {
  const body = new FormData();
  body.set("user_id", input.userId);
  body.set("kind", input.kind);
  body.set("label", input.label);
  body.set("issued_on", input.issuedOn);
  body.set("expires_on", input.expiresOn);
  if (input.file) body.set("file", input.file);
  const res = await apiFetch(`${API}/team/certificates`, { method: "POST", body });
  const payload = await readJson<{ certificate: CertificateRecord }>(res);
  return payload.certificate;
}

export async function deleteCertificate(certificateId: string): Promise<DeletedFlag> {
  const res = await apiFetch(`${API}/team/certificates/${certificateId}`, { method: "DELETE" });
  return readJson(res);
}

export async function getTonight(): Promise<TonightBoard> {
  const res = await apiFetch(`${API}/tonight`, { cache: "no-store" });
  return readJson(res);
}

export async function getTonightBriefing(serviceDate?: string): Promise<TonightEnvelope> {
  const params = serviceDate ? `?service_date=${encodeURIComponent(serviceDate)}` : "";
  const path = `${API}/tonight/briefing${params}`;
  try {
    const res = await apiFetch(path, { cache: "no-store" });
    if (res.ok) return res.json();
  } catch {
    // The service worker or the page cache may still have the last briefing.
  }
  const cached = await readCachedJson<TonightEnvelope>(path);
  if (cached) return cached;
  throw new Error("Tonight's briefing is not on this phone yet.");
}

export async function acknowledgeBriefing(id: string, secondsToAck: number): Promise<TonightBriefing> {
  const res = await apiFetch(`${API}/tonight/briefing/${id}/ack`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seconds_to_ack: secondsToAck }),
  });
  return readJson(res);
}

export async function getBriefingReport(start: string, end: string): Promise<BriefingReport> {
  const params = new URLSearchParams({ start, end });
  const res = await apiFetch(`${API}/tonight/briefing/report?${params}`, { cache: "no-store" });
  return readJson(res);
}

export async function getDemoPersonas(): Promise<DemoPersonaList | null> {
  const res = await apiFetch(`${API}/auth/demo-personas`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export async function setDemoPersona(slug: string): Promise<void> {
  const res = await apiFetch(`${API}/auth/demo-persona`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
  });
  if (!res.ok) throw new Error("The demo persona could not be changed.");
}

export async function getTablet(): Promise<TabletState> {
  const res = await apiFetch(`${API}/tablet`, { cache: "no-store" });
  return readJson(res);
}

export async function saveMyPin(pin: string): Promise<PinSaved> {
  const res = await apiFetch(`${API}/me/pin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });
  const saved = await readJson<PinSaved>(res);
  notifyTabletChanged();
  return saved;
}

export async function clearMemberPin(userId: string): Promise<PinSaved> {
  const res = await apiFetch(`${API}/team/members/${userId}/pin`, { method: "DELETE" });
  const saved = await readJson<PinSaved>(res);
  notifyTabletChanged();
  return saved;
}

export async function enableTablet(): Promise<TabletState> {
  const res = await apiFetch(`${API}/tablet/enable`, { method: "POST" });
  const state = await readJson<TabletState>(res);
  notifyTabletChanged();
  return state;
}

export async function disableTablet(pin: string): Promise<TabletState> {
  const res = await apiFetch(`${API}/tablet/disable`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });
  const state = await readJson<TabletState>(res);
  notifyTabletChanged();
  return state;
}

export async function unlockTablet(userId: string, pin: string): Promise<TabletState> {
  const res = await apiFetch(`${API}/tablet/unlock`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, pin }),
  });
  const state = await readJson<TabletState>(res);
  notifyTabletChanged();
  return state;
}

export async function lockTablet(): Promise<TabletState> {
  const res = await apiFetch(`${API}/tablet/lock`, { method: "POST" });
  const state = await readJson<TabletState>(res);
  notifyTabletChanged();
  return state;
}

export async function touchTablet(): Promise<TabletState> {
  const res = await apiFetch(`${API}/tablet/touch`, { method: "POST" });
  return readJson(res);
}

export async function getLlmSettings(): Promise<LlmSettings> {
  const res = await apiFetch(`${API}/settings/llm`, { cache: "no-store" });
  return readJson<LlmSettings>(res);
}

export async function saveLlmSettings(body: {
  provider: string;
  model: string;
  api_key: string;
}): Promise<LlmSettings> {
  const res = await apiFetch(`${API}/settings/llm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const saved = await readJson<LlmSettings>(res);
  notifyStatusChanged();
  return saved;
}

export async function getAuthConfig(): Promise<AuthConfig> {
  const res = await apiFetch(`${API}/auth/config`, { cache: "no-store" });
  if (!res.ok) throw new Error("auth config failed");
  const data = (await res.json()) as { configured?: boolean };
  return { configured: data.configured === true };
}

export async function getAccount(): Promise<Account | null> {
  try {
    const res = await apiFetch(`${API}/auth/me`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: Partial<Account> | null };
    if (!data.user || typeof data.user !== "object") return null;
    return {
      name: typeof data.user.name === "string" ? data.user.name : "",
      email: typeof data.user.email === "string" ? data.user.email : "",
      picture: typeof data.user.picture === "string" ? data.user.picture : "",
    };
  } catch {
    return null;
  }
}

export async function signOutAccount(): Promise<boolean> {
  try {
    const res = await apiFetch(`${API}/auth/logout`, { method: "POST" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function getAuditEvents(filters?: {
  entity_type?: string;
  action?: string;
}): Promise<AuditEventList> {
  const params = new URLSearchParams();
  if (filters?.entity_type) params.set("entity_type", filters.entity_type);
  if (filters?.action) params.set("action", filters.action);
  const query = params.toString();
  const res = await apiFetch(`${API}/compliance/audit-events${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  return readJson(res);
}

export async function listDocuments(): Promise<DocumentList> {
  const res = await apiFetch(`${API}/compliance/documents`, { cache: "no-store" });
  return readJson(res);
}

export async function uploadDocument(input: {
  file: File;
  doc_type: string;
  linked_entity_type?: string;
  linked_entity_id?: string;
}): Promise<DocumentEnvelope> {
  const body = new FormData();
  body.set("file", input.file);
  body.set("doc_type", input.doc_type);
  if (input.linked_entity_type) body.set("linked_entity_type", input.linked_entity_type);
  if (input.linked_entity_id) body.set("linked_entity_id", input.linked_entity_id);
  const res = await apiFetch(`${API}/compliance/documents`, { method: "POST", body });
  return readJson(res);
}

export async function getRetention(): Promise<RetentionPolicy> {
  const res = await apiFetch(`${API}/compliance/retention`, { cache: "no-store" });
  return readJson(res);
}

export async function updateRetention(years: number): Promise<RetentionPolicy> {
  const res = await apiFetch(`${API}/compliance/retention`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ document_retention_years: years }),
  });
  return readJson(res);
}

export async function deleteLlmSettings(): Promise<LlmSettings> {
  const res = await apiFetch(`${API}/settings/llm`, { method: "DELETE" });
  const saved = await readJson<LlmSettings>(res);
  notifyStatusChanged();
  return saved;
}

export async function previewAuditPack(startDate: string, endDate: string): Promise<AuditPackPreview> {
  const params = new URLSearchParams({ start_date: startDate, end_date: endDate });
  const res = await apiFetch(`${API}/compliance/audit-pack/preview?${params}`, {
    cache: "no-store",
  });
  return readJson(res);
}

export async function getUsage(): Promise<UsageReport> {
  const res = await apiFetch(`${API}/usage`, { cache: "no-store" });
  return readJson(res);
}

export async function saveUsageLimits(body: {
  monthly_spend_cap_cents: number | null;
  requests_per_minute: number | null;
}): Promise<UsageReport> {
  const res = await apiFetch(`${API}/usage/limits`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function getAuditQuery(kind: string, offset = 0): Promise<AuditorQuery> {
  const path: Record<string, string> = {
    stock: "/compliance/queries/stock",
    conditions: "/compliance/queries/conditions",
    compliance: "/compliance/queries/compliance",
    pos: "/compliance/queries/pos",
    lists: "/compliance/queries/lists",
    purchases: "/compliance/queries/purchases",
    events: "/compliance/queries/events",
  };
  const res = await apiFetch(`${API}${path[kind] || path.stock}?limit=25&offset=${offset}`, {
    cache: "no-store",
  });
  return readJson(res);
}

export function auditPackExportPath(startDate: string, endDate: string, format: "zip" | "journal_csv" | "summary_pdf" | "summary_csv") {
  const params = new URLSearchParams({ start_date: startDate, end_date: endDate, format });
  return `${API}/compliance/audit-pack/export?${params}`;
}
