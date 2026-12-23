import { API, apiFetch, readJson, unwrapJob } from "./client";
import { readCachedJson } from "@/lib/offline";
import type {
  CatalogSearchResult,
  LookupPack,
  LookupResult,
  MenuIngestResult,
  MenuList,
  PairingGridResult,
  PosCatalog,
  PosGapList,
  PosMappingEnvelope,
  PosMappingList,
  PosRunList,
  PosStatus,
  PosSyncResult,
  ProductList,
} from "../api-types.gen";

export async function uploadMenu(payload: { text?: string; file?: File }) {
  const body = new FormData();
  if (payload.text) body.set("text", payload.text);
  if (payload.file) body.set("file", payload.file);
  const res = await apiFetch(`${API}/menus/upload`, { method: "POST", body });
  return unwrapJob(await readJson(res));
}

export async function ingestMenu(input: {
  file?: File | null;
  url?: string;
  text?: string;
  menuId?: string;
}): Promise<MenuIngestResult> {
  const body = new FormData();
  if (input.file) body.set("file", input.file);
  if (input.url) body.set("url", input.url);
  if (input.text) body.set("text", input.text);
  if (input.menuId) body.set("menu_id", input.menuId);
  const res = await apiFetch(`${API}/menus/ingest`, { method: "POST", body });
  return unwrapJob(await readJson(res));
}

export async function updateDishField(
  menuId: string,
  versionId: string,
  dishId: string,
  field: string,
  value: string | number | string[],
): Promise<MenuIngestResult> {
  const res = await apiFetch(`${API}/menus/${menuId}/versions/${versionId}/dishes/${dishId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ field, value }),
  });
  return readJson(res);
}

export async function confirmMenu(menuId: string, versionId: string): Promise<MenuIngestResult> {
  const res = await apiFetch(`${API}/menus/${menuId}/versions/${versionId}/confirm`, {
    method: "POST",
  });
  return readJson(res);
}

export async function getMenus(): Promise<MenuList> {
  const res = await apiFetch(`${API}/menus`, { cache: "no-store" });
  return readJson(res);
}

export async function pairMenu(menuId: string): Promise<PairingGridResult> {
  const res = await apiFetch(`${API}/menus/${menuId}/pair`, { method: "POST" });
  return readJson(res);
}

export async function getPairings(menuId: string): Promise<PairingGridResult> {
  const res = await apiFetch(`${API}/menus/${menuId}/pairings`, { cache: "no-store" });
  return readJson(res);
}

export async function pinPairing(menuId: string, pairingId: string): Promise<PairingGridResult> {
  const res = await apiFetch(`${API}/menus/${menuId}/pairings/${pairingId}/pin`, {
    method: "POST",
  });
  return readJson(res);
}

export async function rejectPairing(menuId: string, pairingId: string): Promise<PairingGridResult> {
  const res = await apiFetch(`${API}/menus/${menuId}/pairings/${pairingId}/reject`, {
    method: "POST",
  });
  return readJson(res);
}

export async function swapPairing(menuId: string, pairingId: string, skuId: string): Promise<PairingGridResult> {
  const res = await apiFetch(`${API}/menus/${menuId}/pairings/${pairingId}/swap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sku_id: skuId }),
  });
  return readJson(res);
}

export async function searchCatalog(query: string): Promise<CatalogSearchResult> {
  const params = new URLSearchParams({ q: query });
  const res = await apiFetch(`${API}/catalog/search?${params}`, { cache: "no-store" });
  return readJson(res);
}

export async function getLookupPack(): Promise<LookupPack> {
  const path = `${API}/lookup/pack`;
  try {
    const res = await apiFetch(path, { cache: "no-store" });
    if (res.ok) return res.json();
  } catch {
    // Offline lookup uses the pack captured on the last visit.
  }
  const cached = await readCachedJson<LookupPack>(path);
  if (cached) return cached;
  throw new Error("The floor list is not on this phone yet.");
}

export async function lookupFloor(query: string): Promise<LookupResult> {
  const res = await apiFetch(`${API}/lookup?q=${encodeURIComponent(query)}`, { cache: "no-store" });
  return readJson(res);
}

export async function getProducts(): Promise<ProductList> {
  const res = await apiFetch(`${API}/products`, { cache: "no-store" });
  return readJson(res);
}

export async function getSampleMenu(): Promise<{ text: string }> {
  const res = await apiFetch(`${API}/fixtures/sample-menu`, { cache: "no-store" });
  return readJson(res);
}

export async function getPosStatus(): Promise<PosStatus> {
  const res = await apiFetch(`${API}/pos/status`, { cache: "no-store" });
  return readJson(res);
}

export async function getPosCatalog(): Promise<PosCatalog> {
  const res = await apiFetch(`${API}/pos/catalog`, { cache: "no-store" });
  return readJson(res);
}

export async function getPosMappings(): Promise<PosMappingList> {
  const res = await apiFetch(`${API}/pos/mappings`, { cache: "no-store" });
  return readJson(res);
}

export async function getPosRuns(): Promise<PosRunList> {
  const res = await apiFetch(`${API}/pos/runs`, { cache: "no-store" });
  return readJson(res);
}

export async function getPosGaps(): Promise<PosGapList> {
  const res = await apiFetch(`${API}/pos/gaps`, { cache: "no-store" });
  return readJson(res);
}

export async function connectDemoPos(): Promise<PosStatus> {
  const res = await apiFetch(`${API}/pos/connect/demo`, { method: "POST" });
  return readJson(res);
}

export async function connectSquarePos(accessToken: string, locationId = ""): Promise<PosStatus> {
  const res = await apiFetch(`${API}/pos/connect/square`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ access_token: accessToken, location_id: locationId }),
  });
  return readJson(res);
}

export async function choosePosLocation(locationId: string): Promise<PosStatus> {
  const res = await apiFetch(`${API}/pos/location`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ location_id: locationId }),
  });
  return readJson(res);
}

export async function savePosMapping(body: {
  variation_id: string;
  item_id: string;
  sku: string;
  pour_ml: number | null;
  units_per_sale: string;
}): Promise<PosMappingEnvelope> {
  const res = await apiFetch(`${API}/pos/mappings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function syncPos(): Promise<PosSyncResult> {
  const res = await apiFetch(`${API}/pos/sync`, { method: "POST" });
  return unwrapJob(await readJson(res));
}
