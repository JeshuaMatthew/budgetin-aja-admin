import { deleteApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import type { FirebaseClientSettings } from "./types";

const STORAGE_KEY = "budgetin_admin_firebase_config_v1";

export function getEnvFirebaseSettings(): FirebaseClientSettings {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? "",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? "",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? "",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? "",
    messagingSenderId:
      import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? "",
    appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? "",
    databaseId:
      import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID?.trim() ?? "",
    adminEmail: import.meta.env.VITE_FIREBASE_ADMIN_EMAIL?.trim() ?? "",
  };
}

export function loadSavedFirebaseSettings(): FirebaseClientSettings {
  const envDefaults = getEnvFirebaseSettings();
  if (typeof window === "undefined") {
    return envDefaults;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return envDefaults;
    const parsed = JSON.parse(raw) as Partial<FirebaseClientSettings>;
    return {
      apiKey: parsed.apiKey?.trim() || envDefaults.apiKey,
      authDomain: parsed.authDomain?.trim() || envDefaults.authDomain,
      projectId: parsed.projectId?.trim() || envDefaults.projectId,
      storageBucket: parsed.storageBucket?.trim() || envDefaults.storageBucket,
      messagingSenderId:
        parsed.messagingSenderId?.trim() || envDefaults.messagingSenderId,
      appId: parsed.appId?.trim() || envDefaults.appId,
      databaseId: parsed.databaseId?.trim() ?? envDefaults.databaseId,
      adminEmail: parsed.adminEmail?.trim() || envDefaults.adminEmail,
    };
  } catch {
    return envDefaults;
  }
}

export function saveFirebaseSettings(settings: FirebaseClientSettings): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function clearSavedFirebaseSettings(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function hasRequiredFirebaseSettings(
  settings: FirebaseClientSettings
): boolean {
  return Boolean(
    settings.apiKey.trim() &&
      settings.authDomain.trim() &&
      settings.projectId.trim() &&
      settings.appId.trim()
  );
}

export interface FirebaseBundle {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  googleProvider: GoogleAuthProvider;
}

const APP_NAME = "budgetin-aja-admin";

export async function createFirebaseBundle(
  settings: FirebaseClientSettings
): Promise<FirebaseBundle> {
  const existing = getApps().find((item) => item.name === APP_NAME);
  if (existing) {
    await deleteApp(existing);
  }

  const app = initializeApp(
    {
      apiKey: settings.apiKey.trim(),
      authDomain: settings.authDomain.trim(),
      projectId: settings.projectId.trim(),
      storageBucket: settings.storageBucket.trim() || undefined,
      messagingSenderId: settings.messagingSenderId.trim() || undefined,
      appId: settings.appId.trim(),
    },
    APP_NAME
  );

  const auth = getAuth(app);
  const databaseId = settings.databaseId.trim();
  const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  return { app, auth, db, googleProvider };
}
