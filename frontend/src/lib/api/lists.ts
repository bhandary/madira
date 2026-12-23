import { API, apiFetch, readJson, unwrapJob } from "./client";
import type {
  BeverageListDetail,
  ListImportResult,
  ListIndex,
  ListVersionIndex,
  ListVersionRecord,
  PublicList,
} from "../api-types.gen";

export async function getLists(): Promise<ListIndex> {
  const res = await apiFetch(`${API}/lists`, { cache: "no-store" });
  return readJson(res);
}

export async function importList(file: File, confirm: boolean): Promise<ListImportResult> {
  const body = new FormData();
  body.set("file", file);
  body.set("confirm", confirm ? "true" : "false");
  const res = await apiFetch(`${API}/lists/import`, { method: "POST", body });
  return unwrapJob(await readJson(res));
}

export async function curateList(body: {
  budget: number;
  target_margin: number;
  target_beverage_cost_pct?: number | null;
  concept?: string;
  price_tier?: string;
  name?: string;
}): Promise<BeverageListDetail> {
  const res = await apiFetch(`${API}/lists/curate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function addListItem(listId: string, skuId: string, section = ""): Promise<BeverageListDetail> {
  const res = await apiFetch(`${API}/lists/${listId}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sku_id: skuId, section }),
  });
  return readJson(res);
}

export async function updateListItem(
  listId: string,
  itemId: string,
  patch: { reprice?: boolean; pour_price?: number; bottle_price?: number; position?: number; section?: string },
): Promise<BeverageListDetail> {
  const res = await apiFetch(`${API}/lists/${listId}/items/${itemId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  return readJson(res);
}

export async function deleteListItem(listId: string, itemId: string): Promise<BeverageListDetail> {
  const res = await apiFetch(`${API}/lists/${listId}/items/${itemId}`, {
    method: "DELETE",
  });
  return readJson(res);
}

export async function listVersions(listId: string): Promise<ListVersionIndex> {
  const res = await apiFetch(`${API}/lists/${listId}/versions`, { cache: "no-store" });
  return readJson(res);
}

export async function createListVersion(listId: string): Promise<ListVersionRecord> {
  const res = await apiFetch(`${API}/lists/${listId}/versions`, { method: "POST" });
  return readJson(res);
}

export async function submitListVersion(versionId: string): Promise<ListVersionRecord> {
  const res = await apiFetch(`${API}/lists/versions/${versionId}/submit`, { method: "POST" });
  return readJson(res);
}

export async function decideListVersion(
  versionId: string,
  decision: "approve" | "reject",
  comment = "",
): Promise<ListVersionRecord> {
  const res = await apiFetch(`${API}/lists/versions/${versionId}/${decision}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comment }),
  });
  return readJson(res);
}

export async function revokePublicList(versionId: string): Promise<ListVersionRecord> {
  const res = await apiFetch(`${API}/lists/versions/${versionId}/revoke-public`, {
    method: "POST",
  });
  return readJson(res);
}

export function listQrPath(versionId: string) {
  return `${API}/lists/versions/${versionId}/qr.png`;
}

export async function getPublicList(token: string): Promise<PublicList> {
  const res = await apiFetch(`${API}/public/lists/${encodeURIComponent(token)}`, { cache: "no-store" });
  return readJson(res);
}
