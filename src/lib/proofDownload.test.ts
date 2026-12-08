import test from "node:test";
import assert from "node:assert/strict";
import { deriveProofDownloadFilename } from "./proofDownload";

test("deriveProofDownloadFilename keeps clean filename with extension", () => {
  assert.equal(
    deriveProofDownloadFilename(
      "qris_rizky_semester.jpg",
      "https://cdn.example.com/proof-qris.jpg"
    ),
    "qris_rizky_semester.jpg"
  );
});

test("deriveProofDownloadFilename infers extension from data URI when missing", () => {
  assert.equal(
    deriveProofDownloadFilename(
      "bukti transfer rizky",
      "data:image/jpeg;base64,abc"
    ),
    "bukti_transfer_rizky.jpg"
  );
});

test("deriveProofDownloadFilename strips unsafe path characters and falls back cleanly", () => {
  assert.equal(
    deriveProofDownloadFilename("  ", "https://cdn.example.com/proofs/a1.webp?v=2"),
    "bukti-transfer.webp"
  );
  assert.equal(
    deriveProofDownloadFilename("../../bad:name?.png", "https://cdn.example.com/test.png"),
    "..-..-bad-name-.png"
  );
});
