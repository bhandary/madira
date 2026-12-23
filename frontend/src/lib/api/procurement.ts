import { API, apiFetch, readJson, unwrapJob } from "./client";
import type {
  AllocationEnvelope,
  ContactEnvelope,
  DeletedId,
  InvoiceLine,
  InvoiceRecord,
  PriceHistory,
  PriceSheetApplied,
  PriceSheetEnvelope,
  ProfileEnvelope,
  PurchaseOrderList,
  PurchaseOrderRow,
  ReceiptRecord,
  SupplierDeskPayload,
  SupplierEnvelope,
  SupplierList,
} from "../api-types.gen";

export async function listProcurementSuppliers(): Promise<SupplierList> {
  const res = await apiFetch(`${API}/procurement/suppliers`, { cache: "no-store" });
  return readJson(res);
}

export async function createProcurementSupplier(body: {
  name: string;
  default_case_size: number;
  order_minimum_cents: number;
  delivery_days: string[];
  lead_time_days: number;
  payment_terms?: string;
}): Promise<SupplierEnvelope> {
  const res = await apiFetch(`${API}/procurement/suppliers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function addSupplierContact(
  supplierId: string,
  body: { name: string; email: string; role?: string; phone?: string; is_primary?: boolean },
): Promise<ContactEnvelope> {
  const res = await apiFetch(`${API}/procurement/suppliers/${supplierId}/contacts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function getSupplierDesk(supplierId: string): Promise<SupplierDeskPayload> {
  const res = await apiFetch(`${API}/procurement/suppliers/${supplierId}/desk`, {
    cache: "no-store",
  });
  return readJson(res);
}

export async function saveSupplierProfile(
  supplierId: string,
  body: {
    rep_name: string;
    rep_email: string;
    rep_phone: string;
    delivery_days: string[];
    order_minimum_cents: number;
    order_minimum_currency: string;
    payment_terms: string;
    notes: string;
  },
): Promise<ProfileEnvelope> {
  const res = await apiFetch(`${API}/procurement/suppliers/${supplierId}/profile`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function createAllocation(
  supplierId: string,
  body: { product_id: string; quantity: number; period_label: string; period_start?: string; period_end?: string },
): Promise<AllocationEnvelope> {
  const res = await apiFetch(`${API}/procurement/suppliers/${supplierId}/allocations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function deleteAllocation(allocationId: string): Promise<DeletedId> {
  const res = await apiFetch(`${API}/procurement/allocations/${allocationId}`, {
    method: "DELETE",
  });
  return readJson(res);
}

export async function uploadPriceSheet(supplierId: string, file: File): Promise<PriceSheetEnvelope> {
  const body = new FormData();
  body.set("supplier_id", supplierId);
  body.set("file", file);
  const res = await apiFetch(`${API}/procurement/price-sheets`, {
    method: "POST",
    body,
  });
  return unwrapJob(await readJson(res));
}

export async function applyPriceSheet(sheetId: string): Promise<PriceSheetApplied> {
  const res = await apiFetch(`${API}/procurement/price-sheets/${sheetId}/apply`, {
    method: "POST",
  });
  return readJson(res);
}

export async function rejectPriceSheet(sheetId: string): Promise<PriceSheetApplied> {
  const res = await apiFetch(`${API}/procurement/price-sheets/${sheetId}/reject`, {
    method: "POST",
  });
  return readJson(res);
}

export async function getPriceHistory(productId: string): Promise<PriceHistory> {
  const res = await apiFetch(`${API}/procurement/products/${productId}/price-history`, {
    cache: "no-store",
  });
  return readJson(res);
}

export async function listLifecycleOrders(): Promise<PurchaseOrderList> {
  const res = await apiFetch(`${API}/procurement/orders`, { cache: "no-store" });
  return readJson(res);
}

export async function createLifecycleOrder(body: {
  supplier_id: string;
  notes?: string;
  lines: { sku: string; product_name: string; bottles: number; unit_cost_cents: number }[];
}): Promise<PurchaseOrderRow> {
  const res = await apiFetch(`${API}/procurement/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readJson(res);
}

export async function draftLifecycleOrders(): Promise<PurchaseOrderList> {
  const res = await apiFetch(`${API}/procurement/orders/draft-from-reorder`, {
    method: "POST",
  });
  return readJson(res);
}

export async function decidePurchaseOrder(
  poId: string,
  decision: "approve" | "reject",
  comment: string,
): Promise<PurchaseOrderRow> {
  const res = await apiFetch(`${API}/procurement/orders/${poId}/${decision}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ comment }),
  });
  return readJson(res);
}

export async function sendPurchaseOrder(poId: string): Promise<PurchaseOrderRow> {
  const res = await apiFetch(`${API}/procurement/orders/${poId}/send`, { method: "POST" });
  return readJson(res);
}

export async function closePurchaseOrder(poId: string): Promise<PurchaseOrderRow> {
  const res = await apiFetch(`${API}/procurement/orders/${poId}/close`, { method: "POST" });
  return readJson(res);
}

export async function cancelPurchaseOrder(poId: string): Promise<PurchaseOrderRow> {
  const res = await apiFetch(`${API}/procurement/orders/${poId}/cancel`, { method: "POST" });
  return readJson(res);
}

export async function uploadInvoice(
  poId: string,
  input: { file: File; invoice_number: string; invoice_date: string; tax_cents?: number; lines?: InvoiceLine[] },
): Promise<InvoiceRecord> {
  const body = new FormData();
  body.set("file", input.file);
  body.set("invoice_number", input.invoice_number);
  body.set("invoice_date", input.invoice_date);
  if (input.tax_cents != null) body.set("tax_cents", String(input.tax_cents));
  if (input.lines) body.set("lines_json", JSON.stringify(input.lines));
  const res = await apiFetch(`${API}/procurement/orders/${poId}/invoices`, {
    method: "POST",
    body,
  });
  return unwrapJob(await readJson(res));
}

export async function stageReceipt(
  poId: string,
  input: {
    invoice_id?: string | null;
    notes?: string | null;
    lines: {
      po_line_id?: string | null;
      sku: string;
      counted_qty: number;
      received_vintage?: string | null;
      bin_id?: string | null;
    }[];
  },
): Promise<ReceiptRecord> {
  const res = await apiFetch(`${API}/procurement/orders/${poId}/receipts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson(res);
}

export async function acceptReceipt(
  receiptId: string,
  input: { acknowledge_discrepancies: boolean; notes?: string | null },
): Promise<ReceiptRecord> {
  const res = await apiFetch(`${API}/procurement/receipts/${receiptId}/accept`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return readJson(res);
}
