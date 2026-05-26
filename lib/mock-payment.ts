import crypto from "crypto";

export function createMockPaymentId(prefix = "mock") {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export function invoiceNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `INV-${date}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}
