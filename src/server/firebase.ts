// Firebase Admin (conta de servico), usado so no servidor. O navegador nunca acessa o banco:
// firestore.rules nega tudo, e o Admin SDK ignora as regras.

import "server-only";

import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

export type FirebaseConfig = { projectId: string; clientEmail: string; privateKey: string };

const APP_NAME = "lite-landing";

function app(config: FirebaseConfig): App {
  if (getApps().some((a) => a.name === APP_NAME)) return getApp(APP_NAME);
  return initializeApp({ credential: cert(config), projectId: config.projectId }, APP_NAME);
}

export function firestore(config: FirebaseConfig): Firestore {
  return getFirestore(app(config));
}
