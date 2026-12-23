import { API, apiFetch, readJson, unwrapJob } from "./client";
import type {
  BinLabel,
  BinList,
  CellarBoard,
  CountReport,
  CountSessionList,
  CountSessionRecord,
  LocationList,
  MovementList,
  ParProposalEnvelope,
  ParProposalList,
  ReminderDecision,
  SensorImport,
  SensorList,
  SensorRecord,
  StorageZoneList,
  ZoneExcursionEnvelope,
  ZoneReadingResult,
} from "../api-types.gen";

export async function getInventory(): Promise<CellarBoard> {
  const res = await apiFetch(`${API}/inventory`, { cache: "no-store" });
  return readJson(res);
}

export async function patchStock(sku: string, on_hand: number) {
  const res = await apiFetch(`${API}/inventory/${sku}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ on_hand }),
  });
  return readJson(res);
}

export async function getCellar(): Promise<CellarBoard> {
  const res = await apiFetch(`${API}/inventory`, { cache: "no-store" });
  return readJson(res);
}

export async function listLocations(): Promise<LocationList> {
  const res = await apiFetch(`${API}/inventory/locations`, { cache: "no-store" });
  return readJson(res);
}

export async function createLocation(input: { name: string; kind: string; notes?: string }) {
  const res = await apiFetch(`${API}/inventory/locations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson(res);
}

export async function listBins(): Promise<BinList> {
  const res = await apiFetch(`${API}/inventory/bins`, { cache: "no-store" });
  return readJson(res);
}

export async function createBin(input: { location_id: string; code: string; label?: string }) {
  const res = await apiFetch(`${API}/inventory/bins`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson(res);
}

export async function getBinLabel(binId: string): Promise<BinLabel> {
  const res = await apiFetch(`${API}/inventory/bins/${binId}/qr?format=json`, {
    cache: "no-store",
  });
  return readJson(res);
}

export async function listMovements(): Promise<MovementList> {
  const res = await apiFetch(`${API}/inventory/movements?limit=80`, { cache: "no-store" });
  return readJson(res);
}

export async function postMovement(input: {
  sku: string;
  location_id: string;
  quantity: number;
  movement_type: string;
  reason?: string;
}) {
  const res = await apiFetch(`${API}/inventory/movements`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson(res);
}

export async function postTransfer(input: {
  sku: string;
  from_location_id: string;
  to_location_id: string;
  quantity: number;
  reason?: string;
}) {
  const res = await apiFetch(`${API}/inventory/transfers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson(res);
}

export async function listCountSessions(): Promise<CountSessionList> {
  const res = await apiFetch(`${API}/inventory/counts`, { cache: "no-store" });
  return readJson(res);
}

export async function startCountSession(locationId: string, notes = ""): Promise<CountSessionRecord> {
  const res = await apiFetch(`${API}/inventory/counts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ location_id: locationId, notes }),
  });
  return readJson(res);
}

export async function getCountSession(sessionId: string): Promise<CountReport> {
  const res = await apiFetch(`${API}/inventory/counts/${sessionId}`, { cache: "no-store" });
  return readJson(res);
}

export async function syncCountLines(
  sessionId: string,
  entries: {
    client_mutation_id: string;
    device_id: string;
    sku: string;
    counted_quantity: number;
    counted_at: string;
    bin_qr?: string;
    notes?: string;
  }[],
) {
  const res = await apiFetch(`${API}/inventory/counts/${sessionId}/sync`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entries }),
  });
  return readJson(res);
}

export async function submitCountSession(sessionId: string): Promise<CountReport> {
  const res = await apiFetch(`${API}/inventory/counts/${sessionId}/submit`, {
    method: "POST",
  });
  return readJson(res);
}

export async function resolveCountConflict(sessionId: string, sku: string, resolvedQuantity: number) {
  const res = await apiFetch(`${API}/inventory/counts/${sessionId}/conflicts/${encodeURIComponent(sku)}/resolve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resolved_quantity: resolvedQuantity }),
  });
  return readJson<CountReport>(res);
}

export async function approveCountSession(sessionId: string): Promise<CountReport> {
  const res = await apiFetch(`${API}/inventory/counts/${sessionId}/approve`, {
    method: "POST",
  });
  return readJson(res);
}

export async function listParProposals(status = "pending"): Promise<ParProposalList> {
  const res = await apiFetch(`${API}/inventory/par-proposals?status=${encodeURIComponent(status)}`, {
    cache: "no-store",
  });
  return readJson(res);
}

export async function generateParProposals(): Promise<ParProposalList> {
  const res = await apiFetch(`${API}/inventory/par-proposals/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lead_time_days: 7, safety_days: 4, proposed_by: "cellar-manager" }),
  });
  return readJson(res);
}

export async function acceptParProposal(proposalId: string): Promise<ParProposalEnvelope> {
  const res = await apiFetch(`${API}/inventory/par-proposals/${proposalId}/accept`, {
    method: "POST",
  });
  return readJson(res);
}

export async function rejectParProposal(proposalId: string): Promise<ParProposalEnvelope> {
  const res = await apiFetch(`${API}/inventory/par-proposals/${proposalId}/reject`, {
    method: "POST",
  });
  return readJson(res);
}

export async function getSensors(): Promise<SensorList> {
  const res = await apiFetch(`${API}/sensors`, { cache: "no-store" });
  return readJson(res);
}

export async function createSensor(body: {
  name: string;
  zone_id: string;
  metric: string;
  external_id: string;
}): Promise<SensorRecord> {
  const res = await apiFetch(`${API}/sensors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function previewSensorCsv(file: File): Promise<SensorImport> {
  const body = new FormData();
  body.set("file", file);
  body.set("filename", file.name);
  const res = await apiFetch(`${API}/sensors/imports`, { method: "POST", body });
  return unwrapJob(await readJson(res));
}

export async function applySensorImport(importId: string): Promise<SensorImport> {
  const res = await apiFetch(`${API}/sensors/imports/${importId}/apply`, { method: "POST" });
  return readJson(res);
}

export async function rejectSensorImport(importId: string): Promise<SensorImport> {
  const res = await apiFetch(`${API}/sensors/imports/${importId}/reject`, { method: "POST" });
  return readJson(res);
}

export async function decideReminder(body: {
  source_type: string;
  source_id: string;
  action: "acknowledge" | "snooze";
  snooze_days?: number;
}): Promise<ReminderDecision> {
  const res = await apiFetch(`${API}/reminders/decide`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function listStorageZones(): Promise<StorageZoneList> {
  const res = await apiFetch(`${API}/inventory/storage-zones`, { cache: "no-store" });
  return readJson(res);
}

export async function recordZoneReading(
  zoneId: string,
  tempC: number,
  humidityPct: number,
  notes?: string,
): Promise<ZoneReadingResult> {
  const res = await apiFetch(`${API}/inventory/storage-zones/${zoneId}/readings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ temp_c: tempC, humidity_pct: humidityPct, notes: notes || null }),
  });
  return readJson(res);
}

export async function acknowledgeExcursion(excursionId: string, resolutionNote?: string): Promise<ZoneExcursionEnvelope> {
  const res = await apiFetch(`${API}/inventory/excursions/${excursionId}/acknowledge`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resolution_note: resolutionNote || null }),
  });
  return readJson(res);
}
