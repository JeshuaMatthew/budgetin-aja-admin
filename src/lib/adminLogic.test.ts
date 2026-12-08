import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateNextPremiumExpiry,
  computeQueueSummary,
  filterSubmissions,
  formatRupiah,
  isBootstrappedAdminMatch,
  isSafeProofImageUrl,
  normalizeRejectionReason,
  validateFirebaseSettings,
  validateNewAdminInput,
} from "./adminLogic";
import { MAX_PROOF_BYTES, validateUploadPayload } from "./uploadValidation";
import type { PaymentSubmission } from "./types";

const sampleSubmissions: PaymentSubmission[] = [
  {
    docId: "sub_1",
    id: 101,
    uid: "user_rizky",
    userName: "Rizky Pratama",
    userEmail: "rizky@gmail.com",
    planId: "SEMESTER",
    planLabel: "Paket Semester",
    amount: 89000,
    paymentMethod: "QRIS",
    proofImageDataUrl: "https://blob.vercel-storage.com/proof-1.jpg",
    proofFileName: "qris_rizky.jpg",
    note: "Sudah transfer via BCA Mobile",
    status: "PENDING",
    submittedAt: "2026-12-08T01:00:00.000Z",
  },
  {
    docId: "sub_2",
    id: 102,
    uid: "user_siti",
    userName: "Siti Nurhaliza",
    userEmail: "siti@gmail.com",
    planId: "MONTHLY",
    planLabel: "Paket Bulanan",
    amount: 19000,
    paymentMethod: "Transfer DANA",
    proofImageDataUrl: "https://blob.vercel-storage.com/proof-2.png",
    proofFileName: "dana_siti.png",
    status: "APPROVED",
    submittedAt: "2026-12-07T14:20:00.000Z",
    reviewedAt: "2026-12-07T15:00:00.000Z",
    reviewedBy: "admin@budgetinaja.id",
  },
  {
    docId: "sub_3",
    id: 103,
    uid: "user_budi",
    userName: "Budi Santoso",
    userEmail: "budi@gmail.com",
    planId: "MONTHLY",
    planLabel: "Paket Bulanan",
    amount: 19000,
    paymentMethod: "QRIS",
    proofImageDataUrl: "https://blob.vercel-storage.com/proof-3.jpg",
    proofFileName: "qris_budi.jpg",
    status: "REJECTED",
    rejectionReason: "Foto buram dan nominal tidak terbaca.",
    submittedAt: "2026-12-06T09:15:00.000Z",
    reviewedAt: "2026-12-06T10:00:00.000Z",
    reviewedBy: "admin@budgetinaja.id",
  },
];

test("calculateNextPremiumExpiry grants 30 days for MONTHLY when expired or unset", () => {
  const now = new Date("2026-12-08T00:00:00.000Z");
  const next = calculateNextPremiumExpiry("MONTHLY", null, now);
  const expected = new Date(now.getTime());
  expected.setDate(expected.getDate() + 30);
  assert.equal(next, expected.toISOString());
});

test("calculateNextPremiumExpiry extends active premium from existing expiry date", () => {
  const now = new Date("2026-12-08T00:00:00.000Z");
  const activeExpiry = "2027-01-10T00:00:00.000Z";
  const next = calculateNextPremiumExpiry("SEMESTER", activeExpiry, now);
  const expected = new Date(activeExpiry);
  expected.setDate(expected.getDate() + 180);
  assert.equal(next, expected.toISOString());
});

test("calculateNextPremiumExpiry ignores past expiry date and starts from now", () => {
  const now = new Date("2026-12-08T00:00:00.000Z");
  const pastExpiry = "2026-11-01T00:00:00.000Z";
  const next = calculateNextPremiumExpiry("SEMESTER", pastExpiry, now);
  const expected = new Date(now.getTime());
  expected.setDate(expected.getDate() + 180);
  assert.equal(next, expected.toISOString());
});

test("normalizeRejectionReason falls back to default when empty", () => {
  assert.equal(
    normalizeRejectionReason("   "),
    "Bukti pembayaran tidak jelas atau nominal tidak sesuai."
  );
  assert.equal(
    normalizeRejectionReason("  Nominal kurang  "),
    "Nominal kurang"
  );
});

