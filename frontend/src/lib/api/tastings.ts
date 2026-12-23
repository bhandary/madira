import { API, apiFetch, readJson } from "./client";
import type {
  InviteDesk,
  InviteSlot,
  RepFollowupDraft,
  RepFollowupEnvelope,
  SampleEnvelope,
  ServiceCardList,
  ServiceCardRecord,
  SourcingBriefEnvelope,
  SourcingBriefList,
  TastingCreateResult,
  TastingDraft,
  TastingHistory,
  TastingNote,
  TastingNoteList,
  TastingSessionDetail,
  TastingSessionList,
} from "../api-types.gen";

export async function listTastingSessions(): Promise<TastingSessionList> {
  const res = await apiFetch(`${API}/tastings`, { cache: "no-store" });
  return readJson(res);
}

export async function createTastingSession(body: {
  supplier_id?: string;
  supplier_name?: string;
  title?: string;
  starts_at?: string;
  ends_at?: string;
  location?: string;
  notes?: string;
}): Promise<TastingCreateResult> {
  const res = await apiFetch(`${API}/tastings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function getTastingSession(sessionId: string): Promise<TastingSessionDetail> {
  const res = await apiFetch(`${API}/tastings/${sessionId}`, { cache: "no-store" });
  return readJson(res);
}

export async function addSample(sessionId: string): Promise<SampleEnvelope> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/samples`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  return readJson(res);
}

export async function updateSample(
  sessionId: string,
  sampleId: string,
  body: { product_id?: string | null; note?: string; quoted_price_cents?: number | null; currency?: string | null },
): Promise<SampleEnvelope> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/samples/${sampleId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function scoreSample(
  sessionId: string,
  sampleId: string,
  score: number | null,
  note?: string,
): Promise<SampleEnvelope> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/samples/${sampleId}/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ score, note }),
  });
  return readJson(res);
}

export async function setSampleDecision(
  sessionId: string,
  sampleId: string,
  decision: "undecided" | "buy" | "list" | "pass",
  reason?: string,
): Promise<SampleEnvelope> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/samples/${sampleId}/decision`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision, reason: reason ?? "" }),
  });
  return readJson(res);
}

export async function listSourcingBriefs(): Promise<SourcingBriefList> {
  const res = await apiFetch(`${API}/sourcing/briefs`, { cache: "no-store" });
  return readJson(res);
}

export async function buildSourcingBrief(): Promise<SourcingBriefEnvelope> {
  const res = await apiFetch(`${API}/sourcing/briefs`, {
    method: "POST",
  });
  return readJson(res);
}

export async function getTastingHistory(): Promise<TastingHistory> {
  const res = await apiFetch(`${API}/sourcing/history`, { cache: "no-store" });
  return readJson(res);
}

export async function getRepFollowup(sessionId: string): Promise<RepFollowupEnvelope> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/follow-up`, { cache: "no-store" });
  return readJson(res);
}

export async function getTastingInvite(sessionId: string): Promise<InviteDesk> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/invite`, { cache: "no-store" });
  return readJson(res);
}

export async function proposeTastingInvite(
  sessionId: string,
  body: { slots: InviteSlot[]; staff_user_ids: string[] },
): Promise<InviteDesk> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/invite`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function decideTastingInvite(
  sessionId: string,
  decision: "approve" | "reject",
  comment: string,
  slotIndex?: number,
): Promise<InviteDesk> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/invite/${decision}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comment, slot_index: slotIndex ?? null }),
  });
  return readJson(res);
}

export async function draftRepFollowup(sessionId: string): Promise<RepFollowupDraft> {
  const res = await apiFetch(`${API}/tastings/${sessionId}/follow-up`, {
    method: "POST",
  });
  return readJson(res);
}

export async function scanSampleLabel(sessionId: string, sampleId: string, file: File): Promise<SampleEnvelope> {
  const body = new FormData();
  body.set("file", file);
  const res = await apiFetch(`${API}/tastings/${sessionId}/samples/${sampleId}/label`, {
    method: "POST",
    body,
  });
  return readJson(res);
}

export async function getTastingNotes(productId: string): Promise<TastingNoteList> {
  const res = await apiFetch(`${API}/products/${productId}/notes`, { cache: "no-store" });
  return readJson(res);
}

export async function getServiceCards(productId: string): Promise<ServiceCardList> {
  const res = await apiFetch(`${API}/products/${productId}/service-cards`, { cache: "no-store" });
  return readJson(res);
}

export async function draftTastingNote(productId: string, techSheet: string, file: File | null): Promise<TastingDraft> {
  const body = new FormData();
  body.set("tech_sheet", techSheet);
  if (file) body.set("file", file);
  const res = await apiFetch(`${API}/products/${productId}/notes/draft`, {
    method: "POST",
    body,
  });
  return readJson(res);
}

export async function updateTastingNote(
  productId: string,
  noteId: string,
  body: Partial<Pick<TastingNote, "server_hook" | "guest_description" | "technical_note" | "body" | "acidity" | "tannin" | "sweetness" | "oak" | "intensity" | "aroma_families">>,
): Promise<TastingNote> {
  const res = await apiFetch(`${API}/products/${productId}/notes/${noteId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function approveTastingNote(productId: string, noteId: string): Promise<TastingNote> {
  const res = await apiFetch(`${API}/products/${productId}/notes/${noteId}/approve`, {
    method: "POST",
  });
  return readJson(res);
}

export async function updateServiceCard(
  productId: string,
  cardId: string,
  body: Partial<Pick<ServiceCardRecord, "serving_temperature" | "glassware" | "decanting" | "pour_size">>,
): Promise<ServiceCardRecord> {
  const res = await apiFetch(`${API}/products/${productId}/service-cards/${cardId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function approveServiceCard(productId: string, cardId: string): Promise<ServiceCardRecord> {
  const res = await apiFetch(`${API}/products/${productId}/service-cards/${cardId}/approve`, {
    method: "POST",
  });
  return readJson(res);
}
