export type PlanId = "MONTHLY" | "SEMESTER";

export type SubmissionStatus = "PENDING" | "APPROVED" | "REJECTED";

export type StatusFilter = "ALL" | SubmissionStatus;

export interface PaymentSubmission {
  docId: string;
  id: number;
  uid: string;
  userName: string;
  userEmail: string;
  planId: PlanId;
  planLabel: string;
  amount: number;
  paymentMethod: string;
  proofImageDataUrl: string;
  proofFileName: string;
  note?: string | null;
  status: SubmissionStatus;
  rejectionReason?: string | null;
  submittedAt: string;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
}

export interface VerificationLog {
  docId: string;
  id: number;
  submissionId: string;
  uid: string;
  userName: string;
  action: "APPROVED" | "REJECTED";
  adminUid: string;
  adminLabel: string;
  reason: string;
  createdAt: string;
}

export interface AdminRecord {
  uid: string;
  email: string;
  label: string;
  createdAt: string;
}

export interface FirebaseClientSettings {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseId: string;
  adminEmail: string;
}

export interface QueueSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  pendingAmount: number;
}
