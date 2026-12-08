import test from "node:test";
import assert from "node:assert/strict";
import {
  buildActionNotificationPayload,
  buildSubmissionNotificationPayload,
  detectNewPendingSubmissions,
} from "./browserNotifications";
import type { PaymentSubmission } from "./types";

const makeSub = (
  docId: string,
  status: PaymentSubmission["status"] = "PENDING"
): PaymentSubmission => ({
  docId,
  id: 1,
  uid: "uid_1",
  userName: "Rizky Pratama",
  userEmail: "rizky@gmail.com",
  planId: "SEMESTER",
  planLabel: "Paket Semester (180 Hari)",
  amount: 89000,
  paymentMethod: "QRIS",
  proofImageDataUrl: "https://example.com/proof.jpg",
  proofFileName: "proof.jpg",
  status,
  submittedAt: "2026-12-08T01:00:00.000Z",
});

test("detectNewPendingSubmissions skips initial load and detects subsequent PENDING items", () => {
  const initial = detectNewPendingSubmissions(new Set(), false, [
    makeSub("sub_1", "PENDING"),
    makeSub("sub_2", "APPROVED"),
  ]);
  assert.equal(initial.newPending.length, 0);
  assert.deepEqual([...initial.nextKnownIds], ["sub_1", "sub_2"]);

  const next = detectNewPendingSubmissions(initial.nextKnownIds, true, [
    makeSub("sub_3", "PENDING"),
    makeSub("sub_4", "APPROVED"),
    makeSub("sub_1", "PENDING"),
  ]);
  assert.equal(next.newPending.length, 1);
  assert.equal(next.newPending[0]?.docId, "sub_3");
  assert.equal(next.nextKnownIds.has("sub_3"), true);
  assert.equal(next.nextKnownIds.has("sub_4"), true);
});

test("buildSubmissionNotificationPayload formats rupiah amount and user details", () => {
  const payload = buildSubmissionNotificationPayload(makeSub("sub_9"));
  assert.equal(payload.title, "Ada Pembayaran Baru");
  assert.equal(
    payload.body,
    "Rizky Pratama · Paket Semester (180 Hari) (Rp89.000)"
  );
  assert.equal(payload.tag, "submission-sub_9");
});

test("buildActionNotificationPayload formats title and body", () => {
  const ok = buildActionNotificationPayload("success", "Disetujui");
  assert.equal(ok.title, "Budgetin Aja");
  assert.equal(ok.body, "Disetujui");

  const err = buildActionNotificationPayload("error", "Gagal menyimpan");
  assert.equal(err.title, "Budgetin Aja");
  assert.equal(err.body, "Gagal menyimpan");
});
