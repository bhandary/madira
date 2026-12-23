import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatMoney } from "./format.ts";

function dishMoney(minor: number, currency: string) {
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  return (minor / 100).toLocaleString(undefined, { style: "currency", currency: code });
}

function importMoney(minor: number, currency: string) {
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  return (minor / 100).toLocaleString(undefined, {
    style: "currency",
    currency: code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function pairingMoney(amount: number, currency: string) {
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  return (amount / 100).toLocaleString(undefined, { style: "currency", currency: code, maximumFractionDigits: 0 });
}

function usdMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format((cents || 0) / 100);
}

function auditorMoney(cents: number) {
  return (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" });
}

function cellarMoney(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format((cents || 0) / 100);
}

function surfaceMoney(n: unknown, currency?: unknown) {
  const code = typeof currency === "string" && /^[A-Z]{3}$/.test(currency) ? currency : "USD";
  const major = Number(n || 0) / 100;
  return major.toLocaleString(undefined, { style: "currency", currency: code, maximumFractionDigits: 0 });
}

describe("formatMoney", () => {
  it("matches the default two-decimal helpers", () => {
    assert.equal(formatMoney(1250, "USD"), dishMoney(1250, "USD"));
    assert.equal(formatMoney(1250, "EUR"), dishMoney(1250, "EUR"));
    assert.equal(formatMoney(0, "USD"), dishMoney(0, "USD"));
  });

  it("matches list-import fixed fraction digits", () => {
    const options = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    assert.equal(formatMoney(1250, "USD", options), importMoney(1250, "USD"));
    assert.equal(formatMoney(120000, "EUR", options), importMoney(120000, "EUR"));
  });

  it("matches pairing and A2UI whole-unit rounding", () => {
    assert.equal(formatMoney(1250, "USD", { maximumFractionDigits: 0 }), pairingMoney(1250, "USD"));
    assert.equal(formatMoney(1250, "USD", { maximumFractionDigits: 0 }), surfaceMoney(1250, "USD"));
    assert.equal(formatMoney(null, "nope", { maximumFractionDigits: 0 }), surfaceMoney(null, "nope"));
    assert.equal(formatMoney(undefined, undefined, { maximumFractionDigits: 0 }), surfaceMoney(undefined, undefined));
  });

  it("matches en-US USD helpers and cellar currency", () => {
    const usd = { locale: "en-US" };
    assert.equal(formatMoney(1999, "USD", usd), usdMoney(1999));
    assert.equal(formatMoney(0, "USD", usd), usdMoney(0));
    assert.equal(formatMoney(1999, "EUR", usd), cellarMoney(1999, "EUR"));
    assert.equal(formatMoney(1999), auditorMoney(1999));
  });

  it("normalizes lowercase currency codes and falls back for empty or invalid values", () => {
    const usd = { locale: "en-US" };
    assert.equal(formatMoney(1250, "eur"), formatMoney(1250, "EUR"));
    assert.equal(formatMoney(1999, "eur", usd), cellarMoney(1999, "EUR"));
    assert.equal(formatMoney(1250, " eur "), formatMoney(1250, "EUR"));
    assert.equal(formatMoney(1250, ""), formatMoney(1250, "USD"));
    assert.equal(formatMoney(1250, "nope"), formatMoney(1250, "USD"));
    assert.equal(formatMoney(1250, undefined), formatMoney(1250, "USD"));
    assert.equal(formatMoney(Number.NaN, "USD"), formatMoney(0, "USD"));
  });
});