test("isBootstrappedAdminMatch requires verified email matching bootstrap admin", () => {
  assert.equal(
    isBootstrappedAdminMatch("admin@budgetinaja.id", true, "admin@budgetinaja.id"),
    true
  );
  assert.equal(
    isBootstrappedAdminMatch("Admin@BudgetinAja.id", true, "admin@budgetinaja.id"),
    true
  );
  assert.equal(
    isBootstrappedAdminMatch("admin@budgetinaja.id", false, "admin@budgetinaja.id"),
    false
  );
  assert.equal(
    isBootstrappedAdminMatch("user@gmail.com", true, "admin@budgetinaja.id"),
    false
  );
});

test("filterSubmissions filters by status and search query", () => {
  assert.equal(filterSubmissions(sampleSubmissions, "PENDING", "").length, 1);
  assert.equal(
    filterSubmissions(sampleSubmissions, "ALL", "siti")[0]?.docId,
    "sub_2"
  );
  assert.equal(
    filterSubmissions(sampleSubmissions, "REJECTED", "budi")[0]?.docId,
    "sub_3"
  );
  assert.equal(
    filterSubmissions(sampleSubmissions, "APPROVED", "rizky").length,
    0
  );
});

test("computeQueueSummary counts each status and sums pending amounts", () => {
  const summary = computeQueueSummary(sampleSubmissions);
  assert.deepEqual(summary, {
    total: 3,
    pending: 1,
    approved: 1,
    rejected: 1,
    pendingAmount: 89000,
  });
});

test("isSafeProofImageUrl allows https and valid image data URLs and blocks unsafe schemes", () => {
  assert.equal(
    isSafeProofImageUrl("https://abc.public.blob.vercel-storage.com/proof.jpg"),
    true
  );
  assert.equal(isSafeProofImageUrl("/demo/bukti-qris.svg"), false);
  assert.equal(
    isSafeProofImageUrl("data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=="),
    true
  );
  assert.equal(isSafeProofImageUrl("javascript:alert(1)"), false);
  assert.equal(isSafeProofImageUrl("data:text/html;base64,PHNjcmlwdD4="), false);
});

test("validateNewAdminInput validates uid and email", () => {
  const badUid = validateNewAdminInput({
    uid: "ab/c",
    email: "a@b.com",
    label: "",
  });
  assert.equal(badUid.ok, false);

  const badEmail = validateNewAdminInput({
    uid: "uid123456",
    email: "not-an-email",
    label: "",
  });
  assert.equal(badEmail.ok, false);

  const good = validateNewAdminInput({
    uid: "uid_admin_2",
    email: "ops@budgetinaja.id",
    label: "",
  });
  assert.deepEqual(good, {
    ok: true,
    uid: "uid_admin_2",
    email: "ops@budgetinaja.id",
    label: "Tim Admin Budgetin Aja",
  });
});

test("validateFirebaseSettings requires core firebase keys", () => {
  assert.equal(
    validateFirebaseSettings({
      apiKey: "",
      authDomain: "a.firebaseapp.com",
      projectId: "proj",
      storageBucket: "",
      messagingSenderId: "",
      appId: "1:1:web:1",
      databaseId: "",
      adminEmail: "",
    }).ok,
    false
  );
  assert.equal(
    validateFirebaseSettings({
      apiKey: "AIzaDummyTestKey",
      authDomain: "a.firebaseapp.com",
      projectId: "proj",
      storageBucket: "",
      messagingSenderId: "",
      appId: "1:1:web:1",
      databaseId: "",
      adminEmail: "",
    }).ok,
    true
  );
});

test("validateUploadPayload validates mime type, size, and filename sanitization", () => {
  const tinyPngBase64 = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]).toString(
    "base64"
  );

  const valid = validateUploadPayload({
    fileName: "../bukti transfer (1).png",
    mimeType: "image/png",
    base64Data: tinyPngBase64,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.safeName, ".._bukti_transfer__1_.png".replace(/^\.+/, ""));
    assert.equal(valid.buffer.byteLength, 8);
  }

  const badMime = validateUploadPayload({
    fileName: "payload.svg",
    mimeType: "image/svg+xml",
    base64Data: tinyPngBase64,
  });
  assert.equal(badMime.ok, false);

  const oversized = validateUploadPayload({
    fileName: "huge.jpg",
    mimeType: "image/jpeg",
    base64Data: Buffer.alloc(MAX_PROOF_BYTES + 1).toString("base64"),
  });
  assert.equal(oversized.ok, false);
});

test("formatRupiah formats Indonesian currency without decimals", () => {
  assert.equal(formatRupiah(89000), "Rp89.000");
  assert.equal(formatRupiah(19000), "Rp19.000");
});
